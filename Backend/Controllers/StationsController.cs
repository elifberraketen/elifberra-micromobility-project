using MicromobilitySim.Api.Data;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace MicromobilitySim.Api.Controllers;

[ApiController]
[Route("api/stations")]
public class StationsController : ControllerBase
{
    private readonly AppDbContext _db;

    public StationsController(AppDbContext db) => _db = db;

    //station list with latest status, for the map.</summary>
    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var stations = await _db.Stations
            .Select(s => new
            {
                s.Id,
                s.StationId,
                s.Name,
                s.Latitude,
                s.Longitude,
                s.Capacity,
                s.Address,
                s.IsElectricCompatible,
                LatestStatus = s.StatusHistory
                    .OrderByDescending(ss => ss.LastReported)
                    .Select(ss => new
                    {
                        ss.NumBikesAvailable,
                        ss.NumDocksAvailable,
                        ss.IsRenting,
                        ss.IsReturning,
                        ss.LastReported,
                    })
                    .FirstOrDefault(),
            })
            .ToListAsync();

        return Ok(stations);
    }

    // status and today's rental count.
    [HttpGet("{id:int}")]
    public async Task<IActionResult> GetById(int id)
    {
        var station = await _db.Stations
            .Include(s => s.StatusHistory.OrderByDescending(ss => ss.LastReported).Take(1))
            .FirstOrDefaultAsync(s => s.Id == id);

        if (station is null) return NotFound();

        var todayStart = DateTimeOffset.UtcNow.Date;
        var dailyRentals = await _db.Trips
            .CountAsync(t => t.OriginStationId == id && t.StartedAt >= todayStart);

        var idleVehicleCount = await _db.Vehicles
            .CountAsync(v => v.CurrentStationId == id && v.State == Models.VehicleState.Idle);

        return Ok(new
        {
            station.Id,
            station.StationId,
            station.Name,
            station.Latitude,
            station.Longitude,
            station.Capacity,
            station.Address,
            LatestStatus = station.StatusHistory.FirstOrDefault(),
            IdleVehicleCount = idleVehicleCount,
            DailyRentals = dailyRentals,
        });
    }
}