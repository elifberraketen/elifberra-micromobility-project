using System.Text.Json;

namespace MicromobilitySim.Api.Services;


/// Thin wrapper around the Mapbox Directions API . Requests

public class RouteService
{
    private readonly HttpClient _http;
    private readonly IConfiguration _config;
    private readonly ILogger<RouteService> _logger;

    public RouteService(HttpClient http, IConfiguration config, ILogger<RouteService> logger)
    {
        _http = http;
        _config = config;
        _logger = logger;
    }

    
    public async Task<List<double[]>> GetCyclingRouteAsync(
        double originLng, double originLat, double destLng, double destLat)
    {
        var token = _config["Mapbox:MAPBOX_DIRECTIONS_API_KEY"];
        if (string.IsNullOrWhiteSpace(token) || token == "YOUR_MAPBOX_TOKEN")
        {
            _logger.LogWarning("No Mapbox token configured; falling back to a straight line.");
            return StraightLineFallback(originLng, originLat, destLng, destLat);
        }

        var url = "https://api.mapbox.com/directions/v5/mapbox/cycling/" +
                   $"{originLng},{originLat};{destLng},{destLat}" +
                   $"?geometries=geojson&overview=full&access_token={token}";

        try
        {
            var response = await _http.GetAsync(url);
            response.EnsureSuccessStatusCode();

            using var stream = await response.Content.ReadAsStreamAsync();
            using var doc = await JsonDocument.ParseAsync(stream);

            var coords = doc.RootElement
                .GetProperty("routes")[0]
                .GetProperty("geometry")
                .GetProperty("coordinates");

            var route = new List<double[]>();
            foreach (var pair in coords.EnumerateArray())
                route.Add(new[] { pair[0].GetDouble(), pair[1].GetDouble() });

            return route;
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Mapbox Directions request failed; falling back to a straight line.");
            return StraightLineFallback(originLng, originLat, destLng, destLat);
        }
    }

     
    ///a coarse interpolated line between two points, used when no Mapbox token is configured or the API call fails.</summary>
    private static List<double[]> StraightLineFallback(
        double originLng, double originLat, double destLng, double destLat, int steps = 25)
    {
        var route = new List<double[]>();
        for (var i = 0; i <= steps; i++)
        {
            var t = (double)i / steps;
            route.Add(new[]
            {
                originLng + (destLng - originLng) * t,
                originLat + (destLat - originLat) * t,
            });
        }
        return route;
    }
}