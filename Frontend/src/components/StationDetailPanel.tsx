import { useEffect, useState } from "react";
import { X, Bike, ParkingCircle } from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { apiGet } from "@/lib/utils";
import type { Station, StationDetail } from "@/types";

interface StationDetailPanelProps {
  station: Station;
  onClose: () => void;
}

export function StationDetailPanel({ station, onClose }: StationDetailPanelProps) {
  const [detail, setDetail] = useState<StationDetail | null>(null);

  useEffect(() => {
    apiGet<StationDetail>(`/api/stations/${station.id}`).then(setDetail).catch(console.error);
  }, [station.id]);

  return (
    <Card className="w-80">
      <CardHeader className="flex flex-row items-start justify-between">
        <div>
          <CardTitle>{station.name}</CardTitle>
          <p className="mt-0.5 text-xs text-black/50">{station.address}</p>
        </div>
        <button onClick={onClose} className="rounded-full p-1 text-black/40 hover:bg-black/5" aria-label="Close">
          <X size={16} />
        </button>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex gap-3">
          <div className="flex flex-1 items-center gap-2 rounded-xl bg-konya-sand px-3 py-2">
            <Bike size={18} className="text-konya-teal" />
            <div>
              <p className="text-lg font-semibold text-konya-blue leading-none">
                {detail?.latestStatus?.numBikesAvailable ?? "—"}
              </p>
              <p className="text-[11px] text-black/50">Mevcut bisikletler</p>
            </div>
          </div>
          <div className="flex flex-1 items-center gap-2 rounded-xl bg-konya-sand px-3 py-2">
            <ParkingCircle size={18} className="text-konya-clay" />
            <div>
              <p className="text-lg font-semibold text-konya-blue leading-none">
                {detail?.latestStatus?.numDocksAvailable ?? "—"}
              </p>
              <p className="text-[11px] text-black/50">Mevcut park yerleri</p>
            </div>
          </div>
        </div>

        <dl className="space-y-1.5 text-sm">
          <div className="flex justify-between">
            <dt className="text-black/50">Kapasite</dt>
            <dd className="font-medium text-konya-blue">{station.capacity}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-black/50">Bugünkü Kiralamalar</dt>
            <dd className="font-medium text-konya-blue">{detail?.dailyRentals ?? "—"}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-black/50">Elektrikle Uyumlu</dt>
            <dd className="font-medium text-konya-blue">{station.isElectricCompatible ? "Evet" : "Hayır"}</dd>
          </div>
        </dl>
      </CardContent>
    </Card>
  );
}
