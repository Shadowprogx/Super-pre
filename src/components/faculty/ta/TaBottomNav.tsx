import { memo } from 'react';
import { motion } from 'motion/react';
import {
  CalendarDays,
  Home,
  Menu,
} from 'lucide-react';

export type TaMainTab =
  | 'home'
  | 'schedule'
  | 'sections'
  | 'students'
  | 'assignments'
  | 'gradebook'
  | 'materials'
  | 'more'
  | 'messages'
  | 'office-hours'
  | 'map'
  | 'cafeteria';

interface TaBottomNavProps {
  activeTab: TaMainTab;
  onSelectTab: (tab: TaMainTab) => void;
  moreBadgeCount?: number;
}

export const TaBottomNav = memo(function TaBottomNav({
  activeTab,
  onSelectTab,
  moreBadgeCount = 0,
}: TaBottomNavProps) {
  const isHighlighted = (slot: 'home' | 'schedule' | 'more') => {
    if (slot === 'home') {
      return (
        activeTab === 'home' ||
        activeTab === 'sections' ||
        activeTab === 'students' ||
        activeTab === 'assignments'
      );
    }
    if (slot === 'schedule') return activeTab === 'schedule';
    return (
      activeTab === 'more' ||
      activeTab === 'gradebook' ||
      activeTab === 'materials' ||
      activeTab === 'messages' ||
      activeTab === 'office-hours' ||
      activeTab === 'map' ||
      activeTab === 'cafeteria'
    );
  };

  const items: Array<{
    key: 'home' | 'schedule' | 'more';
    label: string;
    icon: typeof Home;
    badge?: number;
  }> = [
    { key: 'home', label: 'Home', icon: Home },
    { key: 'schedule', label: 'Schedule', icon: CalendarDays },
    { key: 'more', label: 'More', icon: Menu, badge: moreBadgeCount },
  ];

  return (
    <div className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[430px] z-40 px-3.5 pb-[calc(env(safe-area-inset-bottom)+10px)] pt-1 pointer-events-none">
      <nav
        aria-label="Teaching Assistant navigation"
        className="pointer-events-auto rounded-[22px] p-1.5 backdrop-blur-xl"
        style={{
          backgroundColor: 'var(--ta-nav-bg)',
          border: '1px solid var(--ta-nav-border)',
          boxShadow: 'var(--nav-shadow)',
        }}
      >
        <div className="grid grid-cols-3 items-center gap-1">
          {items.map((item) => {
            const Icon = item.icon;
            const active = isHighlighted(item.key);
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => onSelectTab(item.key)}
                className="relative min-h-[46px] flex flex-col items-center justify-center gap-0.5 cursor-pointer transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--border-tan)] rounded-[16px]"
                style={{
                  color: active ? 'var(--ta-nav-active)' : 'var(--ta-nav-inactive)',
                }}
              >
                {active && (
                  <motion.span
                    layoutId="ta-dock-active"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-[16px]"
                    style={{
                      backgroundColor: 'var(--ta-nav-pill)',
                    }}
                  />
                )}
                <div className="relative z-10 flex items-center justify-center">
                  <Icon className="w-[19px] h-[19px]" strokeWidth={active ? 2.25 : 1.75} />
                  {item.badge !== undefined && item.badge > 0 && (
                    <span
                      className="absolute -top-1.5 -right-2.5 min-w-[15px] h-[15px] px-1 rounded-full text-[9px] font-extrabold flex items-center justify-center tabular-nums shadow-sm"
                      style={{
                        backgroundColor: 'var(--ta-badge-bg)',
                        color: 'var(--ta-badge-text)',
                      }}
                    >
                      {item.badge}
                    </span>
                  )}
                </div>
                <span
                  className={`relative z-10 text-[10px] font-sans leading-none whitespace-nowrap ${
                    active ? 'font-bold' : 'font-semibold'
                  }`}
                >
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
});
