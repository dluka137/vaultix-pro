import { useEffect, useRef, useState, useCallback } from 'react';
import { MousePoint } from '../utils/biometrics';

export function useMouseTracking(enabled: boolean = true) {
  const [points, setPoints] = useState<MousePoint[]>([]);
  const [isTracking, setIsTracking] = useState(false);
  const pointsRef = useRef<MousePoint[]>([]);
  const rafIdRef = useRef<number>();
  const lastPointRef = useRef<{ x: number; y: number; t: number } | null>(null);

  const addPoint = useCallback((x: number, y: number) => {
    const now = performance.now();
    
    if (lastPointRef.current) {
      const dt = now - lastPointRef.current.t;
      if (dt < 8) return;
    }

    const point: MousePoint = { x, y, t: now };
    pointsRef.current.push(point);
    lastPointRef.current = { x, y, t: now };
  }, []);

  const updatePointsState = useCallback(() => {
    if (pointsRef.current.length > 0) {
      const screenWidth = window.innerWidth;
      const screenHeight = window.innerHeight;
      
      const normalizedPoints = pointsRef.current.map(p => ({
        ...p,
        x: p.x / screenWidth,
        y: p.y / screenHeight
      }));

      setPoints(prev => [...prev, ...normalizedPoints].slice(-500));
      pointsRef.current = [];
    }
    rafIdRef.current = requestAnimationFrame(updatePointsState);
  }, []);

  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (!isTracking) return;
    addPoint(e.clientX, e.clientY);
  }, [isTracking, addPoint]);

  const startTracking = useCallback(() => {
    setIsTracking(true);
    pointsRef.current = [];
  }, []);

  const stopTracking = useCallback(() => {
    setIsTracking(false);
    lastPointRef.current = null;
  }, []);

  const resetPoints = useCallback(() => {
    setPoints([]);
    pointsRef.current = [];
  }, []);

  useEffect(() => {
    if (!enabled) return;

    window.addEventListener('mousemove', handleMouseMove);
    rafIdRef.current = requestAnimationFrame(updatePointsState);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      if (rafIdRef.current) {
        cancelAnimationFrame(rafIdRef.current);
      }
    };
  }, [enabled, handleMouseMove, updatePointsState]);

  return {
    points,
    isTracking,
    startTracking,
    stopTracking,
    resetPoints
  };
}
