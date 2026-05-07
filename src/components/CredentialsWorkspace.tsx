import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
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

interface CredentialsWorkspaceProps {
  entries: VaultEntry[];
  setEntries: React.Dispatch<React.SetStateAction<VaultEntry[]>>;
  isSignatureVerified: boolean;
}

export function CredentialsWorkspace({ entries, setEntries, isSignatureVerified }: CredentialsWorkspaceProps) {
  const [selectedId, setSelectedId] = React.useState<string | null>(entries[0]?.id ?? null);
  const [revealed, setRevealed] = React.useState<Record<string, boolean>>({});
  const [gestureById, setGestureById] = React.useState<Record<string, MousePoint[]>>({});
  const [draggedId, setDraggedId] = React.useState<string | null>(null);
  const activeGestureId = React.useRef<string | null>(null);
  const leftPressed = React.useRef(false);

  React.useEffect(() => {
    if (!selectedId && entries.length > 0) setSelectedId(entries[0].id);
    if (selectedId && !entries.find((e) => e.id === selectedId)) {
      setSelectedId(entries[0]?.id ?? null);
    }
  }, [entries, selectedId]);

  const selectedEntry = entries.find((item) => item.id === selectedId) ?? null;

  React.useEffect(() => {
    const onMove = (event: MouseEvent) => {
      if (!leftPressed.current || !activeGestureId.current) return;
      const key = activeGestureId.current;
      setGestureById((prev) => ({
        ...prev,
        [key]: [...(prev[key] ?? []), { x: event.clientX, y: event.clientY, t: performance.now() }],
      }));
    };
    const onUp = () => {
      if (!activeGestureId.current) return;
      const rowId = activeGestureId.current;
      const points = gestureById[rowId] ?? [];
      const entry = entries.find((item) => item.id === rowId);
      if (entry && points.length > 8 && entry.signatureData.length > 8 && isSignatureVerified) {
        const distance = compareSignatures(entry.signatureData, points);
        if (distance <= 0.28) {
          setRevealed((prev) => ({ ...prev, [rowId]: true }));
        }
      }
      leftPressed.current = false;
      activeGestureId.current = null;
      setTimeout(() => setGestureById((prev) => ({ ...prev, [rowId]: [] })), 50);
    };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    return () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };
  }, [entries, gestureById, isSignatureVerified]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[1.1fr_1fr] gap-6 mt-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Сохраненные ключи</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {entries.length === 0 && <p className="text-sm text-slate-400">Пока нет сохраненных ключей</p>}
          {entries.map((entry) => (
            <div
              key={entry.id}
              draggable
              onDragStart={() => setDraggedId(entry.id)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => {
                if (!draggedId || draggedId === entry.id) return;
                setEntries((prev) => {
                  const from = prev.findIndex((it) => it.id === draggedId);
                  const to = prev.findIndex((it) => it.id === entry.id);
                  if (from < 0 || to < 0) return prev;
                  const copy = [...prev];
                  const [item] = copy.splice(from, 1);
                  copy.splice(to, 0, item);
                  return copy;
                });
              }}
              onClick={() => setSelectedId(entry.id)}
              className={`rounded-xl border p-3 cursor-pointer transition-all ${selectedId === entry.id ? 'border-cyan-300/50 bg-cyan-400/10' : 'border-white/10 bg-white/5'}`}
            >
              <div className="flex items-center justify-between gap-2 overflow-hidden">
                <div className="min-w-0">
                  <p className="font-medium truncate">{entry.site}</p>
                  <p className="text-xs text-slate-400 truncate">{entry.login}</p>
                </div>
                <button
                  type="button"
                  onMouseDown={(e) => {
                    e.stopPropagation();
                    if (e.button !== 0) return;
                    activeGestureId.current = entry.id;
                    leftPressed.current = true;
                    setGestureById((prev) => ({
                      ...prev,
                      [entry.id]: [{ x: e.clientX, y: e.clientY, t: performance.now() }],
                    }));
                  }}
                  className="text-[10px] px-2 py-1 rounded-lg border border-cyan-300/35 bg-cyan-500/10 text-cyan-200"
                >
                  Instant Unlock Zone
                </button>
              </div>
              <p className={`text-xs mt-2 transition-all ${revealed[entry.id] ? 'text-cyan-200 blur-0' : 'text-slate-500 blur-[2px]'}`}>
                Пароль: {entry.password}
              </p>
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Детали ресурса</CardTitle>
        </CardHeader>
        <CardContent>
          {selectedEntry ? (
            <div className="space-y-3 text-sm">
              <div className="rounded-xl border border-white/10 bg-white/5 p-3 overflow-hidden">
                <p className="text-slate-400 text-xs">Сайт</p>
                <p className="text-slate-100 break-all">{selectedEntry.site}</p>
              </div>
              <div className="rounded-xl border border-white/10 bg-white/5 p-3 overflow-hidden">
                <p className="text-slate-400 text-xs">Логин</p>
                <p className="text-slate-100 break-all">{selectedEntry.login}</p>
              </div>
              <div className="rounded-xl border border-white/10 bg-white/5 p-3 overflow-hidden">
                <p className="text-slate-400 text-xs">Пароль</p>
                <p className={`text-slate-100 break-all transition-all ${revealed[selectedEntry.id] ? 'blur-0' : 'blur-sm'}`}>
                  {selectedEntry.password}
                </p>
              </div>
              <Button
                variant="destructive"
                size="sm"
                onClick={() => setEntries((prev) => prev.filter((item) => item.id !== selectedEntry.id))}
              >
                Удалить ключ
              </Button>
            </div>
          ) : (
            <p className="text-sm text-slate-400">Выберите запись в списке слева</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
