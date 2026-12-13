using System.Text.Json;
using MicromobilitySim.Api.Data;
using MicromobilitySim.Api.Hubs;
using MicromobilitySim.Api.Models;
using Microsoft.AspNetCore.SignalR;
using Microsoft.EntityFrameworkCore;

namespace MicromobilitySim.Api.Services;

// This background service simulates trips for micromobility vehicles.
// It periodically advances active trips along their routes and may spawn new trips based on the configured spawn probability and trip distance mode.
public class SimulationBackgroundService : BackgroundService
{
    private readonly IServiceScopeFactory _scopeFactory;
    private readonly IHubContext<SimulationHub> _hub;
    private readonly SimulationState _state;
    private readonly IConfiguration _config;
    private readonly ILogger<SimulationBackgroundService> _logger;
    private static readonly Random _rng = new();

    public SimulationBackgroundService(
        IServiceScopeFactory scopeFactory,
        IHubContext<SimulationHub> hub,
        SimulationState state,
        IConfiguration config,
        ILogger<SimulationBackgroundService> logger)
    {
        _scopeFactory = scopeFactory;
        _hub = hub;
        _state = state;
        _config = config;
        _logger = logger;
    }

    // The main execution loop of the background service.
    // It runs until the service is stopped, advancing trips and spawning new ones at each tick interval.
    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        var intervalSeconds = _config.GetValue("Simulation:TickIntervalSeconds", 1);
        var interval = TimeSpan.FromSeconds(intervalSeconds);

        while (!stoppingToken.IsCancellationRequested)
        {
            try
            {
                if (_state.IsRunning)
                    await TickAsync(stoppingToken);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Simülasyon başarısız oldu.");
            }

            await Task.Delay(interval, stoppingToken);
        }
    }

    private async Task TickAsync(CancellationToken ct)
    {
        using var scope = _scopeFactory.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
        var routeService = scope.ServiceProvider.GetRequiredService<RouteService>();

        await AdvanceActiveTripsAsync(db, ct);
        await MaybeSpawnTripsAsync(db, routeService, ct);

        await db.SaveChangesAsync(ct);
    }

    private async Task AdvanceActiveTripsAsync(AppDbContext db, CancellationToken ct)
    {
        var activeTrips = await db.Trips
            .Include(t => t.Vehicle)
            .Where(t => t.EndedAt == null)
            .ToListAsync(ct);

        var updates = new List<object>();

        foreach (var trip in activeTrips)
        {
            if (trip.Vehicle is null) continue;

            var route = trip.DecodeRoute();
            if (route.Count == 0) continue;

            var nextIndex = trip.CurrentRouteIndex + 1;

            if (nextIndex >= route.Count)
            {
                // Trip complete -> dock at destination.
                trip.EndedAt = DateTimeOffset.UtcNow;
                trip.Vehicle.State = VehicleState.Idle;
                trip.Vehicle.CurrentStationId = trip.DestinationStationId;
                var last = route[^1];
                trip.Vehicle.CurrentLongitude = last[0];
                trip.Vehicle.CurrentLatitude = last[1];
            }
            else
            {
                trip.CurrentRouteIndex = nextIndex;
                var point = route[nextIndex];
                var prevPoint = route[nextIndex - 1];

                trip.Vehicle.DailyDistanceKm += HaversineKm(
                    prevPoint[1], prevPoint[0], point[1], point[0]);

                trip.Vehicle.CurrentLongitude = point[0];
                trip.Vehicle.CurrentLatitude = point[1];
            }

            updates.Add(new
            {
                vehicleId = trip.Vehicle.Id,
                lat = trip.Vehicle.CurrentLatitude,
                lng = trip.Vehicle.CurrentLongitude,
                state = trip.Vehicle.State.ToString(),
                dailyDistanceKm = Math.Round(trip.Vehicle.DailyDistanceKm, 2),
            });
        }

        if (updates.Count > 0)
            await _hub.Clients.All.SendAsync("VehiclePositionsUpdated", updates, ct);
    }

    private async Task MaybeSpawnTripsAsync(AppDbContext db, RouteService routeService, CancellationToken ct)
    {
        var spawnProbability = _state.SpawnProbabilityPerTick();

        var idleVehicles = await db.Vehicles
            .Where(v => v.State == VehicleState.Idle && v.CurrentStationId != null)
            .Include(v => v.CurrentStation)
            .ToListAsync(ct);

        if (idleVehicles.Count == 0) return;

        var allStations = await db.Stations.ToListAsync(ct);
        if (allStations.Count < 2) return;

        foreach (var vehicle in idleVehicles)
        {
            if (_rng.NextDouble() > spawnProbability) continue;
            if (vehicle.CurrentStation is null) continue;

            var destination = PickDestination(allStations, vehicle.CurrentStation, _state.TripDistance);
            if (destination is null) continue;

            var route = await routeService.GetCyclingRouteAsync(
                vehicle.CurrentStation.Longitude, vehicle.CurrentStation.Latitude,
                destination.Longitude, destination.Latitude);

            if (route.Count < 2) continue;

            vehicle.State = VehicleState.InUse;
            vehicle.CurrentStationId = null;

            db.Trips.Add(new Trip
            {
                VehicleId = vehicle.Id,
                OriginStationId = vehicle.CurrentStation.Id,
                DestinationStationId = destination.Id,
                RouteJson = JsonSerializer.Serialize(route),
                CurrentRouteIndex = 0,
                StartedAt = DateTimeOffset.UtcNow,
            });
        }
    }

    // Picks a random destination station based on the origin station and the configured trip distance mode.
    private static Station? PickDestination(List<Station> stations, Station origin, TripDistanceMode mode)
    {
        var candidates = stations.Where(s => s.Id != origin.Id)
            .Select(s => new
            {
                Station = s,
                DistanceKm = HaversineKm(origin.Latitude, origin.Longitude, s.Latitude, s.Longitude),
            })
            .ToList();

        if (candidates.Count == 0) return null;

        var filtered = mode switch
        {
            TripDistanceMode.Short => candidates.Where(c => c.DistanceKm <= 2.0).ToList(),
            TripDistanceMode.Long => candidates.Where(c => c.DistanceKm > 2.0).ToList(),
            _ => candidates,
        };

        if (filtered.Count == 0) filtered = candidates;

        return filtered[_rng.Next(filtered.Count)].Station;
    }

    // Calculates the Haversine distance in kilometers between two coordinates.
    private static double HaversineKm(double lat1, double lon1, double lat2, double lon2)
    {
        const double R = 6371;
        var dLat = ToRad(lat2 - lat1);
        var dLon = ToRad(lon2 - lon1);
        var a = Math.Sin(dLat / 2) * Math.Sin(dLat / 2) +
                Math.Cos(ToRad(lat1)) * Math.Cos(ToRad(lat2)) *
                Math.Sin(dLon / 2) * Math.Sin(dLon / 2);
        var c = 2 * Math.Atan2(Math.Sqrt(a), Math.Sqrt(1 - a));
        return R * c;
    }

    private static double ToRad(double deg) => deg * Math.PI / 180;
}
