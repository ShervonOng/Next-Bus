import { Search, Star } from 'lucide-react';
import { useMemo, useState } from 'react';
import { SINGAPORE_BUS_STOPS } from '../data/singaporeBusData';
import { SingaporeRegion } from '../types/bus';

interface DirectoryViewProps {
  favoriteCodes: Set<string>;
  onSelectStop: (code: string) => void;
  onToggleFavorite: (code: string) => void;
}

const REGIONS: ('All' | SingaporeRegion)[] = [
  'All',
  'Central',
  'East',
  'West',
  'North',
  'North-East',
];

export function DirectoryView({
  favoriteCodes,
  onSelectStop,
  onToggleFavorite,
}: DirectoryViewProps) {
  const [regionFilter, setRegionFilter] = useState<'All' | SingaporeRegion>('All');
  const [query, setQuery] = useState('');

  const filteredStops = useMemo(() => {
    const q = query.trim().toLowerCase();
    return SINGAPORE_BUS_STOPS.filter((stop) => {
      if (regionFilter !== 'All' && stop.Region !== regionFilter) return false;
      if (!q) return true;
      return (
        stop.BusStopCode.toLowerCase().includes(q) ||
        stop.Description.toLowerCase().includes(q) ||
        stop.RoadName.toLowerCase().includes(q) ||
        (stop.NearbyMrt?.toLowerCase().includes(q) ?? false) ||
        stop.Services.some((s) => s.serviceNo.toLowerCase().includes(q))
      );
    });
  }, [regionFilter, query]);

  return (
    <section aria-label="Singapore bus stop directory" className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            Singapore Bus Stop Directory
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Browse major interchanges and MRT-linked bus stops across all five regions.
          </p>
        </div>

        <div className="relative w-full md:w-72">
          <Search
            className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter stop, road, MRT, or service"
            aria-label="Filter bus stop directory"
            className="w-full h-10 pl-9 pr-3 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-slate-900"
          />
        </div>
      </div>

      {/* Region Segmented Tabs */}
      <div
        role="group"
        aria-label="Filter by Singapore region"
        className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg w-fit"
      >
        {REGIONS.map((region) => {
          const active = regionFilter === region;
          return (
            <button
              key={region}
              type="button"
              onClick={() => setRegionFilter(region)}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                active
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {region === 'All' ? 'All Regions' : region}
            </button>
          );
        })}
      </div>

      {/* Directory Grid */}
      {filteredStops.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center space-y-2">
          <p className="text-sm font-medium text-slate-800">
            No bus stops match "{query}" in {regionFilter}.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setRegionFilter('All');
            }}
            className="text-xs font-semibold text-red-600 underline underline-offset-2"
          >
            Clear directory filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredStops.map((stop) => {
            const isFav = favoriteCodes.has(stop.BusStopCode);
            return (
              <div
                key={stop.BusStopCode}
                className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-4 hover:border-slate-300 transition-colors"
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => onSelectStop(stop.BusStopCode)}
                      className="font-mono text-xs font-bold tabular-nums text-white bg-slate-900 hover:bg-red-600 px-2.5 py-1 rounded-md transition-colors"
                    >
                      {stop.BusStopCode}
                    </button>

                    <button
                      type="button"
                      onClick={() => onToggleFavorite(stop.BusStopCode)}
                      aria-label={
                        isFav
                          ? `Remove ${stop.Description} from favorites`
                          : `Save ${stop.Description} to favorites`
                      }
                      className={`min-h-[38px] min-w-[38px] flex items-center justify-center rounded-lg transition-colors -mt-1 -mr-1 ${
                        isFav
                          ? 'text-amber-500 hover:bg-amber-50'
                          : 'text-slate-400 hover:text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      <Star className={`w-4 h-4 ${isFav ? 'fill-amber-400' : ''}`} />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => onSelectStop(stop.BusStopCode)}
                    className="text-left block w-full group"
                  >
                    <h2 className="font-display text-base font-bold text-slate-900 group-hover:text-red-600 transition-colors">
                      {stop.Description}
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {stop.RoadName}
                      <span aria-hidden="true"> · </span>
                      {stop.Region}
                      {stop.NearbyMrt ? ` · ${stop.NearbyMrt}` : ''}
                    </p>
                  </button>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
                  <span className="font-mono text-xs text-slate-600 truncate">
                    {stop.Services.slice(0, 6).map((s) => s.serviceNo).join(', ')}
                    {stop.Services.length > 6
                      ? ` +${stop.Services.length - 6}`
                      : ''}
                  </span>

                  <button
                    type="button"
                    onClick={() => onSelectStop(stop.BusStopCode)}
                    className="text-xs font-semibold text-red-600 hover:text-red-700 whitespace-nowrap shrink-0"
                  >
                    View times
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
