using System.Text.Json;

namespace MicromobilitySim.Api.Models;


/// An active or completed simulated trip. RouteJson stores the Mapbox

public class Trip
{
    public int Id { get; set; }

    public int VehicleId { get; set; }
    public Vehicle? Vehicle { get; set; }

    public int OriginStationId { get; set; }
    public Station? OriginStation { get; set; }

    public int? DestinationStationId { get; set; }
    public Station? DestinationStation { get; set; }

    
    public string RouteJson { get; set; } = "[]";

    public int CurrentRouteIndex { get; set; }

    public DateTimeOffset StartedAt { get; set; } = DateTimeOffset.UtcNow;

    public DateTimeOffset? EndedAt { get; set; }

    public double DistanceKm { get; set; }

    public List<double[]> DecodeRoute() =>
        JsonSerializer.Deserialize<List<double[]>>(RouteJson) ?? new List<double[]>();
}
