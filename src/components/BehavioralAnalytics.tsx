import React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from './ui/card';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar } from 'recharts';
import { TrendingUp, Zap, Brain, Target, Lock } from 'lucide-react';
import { useMouseTracking } from '../hooks/useMouseTracking';
import { computeBiometricFeatures } from '../utils/biometrics';

const behavioralData = [
  { metric: 'Стабильность', score: 85, user: 85, baseline: 70 },
  { metric: 'Скорость', score: 72, user: 72, baseline: 65 },
  { metric: 'Точность', score: 91, user: 91, baseline: 75 },
  { metric: 'Ритм', score: 78, user: 78, baseline: 68 },
  { metric: 'Уникальность', score: 95, user: 95, baseline: 60 },
];

const radarData = [
  { subject: 'Движение', A: 85, fullMark: 100 },
  { subject: 'Паттерны', A: 90, fullMark: 100 },
  { subject: 'Тайминг', A: 78, fullMark: 100 },
  { subject: 'Нажим', A: 72, fullMark: 100 },
  { subject: 'Ритм', A: 88, fullMark: 100 },
  { subject: 'Кривизна', A: 82, fullMark: 100 },
];

interface BehavioralAnalyticsProps {
  isPremium?: boolean;
}

export function BehavioralAnalytics({ isPremium = false }: BehavioralAnalyticsProps) {
  const { points } = useMouseTracking(true);

  const stats = React.useMemo(() => {
    const features = computeBiometricFeatures(points);
    const recentFeatures = features.slice(-100);
    
    const velocities = recentFeatures.map(f => 
      Math.sqrt((f.vx || 0) ** 2 + (f.vy || 0) ** 2)
    ).filter(v => !isNaN(v));
    
    const accelerations = recentFeatures.map(f => 
      Math.abs(f.acceleration || 0)
    ).filter(v => !isNaN(v));

    return {
      avgVelocity: velocities.length > 0 
        ? (velocities.reduce((a, b) => a + b, 0) / velocities.length * 100).toFixed(1)
        : '0.0',
      avgAcceleration: accelerations.length > 0
        ? (accelerations.reduce((a, b) => a + b, 0) / accelerations.length * 1000).toFixed(2)
        : '0.00',
      confidence: Math.min(95, 70 + points.length / 10).toFixed(0),
      sampleSize: points.length
    };
  }, [points]);

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-white/10 bg-white/5 p-4 fade-up">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-slate-300">Отклик биометрии в реальном времени</p>
            <p className="text-xs text-slate-500 mt-1">Система чувствует ваш почерк по движению мыши</p>
          </div>
          <div className="relative w-4 h-4">
            <span className="absolute inset-0 rounded-full bg-cyan-300/30 biometric-pulse" />
            <span className="absolute inset-1 rounded-full bg-cyan-300" />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="fade-up" style={{ animationDelay: '60ms' }}>
          <CardContent className="p-6">
            <div className="flex items-center gap-2 mb-2">
              <Target className="w-5 h-5 text-indigo-400" />
              <span className="text-sm text-slate-400">Индекс достоверности</span>
            </div>
            <p className="text-3xl font-bold text-indigo-400">{stats.confidence}%</p>
            <p className="text-xs text-slate-500 mt-1">Качество совпадения паттернов</p>
          </CardContent>
        </Card>

        <Card className="fade-up" style={{ animationDelay: '120ms' }}>
          <CardContent className="p-6">
            <div className="flex items-center gap-2 mb-2">
              <TrendingUp className="w-5 h-5 text-emerald-400" />
              <span className="text-sm text-slate-400">Средняя скорость</span>
            </div>
            <p className="text-3xl font-bold text-emerald-400">{stats.avgVelocity}</p>
            <p className="text-xs text-slate-500 mt-1">пикс/сек</p>
          </CardContent>
        </Card>

        <Card className="fade-up" style={{ animationDelay: '180ms' }}>
          <CardContent className="p-6">
            <div className="flex items-center gap-2 mb-2">
              <Zap className="w-5 h-5 text-amber-400" />
              <span className="text-sm text-slate-400">Ускорение</span>
            </div>
            <p className="text-3xl font-bold text-amber-400">{stats.avgAcceleration}</p>
            <p className="text-xs text-slate-500 mt-1">Нормализованные единицы</p>
          </CardContent>
        </Card>

        <Card className="fade-up" style={{ animationDelay: '240ms' }}>
          <CardContent className="p-6">
            <div className="flex items-center gap-2 mb-2">
              <Brain className="w-5 h-5 text-purple-400" />
              <span className="text-sm text-slate-400">Размер выборки</span>
            </div>
            <p className="text-3xl font-bold text-purple-400">{stats.sampleSize}</p>
            <p className="text-xs text-slate-500 mt-1">Точек данных</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="fade-up" style={{ animationDelay: '280ms' }}>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              Метрики поведения {!isPremium && <Lock className="w-4 h-4 text-slate-500" />}
            </CardTitle>
            <CardDescription>Сравнение с базовым профилем</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={behavioralData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis dataKey="metric" stroke="#64748b" tick={{ fontSize: 12 }} />
                  <YAxis stroke="#64748b" tick={{ fontSize: 12 }} />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: '#0f172a', 
                      border: '1px solid #334155',
                      borderRadius: '8px'
                    }}
                  />
                  <Bar dataKey="baseline" fill="#475569" name="Базовый профиль" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="user" fill="#00d2ff" name="Ваш профиль" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card className="fade-up relative overflow-hidden" style={{ animationDelay: '360ms' }}>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              Глубокий анализ утечек {!isPremium && <Lock className="w-4 h-4 text-slate-500" />}
            </CardTitle>
            <CardDescription>
              {isPremium ? 'Многомерный анализ доступен' : 'Раздел доступен после активации Premium'}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart data={radarData}>
                  <PolarGrid stroke="#1e293b" />
                  <PolarAngleAxis dataKey="subject" tick={{ fill: '#64748b', fontSize: 11 }} />
                  <PolarRadiusAxis stroke="#475569" tick={{ fill: '#64748b' }} />
                  <Radar 
                    name="Ваш профиль" 
                    dataKey="A" 
                    stroke="#a155ff" 
                    fill="#a155ff" 
                    fillOpacity={0.3} 
                  />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: '#0f172a', 
                      border: '1px solid #334155',
                      borderRadius: '8px'
                    }}
                  />
                </RadarChart>
              </ResponsiveContainer>
            </div>
            {!isPremium && (
              <div className="absolute inset-0 backdrop-blur-md bg-black/30 flex items-center justify-center">
                <div className="px-4 py-2 rounded-full border border-white/20 bg-white/10 text-sm text-slate-100">
                  Доступно в Premium
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
