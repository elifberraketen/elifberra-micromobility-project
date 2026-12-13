namespace MicromobilitySim.Api.Models;

/// Station metadata, modeled after the GBFS station_information feed.

public class Station
{
    public int Id { get; set; }

    public string StationId { get; set; } = string.Empty;

    public string Name { get; set; } = string.Empty;

    public double Latitude { get; set; }

    public double Longitude { get; set; }

    //Total number of docking points at the station 
    public int Capacity { get; set; }

    public string Address { get; set; } = string.Empty;

    public bool IsElectricCompatible { get; set; }

    public ICollection<StationStatus> StatusHistory { get; set; } = new List<StationStatus>();
}
