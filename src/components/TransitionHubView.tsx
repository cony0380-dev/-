import { useState } from 'react';
import {
  AlertOctagon,
  Bus,
  CalendarClock,
  CreditCard,
  Headphones,
  HeartHandshake,
  Shield,
  Smartphone,
} from 'lucide-react';
import type { UserTransitionSettings } from '../data/transitionGuide';
import { AdminModule } from './transition/AdminModule';
import { TransitModule } from './transition/TransitModule';
import { DietLifeModule } from './transition/DietLifeModule';
import { SocialMoodModule } from './transition/SocialMoodModule';
import { AppEcoModule } from './transition/AppEcoModule';

type HubSection = 'admin' | 'transit' | 'diet' | 'social' | 'apps';

interface TransitionHubViewProps {
  settings: UserTransitionSettings;
  onUpdateEntryDate: (date: string) => void;
  onToggleChecklist: (id: string) => void;
  onTogglePacking: (id: string) => void;
  onToggleIcebreaker: (id: string) => void;
  onLogMood: (date: string, score: 1 | 2 | 3 | 4 | 5) => void;
  onOpenCampusMap: () => void;
  onOpenSurvivalCards: () => void;
  onOpenQuiz: () => void;
  onOpenSos: () => void;
}

const SECTIONS: Array<{
  id: HubSection;
  label: string;
  labelTh: string;
  Icon: typeof CalendarClock;
}> = [
  { id: 'admin', label: '行政倒數', labelTh: 'เอกสาร', Icon: CalendarClock },
  { id: 'transit', label: '機場交通', labelTh: 'เดินทาง', Icon: Bus },
  { id: 'diet', label: '飲食生活', labelTh: 'อาหาร', Icon: Shield },
  { id: 'social', label: '社交心情', labelTh: 'สังคม', Icon: HeartHandshake },
  { id: 'apps', label: '生活App', labelTh: 'แอป', Icon: Smartphone },
];

export function TransitionHubView({
  settings,
  onUpdateEntryDate,
  onToggleChecklist,
  onTogglePacking,
  onToggleIcebreaker,
  onLogMood,
  onOpenCampusMap,
  onOpenSurvivalCards,
  onOpenQuiz,
  onOpenSos,
}: TransitionHubViewProps) {
  const [activeSection, setActiveSection] = useState<HubSection>('admin');

  return (
    <div className="px-4 pt-4 pb-20 space-y-4 animate-fade-in">
      {/* Header */}
      <section className="rounded-2xl bg-[#0F5C5C] text-white p-4 space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[11px] font-medium text-white/75 tracking-wide">
              INTACT 全銜接工具組 · 離線可用
            </p>
            <h1 className="mt-1 text-[20px] font-bold leading-snug tracking-tight zh-text">
              來台百寶箱
            </h1>
            <p className="mt-0.5 text-xs text-white/85 thai-text">
              คู่มือเตรียมตัวและใช้ชีวิตสำหรับนักศึกษาไทยในไต้หวัน
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenSos}
            className="min-h-[44px] px-3 rounded-xl bg-[#DC2626] hover:bg-[#B91C1C] text-white text-xs font-extrabold flex items-center gap-1.5 shrink-0 cursor-pointer transition-colors"
          >
            <AlertOctagon className="w-4 h-4" aria-hidden="true" />
            SOS / 165
          </button>
        </div>

        {/* Direct shortcuts so Survival Cards & Listening Quiz stay 1 tap away */}
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={onOpenSurvivalCards}
            className="min-h-[40px] px-3 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
          >
            <CreditCard className="w-3.5 h-3.5" aria-hidden="true" />
            雙語生存卡
          </button>
          <button
            type="button"
            onClick={onOpenQuiz}
            className="min-h-[40px] px-3 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
          >
            <Headphones className="w-3.5 h-3.5" aria-hidden="true" />
            盲聽與褪色測驗
          </button>
        </div>
      </section>

      {/* Module Switcher */}
      <nav aria-label="百寶箱工具模組" className="grid grid-cols-5 gap-1 p-1 rounded-xl bg-[#ECE8DF]">
        {SECTIONS.map(({ id, label, labelTh, Icon }) => {
          const active = activeSection === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setActiveSection(id)}
              aria-current={active ? 'true' : undefined}
              className={`min-h-[52px] px-1 rounded-lg flex flex-col items-center justify-center gap-0.5 transition-colors cursor-pointer whitespace-nowrap ${
                active
                  ? 'bg-white text-[#0F5C5C] shadow-xs font-bold'
                  : 'text-[#57534E] hover:text-[#1C1917] font-medium'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span className="text-[11px] leading-none">{label}</span>
              <span className="sr-only">{labelTh}</span>
            </button>
          );
        })}
      </nav>

      {/* Active Module Body */}
      {activeSection === 'admin' && (
        <AdminModule
          settings={settings}
          onUpdateEntryDate={onUpdateEntryDate}
          onToggleChecklist={onToggleChecklist}
          onOpenCampusMap={onOpenCampusMap}
        />
      )}
      {activeSection === 'transit' && <TransitModule />}
      {activeSection === 'diet' && (
        <DietLifeModule settings={settings} onTogglePacking={onTogglePacking} />
      )}
      {activeSection === 'social' && (
        <SocialMoodModule
          settings={settings}
          onToggleIcebreaker={onToggleIcebreaker}
          onLogMood={onLogMood}
          onOpenCampusMap={onOpenCampusMap}
        />
      )}
      {activeSection === 'apps' && <AppEcoModule />}
    </div>
  );
}
