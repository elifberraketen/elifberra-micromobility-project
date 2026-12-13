namespace MicromobilitySim.Api.Models;

public enum VehicleType { Bike, EBike, Scooter }

public enum VehicleState { Idle, InUse, Maintenance }

/// A single simulated vehicle. Idle vehicles sit at a station: in-use vehicles


public class Vehicle
{
    public int Id { get; set; }

    public string VehicleId { get; set; } = string.Empty;

    public VehicleType Type { get; set; }

    public VehicleState State { get; set; } = VehicleState.Idle;

    public double CurrentLatitude { get; set; }

    public double CurrentLongitude { get; set; }

    //Null when not currently docked 
    public int? CurrentStationId { get; set; }
    public Station? CurrentStation { get; set; }

    //This is meaningful for EBike/Scooter
    public int? BatteryPercent { get; set; }

    public double DailyDistanceKm { get; set; }

    public ICollection<Trip> Trips { get; set; } = new List<Trip>();
}
