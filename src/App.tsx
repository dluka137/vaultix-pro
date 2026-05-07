import React, { useState } from 'react';
import { Sidebar } from './components/Sidebar';
import { MonitoringPanel } from './components/MonitoringPanel';
import { LeakMap } from './components/LeakMap';
import { BehavioralAnalytics } from './components/BehavioralAnalytics';
import { SettingsPanel } from './components/SettingsPanel';
import { HelpCenter } from './components/HelpCenter';
import { PremiumPanel } from './components/PremiumPanel';
import { QuantumVault } from './components/QuantumVault';
import { MousePoint } from './utils/biometrics';
import { Card, CardContent, CardHeader, CardTitle } from './components/ui/card';
import { Input } from './components/ui/input';
import { Button } from './components/ui/button';
import { Shield, Lock, Unlock, User } from 'lucide-react';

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

function App() {
  const [activeTab, setActiveTab] = useState('monitoring');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isVerified, setIsVerified] = useState(false);
  const [signature, setSignature] = useState<MousePoint[] | null>(null);
  const [showLogin, setShowLogin] = useState(true);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [isPremium, setIsPremium] = useState(false);
  const [vaultEntries, setVaultEntries] = useState<VaultEntry[]>([]);
  const [settings, setSettings] = useState<SecuritySettings>({
    apiKey: '',
    faceIdEnabled: true,
    touchIdEnabled: false,
  });
  const [facePulse, setFacePulse] = useState(false);
  const [showNewKeyModal, setShowNewKeyModal] = useState(false);
  const [newSite, setNewSite] = useState('');
  const [newLogin, setNewLogin] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [newSignatureData, setNewSignatureData] = useState<MousePoint[]>([]);
  const [newDrawLength, setNewDrawLength] = useState(0);
  const [isSigningNewKey, setIsSigningNewKey] = useState(false);
  const newCanvasRef = React.useRef<HTMLCanvasElement | null>(null);
  const drawPressed = React.useRef(false);
  const lastDrawPoint = React.useRef<{ x: number; y: number } | null>(null);

  React.useEffect(() => {
    const storedUser = localStorage.getItem('vaultix-auth-user');
    const storedPremium = localStorage.getItem('vaultix-premium') === 'true';
    const storedVault = localStorage.getItem('vaultix-vault-entries');
    const storedSettings = localStorage.getItem('vaultix-settings');
    const storedSignature = localStorage.getItem('vaultix-signature-template');
    if (storedUser) {
      setUsername(storedUser);
      setIsAuthenticated(true);
      setShowLogin(false);
    }
    setIsPremium(storedPremium);
    if (storedVault) setVaultEntries(JSON.parse(storedVault));
    if (storedSettings) setSettings(JSON.parse(storedSettings));
    if (storedSignature) {
      setSignature(JSON.parse(storedSignature));
      setIsVerified(true);
    }
  }, []);

  React.useEffect(() => {
    localStorage.setItem('vaultix-vault-entries', JSON.stringify(vaultEntries));
  }, [vaultEntries]);

  React.useEffect(() => {
    localStorage.setItem('vaultix-settings', JSON.stringify(settings));
  }, [settings]);

  React.useEffect(() => {
    localStorage.setItem('vaultix-premium', String(isPremium));
  }, [isPremium]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (username && password) {
      setIsAuthenticated(true);
      setShowLogin(false);
      localStorage.setItem('vaultix-auth-user', username);
      if (settings.faceIdEnabled && isPremium) {
        setFacePulse(true);
        setTimeout(() => setFacePulse(false), 1300);
      }
    }
  };

  const handleVerify = () => {
    setIsVerified(true);
  };

  const handleSaveSignature = (points: MousePoint[]) => {
    setSignature(points);
    setIsVerified(true);
    localStorage.setItem('vaultix-signature-template', JSON.stringify(points));
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'monitoring':
        return (
          <MonitoringPanel 
            onVerify={handleVerify}
            isVerified={isVerified}
            signature={signature}
            onSaveSignature={handleSaveSignature}
            isPremium={isPremium}
            entries={vaultEntries}
            setEntries={setVaultEntries}
          />
        );
      case 'leaks':
        return <LeakMap apiKey={settings.apiKey} isPremium={isPremium} />;
      case 'analytics':
        return <BehavioralAnalytics isPremium={isPremium} />;
      case 'settings':
        return (
          <SettingsPanel
            entries={vaultEntries}
            setEntries={setVaultEntries}
            isPremium={isPremium}
            isSignatureVerified={isVerified}
            signatureTemplate={signature}
            settings={settings}
            setSettings={setSettings}
          />
        );
      case 'quantum':
        return (
          <QuantumVault
            isPremium={isPremium}
            isSignatureVerified={isVerified}
            entries={vaultEntries}
            signatureTemplate={signature}
          />
        );
      case 'premium':
        return <PremiumPanel isPremium={isPremium} onActivatePremium={() => setIsPremium(true)} />;
      case 'help':
        return <HelpCenter />;
      default:
        return <MonitoringPanel onVerify={handleVerify} isVerified={isVerified} signature={signature} onSaveSignature={handleSaveSignature} isPremium={isPremium} entries={vaultEntries} setEntries={setVaultEntries} />;
    }
  };

  React.useEffect(() => {
    if (!showNewKeyModal) return;
    const canvas = newCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.strokeStyle = '#00d2ff';
    ctx.lineWidth = 2.5;
    ctx.lineCap = 'round';
    const toPoint = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      return { x: e.clientX - rect.left, y: e.clientY - rect.top };
    };
    const down = (e: MouseEvent) => {
      if (e.button !== 0) return;
      drawPressed.current = true;
      setIsSigningNewKey(true);
      const p = toPoint(e);
      lastDrawPoint.current = p;
      setNewSignatureData((prev) => [...prev, { x: p.x, y: p.y, t: performance.now() }]);
    };
    const move = (e: MouseEvent) => {
      if (!drawPressed.current) return;
      const p = toPoint(e);
      if (lastDrawPoint.current) {
        ctx.beginPath();
        ctx.moveTo(lastDrawPoint.current.x, lastDrawPoint.current.y);
        ctx.lineTo(p.x, p.y);
        ctx.stroke();
        const dx = p.x - lastDrawPoint.current.x;
        const dy = p.y - lastDrawPoint.current.y;
        setNewDrawLength((prev) => prev + Math.sqrt(dx * dx + dy * dy));
      }
      lastDrawPoint.current = p;
      setNewSignatureData((prev) => [...prev, { x: p.x, y: p.y, t: performance.now() }]);
    };
    const up = () => {
      drawPressed.current = false;
      setIsSigningNewKey(false);
      lastDrawPoint.current = null;
    };
    canvas.addEventListener('mousedown', down);
    canvas.addEventListener('mousemove', move);
    window.addEventListener('mouseup', up);
    return () => {
      canvas.removeEventListener('mousedown', down);
      canvas.removeEventListener('mousemove', move);
      window.removeEventListener('mouseup', up);
    };
  }, [showNewKeyModal]);

  if (showLogin || !isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#0d1117] flex items-center justify-center p-4 overflow-hidden">
        <Card className="w-full max-w-md bg-white/10 border-white/15 backdrop-blur-2xl">
          <CardHeader className="text-center fade-up">
            <div className="flex justify-center mb-4">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#00d2ff] to-[#a155ff] flex items-center justify-center">
                <Shield className="w-8 h-8 text-white" />
              </div>
            </div>
            <CardTitle className="text-2xl">Vaultix Pro</CardTitle>
            <p className="text-slate-300">Защищенный вход в систему</p>
          </CardHeader>
          <CardContent className="fade-up" style={{ animationDelay: '120ms' }}>
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="text-sm text-slate-400 mb-2 block">Логин</label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                  <Input
                    type="text"
                    placeholder="Введите логин"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
              <div>
                <label className="text-sm text-slate-400 mb-2 block">Пароль</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                  <Input
                    type="password"
                    placeholder="Введите пароль"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
              <Button type="submit" className="w-full">
                <Unlock className="w-4 h-4 mr-2" />
                Войти в хранилище
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className={`min-h-screen flex overflow-hidden ${isPremium ? 'bg-[radial-gradient(circle_at_20%_20%,#1a2d45_0%,#0d1117_30%,#2c1c4d_55%,#0d1117_100%)] animate-[premiumMesh_12s_ease-in-out_infinite]' : 'bg-[#0d1117]'}`}>
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />
      <main className="flex-1 p-8 overflow-y-auto scrollbar-thin">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center justify-between mb-8 fade-up">
            <div>
              <h2 className="text-2xl font-bold text-slate-100">
                {activeTab === 'monitoring' && 'Мониторинг в реальном времени'}
                {activeTab === 'leaks' && 'LeakRadar'}
                {activeTab === 'analytics' && 'Поведенческая аналитика'}
                {activeTab === 'quantum' && 'Quantum Vault'}
                {activeTab === 'premium' && 'Vaultix Premium'}
                {activeTab === 'settings' && 'Настройки'}
                {activeTab === 'help' && 'Центр помощи'}
              </h2>
              <p className="text-slate-500 mt-1">
                {activeTab === 'monitoring' && 'Непрерывный анализ подписи мыши'}
                {activeTab === 'leaks' && 'Глобальный контроль утечек и инцидентов'}
                {activeTab === 'analytics' && 'Детальный профиль поведенческих паттернов'}
                {activeTab === 'quantum' && 'Высший уровень защиты: Расщепление данных на квантовом уровне'}
                {activeTab === 'premium' && 'Расширенные функции и приоритетная защита'}
                {activeTab === 'settings' && 'Параметры безопасности и доступа'}
                {activeTab === 'help' && 'Как работает безопасность Vaultix Pro'}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <Button onClick={() => setShowNewKeyModal(true)}>
                Новый ключ
              </Button>
              <div className={`px-3 py-1.5 rounded-full text-sm font-medium flex items-center gap-2 ${
                isVerified 
                  ? 'bg-emerald-500/10 text-emerald-300 border border-emerald-500/20'
                  : 'bg-white/5 text-slate-400 border border-white/10'
              }`}>
                {isVerified ? <Unlock className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
                {isVerified ? 'Подтвержден' : 'Не подтвержден'}
              </div>
              <div className={`px-3 py-1.5 rounded-full text-sm font-medium border overflow-hidden ${
                isPremium ? 'bg-violet-500/10 text-violet-300 border-violet-400/30' : 'bg-white/5 text-slate-300 border-white/10'
              }`}>
                {isPremium ? 'Профиль: Premium' : 'Профиль: Free'}
              </div>
              {facePulse && (
                <div className="px-3 py-1.5 rounded-full text-xs text-cyan-200 border border-cyan-300/40 bg-cyan-500/10 biometric-pulse">
                  Face ID: доступ подтвержден
                </div>
              )}
              <Button
                variant="outline"
                onClick={() => {
                  setShowLogin(true);
                  setIsAuthenticated(false);
                  localStorage.removeItem('vaultix-auth-user');
                }}
              >
                <Lock className="w-4 h-4 mr-2" />
                Заблокировать
              </Button>
            </div>
          </div>

          {renderContent()}
        </div>
      </main>
      {showNewKeyModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <Card className="w-full max-w-2xl">
            <CardHeader>
              <CardTitle>Новый ключ</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <Input value={newSite} onChange={(e) => setNewSite(e.target.value)} placeholder="Сайт" />
                <Input value={newLogin} onChange={(e) => setNewLogin(e.target.value)} placeholder="Логин" />
                <Input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} placeholder="Пароль" />
              </div>
              <div className={`rounded-xl border p-2 overflow-hidden transition-all ${isSigningNewKey ? 'border-cyan-300 shadow-[0_0_24px_rgba(0,210,255,0.5)]' : 'border-white/15'}`}>
                <p className="text-xs text-slate-300 mb-2">Оставьте свой биометрический след здесь, зажав кнопку мыши</p>
                <canvas ref={newCanvasRef} width={920} height={230} className="w-full h-56 rounded-lg bg-[#0b1220]" />
              </div>
              <div className="flex items-center justify-between">
                <p className="text-xs text-slate-400">Длина подписи: {Math.round(newDrawLength)}</p>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    onClick={() => {
                      const canvas = newCanvasRef.current;
                      const ctx = canvas?.getContext('2d');
                      if (canvas && ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
                      setNewSignatureData([]);
                      setNewDrawLength(0);
                    }}
                  >
                    Очистить
                  </Button>
                  <Button
                    disabled={!newSite || !newLogin || !newPassword || newDrawLength < 180}
                    onClick={() => {
                      setVaultEntries((prev) => [
                        ...prev,
                        {
                          id: crypto.randomUUID(),
                          site: newSite,
                          login: newLogin,
                          password: newPassword,
                          protectWithSignature: true,
                          signatureData: newSignatureData,
                        },
                      ]);
                      setShowNewKeyModal(false);
                      setNewSite('');
                      setNewLogin('');
                      setNewPassword('');
                      setNewSignatureData([]);
                      setNewDrawLength(0);
                    }}
                  >
                    Создать защищенный ключ
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}

export default App;
