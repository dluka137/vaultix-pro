import React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Settings, Shield, Database, Trash2, Save, Key, Lock } from 'lucide-react';
import { compareSignatures, MousePoint } from '../utils/biometrics';
import { useMouseTracking } from '../hooks/useMouseTracking';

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

interface SecuritySettings {
  apiKey: string;
  faceIdEnabled: boolean;
  touchIdEnabled: boolean;
}

interface SettingsPanelProps {
  entries: VaultEntry[];
  setEntries: React.Dispatch<React.SetStateAction<VaultEntry[]>>;
  isPremium: boolean;
  isSignatureVerified: boolean;
  signatureTemplate: MousePoint[] | null;
  settings: SecuritySettings;
  setSettings: React.Dispatch<React.SetStateAction<SecuritySettings>>;
}

export function SettingsPanel({
  entries,
  setEntries,
  isPremium,
  isSignatureVerified,
  signatureTemplate,
  settings,
  setSettings,
}: SettingsPanelProps) {
  const [sensitivity, setSensitivity] = React.useState('medium');
  const [site, setSite] = React.useState('');
  const [login, setLogin] = React.useState('');
  const [secret, setSecret] = React.useState('');
  const [isDrawing, setIsDrawing] = React.useState(false);
  const [signatureData, setSignatureData] = React.useState<MousePoint[]>([]);
  const [drawLength, setDrawLength] = React.useState(0);
  const [isAssembling, setIsAssembling] = React.useState<string | null>(null);
  const [unlockingId, setUnlockingId] = React.useState<string | null>(null);
  const [unlockedIds, setUnlockedIds] = React.useState<Record<string, boolean>>({});
  const { points, startTracking, stopTracking, resetPoints } = useMouseTracking(true);
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null);
  const isLeftPressed = React.useRef(false);
  const lastPoint = React.useRef<{ x: number; y: number } | null>(null);

  const staticUserKey = React.useMemo(() => {
    const user = localStorage.getItem('vaultix-auth-user') || 'default-user';
    return user.slice(0, 8).padEnd(8, '_');
  }, []);

  const canCreateProtectedKey =
    site.trim().length > 0 && login.trim().length > 0 && secret.length > 0 && drawLength > 180;

  const xorEncrypt = (value: string, key: string) => {
    const output = value
      .split('')
      .map((char, idx) => String.fromCharCode(char.charCodeAt(0) ^ key.charCodeAt(idx % key.length)))
      .join('');
    return btoa(output);
  };

  const dynamicHash = (sessionPoints: MousePoint[]) => {
    const src = sessionPoints.slice(-120).map((p) => `${p.x.toFixed(3)}:${p.y.toFixed(3)}:${Math.round(p.t)}`).join('|');
    let hash = 0;
    for (let i = 0; i < src.length; i += 1) hash = (hash << 5) - hash + src.charCodeAt(i);
    return Math.abs(hash).toString(16);
  };

  const resetSignatureCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setSignatureData([]);
    setDrawLength(0);
    lastPoint.current = null;
  };

  React.useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.strokeStyle = '#00d2ff';
    ctx.lineWidth = 2.5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
  }, []);

  React.useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const toCanvasPoint = (event: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      return {
        x: event.clientX - rect.left,
        y: event.clientY - rect.top,
      };
    };

    const onMouseDown = (event: MouseEvent) => {
      if (event.button !== 0) return;
      isLeftPressed.current = true;
      setIsDrawing(true);
      const point = toCanvasPoint(event);
      lastPoint.current = point;
      setSignatureData((prev) => [...prev, { x: point.x, y: point.y, t: performance.now() }]);
    };

    const onMouseMove = (event: MouseEvent) => {
      if (!isLeftPressed.current) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      const point = toCanvasPoint(event);
      if (lastPoint.current) {
        ctx.beginPath();
        ctx.moveTo(lastPoint.current.x, lastPoint.current.y);
        ctx.lineTo(point.x, point.y);
        ctx.stroke();
        const dx = point.x - lastPoint.current.x;
        const dy = point.y - lastPoint.current.y;
        setDrawLength((prev) => prev + Math.sqrt(dx * dx + dy * dy));
      }
      lastPoint.current = point;
      setSignatureData((prev) => [...prev, { x: point.x, y: point.y, t: performance.now() }]);
    };

    const onMouseUp = () => {
      isLeftPressed.current = false;
      setIsDrawing(false);
      lastPoint.current = null;
    };

    canvas.addEventListener('mousedown', onMouseDown);
    canvas.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
    return () => {
      canvas.removeEventListener('mousedown', onMouseDown);
      canvas.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
    };
  }, []);

  return (
    <div className="space-y-6 max-w-3xl">
      <Card className="fade-up">
        <CardHeader>
          <div className="flex items-center gap-3">
            <Settings className="w-6 h-6 text-cyan-300" />
            <div>
              <CardTitle>Настройки безопасности</CardTitle>
              <CardDescription>Управление доступом и параметрами защиты</CardDescription>
            </div>
          </div>
        </CardHeader>
      </Card>

      <Card className="fade-up" style={{ animationDelay: '90ms' }}>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Key className="w-5 h-5 text-cyan-300" />
            Хранилище учетных данных
          </CardTitle>
          <CardDescription>Классический режим: поля + биометрический холст подписи</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div>
              <label className="text-sm font-medium text-slate-300 mb-2 block">Сайт</label>
              <Input value={site} onChange={(e) => setSite(e.target.value)} placeholder="example.com" />
            </div>
            <div>
              <label className="text-sm font-medium text-slate-300 mb-2 block">Логин</label>
              <Input value={login} onChange={(e) => setLogin(e.target.value)} placeholder="Ваш логин" />
            </div>
            <div>
              <label className="text-sm font-medium text-slate-300 mb-2 block">Пароль</label>
              <Input type="password" value={secret} onChange={(e) => setSecret(e.target.value)} placeholder="••••••••" />
            </div>
          </div>
          <div>
            <label className="text-sm font-medium text-slate-300 mb-2 block">
              Оставьте свой биометрический след здесь, зажав кнопку мыши
            </label>
            <div className="rounded-xl border border-cyan-300/35 bg-black/40 p-2 overflow-hidden">
              <canvas ref={canvasRef} width={920} height={220} className="w-full h-56 rounded-lg bg-[#0b1220]" />
            </div>
            <div className="flex items-center justify-between mt-2">
              <p className="text-xs text-slate-400">
                {isDrawing ? 'Запись подписи...' : 'Подпись остановлена'} · Длина следа: {Math.round(drawLength)}
              </p>
              <Button size="sm" variant="outline" onClick={resetSignatureCanvas}>Очистить холст</Button>
            </div>
          </div>
          <div>
            <label className="text-sm font-medium text-slate-300 mb-2 block">API-ключ HaveIBeenPwned</label>
            <div className="flex gap-2">
              <Input
                type="password"
                placeholder="Введите API-ключ"
                value={settings.apiKey}
                onChange={(e) => setSettings((prev) => ({ ...prev, apiKey: e.target.value }))}
              />
              <Button onClick={() => {}}>
                <Save className="w-4 h-4 mr-2" />
                Сохранить
              </Button>
            </div>
          </div>
          <Button
            onClick={() => {
              if (!canCreateProtectedKey) return;
              if (!isPremium && entries.length >= 3) return;
              const midpoint = Math.floor(secret.length / 2);
              const first = secret.slice(0, midpoint);
              const second = secret.slice(midpoint);
              const quantumA = xorEncrypt(first, staticUserKey);
              const quantumB = xorEncrypt(second, dynamicHash(signatureData));
              setEntries((prev) => [
                ...prev,
                {
                  id: crypto.randomUUID(),
                  site,
                  login,
                  password: secret,
                  protectWithSignature: true,
                  signatureData,
                  quantumPartA: quantumA,
                  quantumPartB: quantumB,
                },
              ]);
              setSite('');
              setLogin('');
              setSecret('');
              resetSignatureCanvas();
            }}
            className="w-full"
            disabled={!canCreateProtectedKey}
          >
            Создать защищенный ключ {isPremium ? '(безлимит)' : '(Free: до 3)'}
          </Button>
          {!isPremium && entries.length >= 3 && (
            <p className="text-xs text-amber-300">Лимит Free достигнут: доступно только 3 записи.</p>
          )}
          <div className="space-y-3">
            {entries.map((entry) => (
              <div key={entry.id} className="rounded-xl border border-white/10 bg-white/5 p-3 overflow-hidden">
                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0 overflow-hidden">
                    <p className="font-medium truncate">{entry.site}</p>
                    <p className="text-xs text-slate-400 truncate">{entry.login}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setEntries((prev) =>
                        prev.map((item) =>
                          item.id === entry.id
                            ? { ...item, protectWithSignature: !item.protectWithSignature }
                            : item
                        )
                      )
                    }
                    className={`w-12 h-7 rounded-full p-1 transition-all ${entry.protectWithSignature ? 'bg-cyan-400/80' : 'bg-slate-600'}`}
                  >
                    <span className={`block w-5 h-5 rounded-full bg-white transition-transform ${entry.protectWithSignature ? 'translate-x-5' : ''}`} />
                  </button>
                </div>
                <p className="text-xs text-slate-400 mt-2">Защитить подписью</p>
                <div className="mt-2 text-sm">
                  {entry.protectWithSignature && !unlockedIds[entry.id] ? (
                    <div className="rounded-lg border border-white/10 bg-black/30 p-3">
                      <p className="text-slate-300 flex items-center gap-2"><Lock className="w-4 h-4" /> Пароль скрыт до распознавания движения</p>
                      <Button
                        size="sm"
                        className="mt-2"
                        onClick={() => {
                          setUnlockingId(entry.id);
                          resetPoints();
                          startTracking();
                          setTimeout(() => {
                            stopTracking();
                            const distance = signatureTemplate ? compareSignatures(signatureTemplate, points) : 1;
                            if (signatureTemplate && distance <= 0.2 && isSignatureVerified) {
                              setUnlockedIds((prev) => ({ ...prev, [entry.id]: true }));
                            }
                            setUnlockingId(null);
                          }, 2000);
                        }}
                      >
                        {unlockingId === entry.id ? 'Распознавание...' : 'Распознать владельца'}
                      </Button>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <p className="text-xs text-slate-400">Фрагменты: A {entry.quantumPartA?.slice(0, 8)}... · B {entry.quantumPartB?.slice(0, 8)}...</p>
                      <Button
                        size="sm"
                        onClick={() => {
                          setIsAssembling(entry.id);
                          setTimeout(() => setIsAssembling(null), 1100);
                        }}
                      >
                        Показать пароль
                      </Button>
                      <p className={`text-cyan-200 break-all transition-all ${isAssembling === entry.id ? 'biometric-pulse' : ''}`}>
                        Пароль: {entry.password}
                      </p>
                    </div>
                  )}
                </div>
                <Button
                  variant="destructive"
                  size="sm"
                  className="mt-2"
                  onClick={() => setEntries((prev) => prev.filter((item) => item.id !== entry.id))}
                >
                  <Trash2 className="w-3.5 h-3.5 mr-1" />
                  Удалить
                </Button>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card className="fade-up" style={{ animationDelay: '180ms' }}>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Shield className="w-5 h-5 text-cyan-300" />
            Параметры проверки
          </CardTitle>
          <CardDescription>Настройка чувствительности биометрической проверки</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label className="text-sm font-medium text-slate-300 mb-3 block">
              Чувствительность верификации
            </label>
            <div className="grid grid-cols-3 gap-3">
              {['low', 'medium', 'high'].map((level) => (
                <button
                  key={level}
                  onClick={() => setSensitivity(level)}
                  className={`p-4 rounded-xl border transition-all text-left ${
                    sensitivity === level
                      ? 'border-cyan-400 bg-cyan-500/10'
                      : 'border-white/10 bg-slate-800/30 hover:bg-slate-800/60'
                  }`}
                >
                  <p className={`font-medium capitalize ${
                    sensitivity === level ? 'text-indigo-400' : 'text-slate-300'
                  }`}>
                    {level === 'low' ? 'Низкая' : level === 'medium' ? 'Средняя' : 'Высокая'}
                  </p>
                  <p className="text-xs text-slate-500 mt-1">
                    {level === 'low' ? 'Больше удобства' : level === 'medium' ? 'Баланс' : 'Максимальная защита'}
                  </p>
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-3 pt-4">
            <label className="flex items-center justify-between cursor-pointer rounded-xl border border-white/10 bg-white/5 p-3">
              <span className="text-sm text-slate-300">Активировать Face ID</span>
              <button
                type="button"
                onClick={() => setSettings((prev) => ({ ...prev, faceIdEnabled: !prev.faceIdEnabled }))}
                className={`w-12 h-7 rounded-full p-1 transition-all ${settings.faceIdEnabled ? 'bg-cyan-400/80' : 'bg-slate-600'}`}
              >
                <span className={`block w-5 h-5 rounded-full bg-white transition-transform ${settings.faceIdEnabled ? 'translate-x-5' : ''}`} />
              </button>
            </label>
            <label className="flex items-center justify-between cursor-pointer rounded-xl border border-white/10 bg-white/5 p-3">
              <span className="text-sm text-slate-300">Активировать Touch ID</span>
              <button
                type="button"
                onClick={() => setSettings((prev) => ({ ...prev, touchIdEnabled: !prev.touchIdEnabled }))}
                className={`w-12 h-7 rounded-full p-1 transition-all ${settings.touchIdEnabled ? 'bg-cyan-400/80' : 'bg-slate-600'}`}
              >
                <span className={`block w-5 h-5 rounded-full bg-white transition-transform ${settings.touchIdEnabled ? 'translate-x-5' : ''}`} />
              </button>
            </label>
            <label className="flex items-center gap-3 cursor-pointer">
              <input type="checkbox" className="w-4 h-4 rounded border-slate-600 bg-slate-800 text-cyan-500 focus:ring-cyan-500" defaultChecked />
              <span className="text-sm text-slate-300">Непрерывная аутентификация</span>
            </label>
          </div>
        </CardContent>
      </Card>

      <Card className="fade-up" style={{ animationDelay: '240ms' }}>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Database className="w-5 h-5 text-cyan-300" />
            Управление данными
          </CardTitle>
          <CardDescription>Экспорт и очистка локальных данных</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex gap-3">
            <Button variant="outline">
              <Save className="w-4 h-4 mr-2" />
              Экспорт
            </Button>
            <Button variant="destructive">
              <Trash2 className="w-4 h-4 mr-2" />
              Очистить всё
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
