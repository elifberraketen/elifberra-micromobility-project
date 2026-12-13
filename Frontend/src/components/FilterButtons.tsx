import { Button } from "@/components/ui/button";
import type { VehicleState } from "@/types";

interface FilterButtonsProps {
  active: VehicleState | "All";
  onChange: (state: VehicleState | "All") => void;
}

const FILTERS: { value: VehicleState | "All"; label: string }[] = [
  { value: "All", label: "Tümü" },
  { value: "InUse", label: "Kullanımda" },
  { value: "Idle", label: "Boştaki" },
  { value: "Maintenance", label: "Bakımda" },
];

/** Floating filter chip group for vehicle visibility on the map. */
export function FilterButtons({ active, onChange }: FilterButtonsProps) {
  return (
    <div className="flex gap-1.5 rounded-full bg-white p-1.5 shadow-lg shadow-black/10">
      {FILTERS.map((f) => (
        <Button
          key={f.value}
          variant="secondary"
          active={active === f.value}
          onClick={() => onChange(f.value)}
          className="text-xs"
        >
          {f.label}
        </Button>
      ))}
    </div>
  );
}
