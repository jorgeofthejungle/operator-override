import React, { useEffect, useRef } from 'react';

export default function ResonanceCanvas({ overrideActive, intensity, breathPhase }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    let animId = 0;
    let phase = 0;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const draw = () => {
      const width = canvas.clientWidth || 560;
      const height = canvas.clientHeight || 82;
      const midY = height / 2;
      const padX = 18;
      const drawW = Math.max(40, width - padX * 2);
      const norm = Math.max(0.25, intensity / 100);
      const breathScale = overrideActive
        ? breathPhase === 'INHALE'
          ? 1.18
          : breathPhase === 'HOLD'
            ? 1.02
            : 0.78
        : 0.62;

      ctx.clearRect(0, 0, width, height);

      // Subtle center baseline
      ctx.strokeStyle = 'rgba(240, 203, 133, 0.08)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(padX, midY);
      ctx.lineTo(width - padX, midY);
      ctx.stroke();

      // Secondary ghost harmonic wave
      ctx.save();
      ctx.beginPath();
      ctx.lineWidth = 1;
      ctx.strokeStyle = overrideActive
        ? 'rgba(216, 176, 106, 0.34)'
        : 'rgba(216, 176, 106, 0.16)';
      for (let i = 0; i <= drawW; i += 3) {
        const t = i / drawW;
        const env = Math.sin(t * Math.PI);
        const amp = height * 0.24 * norm * breathScale;
        const y =
          midY +
          Math.sin(t * Math.PI * 2 * 3.2 - phase * 0.85) * amp * 0.72 * env;
        const x = padX + i;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.restore();

      // Primary glowing champagne-gold wave
      const grad = ctx.createLinearGradient(padX, 0, width - padX, 0);
      grad.addColorStop(0, 'rgba(197, 149, 74, 0.22)');
      grad.addColorStop(0.25, 'rgba(232, 194, 122, 0.88)');
      grad.addColorStop(0.85, 'rgba(246, 224, 174, 0.96)');
      grad.addColorStop(1, '#FFF3D1');

      ctx.save();
      ctx.beginPath();
      ctx.lineWidth = overrideActive ? 2.1 : 1.7;
      ctx.strokeStyle = grad;
      ctx.shadowColor = 'rgba(240, 203, 133, 0.65)';
      ctx.shadowBlur = overrideActive ? 14 : 8;

      let endX = width - padX;
      let endY = midY;

      for (let i = 0; i <= drawW; i += 2) {
        const t = i / drawW;
        const env = Math.pow(Math.sin(t * Math.PI), 0.75);
        const amp = height * (overrideActive ? 0.3 : 0.2) * norm * breathScale;
        const primary = Math.sin(t * Math.PI * 2 * 4.2 + phase) * amp * env;
        const shimmer = overrideActive
          ? Math.sin(t * Math.PI * 2 * 8.4 + phase * 1.4) * (amp * 0.12) * env
          : 0;
        const x = padX + i;
        const y = midY + primary + shimmer;

        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);

        if (i >= drawW - 2) {
          endX = x;
          endY = y;
        }
      }
      ctx.stroke();

      // Glowing tip orb on right end
      const orbRadius = overrideActive ? 4.4 : 3.4;
      const orbGrad = ctx.createRadialGradient(endX, endY, 0.5, endX, endY, orbRadius * 3.4);
      orbGrad.addColorStop(0, '#FFF8E1');
      orbGrad.addColorStop(0.35, 'rgba(240, 203, 133, 0.9)');
      orbGrad.addColorStop(1, 'rgba(240, 203, 133, 0)');

      ctx.shadowBlur = 0;
      ctx.fillStyle = orbGrad;
      ctx.beginPath();
      ctx.arc(endX, endY, orbRadius * 3.4, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#FFF9E8';
      ctx.beginPath();
      ctx.arc(endX, endY, orbRadius * 0.85, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      phase += overrideActive ? 0.036 : 0.018;
      animId = requestAnimationFrame(draw);
    };

    animId = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
    };
  }, [overrideActive, intensity, breathPhase]);

  return (
    <div className={`resonance-wrap ${overrideActive ? 'is-live' : ''}`}>
      <canvas ref={canvasRef} className="resonance-canvas" aria-label="Harmonic resonance wave" />
    </div>
  );
}
