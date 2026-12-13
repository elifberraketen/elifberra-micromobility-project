import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import type { Station } from "@/types";

interface SearchBarProps {
  stations: Station[];
  onSelect: (station: Station) => void;
}

/** Floating search box; filters stations by name and pans/zooms the map on select. */
export function SearchBar({ stations, onSelect }: SearchBarProps) {
  const [query, setQuery] = useState("");
  const [isOpen, setIsOpen] = useState(false);

  const results = useMemo(() => {
    if (!query.trim()) return [];
    const q = query.toLowerCase();
    return stations.filter((s) => s.name.toLowerCase().includes(q)).slice(0, 6);
  }, [query, stations]);

  return (
    <div className="relative w-72">
      <div className="flex items-center gap-2 rounded-full bg-white px-4 py-2.5 shadow-lg shadow-black/10">
        <Search size={16} className="text-black/40" />
        <input
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setIsOpen(true);
          }}
          onFocus={() => setIsOpen(true)}
          placeholder="Search stations..."
          className="w-full bg-transparent text-sm outline-none placeholder:text-black/40"
        />
      </div>

      {isOpen && results.length > 0 && (
        <ul className="absolute mt-1.5 w-full overflow-hidden rounded-2xl bg-white shadow-lg shadow-black/10">
          {results.map((station) => (
            <li key={station.id}>
              <button
                className="w-full px-4 py-2.5 text-left text-sm text-konya-blue hover:bg-konya-sand"
                onClick={() => {
                  onSelect(station);
                  setQuery(station.name);
                  setIsOpen(false);
                }}
              >
                {station.name}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
