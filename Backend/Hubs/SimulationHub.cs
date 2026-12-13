using MicromobilitySim.Api.Services;
using Microsoft.AspNetCore.SignalR;

namespace MicromobilitySim.Api.Hubs;



/// Real time position updates here every tick

public class SimulationHub : Hub
{
    private readonly SimulationState _state;

    public SimulationHub(SimulationState state) => _state = state;

    public async Task StartSimulation()
    {
        _state.Start();
        await Clients.All.SendAsync("Simülasyon Parametreleri Değiştirildi", new { running = true });
    }

    public async Task StopSimulation()
    {
        _state.Stop();
        await Clients.All.SendAsync("Simülasyon Parametreleri Değiştirildi", new { running = false });
    }

    // This method is called when the simulation parameters are changed
    public async Task SetSimulationParams(string demandDensity, string tripDistance)
    {
        _state.SetParams(demandDensity, tripDistance);
        await Clients.All.SendAsync("Simülasyon Parametreleri Değiştirildi", new { demandDensity, tripDistance });
    }
}
