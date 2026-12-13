namespace MicromobilitySim.Api.Services;

public enum DemandDensity { Low, Medium, High }
public enum TripDistanceMode { Short, Long, Mixed }

/// Shared, thread-safe simulation control state.

public class SimulationState
{
    private readonly object _lock = new();

    public bool IsRunning { get; private set; }
    public DemandDensity Demand { get; private set; } = DemandDensity.Medium;
    public TripDistanceMode TripDistance { get; private set; } = TripDistanceMode.Mixed;

    public void Start() { lock (_lock) IsRunning = true; }
    public void Stop() { lock (_lock) IsRunning = false; }

    public void SetParams(string? demand, string? tripDistance)
    {
        lock (_lock)
        {
            if (Enum.TryParse<DemandDensity>(demand, true, out var d)) Demand = d;
            if (Enum.TryParse<TripDistanceMode>(tripDistance, true, out var t)) TripDistance = t;
        }
    }

    //Spawn probability per tick per idle vehicle,tuned by demand density
    public double SpawnProbabilityPerTick() => Demand switch
    {
        DemandDensity.Low => 0.01,
        DemandDensity.High => 0.08,
        _ => 0.03,
    };
}