namespace MicromobilitySim.Api.Models;


/// Point in time occupancy snapshot for a station, modeled after the GBFS

public class StationStatus
{
    public int Id { get; set; }

    public int StationId { get; set; }
    public Station? Station { get; set; }

    public int NumBikesAvailable { get; set; }

    public int NumDocksAvailable { get; set; }

    public bool IsRenting { get; set; } = true;

    public bool IsReturning { get; set; } = true;

    public DateTimeOffset LastReported { get; set; } = DateTimeOffset.UtcNow;
}
