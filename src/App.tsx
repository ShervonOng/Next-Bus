import { useCallback, useEffect, useMemo, useState } from 'react';
import { ApiSetupView } from './components/ApiSetupView';
import { ArrivalBoard } from './components/ArrivalBoard';
import { DirectoryView } from './components/DirectoryView';
import { FavoritesPanel } from './components/FavoritesPanel';
import { Header } from './components/Header';
import { MobileBottomNav } from './components/MobileBottomNav';
import { StopSearchBar } from './components/StopSearchBar';
import { DEFAULT_FAVORITE_CODES } from './data/singaporeBusData';
import {
  createPreviewStopForCode,
  fetchBusArrivals,
  getBusStopByCode,
} from './services/busApi';
import {
  ActiveView,
  BusArrivalResponse,
  FavoriteStopItem,
} from './types/bus';

const FAVORITES_STORAGE_KEY = 'nextbus_sg_favorites_v1';
const RECENT_STORAGE_KEY = 'nextbus_sg_recent_v1';
const ACTIVE_STOP_STORAGE_KEY = 'nextbus_sg_active_stop_v1';
const REFRESH_INTERVAL_SEC = 20;

function loadInitialFavorites(): FavoriteStopItem[] {
  try {
    const raw = localStorage.getItem(FAVORITES_STORAGE_KEY);
    if (raw !== null) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // Ignore storage read errors
  }
  return DEFAULT_FAVORITE_CODES.map((code, index) => ({
    busStopCode: code,
    addedAt: Date.now() - index * 1000,
  }));
}

