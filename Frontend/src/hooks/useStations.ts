import { useEffect, useState } from "react";
import { apiGet } from "@/lib/utils";
import type { Station } from "@/types";

export function useStations() {
  const [stations, setStations] = useState<Station[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    apiGet<Station[]>("/api/stations")
      .then(setStations)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  return { stations, loading, error };
}
