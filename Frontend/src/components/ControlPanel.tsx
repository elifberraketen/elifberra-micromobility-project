import { useState } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import type { DemandDensity, TripDistance } from "@/types";

interface ControlPanelProps {
  isConnected: boolean;
  isRunning: boolean;
  onStart: () => void;
  onStop: () => void;
  onParamsChange: (demand: DemandDensity, tripDistance: TripDistance) => void;
}

const DEMAND_OPTIONS: { value: DemandDensity; label: string }[] = [
  { value: "low", label: "Düşük" },
  { value: "medium", label: "Orta" },
  { value: "high", label: "Yüksek" },
];

const DISTANCE_OPTIONS: { value: TripDistance; label: string }[] = [
  { value: "short", label: "Kısa mesafeler" },
  { value: "long", label: "Uzun mesafeler" },
  { value: "mixed", label: "Karışık" },
];

export function ControlPanel({ isConnected, isRunning, onStart, onStop, onParamsChange }: ControlPanelProps) {
  const [demand, setDemand] = useState<DemandDensity>("medium");
  const [distance, setDistance] = useState<TripDistance>("mixed");

  const updateDemand = (value: DemandDensity) => {
    setDemand(value);
    onParamsChange(value, distance);
  };

  const updateDistance = (value: TripDistance) => {
    setDistance(value);
    onParamsChange(demand, value);
  };

  return (
    <Card className="w-72">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>Simulation</CardTitle>
        <span
          className={`h-2 w-2 rounded-full ${isConnected ? "bg-konya-teal" : "bg-gray-300"}`}
          title={isConnected ? "Bağlı" : "Bağlantı Kesildi"}
        />
      </CardHeader>
      <CardContent className="space-y-4">
        <Button
          variant="primary"
          className="w-full justify-center"
          onClick={isRunning ? onStop : onStart}
          disabled={!isConnected}
        >
          {isRunning ? "Stop simulation" : "Simülasyonu Başlat"}
        </Button>

        <div>
          <p className="mb-1.5 text-xs font-medium uppercase tracking-wide text-black/50">
                      Yolculuk talebi
          </p>
          <div className="flex gap-1.5">
            {DEMAND_OPTIONS.map((opt) => (
              <Button
                key={opt.value}
                variant="secondary"
                active={demand === opt.value}
                onClick={() => updateDemand(opt.value)}
                className="flex-1 justify-center text-xs"
              >
                {opt.label}
              </Button>
            ))}
          </div>
        </div>

        <div>
          <p className="mb-1.5 text-xs font-medium uppercase tracking-wide text-black/50">
                      Yolculuk mesafesi
          </p>
          <div className="flex gap-1.5">
            {DISTANCE_OPTIONS.map((opt) => (
              <Button
                key={opt.value}
                variant="secondary"
                active={distance === opt.value}
                onClick={() => updateDistance(opt.value)}
                className="flex-1 justify-center text-xs"
              >
                {opt.label}
              </Button>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
