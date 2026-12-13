using System.Globalization;
using CsvHelper;
using CsvHelper.Configuration;
using MicromobilitySim.Api.Models;


namespace MicromobilitySim.Api.Data;


/// Reads the offline Konya bike/share CSV export and seeds the station

public class DataSeeder
{
    private readonly AppDbContext _db;
    private readonly IConfiguration _config;
    private readonly ILogger<DataSeeder> _logger;
    private static readonly Random _rng = new();

    public DataSeeder(AppDbContext db, IConfiguration config, ILogger<DataSeeder> logger)
    {
        _db = db;
        _config = config;
        _logger = logger;
    }

    public async Task SeedAsync()
    {
        if (await Task.FromResult(_db.Stations.Any()))
        {
            _logger.LogInformation("Database already seeded, skipping.");
            return;
        }

        var csvPath = _config["SeedData:KONYA_OFFLINE_DATA_CSV_PATH"]
            ?? "Data/SeedData/konya_stations_sample.csv";

        if (!File.Exists(csvPath))
        {
            _logger.LogWarning("Seed CSV not found at {Path}; skipping seed.", csvPath);
            return;
        }

        var csvConfig = new CsvConfiguration(CultureInfo.InvariantCulture)
        {
            HeaderValidated = null,
            MissingFieldFound = null,
        };

        // Read the CSV and map to KonyaStationCsvRow objects.
        using var reader = new StreamReader(csvPath);
        using var csv = new CsvReader(reader, csvConfig);

        var records = csv.GetRecords<KonyaStationCsvRow>().ToList();
        _logger.LogInformation("Seeding {Count} stations from {Path}", records.Count, csvPath);

        foreach (var row in records)
        {
            var station = new Station
            {
                StationId = row.station_id,
                Name = row.name,
                Latitude = row.latitude,
                Longitude = row.longitude,
                Capacity = row.capacity,
                Address = row.address,
                IsElectricCompatible = row.electric_compatible,
            };

            var bikesAvailable = _rng.Next(0, station.Capacity + 1);
            station.StatusHistory.Add(new StationStatus
            {
                NumBikesAvailable = bikesAvailable,
                NumDocksAvailable = station.Capacity - bikesAvailable,
                IsRenting = true,
                IsReturning = true,
                LastReported = DateTimeOffset.UtcNow,
            });

            _db.Stations.Add(station);

            //Spawn idle vehicles filling the station's available bike count.
            for (var i = 0; i < bikesAvailable; i++)
            {
                var isElectric = station.IsElectricCompatible && _rng.NextDouble() < 0.5;
                _db.Vehicles.Add(new Vehicle
                {
                    VehicleId = $"{station.StationId}-V{i + 1:D2}",
                    Type = isElectric ? VehicleType.EBike : VehicleType.Bike,
                    State = VehicleState.Idle,
                    CurrentLatitude = station.Latitude,
                    CurrentLongitude = station.Longitude,
                    CurrentStation = station,
                    BatteryPercent = isElectric ? _rng.Next(40, 101) : null,
                    DailyDistanceKm = 0,
                });
            }
        }

        await _db.SaveChangesAsync();
        _logger.LogInformation("Başlangıç verileri başarıyla işlendi.");
    }

   
    private sealed class KonyaStationCsvRow
    {
        public string station_id { get; set; } = string.Empty;
        public string name { get; set; } = string.Empty;
        public double latitude { get; set; }
        public double longitude { get; set; }
        public int capacity { get; set; }
        public string address { get; set; } = string.Empty;
        public bool electric_compatible { get; set; }
    }
}