function loadInitialRecent(): string[] {
  try {
    const raw = localStorage.getItem(RECENT_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // Ignore storage read errors
  }
  return ['09048', '01012', '14141'];
}

function loadInitialStopCode(): string {
  try {
    const saved = localStorage.getItem(ACTIVE_STOP_STORAGE_KEY);
    if (saved && /^\d{5}$/.test(saved)) return saved;
  } catch {
    // Ignore storage read errors
  }
  return '09048';
}

export default function App() {
  const [activeView, setActiveView] = useState<ActiveView>('arrivals');
  const [currentStopCode, setCurrentStopCode] = useState<string>(loadInitialStopCode);
  const [favorites, setFavorites] = useState<FavoriteStopItem[]>(loadInitialFavorites);
  const [recentCodes, setRecentCodes] = useState<string[]>(loadInitialRecent);

  const [arrivalData, setArrivalData] = useState<BusArrivalResponse | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [isAutoRefresh, setIsAutoRefresh] = useState<boolean>(true);
  const [countdownSec, setCountdownSec] = useState<number>(REFRESH_INTERVAL_SEC);
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [, setCatalogVersion] = useState(0);

  // Persist favorites, recent stops, and active stop
  useEffect(() => {
    try {
      localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(favorites));
    } catch {
      // Ignore storage write errors
    }
  }, [favorites]);

  useEffect(() => {
    try {
      localStorage.setItem(RECENT_STORAGE_KEY, JSON.stringify(recentCodes));
    } catch {
      // Ignore storage write errors
    }
  }, [recentCodes]);

  useEffect(() => {
    try {
      localStorage.setItem(ACTIVE_STOP_STORAGE_KEY, currentStopCode);
    } catch {
      // Ignore storage write errors
    }
  }, [currentStopCode]);

  const loadArrivals = useCallback(
    async (stopCode: string, background = false) => {
      if (background) {
        setIsRefreshing(true);
      } else {
        setIsLoading(true);
      }

      setErrorMessage(null);
      try {
        const result = await fetchBusArrivals(stopCode);
        setArrivalData(result);
        setNowMs(Date.now());
        setCountdownSec(REFRESH_INTERVAL_SEC);
      } catch (err) {
        setArrivalData(null);
        setErrorMessage(
          err instanceof Error ? err.message : 'Unable to fetch bus arrival data.'
        );
      } finally {
        setIsLoading(false);
        setIsRefreshing(false);
      }
    },
    []
  );

  // Initial load & stop change
  useEffect(() => {
    loadArrivals(currentStopCode, false);
  }, [currentStopCode, loadArrivals]);

  // 1-second tick for crisp countdown accuracy and auto-refresh trigger
  useEffect(() => {
    const timer = window.setInterval(() => {
      setNowMs(Date.now());
      if (!isAutoRefresh) return;

      setCountdownSec((prev) => {
        if (prev <= 1) {
          loadArrivals(currentStopCode, true);
          return REFRESH_INTERVAL_SEC;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [currentStopCode, isAutoRefresh, loadArrivals]);

  const favoriteCodes = useMemo(
    () => new Set(favorites.map((item) => item.busStopCode)),
    [favorites]
  );

  const activeFavoriteItem = useMemo(
    () => favorites.find((item) => item.busStopCode === currentStopCode),
    [favorites, currentStopCode]
  );

  const currentStop = getBusStopByCode(currentStopCode);

  const handleSelectStop = useCallback((code: string) => {
    const normalized = code.trim();
    if (!normalized) return;

    setCurrentStopCode(normalized);
    setActiveView('arrivals');
    setRecentCodes((prev) => [
      normalized,
      ...prev.filter((item) => item !== normalized),
    ].slice(0, 8));
  }, []);

  const handleToggleFavorite = useCallback((code: string) => {
    setFavorites((prev) => {
      const exists = prev.some((item) => item.busStopCode === code);
      if (exists) {
        return prev.filter((item) => item.busStopCode !== code);
      }
      return [{ busStopCode: code, addedAt: Date.now() }, ...prev];
    });
  }, []);

  const handleRemoveFavorite = useCallback((code: string) => {
    setFavorites((prev) => prev.filter((item) => item.busStopCode !== code));
  }, []);

  const handleUpdateNickname = useCallback((code: string, nickname: string) => {
    setFavorites((prev) =>
      prev.map((item) =>
        item.busStopCode === code
          ? { ...item, nickname: nickname || undefined }
          : item
      )
    );
  }, []);

  const handleMoveFavorite = useCallback((code: string, direction: 'up' | 'down') => {
    setFavorites((prev) => {
      const index = prev.findIndex((item) => item.busStopCode === code);
      if (index === -1) return prev;
      const targetIndex = direction === 'up' ? index - 1 : index + 1;
      if (targetIndex < 0 || targetIndex >= prev.length) return prev;
      const copy = [...prev];
      const [moved] = copy.splice(index, 1);
      copy.splice(targetIndex, 0, moved);
      return copy;
    });
  }, []);

  const handleSimulateUnknownStop = useCallback(
    (code: string) => {
      createPreviewStopForCode(code);
      setCatalogVersion((v) => v + 1);
      loadArrivals(code, false);
    },
    [loadArrivals]
  );

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 pb-16 md:pb-0">
      <Header
        activeView={activeView}
        onNavigate={setActiveView}
        onRefresh={() => loadArrivals(currentStopCode, true)}
        isRefreshing={isRefreshing}
      />

      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
        {activeView === 'arrivals' && (
          <>
            <StopSearchBar
              currentStopCode={currentStopCode}
              favoriteCodes={favoriteCodes}
              onSelectStop={handleSelectStop}
              onToggleFavorite={handleToggleFavorite}
            />

            <div className="flex flex-col lg:flex-row items-start gap-6">
              {/* Desktop Left Sidebar: Favorites & Recent */}
              <div className="w-full lg:w-80 xl:w-96 shrink-0 order-2 lg:order-1">
                <FavoritesPanel
                  variant="sidebar"
                  favorites={favorites}
                  recentCodes={recentCodes}
                  currentStopCode={currentStopCode}
                  onSelectStop={handleSelectStop}
                  onRemoveFavorite={handleRemoveFavorite}
                  onUpdateNickname={handleUpdateNickname}
                  onMoveFavorite={handleMoveFavorite}
                  onBrowseDirectory={() => setActiveView('directory')}
                />
              </div>

              {/* Primary Arrival Board */}
              <div className="w-full flex-1 min-w-0 order-1 lg:order-2">
                <ArrivalBoard
                  busStopCode={currentStopCode}
                  busStop={currentStop}
                  arrivalData={arrivalData}
                  errorMessage={errorMessage}
                  isLoading={isLoading}
                  nowMs={nowMs}
                  countdownSec={countdownSec}
                  isAutoRefresh={isAutoRefresh}
                  isFavorite={favoriteCodes.has(currentStopCode)}
                  nickname={activeFavoriteItem?.nickname}
                  onToggleFavorite={handleToggleFavorite}
                  onToggleAutoRefresh={() => setIsAutoRefresh((prev) => !prev)}
                  onSimulateUnknownStop={handleSimulateUnknownStop}
                  onBrowseDirectory={() => setActiveView('directory')}
                  onOpenApiSetup={() => setActiveView('api-guide')}
                />
              </div>
            </div>
          </>
        )}

        {activeView === 'favorites' && (
          <FavoritesPanel
            variant="full"
            favorites={favorites}
            recentCodes={recentCodes}
            currentStopCode={currentStopCode}
            onSelectStop={handleSelectStop}
            onRemoveFavorite={handleRemoveFavorite}
            onUpdateNickname={handleUpdateNickname}
            onMoveFavorite={handleMoveFavorite}
            onBrowseDirectory={() => setActiveView('directory')}
          />
        )}

        {activeView === 'directory' && (
          <DirectoryView
            favoriteCodes={favoriteCodes}
            onSelectStop={handleSelectStop}
            onToggleFavorite={handleToggleFavorite}
          />
        )}

        {activeView === 'api-guide' && <ApiSetupView />}
      </main>

      {/* Quiet, purposeful commuter legend footer */}
      <footer className="border-t border-slate-200 bg-white mt-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-slate-500">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="font-medium text-slate-700">NextBus SG</span>
            <span aria-hidden="true">·</span>
            <span>Load: Seats / Standing / Limited</span>
            <span aria-hidden="true">·</span>
            <span>Deck: SD Single / DD Double / BD Bendy</span>
          </div>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setActiveView('api-guide')}
              className="hover:text-slate-900 underline underline-offset-2 transition-colors"
            >
              LTA DataMall API Setup
            </button>
          </div>
        </div>
      </footer>

      <MobileBottomNav
        activeView={activeView}
        onNavigate={setActiveView}
        favoritesCount={favorites.length}
      />
    </div>
  );
}
