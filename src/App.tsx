/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { BookOpen, FlaskConical, Grid3X3, Percent, ShieldCheck } from 'lucide-react';
import { BiossegurancaTab } from './components/BiossegurancaTab';
import { ContagemTab } from './components/ContagemTab';
import { DiluicaoTab } from './components/DiluicaoTab';
import { MeioTab } from './components/MeioTab';
import { POPsTab } from './components/POPsTab';
import { OfflineBanner, PWAInstallButton } from './components/PWAInstallButton';
import { SplashScreen } from './components/SplashScreen';
import { MeioSubView, TabId } from './types';

interface NavItem {
  id: TabId;
  label: string;
  fullLabel: string;
  icon: React.ComponentType<{ className?: string }>;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'meio', label: 'Meio', fullLabel: 'Meio e PBS', icon: FlaskConical },
  { id: 'contagem', label: 'Contagem', fullLabel: 'Contagem', icon: Grid3X3 },
  { id: 'diluicao', label: 'Diluição', fullLabel: 'Diluição', icon: Percent },
  { id: 'biosseg', label: 'Biosseg.', fullLabel: 'Biossegurança', icon: ShieldCheck },
  { id: 'pops', label: 'POPs', fullLabel: 'POPs', icon: BookOpen },
];

export default function App() {
  const [showSplash, setShowSplash] = useState(true);
  const [activeTab, setActiveTab] = useState<TabId>('meio');
  const [meioSubView, setMeioSubView] = useState<MeioSubView>('calc');

  const handleOpenPbs = () => {
    setMeioSubView('pbs');
    setActiveTab('meio');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectTab = (tab: TabId) => {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  return (
    <div className="min-h-screen bg-[#DCE5EB] text-[#132A33]">
      {showSplash && <SplashScreen onDone={() => setShowSplash(false)} />}

      {/* Mobile compact sticky top bar (52px) */}
      <header className="md:hidden sticky top-0 z-30 h-[52px] px-4 bg-white/95 backdrop-blur-md border-b border-[#BECED6] flex items-center justify-between gap-3 pt-safe">
        <div className="flex items-center gap-2 min-w-0">
          <img
            src="/icon.svg"
            alt="MeioCalc"
            className="w-7 h-7 rounded-md shrink-0"
          />
          <span className="font-display text-lg font-bold tracking-tight text-[#132A33] truncate">
            MeioCalc
          </span>
        </div>
        <PWAInstallButton variant="topbar" />
      </header>

      <div className="flex min-h-screen md:min-h-screen">
        {/* Desktop left sidebar */}
        <aside className="hidden md:flex md:flex-col md:w-64 md:shrink-0 md:sticky md:top-0 md:h-screen bg-white border-r border-[#BECED6] p-5 justify-between">
          <div className="space-y-8">
            <div className="flex items-center gap-3 px-1">
              <img
                src="/icon.svg"
                alt="MeioCalc"
                className="w-10 h-10 rounded-xl shrink-0"
              />
              <div className="min-w-0">
                <h1 className="font-display text-xl font-bold tracking-tight text-[#132A33] leading-none">
                  MeioCalc
                </h1>
                <p className="text-xs text-[#4C636E] mt-1 truncate">
                  Labican IFRS · Porto Alegre
                </p>
              </div>
            </div>

            <nav aria-label="Navegação principal" className="space-y-1">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectTab(item.id)}
                    aria-current={active ? 'page' : undefined}
                    className={`w-full min-h-[46px] px-3.5 rounded-xl flex items-center gap-3 text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-[#0D7A82] text-white'
                        : 'text-[#4C636E] hover:bg-[#F2F6F8] hover:text-[#132A33]'
                    }`}
                  >
                    <Icon className="w-5 h-5 shrink-0" />
                    <span>{item.fullLabel}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="space-y-4 pt-4 border-t border-[#E3ECEF]">
            <PWAInstallButton variant="sidebar" />
            <div className="px-1 text-xs text-[#4C636E] leading-relaxed">
              <p className="font-medium text-[#132A33]">Labican IFRS</p>
              <p>Campus Porto Alegre</p>
            </div>
          </div>
        </aside>

        {/* Main workspace content */}
        <main className="flex-1 min-w-0 px-4 py-5 pb-24 sm:px-6 md:px-8 md:py-8 md:pb-12">
          <div className="max-w-5xl mx-auto">
            {activeTab === 'meio' && (
              <MeioTab subView={meioSubView} onSubViewChange={setMeioSubView} />
            )}
            {activeTab === 'contagem' && <ContagemTab />}
            {activeTab === 'diluicao' && <DiluicaoTab onOpenPbs={handleOpenPbs} />}
            {activeTab === 'biosseg' && <BiossegurancaTab />}
            {activeTab === 'pops' && <POPsTab />}
          </div>
        </main>
      </div>

      {/* Mobile bottom 5-tab navigation bar (64px) — combined sticky height 116px < 15% of 844px */}
      <nav
        aria-label="Navegação inferior"
        className="md:hidden fixed bottom-0 left-0 right-0 z-30 bg-white/95 backdrop-blur-md border-t border-[#BECED6] pb-safe"
      >
        <div className="grid grid-cols-5 h-16">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectTab(item.id)}
                aria-current={active ? 'page' : undefined}
                className={`flex flex-col items-center justify-center gap-0.5 min-h-[44px] transition-colors cursor-pointer ${
                  active ? 'text-[#0D7A82]' : 'text-[#4C636E] hover:text-[#132A33]'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className={`text-[11px] leading-tight whitespace-nowrap ${active ? 'font-bold' : 'font-medium'}`}>
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      <OfflineBanner />
    </div>
  );
}
