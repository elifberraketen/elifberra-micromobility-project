using MicromobilitySim.Api.Data;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace MicromobilitySim.Api.Controllers;

// provides endpoints to retrieve vehicle information.
[ApiController]
[Route("api/vehicles")]
public class VehiclesController : ControllerBase
{
    private readonly AppDbContext _db;

    public VehiclesController(AppDbContext db) => _db = db;

    
    [HttpGet]
    public async Task<IActionResult> GetAll([FromQuery] string? state)
    {
        var query = _db.Vehicles.AsQueryable();

        if (!string.IsNullOrWhiteSpace(state) &&
            Enum.TryParse<Models.VehicleState>(state, true, out var parsed))
        {
            query = query.Where(v => v.State == parsed);
        }

        var vehicles = await query
            .Select(v => new
            {
                v.Id,
                v.VehicleId,
                Type = v.Type.ToString(),
                State = v.State.ToString(),
                v.CurrentLatitude,
                v.CurrentLongitude,
                v.CurrentStationId,
                v.BatteryPercent,
                v.DailyDistanceKm,
            })
            .ToListAsync();

        return Ok(vehicles);
    }
    
    
    [HttpGet("{id:int}")]
    public async Task<IActionResult> GetById(int id)
    {
        var vehicle = await _db.Vehicles
            .Include(v => v.CurrentStation)
            .FirstOrDefaultAsync(v => v.Id == id);
        
        // Check if the vehicle exists
        if (vehicle is null) return NotFound();

        var activeTrip = await _db.Trips
            .Include(t => t.OriginStation)
            .Where(t => t.VehicleId == id && t.EndedAt == null)
            .OrderByDescending(t => t.StartedAt)
            .FirstOrDefaultAsync();

        return Ok(new
        {
            vehicle.Id,
            vehicle.VehicleId,
            Type = vehicle.Type.ToString(),
            State = vehicle.State.ToString(),
            vehicle.CurrentLatitude,
            vehicle.CurrentLongitude,
            vehicle.BatteryPercent,
            vehicle.DailyDistanceKm,
            OriginStationName = activeTrip?.OriginStation?.Name,
            TripStartedAt = activeTrip?.StartedAt,
        });
    }
}