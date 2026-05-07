import { useMemo } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from './ui/card';
import { MousePoint, computeBiometricFeatures } from '../utils/biometrics';
import { Activity, TrendingUp, Waves } from 'lucide-react';

interface BiometricWidgetProps {
  points: MousePoint[];
  isPremium: boolean;
}

export function BiometricWidget({ points, isPremium }: BiometricWidgetProps) {
  const chartData = useMemo(() => {
    if (points.length < 2) return [];
    
    const features = computeBiometricFeatures(points);
    return features.slice(-50).map((p, i) => ({
      time: i,
      acceleration: (p.acceleration || 0) * 1000,
      curvature: ((p.curvature || 0) + 1) * 50,
      velocity: Math.sqrt((p.vx || 0) ** 2 + (p.vy || 0) ** 2) * 100
    }));
  }, [points]);

  const stats = useMemo(() => {
    const features = computeBiometricFeatures(points);
    const accelerations = features.map(f => Math.abs(f.acceleration || 0)).filter(v => !isNaN(v));
    const curvatures = features.map(f => Math.abs(f.curvature || 0)).filter(v => !isNaN(v));
    
    return {
      avgAcceleration: accelerations.length > 0 ? (accelerations.reduce((a, b) => a + b, 0) / accelerations.length * 1000).toFixed(2) : '0.00',
      avgCurvature: curvatures.length > 0 ? (curvatures.reduce((a, b) => a + b, 0) / curvatures.length).toFixed(2) : '0.00',
      dataPoints: points.length
    };
  }, [points]);

  return (
    <Card className="fade-up">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-lg flex items-center gap-2">
              <Activity className="w-5 h-5 text-cyan-300" />
              Подпись мыши
            </CardTitle>
            <CardDescription>Биометрический анализ в реальном времени</CardDescription>
          </div>
          <div className="flex gap-2">
            <div className="px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 text-xs font-medium">
              Онлайн
            </div>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-3 gap-4 mb-6">
          <div className="bg-slate-800/50 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-1">
              <TrendingUp className="w-4 h-4 text-cyan-300" />
              <span className="text-xs text-slate-400">Среднее ускорение</span>
            </div>
            <p className="text-2xl font-bold text-slate-100">{stats.avgAcceleration}</p>
          </div>
          <div className="bg-slate-800/50 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-1">
              <Waves className="w-4 h-4 text-cyan-300" />
              <span className="text-xs text-slate-400">Средняя кривизна</span>
            </div>
            <p className="text-2xl font-bold text-slate-100">{stats.avgCurvature}</p>
          </div>
          <div className="bg-slate-800/50 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-1">
              <Activity className="w-4 h-4 text-cyan-300" />
              <span className="text-xs text-slate-400">Точки данных</span>
            </div>
            <p className="text-2xl font-bold text-slate-100">{stats.dataPoints}</p>
          </div>
        </div>

        <div className="h-64 w-full rounded-xl overflow-hidden">
          {isPremium ? (
            <div className="h-full w-full relative bg-black/25 rounded-xl border border-cyan-300/20 overflow-hidden">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(0,210,255,0.22),transparent_58%)]" />
              {points.slice(-90).map((p, i) => (
                <span
                  key={`${p.t}-${i}`}
                  className="absolute w-1.5 h-1.5 rounded-full bg-cyan-300/75"
                  style={{
                    left: `${Math.min(100, Math.max(0, p.x * 100))}%`,
                    top: `${Math.min(100, Math.max(0, p.y * 100))}%`,
                    transform: `translate(-50%, -50%) scale(${0.6 + (i / 120)})`,
                    boxShadow: '0 0 12px rgba(0,210,255,0.8)',
                  }}
                />
              ))}
              <div className="absolute bottom-3 right-3 text-[11px] px-2 py-1 rounded-full bg-cyan-500/15 border border-cyan-300/30 text-cyan-100">
                3D-почерк Premium
              </div>
            </div>
          ) : chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <defs>
                  <linearGradient id="colorAccel" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorVel" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis 
                  dataKey="time" 
                  stroke="#475569" 
                  tick={false}
                  axisLine={false}
                />
                <YAxis 
                  stroke="#475569" 
                  tick={{ fill: '#64748b', fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: '#0f172a', 
                    border: '1px solid #334155',
                    borderRadius: '8px'
                  }}
                  itemStyle={{ color: '#e2e8f0' }}
                />
                <Legend />
                <Line 
                  type="monotone" 
                  dataKey="acceleration" 
                  stroke="#6366f1" 
                  strokeWidth={2}
                  dot={false}
                  name="Ускорение"
                />
                <Line 
                  type="monotone" 
                  dataKey="curvature" 
                  stroke="#f43f5e" 
                  strokeWidth={2}
                  dot={false}
                  name="Кривизна"
                />
                <Line 
                  type="monotone" 
                  dataKey="velocity" 
                  stroke="#10b981" 
                  strokeWidth={2}
                  dot={false}
                  name="Скорость"
                />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-full flex items-center justify-center text-slate-500">
              Двигайте мышью для начала трекинга
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
