
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from './ui/card';
import { HelpCircle, Shield, MousePointer2, Database, Lock, RefreshCw } from 'lucide-react';

export function HelpCenter() {
  const sections = [
    {
      icon: <MousePointer2 className="w-6 h-6 text-indigo-400" />,
      title: 'Как работает подпись мыши',
      content: `
        Каждый человек двигает мышью по-своему — это и есть поведенческая подпись.
        Система анализирует:
        • динамику ускорения
        • форму траектории и кривизну
        • микроколебания и ритм
        • временные интервалы между движениями
        
        Эти признаки формируют устойчивый профиль, который сложно подделать.
      `
    },
    {
      icon: <Shield className="w-6 h-6 text-emerald-400" />,
      title: 'Архитектура безопасности',
      content: `
        Модель защиты построена по принципу Zero Trust:
        • данные анонимизируются до обработки
        • биометрические шаблоны хешируются
        • каналы связи защищены шифрованием
        • сырые биометрические данные не покидают устройство
        • фоновая проверка работает непрерывно
      `
    },
    {
      icon: <Database className="w-6 h-6 text-indigo-400" />,
      title: 'Система LeakRadar',
      content: `
        LeakRadar агрегирует данные из нескольких источников:
        • API HaveIBeenPwned
        • мониторинг открытых утечек
        • базы исследователей безопасности
        • исторические архивы инцидентов
        
        Все события нормализуются и ранжируются по критичности.
      `
    },
    {
      icon: <Lock className="w-6 h-6 text-emerald-400" />,
      title: 'Конфиденциальность и анонимизация',
      content: `
        Приватность пользователя — приоритет:
        • персональные данные не сохраняются в открытом виде
        • биометрия солится и хешируется
        • где возможно, обработка выполняется локально
        • соблюдаются требования GDPR и CCPA
        • действуют политики хранения и удаления данных
      `
    },
    {
      icon: <RefreshCw className="w-6 h-6 text-indigo-400" />,
      title: 'Непрерывная аутентификация',
      content: `
        В отличие от одноразового входа, система защищает постоянно:
        • анализирует движение мыши в фоне
        • пересчитывает риск-скор каждые 30 секунд
        • усиливает проверку для критичных действий
        • адаптирует политику безопасности под контекст
        • мгновенно выявляет и сигнализирует аномалии
      `
    }
  ];

  return (
    <div className="space-y-6">
      <Card className="fade-up bg-gradient-to-br from-[#1a2433]/70 to-[#1c1331]/70">
        <CardHeader>
          <div className="flex items-center gap-3">
            <HelpCircle className="w-8 h-8 text-indigo-400" />
            <div>
              <CardTitle>Центр помощи</CardTitle>
              <CardDescription>Как Vaultix Pro защищает ваш цифровой профиль</CardDescription>
            </div>
          </div>
        </CardHeader>
      </Card>

      <div className="grid gap-6">
        {sections.map((section, idx) => (
          <Card key={idx} className="fade-up" style={{ animationDelay: `${idx * 70}ms` }}>
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-slate-800">
                  {section.icon}
                </div>
                <CardTitle className="text-lg">{section.title}</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-slate-400 whitespace-pre-line leading-relaxed">
                {section.content.trim()}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
