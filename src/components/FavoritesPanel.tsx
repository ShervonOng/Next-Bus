import {
  ArrowDown,
  ArrowUp,
  Check,
  Pencil,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import { useState } from 'react';
import { getBusStopByCode } from '../services/busApi';
import { FavoriteStopItem } from '../types/bus';

interface FavoritesPanelProps {
  variant: 'sidebar' | 'full';
  favorites: FavoriteStopItem[];
  recentCodes: string[];
  currentStopCode: string;
  onSelectStop: (code: string) => void;
  onRemoveFavorite: (code: string) => void;
  onUpdateNickname: (code: string, nickname: string) => void;
  onMoveFavorite: (code: string, direction: 'up' | 'down') => void;
  onBrowseDirectory: () => void;
}

export function FavoritesPanel({
  variant,
  favorites,
  recentCodes,
  currentStopCode,
  onSelectStop,
  onRemoveFavorite,
  onUpdateNickname,
  onMoveFavorite,
  onBrowseDirectory,
}: FavoritesPanelProps) {
  const [editingCode, setEditingCode] = useState<string | null>(null);
  const [draftName, setDraftName] = useState('');

  const startEditing = (item: FavoriteStopItem) => {
    setEditingCode(item.busStopCode);
    setDraftName(item.nickname ?? '');
  };

  const commitEdit = (code: string) => {
    onUpdateNickname(code, draftName.trim());
    setEditingCode(null);
  };

  if (variant === 'sidebar') {
    return (
      <aside className="space-y-6">
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-4 py-3.5 border-b border-slate-200 flex items-center justify-between">
            <h2 className="font-display text-sm font-bold text-slate-900">
              Saved Favorites
            </h2>
            <span className="font-mono text-xs tabular-nums text-slate-500">
              {favorites.length} saved
            </span>
          </div>

          {favorites.length === 0 ? (
            <div className="p-5 text-center space-y-3">
              <p className="text-sm text-slate-600">
                No saved bus stops yet. Star any stop to pin it here for quick morning and evening checks.
              </p>
              <button
                type="button"
                onClick={onBrowseDirectory}
                className="px-3.5 py-2 text-xs font-semibold text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
              >
                Browse Singapore Stops
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-slate-100">
              {favorites.map((item) => {
                const stop = getBusStopByCode(item.busStopCode);
                const isSelected = currentStopCode === item.busStopCode;
                const displayTitle = item.nickname || stop?.Description || `Stop ${item.busStopCode}`;
                const topServices = stop?.Services.slice(0, 4).map((s) => s.serviceNo).join(', ');

                return (
                  <li
                    key={item.busStopCode}
                    className={`group transition-colors ${
                      isSelected ? 'bg-slate-50' : 'hover:bg-slate-50/80'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 px-4 py-3">
                      <button
                        type="button"
                        onClick={() => onSelectStop(item.busStopCode)}
                        className="flex-1 min-w-0 text-left min-h-[44px] flex items-center gap-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600 rounded"
                      >
                        <span
                          className={`font-mono text-xs font-semibold tabular-nums px-2 py-1 rounded border shrink-0 ${
                            isSelected
                              ? 'bg-red-600 text-white border-red-600'
                              : 'bg-slate-100 text-slate-800 border-slate-200'
                          }`}
                        >
                          {item.busStopCode}
                        </span>
                        <div className="min-w-0">
                          <div className="text-sm font-semibold text-slate-900 truncate">
                            {displayTitle}
                          </div>
                          <div className="text-xs text-slate-500 truncate">
                            {item.nickname && stop ? `${stop.Description} · ` : ''}
                            {stop?.RoadName ?? 'Custom Stop'}
                            {topServices ? ` · ${topServices}` : ''}
                          </div>
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => onRemoveFavorite(item.busStopCode)}
                        aria-label={`Remove ${displayTitle} from favorites`}
                        className="min-h-[40px] min-w-[40px] flex items-center justify-center text-amber-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors shrink-0"
                      >
                        <Star className="w-4 h-4 fill-amber-400" />
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Recently Viewed Stops */}
        {recentCodes.length > 0 && (
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between">
              <h2 className="font-display text-sm font-bold text-slate-900">
                Recent Stops
              </h2>
              <span className="text-xs text-slate-500">History</span>
            </div>
            <ul className="divide-y divide-slate-100">
              {recentCodes.slice(0, 5).map((code) => {
                const stop = getBusStopByCode(code);
                const isSelected = currentStopCode === code;
                return (
                  <li key={code}>
                    <button
                      type="button"
                      onClick={() => onSelectStop(code)}
                      className={`w-full px-4 py-2.5 min-h-[44px] flex items-center justify-between gap-3 text-left transition-colors ${
                        isSelected ? 'bg-slate-50' : 'hover:bg-slate-50'
                      }`}
                    >
                      <div className="min-w-0 flex items-center gap-2.5">
                        <span className="font-mono text-xs font-medium tabular-nums text-slate-600">
                          {code}
                        </span>
                        <span className="text-xs font-medium text-slate-800 truncate">
                          {stop?.Description ?? `Stop ${code}`}
                        </span>
                      </div>
                      <span className="text-xs text-slate-400 shrink-0">
                        {stop?.RoadName ?? 'SG'}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </aside>
    );
  }

  // Full-page Favorites Manager view
  return (
    <section aria-label="Manage favorite bus stops" className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            Favorite Bus Stops
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Pin daily stops, add custom labels like Home or Office, and reorder your commute list.
          </p>
        </div>
        <button
          type="button"
          onClick={onBrowseDirectory}
          className="px-4 py-2 min-h-[40px] text-xs font-semibold text-slate-900 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
        >
          Add from Directory
        </button>
      </div>

      {favorites.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center space-y-4">
          <div className="w-12 h-12 rounded-full bg-slate-100 text-slate-500 flex items-center justify-center mx-auto">
            <Star className="w-6 h-6" />
          </div>
          <div className="max-w-md mx-auto space-y-1.5">
            <h2 className="font-display text-lg font-semibold text-slate-900">
              Your favorites list is empty
            </h2>
            <p className="text-sm text-slate-600">
              Search for any 5-digit Singapore bus stop code or browse the directory to save your frequent stops.
            </p>
          </div>
          <button
            type="button"
            onClick={onBrowseDirectory}
            className="px-4 py-2.5 text-sm font-semibold text-white bg-red-600 hover:bg-red-700 rounded-lg transition-colors"
          >
            Browse Bus Stop Directory
          </button>
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-200 overflow-hidden">
          {favorites.map((item, idx) => {
            const stop = getBusStopByCode(item.busStopCode);
            const isEditing = editingCode === item.busStopCode;
            const title = item.nickname || stop?.Description || `Bus Stop ${item.busStopCode}`;

            return (
              <div
                key={item.busStopCode}
                className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50/60 transition-colors"
              >
                <div className="flex items-start sm:items-center gap-4 min-w-0 flex-1">
                  <button
                    type="button"
                    onClick={() => onSelectStop(item.busStopCode)}
                    className="font-mono text-sm font-bold tabular-nums px-3 py-2 bg-slate-900 text-white hover:bg-red-600 rounded-lg transition-colors shrink-0 min-h-[44px]"
                  >
                    {item.busStopCode}
                  </button>

                  <div className="min-w-0 flex-1">
                    {isEditing ? (
                      <div className="flex items-center gap-2 max-w-sm">
                        <input
                          type="text"
                          value={draftName}
                          onChange={(e) => setDraftName(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') commitEdit(item.busStopCode);
                            if (e.key === 'Escape') setEditingCode(null);
                          }}
                          placeholder="e.g. Home, Office, Lunch"
                          autoFocus
                          className="w-full h-9 px-3 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-slate-900"
                        />
                        <button
                          type="button"
                          onClick={() => commitEdit(item.busStopCode)}
                          aria-label="Save nickname"
                          className="min-h-[36px] min-w-[36px] flex items-center justify-center bg-slate-900 text-white rounded-lg"
                        >
                          <Check className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingCode(null)}
                          aria-label="Cancel editing"
                          className="min-h-[36px] min-w-[36px] flex items-center justify-center bg-slate-100 text-slate-600 rounded-lg"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() => onSelectStop(item.busStopCode)}
                          className="text-left group"
                        >
                          <h3 className="text-base font-semibold text-slate-900 group-hover:text-red-600 transition-colors">
                            {title}
                          </h3>
                        </button>
                        <p className="text-xs text-slate-500 mt-0.5">
                          {item.nickname && stop ? `${stop.Description} · ` : ''}
                          {stop?.RoadName ?? 'Simulated Stop'}
                          {stop ? ` · ${stop.Region} · ${stop.Services.length} services` : ''}
                        </p>
                        {stop && (
                          <p className="text-xs font-mono text-slate-600 mt-1.5 truncate">
                            Services: {stop.Services.map((s) => s.serviceNo).join(', ')}
                          </p>
                        )}
                      </>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0 self-end sm:self-center">
                  <button
                    type="button"
                    onClick={() => onMoveFavorite(item.busStopCode, 'up')}
                    disabled={idx === 0}
                    aria-label={`Move ${title} up`}
                    className="min-h-[40px] min-w-[40px] flex items-center justify-center text-slate-500 hover:text-slate-900 hover:bg-slate-100 disabled:opacity-30 rounded-lg transition-colors"
                  >
                    <ArrowUp className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onMoveFavorite(item.busStopCode, 'down')}
                    disabled={idx === favorites.length - 1}
                    aria-label={`Move ${title} down`}
                    className="min-h-[40px] min-w-[40px] flex items-center justify-center text-slate-500 hover:text-slate-900 hover:bg-slate-100 disabled:opacity-30 rounded-lg transition-colors"
                  >
                    <ArrowDown className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => startEditing(item)}
                    aria-label={`Rename ${title}`}
                    className="min-h-[40px] min-w-[40px] flex items-center justify-center text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onRemoveFavorite(item.busStopCode)}
                    aria-label={`Remove ${title} from favorites`}
                    className="min-h-[40px] min-w-[40px] flex items-center justify-center text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onSelectStop(item.busStopCode)}
                    className="ml-1 px-3.5 py-2 min-h-[40px] text-xs font-semibold text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap"
                  >
                    View Arrivals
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
