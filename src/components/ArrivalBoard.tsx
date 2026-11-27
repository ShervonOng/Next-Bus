import {
  Accessibility,
  ChevronDown,
  ChevronUp,
  Pause,
  Play,
  Search,
  Star,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  formatClockTime,
  formatMinutesUntil,
} from '../services/busApi';
import {
  BusArrivalResponse,
  BusArrivalSlot,
  BusServiceArrival,
  BusStop,
} from '../types/bus';
import {
  getBusTypeLabel,
  getLoadDisplay,
  getOperatorName,
} from '../utils/busFormatting';

interface ArrivalBoardProps {
  busStopCode: string;
  busStop: BusStop | undefined;
  arrivalData: BusArrivalResponse | null;
  errorMessage?: string | null;
  isLoading: boolean;
  nowMs: number;
  countdownSec: number;
  isAutoRefresh: boolean;
  isFavorite: boolean;
  nickname?: string;
  onToggleFavorite: (code: string) => void;
  onToggleAutoRefresh: () => void;
  onSimulateUnknownStop: (code: string) => void;
  onBrowseDirectory: () => void;
  onOpenApiSetup: () => void;
}

type ServiceFilter = 'all' | 'dd' | 'wab';

function LoadBars({ load }: { load: 'SEA' | 'SDA' | 'LSD' | '' }) {
  const filled = load === 'SEA' ? 1 : load === 'SDA' ? 2 : load === 'LSD' ? 3 : 0;
  const activeColor =
    load === 'SEA'
      ? 'bg-emerald-600'
      : load === 'SDA'
        ? 'bg-amber-500'
        : load === 'LSD'
          ? 'bg-red-600'
          : 'bg-slate-200';

  return (
    <span
      aria-hidden="true"
      className="inline-flex items-end gap-[2px] h-2.5"
    >
      {[1, 2, 3].map((level) => (
        <span
          key={level}
          className={`w-[3px] rounded-[1px] ${
            level === 1 ? 'h-1.5' : level === 2 ? 'h-2' : 'h-2.5'
          } ${level <= filled ? activeColor : 'bg-slate-200'}`}
        />
      ))}
    </span>
  );
}

function SecondaryArrivalSlot({
  slot,
  nowMs,
  rankLabel,
}: {
  slot: BusArrivalSlot;
  nowMs: number;
  rankLabel: string;
}) {
  const eta = formatMinutesUntil(slot.EstimatedArrival, nowMs);
  const load = getLoadDisplay(slot.Load);
  const deck = getBusTypeLabel(slot.Type);

  if (eta.isEmpty) {
    return (
      <div className="flex flex-col justify-center min-w-[84px]">
        <span className="font-mono text-sm tabular-nums text-slate-400">—</span>
        <span className="text-[11px] text-slate-400 mt-0.5">No schedule</span>
      </div>
    );
  }

  return (
    <div className="flex flex-col justify-center min-w-[84px]">
      <div className="flex items-baseline gap-1.5">
        <span className="font-mono text-sm sm:text-base font-semibold tabular-nums text-slate-900">
          {eta.label}
        </span>
        <span className="font-mono text-[11px] tabular-nums text-slate-400">
          {deck.short}
        </span>
      </div>
      <div className="flex items-center gap-1.5 mt-0.5">
        <LoadBars load={slot.Load} />
        <span className={`text-[11px] font-medium ${load.textClass}`}>
          {load.label}
        </span>
        <span className="sr-only">{rankLabel}</span>
      </div>
    </div>
  );
}

