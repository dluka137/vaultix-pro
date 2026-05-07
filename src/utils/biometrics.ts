export interface MousePoint {
  x: number;
  y: number;
  t: number;
  vx?: number;
  vy?: number;
  acceleration?: number;
  curvature?: number;
}

export function normalizeSignature(points: MousePoint[]): MousePoint[] {
  if (points.length < 2) return [];

  const filtered = points.filter((p, i) => i === 0 || (p.t - points[i - 1].t) < 500);
  if (filtered.length < 2) return [];

  const xs = filtered.map(p => p.x);
  const ys = filtered.map(p => p.y);
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const minY = Math.min(...ys);
  const maxY = Math.max(...ys);
  const rangeX = maxX - minX || 1;
  const rangeY = maxY - minY || 1;

  return filtered.map(p => ({
    x: (p.x - minX) / rangeX,
    y: (p.y - minY) / rangeY,
    t: p.t
  }));
}

export function resample(points: MousePoint[], numSamples: number): MousePoint[] {
  if (points.length === 0) return [];

  const totalLength = points.reduce((sum, p, i) => {
    if (i === 0) return 0;
    const dx = p.x - points[i - 1].x;
    const dy = p.y - points[i - 1].y;
    return sum + Math.sqrt(dx * dx + dy * dy);
  }, 0);

  const step = totalLength / (numSamples - 1);
  const resampled: MousePoint[] = [{ ...points[0] }];
  let distance = 0;

  for (let i = 1; i < points.length && resampled.length < numSamples; i++) {
    const dx = points[i].x - points[i - 1].x;
    const dy = points[i].y - points[i - 1].y;
    const segLen = Math.sqrt(dx * dx + dy * dy);

    if (distance + segLen >= step) {
      const t = (step - distance) / segLen;
      resampled.push({
        x: points[i - 1].x + dx * t,
        y: points[i - 1].y + dy * t,
        t: points[i].t
      });
      distance = 0;
    } else {
      distance += segLen;
    }
  }

  while (resampled.length < numSamples) {
    resampled.push({ ...points[points.length - 1] });
  }

  return resampled;
}

export function computeBiometricFeatures(points: MousePoint[]): MousePoint[] {
  const features: MousePoint[] = [];

  for (let i = 0; i < points.length; i++) {
    const p = points[i];
    const featurePoint: MousePoint = { x: p.x, y: p.y, t: p.t };

    if (i > 0) {
      const prev = points[i - 1];
      const dt = p.t - prev.t || 1;
      featurePoint.vx = (p.x - prev.x) / dt;
      featurePoint.vy = (p.y - prev.y) / dt;
    } else {
      featurePoint.vx = 0;
      featurePoint.vy = 0;
    }

    if (i > 1) {
      const prevPrev = points[i - 2];
      const prev = points[i - 1];
      const ax = (featurePoint.vx! - ((prev.x - prevPrev.x) / (prev.t - prevPrev.t || 1)));
      const ay = (featurePoint.vy! - ((prev.y - prevPrev.y) / (prev.t - prevPrev.t || 1)));
      featurePoint.acceleration = Math.sqrt(ax * ax + ay * ay);

      const dx1 = prev.x - prevPrev.x;
      const dy1 = prev.y - prevPrev.y;
      const dx2 = p.x - prev.x;
      const dy2 = p.y - prev.y;
      const dot = dx1 * dx2 + dy1 * dy2;
      const mag1 = Math.sqrt(dx1 * dx1 + dy1 * dy1) || 1;
      const mag2 = Math.sqrt(dx2 * dx2 + dy2 * dy2) || 1;
      featurePoint.curvature = dot / (mag1 * mag2);
    }

    features.push(featurePoint);
  }

  return features;
}

export function compareSignatures(sig1: MousePoint[], sig2: MousePoint[]): number {
  const norm1 = normalizeSignature(sig1);
  const norm2 = normalizeSignature(sig2);

  if (norm1.length < 2 || norm2.length < 2) return 1.0;

  const r1 = resample(norm1, 100);
  const r2 = resample(norm2, 100);

  let sumDist = 0;
  for (let i = 0; i < 100; i++) {
    const dx = r1[i].x - r2[i].x;
    const dy = r1[i].y - r2[i].y;
    sumDist += Math.sqrt(dx * dx + dy * dy);
  }

  return sumDist / 100;
}
