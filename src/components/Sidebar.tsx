import React from 'react';
import { Shield, Activity, Database, Settings, HelpCircle, Zap, Gem, Atom } from 'lucide-react';
import { cn } from './ui/card';

interface NavItem {
  id: string;
  label: string;
  icon: React.ReactNode;
}

const navItems: NavItem[] = [
  { id: 'monitoring', label: 'Мониторинг в реальном времени', icon: <Activity className="w-5 h-5" /> },
  { id: 'leaks', label: 'LeakRadar', icon: <Database className="w-5 h-5" /> },
  { id: 'analytics', label: 'Поведенческая аналитика', icon: <Zap className="w-5 h-5" /> },
  { id: 'quantum', label: 'Quantum Vault', icon: <Atom className="w-5 h-5" /> },
  { id: 'premium', label: 'Vaultix Premium', icon: <Gem className="w-5 h-5" /> },
  { id: 'settings', label: 'Настройки', icon: <Settings className="w-5 h-5" /> },
  { id: 'help', label: 'Центр помощи', icon: <HelpCircle className="w-5 h-5" /> },
];

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export function Sidebar({ activeTab, setActiveTab }: SidebarProps) {
  return (
    <div className="w-80 bg-[#0f141d]/85 border-r border-white/10 flex flex-col h-full backdrop-blur-xl overflow-hidden">
      <div className="p-6 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#00d2ff] to-[#a155ff] flex items-center justify-center ring-2 ring-amber-300/70 shadow-[0_0_20px_rgba(250,204,21,0.35)]">
            <Shield className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold bg-gradient-to-r from-[#00d2ff] to-[#a155ff] bg-clip-text text-transparent">
              Vaultix Pro
            </h1>
            <p className="text-xs text-slate-400">Безопасность нового уровня</p>
            <span className="inline-flex mt-1 text-[10px] px-2 py-0.5 rounded-full bg-amber-300/15 text-amber-200 border border-amber-300/35 shadow-[0_0_14px_rgba(250,204,21,0.35)]">
              PREMIUM
            </span>
          </div>
        </div>
      </div>

      <nav className="flex-1 p-4 space-y-2">
        {navItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            className={cn(
              'w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-300 hover:translate-x-1',
              activeTab === item.id
                ? 'bg-gradient-to-r from-[#00d2ff]/20 to-[#a155ff]/20 text-cyan-200 border border-cyan-300/30'
                : 'text-slate-300 hover:bg-white/10 hover:text-slate-100'
            )}
          >
            {item.icon}
            {item.label}
          </button>
        ))}
      </nav>

      <div className="p-4 border-t border-white/10">
        <div className="rounded-xl bg-white/5 p-4 border border-white/10">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-xs font-medium text-slate-300">Система активна</span>
          </div>
          <p className="text-xs text-slate-400">Проверка подписи мыши включена</p>
        </div>
      </div>
    </div>
  );
}
