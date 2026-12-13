using MicromobilitySim.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace MicromobilitySim.Api.Data;

//The AppDbContext class represents the database context for the application,providing access to the database and managing entity sets.
public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

    public DbSet<Station> Stations => Set<Station>();
    public DbSet<StationStatus> StationStatuses => Set<StationStatus>();
    public DbSet<Vehicle> Vehicles => Set<Vehicle>();
    public DbSet<Trip> Trips => Set<Trip>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<Station>()
            .HasIndex(s => s.StationId)
            .IsUnique();

        modelBuilder.Entity<Station>()
            .HasMany(s => s.StatusHistory)
            .WithOne(ss => ss.Station)
            .HasForeignKey(ss => ss.StationId)
            .OnDelete(DeleteBehavior.Cascade);

        modelBuilder.Entity<Vehicle>()
            .HasOne(v => v.CurrentStation)
            .WithMany()
            .HasForeignKey(v => v.CurrentStationId)
            .OnDelete(DeleteBehavior.SetNull);

        modelBuilder.Entity<Trip>()
            .HasOne(t => t.Vehicle)
            .WithMany(v => v.Trips)
            .HasForeignKey(t => t.VehicleId)
            .OnDelete(DeleteBehavior.Cascade);

        modelBuilder.Entity<Trip>()
            .HasOne(t => t.OriginStation)
            .WithMany()
            .HasForeignKey(t => t.OriginStationId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<Trip>()
            .HasOne(t => t.DestinationStation)
            .WithMany()
            .HasForeignKey(t => t.DestinationStationId)
            .OnDelete(DeleteBehavior.Restrict);
    }
}