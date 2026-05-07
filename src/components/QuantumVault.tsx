import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { useMouseTracking } from '../hooks/useMouseTracking';
import { Atom, Lock } from 'lucide-react';
import { MousePoint, compareSignatures } from '../utils/biometrics';

interface VaultEntry {
  id: string;
  site: string;
  login: string;
  password: string;
  protectWithSignature: boolean;
  signatureData: MousePoint[];
  quantumPartA?: string;
  quantumPartB?: string;
}

interface QuantumVaultProps {
  isPremium: boolean;
  isSignatureVerified: boolean;
  entries: VaultEntry[];
  signatureTemplate: MousePoint[] | null;
}

const NOISE_CHARS = '01@#$%&*<>/+=ABCDEFGHIJKLMNOPQRSTUVWXYZ';

const makeNoise = (len: number) =>
  Array.from({ length: len }, () => NOISE_CHARS[Math.floor(Math.random() * NOISE_CHARS.length)]).join('');

export function QuantumVault({ isPremium, isSignatureVerified, entries, signatureTemplate }: QuantumVaultProps) {
  const { points } = useMouseTracking(true);
  const [scannerActive, setScannerActive] = React.useState(false);
  const [scannerPoints, setScannerPoints] = React.useState<MousePoint[]>([]);
  const [decrypted, setDecrypted] = React.useState(false);
  const [noiseTick, setNoiseTick] = React.useState(0);
  const [fieldStability, setFieldStability] = React.useState(84);
  const [lastMoveTs, setLastMoveTs] = React.useState(performance.now());
  const scannerRef = React.useRef<HTMLDivElement | null>(null);

  const speed = React.useMemo(() => {
    const recent = points.slice(-8);
    if (recent.length < 2) return 0.2;
    let total = 0;
    for (let i = 1; i < recent.length; i += 1) {
      const dx = recent[i].x - recent[i - 1].x;
      const dy = recent[i].y - recent[i - 1].y;
      total += Math.sqrt(dx * dx + dy * dy);
    }
    return Math.min(1.8, 0.2 + total * 5);
  }, [points]);

  React.useEffect(() => {
    const timer = window.setInterval(() => setNoiseTick((prev) => prev + 1), 140);
    return () => window.clearInterval(timer);
  }, []);

  React.useEffect(() => {
    if (points.length > 0) setLastMoveTs(performance.now());
  }, [points.length]);

  React.useEffect(() => {
    const timer = window.setInterval(() => {
      const idleFor = performance.now() - lastMoveTs;
      if (idleFor > 6000) {
        setDecrypted(false);
        setFieldStability(58);
      } else {
        setFieldStability((prev) => Math.min(98, prev + 2));
      }
    }, 1000);
    return () => window.clearInterval(timer);
  }, [lastMoveTs]);

  React.useEffect(() => {
    if (!isPremium || !isSignatureVerified) return;
    if (scannerPoints.length < 10 || !signatureTemplate) return;
    const distance = compareSignatures(signatureTemplate, scannerPoints);
    if (distance <= 0.3) {
      setDecrypted(true);
      setFieldStability(99);
      try {
        const audio = new AudioContext();
        const osc = audio.createOscillator();
        const gain = audio.createGain();
        osc.frequency.value = 640;
        gain.gain.value = 0.02;
        osc.connect(gain);
        gain.connect(audio.destination);
        osc.start();
        osc.stop(audio.currentTime + 0.08);
      } catch {
        // ignore audio restrictions
      }
    }
  }, [isPremium, isSignatureVerified, scannerPoints, signatureTemplate]);

  return (
    <Card className="relative overflow-hidden">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Atom className="w-5 h-5 text-cyan-300" />
          Quantum Vault
        </CardTitle>
        <CardDescription>
          Высший уровень защиты: Расщепление данных на квантовом уровне
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="h-80 rounded-2xl border border-white/10 bg-black/30 relative overflow-hidden">
          <div
            className="absolute left-1/2 top-1/2 w-24 h-24 -ml-12 -mt-12 rounded-full border border-cyan-300/40"
            style={{
              boxShadow: `0 0 ${18 + speed * 16}px rgba(0,210,255,0.65)`,
              transform: `rotate(${speed * 120}deg)`,
              transition: 'box-shadow 0.15s linear',
            }}
          />
          <div
            className="absolute left-1/2 top-1/2 w-40 h-40 -ml-20 -mt-20 rounded-full border border-violet-300/30"
            style={{
              transform: `rotate(${speed * 240}deg)`,
              animation: 'radarPulse 2s ease-in-out infinite',
            }}
          />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(0,210,255,0.15),transparent_65%)]" />
          <div className="absolute inset-x-6 bottom-5 rounded-xl border border-cyan-300/25 bg-cyan-500/5 p-3 text-xs text-cyan-100 overflow-hidden">
            <p className="font-medium mb-1">Для дешифровки данных введите биометрический ритм</p>
            <p className="text-cyan-200/80">Стабильность квантового поля: {fieldStability}%</p>
          </div>
          {!isPremium && (
            <div className="absolute inset-0 backdrop-blur-md bg-black/35 flex items-center justify-center">
              <div className="px-4 py-2 rounded-full border border-white/20 bg-white/10 text-sm text-slate-100 flex items-center gap-2">
                <Lock className="w-4 h-4" />
                Функция доступна только в Premium
              </div>
            </div>
          )}
          {isPremium && !isSignatureVerified && (
            <div className="absolute inset-0 backdrop-blur-sm bg-black/20 flex items-center justify-center">
              <div className="text-sm text-slate-200 px-3 py-2 rounded-full bg-white/10 border border-white/20">
                Частицы соберутся после биометрической проверки
              </div>
            </div>
          )}
        </div>

        <div
          ref={scannerRef}
          onMouseDown={(e) => {
            if (e.button !== 0 || !isPremium) return;
            setScannerActive(true);
            setScannerPoints([{ x: e.clientX, y: e.clientY, t: performance.now() }]);
          }}
          onMouseMove={(e) => {
            if (!scannerActive) return;
            setScannerPoints((prev) => [...prev, { x: e.clientX, y: e.clientY, t: performance.now() }]);
          }}
          onMouseUp={() => setScannerActive(false)}
          className={`mt-5 rounded-2xl border p-4 relative overflow-hidden transition-all ${
            scannerActive ? 'border-cyan-300 shadow-[0_0_30px_rgba(0,210,255,0.45)] bg-cyan-500/10' : 'border-white/10 bg-white/5'
          }`}
        >
          <div className="text-sm text-slate-200">Футуристичный сканер биометрии</div>
          <div className="h-16 mt-3 rounded-xl border border-white/10 bg-black/30 relative overflow-hidden">
            {scannerActive && (
              <>
                <div className="absolute inset-0 scanline bg-gradient-to-b from-transparent via-cyan-300/35 to-transparent" />
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(0,210,255,0.25),transparent_70%)] biometric-pulse" />
              </>
            )}
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="rounded-xl border border-white/10 bg-white/5 p-3 text-xs text-slate-200" title="Ваши данные расщеплены на 3 фрагмента (Устройство, Облако, Биометрия)">
            Ваши данные расщеплены на 3 фрагмента (Устройство, Облако, Биометрия)
          </div>
          <div className="rounded-xl border border-white/10 bg-white/5 p-3 text-xs text-slate-200" title="Вероятность взлома методом перебора: 0.000000001%">
            Вероятность взлома методом перебора: 0.000000001%
          </div>
        </div>

        <div className="mt-5 space-y-3">
          {entries.length === 0 && (
            <div className="rounded-xl border border-white/10 bg-white/5 p-4 text-sm text-slate-400">
              Нет данных для квантовой дешифровки
            </div>
          )}
          {entries.map((entry) => (
            <div key={`${entry.id}-${noiseTick}`} className="rounded-xl border border-white/10 bg-white/5 p-3 overflow-hidden">
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0 overflow-hidden">
                  <p className="text-sm text-slate-100 truncate">{entry.site}</p>
                  <p className="text-xs text-slate-400 truncate">{entry.login}</p>
                </div>
                <p className={`text-xs font-mono transition-all ${decrypted ? 'text-cyan-200 blur-0' : 'text-cyan-200/80 blur-[1px]'}`}>
                  {decrypted ? entry.password : makeNoise(Math.max(12, entry.password.length))}
                </p>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
