import { Clock, Code2, MapPin, Star } from 'lucide-react';
import { ActiveView } from '../types/bus';

interface MobileBottomNavProps {
  activeView: ActiveView;
  onNavigate: (view: ActiveView) => void;
  favoritesCount: number;
}

export function MobileBottomNav({
  activeView,
  onNavigate,
  favoritesCount,
}: MobileBottomNavProps) {
  const tabs: {
    id: ActiveView;
    label: string;
    icon: typeof Clock;
    count?: number;
  }[] = [
    { id: 'arrivals', label: 'Arrivals', icon: Clock },
    { id: 'favorites', label: 'Favorites', icon: Star, count: favoritesCount },
    { id: 'directory', label: 'Directory', icon: MapPin },
    { id: 'api-guide', label: 'API Setup', icon: Code2 },
  ];

  return (
    <nav
      aria-label="Mobile navigation"
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200"
    >
      <div className="grid grid-cols-4 h-14">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeView === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onNavigate(tab.id)}
              className={`flex flex-col items-center justify-center min-h-[44px] transition-colors focus-visible:outline-none focus-visible:bg-slate-100 ${
                isActive ? 'text-red-600' : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              <div className="relative">
                <Icon
                  className={`w-5 h-5 ${isActive ? 'stroke-[2.25]' : 'stroke-[1.75]'}`}
                  aria-hidden="true"
                />
              </div>
              <span className="text-[11px] font-medium tracking-tight mt-0.5 whitespace-nowrap">
                {tab.label}
                {typeof tab.count === 'number' && tab.count > 0 ? ` (${tab.count})` : ''}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