export function ArrivalBoard({
  busStopCode,
  busStop,
  arrivalData,
  errorMessage,
  isLoading,
  nowMs,
  countdownSec,
  isAutoRefresh,
  isFavorite,
  nickname,
  onToggleFavorite,
  onToggleAutoRefresh,
  onSimulateUnknownStop,
  onBrowseDirectory,
  onOpenApiSetup,
}: ArrivalBoardProps) {
  const [serviceFilterText, setServiceFilterText] = useState('');
  const [activeFilter, setActiveFilter] = useState<ServiceFilter>('all');
  const [expandedService, setExpandedService] = useState<string | null>(null);

  const filteredServices = useMemo<BusServiceArrival[]>(() => {
    if (!arrivalData) return [];

    return arrivalData.Services.filter((svc) => {
      const destLabel = (svc.NextBus.DestinationName || '').toLowerCase();
      if (
        serviceFilterText.trim() &&
        !svc.ServiceNo.toLowerCase().includes(serviceFilterText.trim().toLowerCase()) &&
        !destLabel.includes(serviceFilterText.trim().toLowerCase())
      ) {
        return false;
      }

      if (activeFilter === 'dd') {
        return svc.NextBus.Type === 'DD' || svc.NextBus2.Type === 'DD';
      }

      if (activeFilter === 'wab') {
        return svc.NextBus.Feature === 'WAB';
      }

      return true;
    });
  }, [arrivalData, serviceFilterText, activeFilter]);

  // Error state from live API
  if (!isLoading && errorMessage && !arrivalData) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl p-8 sm:p-10 text-center space-y-4">
        <div className="font-mono text-lg font-bold text-slate-900 bg-slate-100 border border-slate-200 inline-block px-3.5 py-1.5 rounded-lg">
          {busStopCode}
        </div>
        <div className="max-w-lg mx-auto space-y-1.5">
          <h2 className="font-display text-xl font-bold text-slate-900">
            Unable to load arrival times
          </h2>
          <p className="text-sm text-red-700">{errorMessage}</p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={onOpenApiSetup}
            className="px-4 py-2.5 min-h-[44px] text-sm font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors"
          >
            Check API Setup
          </button>
          <button
            type="button"
            onClick={onBrowseDirectory}
            className="px-4 py-2.5 min-h-[44px] text-sm font-semibold text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
          >
            Browse Included Stops
          </button>
        </div>
      </div>
    );
  }

  // Unknown bus stop code state (when neither live API nor local catalog has it)
  if (!isLoading && !busStop && !arrivalData) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl p-8 sm:p-10 text-center space-y-4">
        <div className="font-mono text-lg font-bold text-slate-900 bg-slate-100 border border-slate-200 inline-block px-3.5 py-1.5 rounded-lg">
          {busStopCode}
        </div>
        <div className="max-w-lg mx-auto space-y-1.5">
          <h2 className="font-display text-xl font-bold text-slate-900">
            Stop {busStopCode} is not in the local preview catalog
          </h2>
          <p className="text-sm text-slate-600">
            Add your LTA_ACCOUNT_KEY on the server to pull live DataMall v3 arrivals for all 5,000+ Singapore bus stops, or simulate this stop locally.
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => onSimulateUnknownStop(busStopCode)}
            className="px-4 py-2.5 min-h-[44px] text-sm font-semibold text-white bg-red-600 hover:bg-red-700 rounded-lg transition-colors"
          >
            Simulate Preview for {busStopCode}
          </button>
          <button
            type="button"
            onClick={onBrowseDirectory}
            className="px-4 py-2.5 min-h-[44px] text-sm font-semibold text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
          >
            Browse Included Stops
          </button>
        </div>
      </div>
    );
  }

  return (
    <section aria-label="Bus arrival board" className="bg-white border border-slate-200 rounded-xl overflow-hidden">
      {/* Active Stop Header */}
      <div className="p-5 sm:p-6 border-b border-slate-200 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="space-y-1.5 min-w-0">
            <div className="flex flex-wrap items-center gap-3">
              <span className="font-mono text-base sm:text-lg font-bold tabular-nums text-white bg-slate-900 px-3 py-1 rounded-lg">
                {busStopCode}
              </span>
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight text-balance">
                {nickname || busStop?.Description || `Bus Stop ${busStopCode}`}
              </h1>
            </div>

            {busStop ? (
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-slate-500">
                {nickname && (
                  <>
                    <span className="text-slate-700 font-medium">{busStop.Description}</span>
                    <span aria-hidden="true">·</span>
                  </>
                )}
                <span>{busStop.RoadName}</span>
                <span aria-hidden="true">·</span>
                <span>{busStop.Region}</span>
                {busStop.NearbyMrt && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>Near {busStop.NearbyMrt}</span>
                  </>
                )}
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">
                  {arrivalData?.Services.length ?? busStop.Services.length} services
                </span>
              </div>
            ) : (
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-slate-500">
                <span>Singapore Bus Stop {busStopCode}</span>
                {arrivalData && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{arrivalData.Services.length} services</span>
                  </>
                )}
              </div>
            )}

            {arrivalData?.source === 'live' ? (
              <p className="text-xs font-medium text-emerald-700">
                Live LTA DataMall v3 feed
              </p>
            ) : arrivalData?.notice ? (
              <p className="text-xs text-slate-500">
                {arrivalData.notice}{' '}
                <button
                  type="button"
                  onClick={onOpenApiSetup}
                  className="font-semibold text-red-600 hover:text-red-700 underline underline-offset-2"
                >
                  Open API Setup
                </button>
              </p>
            ) : null}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onToggleFavorite(busStopCode)}
              className={`inline-flex items-center gap-2 px-4 py-2 min-h-[44px] text-sm font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                isFavorite
                  ? 'bg-amber-50 text-amber-900 border-amber-300 hover:bg-amber-100'
                  : 'bg-white text-slate-800 border-slate-300 hover:bg-slate-50'
              }`}
            >
              <Star
                className={`w-4 h-4 ${
                  isFavorite ? 'fill-amber-400 text-amber-500' : 'text-slate-500'
                }`}
                aria-hidden="true"
              />
              <span>{isFavorite ? 'Saved' : 'Save Stop'}</span>
            </button>
          </div>
        </div>

        {/* Filter & Live Refresh Controls */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pt-1">
          <div className="flex flex-col sm:flex-row sm:items-center gap-3">
            {/* Filter services within stop */}
            <div className="relative">
              <Search
                className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="text"
                value={serviceFilterText}
                onChange={(e) => setServiceFilterText(e.target.value)}
                placeholder="Filter service (e.g. 190)"
                aria-label="Filter bus service at this stop"
                className="w-full sm:w-48 h-10 pl-9 pr-3 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:border-slate-900"
              />
            </div>

            {/* Segmented Filter Control */}
            <div
              role="group"
              aria-label="Bus feature filter"
              className="inline-flex items-center p-1 bg-slate-100 rounded-lg self-start"
            >
              {(
                [
                  { id: 'all', label: 'All Services' },
                  { id: 'dd', label: 'Double Deck' },
                  { id: 'wab', label: 'Wheelchair' },
                ] as { id: ServiceFilter; label: string }[]
              ).map((tab) => {
                const active = activeFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveFilter(tab.id)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Live countdown & pause toggle */}
          <div className="flex items-center justify-between sm:justify-end gap-3 text-xs text-slate-500">
            <span className="font-mono tabular-nums">
              {isAutoRefresh ? `Updates in ${countdownSec}s` : 'Auto-refresh paused'}
            </span>
            <button
              type="button"
              onClick={onToggleAutoRefresh}
              aria-label={isAutoRefresh ? 'Pause auto-refresh' : 'Resume auto-refresh'}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 min-h-[34px] text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors whitespace-nowrap shrink-0"
            >
              {isAutoRefresh ? (
                <>
                  <Pause className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Pause</span>
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Resume</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Column Headers (Desktop) */}
      <div className="hidden md:grid grid-cols-12 gap-4 px-6 py-2.5 bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-500">
        <div className="col-span-4">Service & Destination</div>
        <div className="col-span-3">Next Bus</div>
        <div className="col-span-2">2nd Bus</div>
        <div className="col-span-2">3rd Bus</div>
        <div className="col-span-1 text-right">Details</div>
      </div>

      {/* Arrival Rows */}
      {isLoading ? (
        <div className="divide-y divide-slate-100" aria-busy="true">
          {Array.from({ length: 6 }).map((_, index) => (
            <div
              key={index}
              className="px-5 sm:px-6 py-4 h-[78px] flex items-center justify-between gap-4 animate-pulse"
            >
              <div className="flex items-center gap-4">
                <div className="w-16 h-10 bg-slate-200 rounded-lg" />
                <div className="space-y-2">
                  <div className="w-32 h-4 bg-slate-200 rounded" />
                  <div className="w-20 h-3 bg-slate-100 rounded" />
                </div>
              </div>
              <div className="flex items-center gap-8">
                <div className="w-16 h-8 bg-slate-200 rounded" />
                <div className="hidden sm:block w-14 h-8 bg-slate-100 rounded" />
                <div className="hidden md:block w-14 h-8 bg-slate-100 rounded" />
              </div>
            </div>
          ))}
        </div>
      ) : filteredServices.length === 0 ? (
        <div className="p-8 text-center space-y-2">
          <p className="text-sm font-medium text-slate-800">
            No bus services match your filter at stop {busStopCode}.
          </p>
          <button
            type="button"
            onClick={() => {
              setServiceFilterText('');
              setActiveFilter('all');
            }}
            className="text-xs font-semibold text-red-600 hover:text-red-700 underline underline-offset-2"
          >
            Reset service filters
          </button>
        </div>
      ) : (
        <ul className="divide-y divide-slate-200">
          {filteredServices.map((svc) => {
            const nextEta = formatMinutesUntil(svc.NextBus.EstimatedArrival, nowMs);
            const nextLoad = getLoadDisplay(svc.NextBus.Load);
            const nextDeck = getBusTypeLabel(svc.NextBus.Type);
            const isExpanded = expandedService === svc.ServiceNo;

            return (
              <li key={svc.ServiceNo} className="transition-colors hover:bg-slate-50/70">
                <button
                  type="button"
                  onClick={() =>
                    setExpandedService(isExpanded ? null : svc.ServiceNo)
                  }
                  aria-expanded={isExpanded}
                  className="w-full text-left px-5 sm:px-6 py-4 grid grid-cols-1 md:grid-cols-12 gap-4 items-center focus-visible:outline-none focus-visible:bg-slate-50"
                >
                  {/* Service No + Destination */}
                  <div className="md:col-span-4 flex items-center justify-between md:justify-start gap-3.5 min-w-0">
                    <div className="flex items-center gap-3.5 min-w-0">
                      <span className="font-mono text-lg sm:text-xl font-bold tabular-nums text-slate-950 bg-slate-100 border border-slate-200 min-w-[68px] text-center px-2.5 py-2 rounded-lg shrink-0">
                        {svc.ServiceNo}
                      </span>
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-slate-900 truncate">
                          To {svc.NextBus.DestinationName}
                        </div>
                        <div className="text-xs text-slate-500 mt-0.5 flex items-center gap-1.5">
                          <span>{svc.Operator}</span>
                          {svc.NextBus.Feature === 'WAB' && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="inline-flex items-center gap-1 text-slate-600">
                                <Accessibility className="w-3.5 h-3.5" aria-hidden="true" />
                                <span>WAB</span>
                              </span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>

                    <span className="md:hidden text-slate-400">
                      {isExpanded ? (
                        <ChevronUp className="w-4 h-4" />
                      ) : (
                        <ChevronDown className="w-4 h-4" />
                      )}
                    </span>
                  </div>

                  {/* Arrival Slots Grid (Responsive: 3 columns on mobile, 3-2-2 col alignment on desktop) */}
                  <div className="md:col-span-7 grid grid-cols-3 md:grid-cols-7 gap-3 md:gap-4 items-center pt-1 md:pt-0 border-t border-slate-100 md:border-t-0">
                    {/* 1st Bus */}
                    <div className="md:col-span-3 flex flex-col justify-center">
                      {nextEta.isEmpty ? (
                        <>
                          <span className="font-mono text-base font-semibold tabular-nums text-slate-400">
                            —
                          </span>
                          <span className="text-xs text-slate-400 mt-0.5">No est.</span>
                        </>
                      ) : (
                        <>
                          <div className="flex items-baseline gap-2">
                            <span
                              className={`font-mono text-xl sm:text-2xl font-bold tabular-nums ${
                                nextEta.isArriving ? 'text-red-600' : 'text-slate-950'
                              }`}
                            >
                              {nextEta.label}
                            </span>
                            <span className="font-mono text-xs tabular-nums text-slate-400">
                              {formatClockTime(svc.NextBus.EstimatedArrival)}
                            </span>
                          </div>
                          <div className="flex items-center gap-1.5 mt-0.5">
                            <LoadBars load={svc.NextBus.Load} />
                            <span className={`text-xs font-semibold ${nextLoad.textClass}`}>
                              {nextLoad.label}
                            </span>
                            <span aria-hidden="true" className="text-slate-300">·</span>
                            <span className="font-mono text-xs text-slate-600">
                              {nextDeck.short}
                            </span>
                          </div>
                        </>
                      )}
                    </div>

                    {/* 2nd Bus */}
                    <div className="md:col-span-2">
                      <SecondaryArrivalSlot
                        slot={svc.NextBus2}
                        nowMs={nowMs}
                        rankLabel="2nd bus"
                      />
                    </div>

                    {/* 3rd Bus */}
                    <div className="md:col-span-2">
                      <SecondaryArrivalSlot
                        slot={svc.NextBus3}
                        nowMs={nowMs}
                        rankLabel="3rd bus"
                      />
                    </div>
                  </div>

                  {/* Desktop Expand Affordance */}
                  <div className="hidden md:flex md:col-span-1 justify-end text-slate-400">
                    {isExpanded ? (
                      <ChevronUp className="w-4 h-4" />
                    ) : (
                      <ChevronDown className="w-4 h-4" />
                    )}
                  </div>
                </button>

                {/* Expanded Route & Fleet Details */}
                {isExpanded && (
                  <div className="px-5 sm:px-6 pb-4 pt-1 bg-slate-50/70 border-t border-slate-100">
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-3 text-xs">
                      <div>
                        <div className="text-slate-500">Operator</div>
                        <div className="font-semibold text-slate-900 mt-0.5">
                          {getOperatorName(svc.Operator)} ({svc.Operator})
                        </div>
                      </div>
                      <div>
                        <div className="text-slate-500">Next Bus Fleet</div>
                        <div className="font-semibold text-slate-900 mt-0.5">
                          {nextDeck.full} ({nextDeck.short})
                        </div>
                      </div>
                      <div>
                        <div className="text-slate-500">Accessibility</div>
                        <div className="font-semibold text-slate-900 mt-0.5">
                          {svc.NextBus.Feature === 'WAB'
                            ? 'Wheelchair Accessible'
                            : 'Standard Boarding'}
                        </div>
                      </div>
                      <div>
                        <div className="text-slate-500">Scheduled Arrival</div>
                        <div className="font-mono font-semibold tabular-nums text-slate-900 mt-0.5">
                          {formatClockTime(svc.NextBus.EstimatedArrival)} /{' '}
                          {formatClockTime(svc.NextBus2.EstimatedArrival)} /{' '}
                          {formatClockTime(svc.NextBus3.EstimatedArrival)}
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
