import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { CheckCircle2, Gem, Lock, ShieldCheck, Sparkles } from 'lucide-react';

interface PremiumPanelProps {
  isPremium: boolean;
  onActivatePremium: () => void;
}

export function PremiumPanel({ isPremium, onActivatePremium }: PremiumPanelProps) {
  const [isActivating, setIsActivating] = React.useState(false);
  const [showModal, setShowModal] = React.useState(false);

  const handlePurchase = () => {
    if (isPremium) {
      return;
    }
    setShowModal(true);
    setIsActivating(true);
    setTimeout(() => {
      setIsActivating(false);
      onActivatePremium();
    }, 2400);
  };

  const perks = [
    'Глубокий анализ утечек по источникам',
    'Приоритетный поведенческий риск-скоринг',
    'Расширенные отчеты и экспорт',
    'Мгновенные уведомления об аномалиях',
  ];

  return (
    <div className="space-y-6">
      <Card className="fade-up premium-glow bg-gradient-to-br from-[#0d1622]/90 via-[#121a29]/80 to-[#24153a]/70">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-xl">
            <Gem className="w-5 h-5 text-cyan-300" />
            Vaultix Premium
          </CardTitle>
          <CardDescription className="text-slate-300">
            Премиум-профиль в стиле Apple/Telegram: больше аналитики, выше защита, быстрее реакция.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-3 md:grid-cols-2">
            {perks.map((perk, index) => (
              <div
                key={perk}
                className="fade-up rounded-xl border border-white/10 bg-white/5 p-4"
                style={{ animationDelay: `${150 + index * 90}ms` }}
              >
                <div className="flex items-center gap-3 text-slate-100">
                  <CheckCircle2 className="w-4 h-4 text-cyan-300" />
                  <span className="text-sm">{perk}</span>
                </div>
              </div>
            ))}
          </div>

          <Button
            onClick={handlePurchase}
            className="w-full md:w-auto"
            disabled={isPremium || isActivating}
          >
            <Sparkles className="w-4 h-4 mr-2" />
            {isPremium ? 'Premium уже активирован' : 'Подключить за $4.99/мес'}
          </Button>
        </CardContent>
      </Card>

      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <Card className="w-full max-w-md bg-white/10 border-white/20 backdrop-blur-2xl">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-cyan-300" />
                Активация Vaultix Premium
              </CardTitle>
              <CardDescription className="text-slate-300">
                Выполняется защищенное сканирование и выдача токена доступа.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="relative overflow-hidden rounded-xl border border-white/15 bg-black/30 h-24 flex items-center justify-center">
                <Lock className="w-10 h-10 text-cyan-200 biometric-pulse" />
                {isActivating && (
                  <div className="absolute inset-0 bg-gradient-to-b from-transparent via-cyan-300/40 to-transparent scanline" />
                )}
              </div>
              <p className="text-sm text-slate-300 mt-4">
                {isActivating ? 'Сканирование профиля безопасности...' : 'Премиум успешно активирован.'}
              </p>
              {!isActivating && (
                <Button className="mt-4 w-full" onClick={() => setShowModal(false)}>
                  Закрыть
                </Button>
              )}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
