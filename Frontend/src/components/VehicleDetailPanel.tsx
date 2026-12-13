import { useEffect, useState } from "react";
import { X, BatteryMedium, Route } from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { apiGet } from "@/lib/utils";
import type { VehicleDetail } from "@/types";

interface VehicleDetailPanelProps {
  vehicleId: number;
  onClose: () => void;
}

export function VehicleDetailPanel({ vehicleId, onClose }: VehicleDetailPanelProps) {
  const [detail, setDetail] = useState<VehicleDetail | null>(null);

  useEffect(() => {
    apiGet<VehicleDetail>(`/api/vehicles/${vehicleId}`).then(setDetail).catch(console.error);
  }, [vehicleId]);

  if (!detail) return null;

  return (
    <Card className="w-80">
      <CardHeader className="flex flex-row items-start justify-between">
        <div>
          <CardTitle>{detail.vehicleId}</CardTitle>
          <p className="mt-0.5 text-xs text-black/50">{detail.type} · {detail.state}</p>
        </div>
        <button onClick={onClose} className="rounded-full p-1 text-black/40 hover:bg-black/5" aria-label="Close">
          <X size={16} />
        </button>
      </CardHeader>
      <CardContent className="space-y-3">
        {detail.batteryPercent !== null && (
          <div className="flex items-center gap-2 rounded-xl bg-konya-sand px-3 py-2">
            <BatteryMedium size={18} className="text-konya-teal" />
            <div>
              <p className="text-lg font-semibold text-konya-blue leading-none">
                {detail.batteryPercent}%
              </p>
              <p className="text-[11px] text-black/50">Şarj Seviyesi</p>
            </div>
          </div>
        )}

        <div className="flex items-center gap-2 rounded-xl bg-konya-sand px-3 py-2">
          <Route size={18} className="text-konya-clay" />
          <div>
            <p className="text-lg font-semibold text-konya-blue leading-none">
              {detail.dailyDistanceKm.toFixed(1)} km
            </p>
            <p className="text-[11px] text-black/50">Bugünkü Mesafe</p>
          </div>
        </div>

        <dl className="space-y-1.5 text-sm">
          {detail.originStationName && (
            <div className="flex justify-between">
              <dt className="text-black/50">Başlangıç İstasyonu</dt>
              <dd className="font-medium text-konya-blue">{detail.originStationName}</dd>
            </div>
          )}
          {detail.tripStartedAt && (
            <div className="flex justify-between">
              <dt className="text-black/50">Yolculuk Başlangıcı</dt>
              <dd className="font-medium text-konya-blue">
                {new Date(detail.tripStartedAt).toLocaleTimeString()}
              </dd>
            </div>
          )}
        </dl>
      </CardContent>
    </Card>
  );
}
