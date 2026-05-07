import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { BiometricWidget } from './BiometricWidget';
import { CredentialsWorkspace } from './CredentialsWorkspace';
import { Shield, Lock, Unlock, RefreshCw, Eye } from 'lucide-react';
import { useMouseTracking } from '../hooks/useMouseTracking';
import { MousePoint } from '../utils/biometrics';

interface MonitoringPanelProps {
  onVerify: () => void;
  isVerified: boolean;
  signature: MousePoint[] | null;
  onSaveSignature: (points: MousePoint[]) => void;
  isPremium: boolean;
  entries: {
    id: string;
    site: string;
    login: string;
    password: string;
    protectWithSignature: boolean;
    signatureData: MousePoint[];
    quantumPartA?: string;
    quantumPartB?: string;
  }[];
  setEntries: React.Dispatch<React.SetStateAction<{
    id: string;
    site: string;
    login: string;
    password: string;
    protectWithSignature: boolean;
    signatureData: MousePoint[];
    quantumPartA?: string;
    quantumPartB?: string;
  }[]>>;
}

export function MonitoringPanel({ 
  onVerify, 
  isVerified, 
  signature, 
  onSaveSignature,
  isPremium,
  entries,
  setEntries,
}: MonitoringPanelProps) {
  const { points, isTracking, startTracking, stopTracking, resetPoints } = useMouseTracking(true);
  const [isDrawing, setIsDrawing] = React.useState(false);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 fade-up">
          <BiometricWidget points={points} isPremium={isPremium} />
        </div>

        <div className="space-y-6">
          <Card className="fade-up" style={{ animationDelay: '120ms' }}>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Shield className="w-5 h-5 text-cyan-300" />
                Статус
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className={`p-4 rounded-lg border ${
                isVerified 
                  ? 'bg-emerald-500/10 border-emerald-500/30' 
                  : 'bg-slate-800/50 border-slate-700'
              }`}>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-slate-400">Верификация</span>
                  {isVerified ? (
                    <Unlock className="w-5 h-5 text-emerald-500" />
                  ) : (
                    <Lock className="w-5 h-5 text-slate-500" />
                  )}
                </div>
                <p className={`text-lg font-bold ${isVerified ? 'text-emerald-400' : 'text-slate-300'}`}>
                  {isVerified ? 'Подтвержден' : 'Не подтвержден'}
                </p>
              </div>

              <div className="space-y-2">
                {signature ? (
                  <Button 
                    onClick={onVerify} 
                    className="w-full"
                  >
                    <Eye className="w-4 h-4 mr-2" />
                    Проверить подпись
                  </Button>
                ) : (
                  <Button 
                    onClick={() => {
                      resetPoints();
                      setIsDrawing(true);
                      startTracking();
                    }} 
                    className="w-full"
                    disabled={isDrawing}
                  >
                    <RefreshCw className="w-4 h-4 mr-2" />
                    {isDrawing ? 'Запись...' : 'Настроить биометрический ключ мыши'}
                  </Button>
                )}

                {isDrawing && (
                  <Button 
                    onClick={() => {
                      stopTracking();
                      setIsDrawing(false);
                      onSaveSignature(points);
                    }} 
                    className="w-full bg-emerald-600 hover:bg-emerald-700"
                  >
                    <Shield className="w-4 h-4 mr-2" />
                    Сохранить
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>

          <Card className="fade-up" style={{ animationDelay: '200ms' }}>
            <CardHeader>
              <CardTitle className="text-sm">Состояние трекинга</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-500">Собрано точек:</span>
                <span className="text-slate-300 font-mono">{points.length}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Статус:</span>
                <span className={`${isTracking ? 'text-emerald-400' : 'text-slate-400'}`}>
                  {isTracking ? 'Активен' : 'Ожидание'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Подпись сохранена:</span>
                <span className={signature ? 'text-emerald-400' : 'text-slate-400'}>
                  {signature ? 'Да' : 'Нет'}
                </span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
      <CredentialsWorkspace entries={entries} setEntries={setEntries} isSignatureVerified={isVerified} />
    </div>
  );
}
