import { Award, BookOpen, Briefcase, Compass, MapPin } from 'lucide-react';

export type AppTab = 'home' | 'study' | 'quiz' | 'campus' | 'survival' | 'hub' | 'progress';

interface BottomNavProps {
  activeTab: AppTab;
  onChangeTab: (tab: AppTab) => void;
}

export function BottomNav({ activeTab, onChangeTab }: BottomNavProps) {
  const items: Array<{
    id: AppTab;
    label: string;
    labelTh: string;
    Icon: typeof Compass;
    matches?: AppTab[];
  }> = [
    { id: 'home', label: '情境', labelTh: 'สถานการณ์', Icon: Compass },
    { id: 'study', label: '練習', labelTh: 'ฝึกพูด', Icon: BookOpen, matches: ['quiz'] },
    { id: 'campus', label: '校園', labelTh: 'แผนที่', Icon: MapPin },
    { id: 'hub', label: '百寶箱', labelTh: 'คู่มือไต้หวัน', Icon: Briefcase, matches: ['survival'] },
    { id: 'progress', label: '進度', labelTh: 'ความก้าวหน้า', Icon: Award },
  ];

  return (
    <nav
      aria-label="主要導覽"
      className="shrink-0 z-30 border-t border-[#E4DFD4] bg-white/95 backdrop-blur-md pb-safe md:pb-1"
    >
      <div className="grid grid-cols-5 h-[56px]">
        {items.map(({ id, label, labelTh, Icon, matches }) => {
          const active = activeTab === id || Boolean(matches?.includes(activeTab));
          return (
            <button
              key={id}
              type="button"
              onClick={() => onChangeTab(id)}
              aria-current={active ? 'page' : undefined}
              className={`flex flex-col items-center justify-center gap-0.5 min-h-[44px] transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#0F5C5C] ${
                active ? 'text-[#0F5C5C]' : 'text-[#78716C] hover:text-[#1C1917]'
              }`}
            >
              <Icon className="w-5 h-5" strokeWidth={active ? 2.4 : 1.8} aria-hidden="true" />
              <span className="text-[11px] font-semibold leading-none">
                {label}
                <span className="sr-only"> {labelTh}</span>
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
