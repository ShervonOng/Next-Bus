import { ArrowRight, Search, Star, X } from 'lucide-react';
import React, { useEffect, useRef, useState } from 'react';
import { searchBusStops } from '../services/busApi';
import { BusStop } from '../types/bus';

interface StopSearchBarProps {
  currentStopCode: string;
  favoriteCodes: Set<string>;
  onSelectStop: (busStopCode: string) => void;
  onToggleFavorite: (busStopCode: string) => void;
}

const QUICK_ACCESS_STOPS = [
  { code: '09048', label: '09048 · Lucky Plaza' },
  { code: '01012', label: '01012 · Victoria St' },
  { code: '14141', label: '14141 · VivoCity' },
  { code: '28009', label: '28009 · Jurong East Int' },
  { code: '75009', label: '75009 · Tampines Int' },
];

export function StopSearchBar({
  currentStopCode,
  favoriteCodes,
  onSelectStop,
  onToggleFavorite,
}: StopSearchBarProps) {
  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const trimmedQuery = query.trim();
  const isFiveDigitCode = /^\d{5}$/.test(trimmedQuery);
  const matches: BusStop[] = trimmedQuery ? searchBusStops(trimmedQuery).slice(0, 8) : [];

  useEffect(() => {
    setHighlightedIndex(0);
  }, [trimmedQuery]);

  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!trimmedQuery) return;

    if (isFiveDigitCode) {
      onSelectStop(trimmedQuery);
      setIsOpen(false);
      inputRef.current?.blur();
      return;
    }

    if (matches.length > 0) {
      const chosen = matches[highlightedIndex] ?? matches[0];
      onSelectStop(chosen.BusStopCode);
      setIsOpen(false);
      setQuery('');
      inputRef.current?.blur();
    }
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (!isOpen && (event.key === 'ArrowDown' || event.key === 'ArrowUp')) {
      setIsOpen(true);
      return;
    }

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      if (matches.length > 0) {
        setHighlightedIndex((prev) => (prev + 1) % matches.length);
      }
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      if (matches.length > 0) {
        setHighlightedIndex((prev) => (prev - 1 + matches.length) % matches.length);
      }
    } else if (event.key === 'Escape') {
      setIsOpen(false);
    }
  };

  const handleChooseStop = (code: string) => {
    onSelectStop(code);
    setQuery('');
    setIsOpen(false);
  };

  return (
    <section aria-label="Bus stop search" className="space-y-3">
      <div ref={containerRef} className="relative">
        <form onSubmit={handleSubmit} className="relative flex items-center">
          <Search
            className="w-5 h-5 text-slate-400 absolute left-4 pointer-events-none"
            aria-hidden="true"
          />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onFocus={() => setIsOpen(true)}
            onChange={(e) => {
              setQuery(e.target.value);
              setIsOpen(true);
            }}
            onKeyDown={handleKeyDown}
            placeholder="Enter 5-digit bus stop code (e.g. 09048) or search road, stop, or service"
            aria-label="Search by 5-digit bus stop code, stop name, road name, or service number"
            aria-expanded={isOpen && (matches.length > 0 || isFiveDigitCode)}
            aria-autocomplete="list"
            className="w-full h-13 pl-12 pr-28 sm:pr-32 bg-white border border-slate-300 rounded-xl text-sm sm:text-base text-slate-900 placeholder:text-slate-400 shadow-xs focus:outline-none focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 transition-all"
          />

          <div className="absolute right-2 flex items-center gap-1">
            {query.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  inputRef.current?.focus();
                }}
                aria-label="Clear search"
                className="min-h-[38px] min-w-[38px] flex items-center justify-center text-slate-400 hover:text-slate-700 rounded-lg transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            )}
            <button
              type="submit"
              disabled={!trimmedQuery}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[38px] text-xs font-semibold text-white bg-red-600 hover:bg-red-700 disabled:bg-slate-200 disabled:text-slate-400 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <span>Lookup</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </form>

        {/* Instant Typeahead Dropdown */}
        {isOpen && trimmedQuery.length > 0 && (
          <div
            role="listbox"
            className="absolute left-0 right-0 mt-2 bg-white border border-slate-200 rounded-xl shadow-lg overflow-hidden z-30"
          >
            {matches.length > 0 ? (
              <ul className="divide-y divide-slate-100 max-h-80 overflow-y-auto">
                {matches.map((stop, index) => {
                  const isFav = favoriteCodes.has(stop.BusStopCode);
                  const isHighlighted = index === highlightedIndex;
                  return (
                    <li
                      key={stop.BusStopCode}
                      role="option"
                      aria-selected={isHighlighted}
                      className={`flex items-center justify-between gap-3 px-4 py-2.5 transition-colors ${
                        isHighlighted ? 'bg-slate-50' : 'hover:bg-slate-50'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => handleChooseStop(stop.BusStopCode)}
                        className="flex-1 min-w-0 flex items-center gap-3.5 text-left min-h-[44px]"
                      >
                        <span className="font-mono text-sm font-semibold tabular-nums text-slate-900 bg-slate-100 border border-slate-200 px-2.5 py-1 rounded-md shrink-0">
                          {stop.BusStopCode}
                        </span>
                        <div className="min-w-0">
                          <div className="text-sm font-semibold text-slate-900 truncate">
                            {stop.Description}
                          </div>
                          <div className="text-xs text-slate-500 truncate">
                            {stop.RoadName}
                            <span aria-hidden="true"> · </span>
                            {stop.Region}
                            <span aria-hidden="true"> · </span>
                            {stop.Services.length} services
                          </div>
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleFavorite(stop.BusStopCode);
                        }}
                        aria-label={
                          isFav
                            ? `Remove ${stop.Description} from favorites`
                            : `Save ${stop.Description} to favorites`
                        }
                        className={`min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg transition-colors shrink-0 ${
                          isFav
                            ? 'text-amber-500 hover:bg-amber-50'
                            : 'text-slate-400 hover:text-slate-700 hover:bg-slate-100'
                        }`}
                      >
                        <Star
                          className={`w-4 h-4 ${isFav ? 'fill-amber-400' : ''}`}
                        />
                      </button>
                    </li>
                  );
                })}
              </ul>
            ) : isFiveDigitCode ? (
              <div className="p-4 flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-medium text-slate-900">
                    Look up stop code <span className="font-mono font-semibold">{trimmedQuery}</span>
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Press Enter or click Lookup to check stop {trimmedQuery}.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleChooseStop(trimmedQuery)}
                  className="px-3.5 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg whitespace-nowrap shrink-0"
                >
                  Open {trimmedQuery}
                </button>
              </div>
            ) : (
              <div className="p-4 text-sm text-slate-500">
                No matching stops found for "{trimmedQuery}". Try a 5-digit code (e.g.{' '}
                <button
                  type="button"
                  onClick={() => handleChooseStop('09048')}
                  className="font-mono font-semibold text-slate-900 underline underline-offset-2"
                >
                  09048
                </button>
                ) or an interchange name.
              </div>
            )}
          </div>
        )}
      </div>

      {/* Quick-access Singapore transit stops */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-medium text-slate-500 mr-1">Quick Stops:</span>
        {QUICK_ACCESS_STOPS.map((item) => {
          const isActive = currentStopCode === item.code;
          return (
            <button
              key={item.code}
              type="button"
              onClick={() => onSelectStop(item.code)}
              className={`px-2.5 py-1.5 min-h-[34px] text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                isActive
                  ? 'bg-slate-900 text-white border-slate-900'
                  : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300 hover:bg-slate-50'
              }`}
            >
              <span className="font-mono tabular-nums">{item.label.slice(0, 5)}</span>
              <span>{item.label.slice(5)}</span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
