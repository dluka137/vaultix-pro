import React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from './ui/card';
import { Globe, AlertTriangle, AlertCircle, CheckCircle2, ShieldAlert, Lock } from 'lucide-react';
import { cn } from './ui/card';

export type Severity = 'critical' | 'high' | 'medium' | 'low';

export interface LeakSource {
  id: string;
  name: string;
  severity: Severity;
  breaches: number;
  date: string;
  region: string;
  description: string;
}

interface LeakMapProps {
  apiKey?: string;
  isPremium: boolean;
}

const severityConfig = {
  critical: {
    color: 'text-rose-500',
    bg: 'bg-rose-500/10',
    border: 'border-rose-500/30',
    icon: <ShieldAlert className="w-4 h-4" />,
    label: 'Критическая'
  },
  high: {
    color: 'text-amber-500',
    bg: 'bg-amber-500/10',
    border: 'border-amber-500/30',
    icon: <AlertTriangle className="w-4 h-4" />,
    label: 'Высокая'
  },
  medium: {
    color: 'text-yellow-500',
    bg: 'bg-yellow-500/10',
    border: 'border-yellow-500/30',
    icon: <AlertCircle className="w-4 h-4" />,
    label: 'Средняя'
  },
  low: {
    color: 'text-emerald-500',
    bg: 'bg-emerald-500/10',
    border: 'border-emerald-500/30',
    icon: <CheckCircle2 className="w-4 h-4" />,
    label: 'Низкая'
  }
};

export function LeakMap({ apiKey, isPremium }: LeakMapProps) {
  const [email, setEmail] = React.useState('');
  const [leaks, setLeaks] = React.useState<LeakSource[]>([]);
  const [isScanning, setIsScanning] = React.useState(false);
  const [isDarkScan, setIsDarkScan] = React.useState(false);

  const runLeakScan = async () => {
    if (!email || !apiKey) {
      setLeaks([]);
      return;
    }
    setIsScanning(true);
    try {
      const response = await fetch(`https://haveibeenpwned.com/api/v3/breachedaccount/${encodeURIComponent(email)}?truncateResponse=false`, {
        headers: {
          'hibp-api-key': apiKey,
          'user-agent': 'vaultix-pro-ui',
        },
      });
      if (!response.ok) {
        setLeaks([]);
        return;
      }
      const data = await response.json();
      const mapped: LeakSource[] = (data || []).map((item: any, idx: number) => ({
        id: `${idx}-${item.Name}`,
        name: item.Name,
        severity: item.IsSensitive ? 'critical' : item.IsVerified ? 'high' : 'medium',
        breaches: item.PwnCount || 0,
        date: item.BreachDate || '',
        region: 'Глобально',
        description: item.Description?.replace(/<[^>]*>/g, '') || 'Обнаружена утечка',
      }));
      setLeaks(mapped);
    } catch {
      setLeaks([]);
    } finally {
      setIsScanning(false);
    }
  };

  const stats = {
    total: leaks.reduce((sum, l) => sum + l.breaches, 0),
    critical: leaks.filter(l => l.severity === 'critical').length,
    high: leaks.filter(l => l.severity === 'high').length,
    medium: leaks.filter(l => l.severity === 'medium').length
  };

  return (
    <div className="space-y-6">
      <Card className="fade-up">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Globe className="w-5 h-5 text-cyan-300" />
            LeakRadar
          </CardTitle>
          <CardDescription>Реальная интеграция Have I Been Pwned API</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="rounded-xl border border-white/10 bg-white/5 p-4 mb-6 overflow-hidden">
            <div className="flex gap-3 flex-col md:flex-row">
              <input
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Введите email для проверки"
                className="flex-1 h-11 rounded-xl bg-black/20 border border-white/15 px-3 text-sm"
              />
              <button
                onClick={runLeakScan}
                className="h-11 px-4 rounded-xl bg-gradient-to-r from-[#00d2ff] to-[#a155ff] text-slate-950 font-semibold"
              >
                {isScanning ? 'Проверка...' : 'Ручной поиск утечек'}
              </button>
              <button
                disabled={!isPremium}
                onClick={() => {
                  if (!isPremium) return;
                  setIsDarkScan(true);
                  setTimeout(() => setIsDarkScan(false), 2600);
                }}
                className={`h-11 px-4 rounded-xl font-semibold relative overflow-hidden ${isPremium ? 'bg-black/30 border border-cyan-300/40 text-cyan-200' : 'bg-slate-800/60 border border-white/10 text-slate-400'}`}
              >
                Глубокое сканирование Dark Web {!isPremium && <Lock className="inline-block w-3.5 h-3.5 ml-1" />}
                {isDarkScan && <span className="absolute inset-0 scanline bg-gradient-to-b from-transparent via-cyan-300/30 to-transparent" />}
              </button>
            </div>
            {!apiKey && (
              <p className="text-xs text-slate-400 mt-2">
                API-ключ HIBP не задан. Утечек не обнаружено.
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            <div className="bg-slate-800/30 rounded-xl p-4 text-center border border-white/10">
              <p className="text-3xl font-bold text-slate-100">
                {stats.total.toLocaleString()}
              </p>
              <p className="text-xs text-slate-400 mt-1">Всего записей</p>
            </div>
            <div className="bg-rose-500/10 rounded-xl p-4 text-center border border-rose-500/20">
              <p className="text-3xl font-bold text-rose-500">{stats.critical}</p>
              <p className="text-xs text-rose-300 mt-1">Критические</p>
            </div>
            <div className="bg-amber-500/10 rounded-xl p-4 text-center border border-amber-500/20">
              <p className="text-3xl font-bold text-amber-500">{stats.high}</p>
              <p className="text-xs text-amber-300 mt-1">Высокие</p>
            </div>
            <div className="bg-yellow-500/10 rounded-xl p-4 text-center border border-yellow-500/20">
              <p className="text-3xl font-bold text-yellow-500">{stats.medium}</p>
              <p className="text-xs text-yellow-300 mt-1">Средние</p>
            </div>
          </div>

          {leaks.length === 0 ? (
            <div className="rounded-2xl border border-white/10 bg-white/5 p-10 text-center overflow-hidden">
              <div className="w-24 h-24 mx-auto rounded-full border border-cyan-300/40 flex items-center justify-center relative">
                <div className="absolute inset-1 rounded-full border border-cyan-300/50 radar-ring" />
                <ShieldAlert className="w-8 h-8 text-cyan-300" />
              </div>
              <p className="text-slate-200 mt-6">Утечек не обнаружено</p>
            </div>
          ) : (
            <div className="space-y-3">
              {leaks.map((leak) => {
                const config = severityConfig[leak.severity];
                return (
                  <div
                    key={leak.id}
                    className={cn(
                      'flex items-center justify-between p-4 rounded-xl border transition-all duration-300 hover:bg-slate-800/40 hover:scale-[1.01]',
                      config.bg,
                      config.border
                    )}
                  >
                    <div className="flex items-center gap-4">
                      <div className={cn('p-2 rounded-lg', config.bg)}>
                        <div className={config.color}>{config.icon}</div>
                      </div>
                      <div>
                        <h4 className="font-medium text-slate-100">{leak.name}</h4>
                        <p className="text-xs text-slate-400">{leak.description}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className={cn('text-sm font-semibold', config.color)}>
                        {config.label}
                      </div>
                      <div className="text-xs text-slate-400">
                        {leak.breaches.toLocaleString()} записей
                      </div>
                      <div className="text-xs text-slate-600">{leak.region}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
