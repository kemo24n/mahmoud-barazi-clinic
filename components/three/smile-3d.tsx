'use client';

import * as React from 'react';
import { AlignVisual } from '@/components/public/align-visual';
import { cn } from '@/lib/utils';
import type { SmileScene } from './smile-scene';

/**
 * ابتسامة ثلاثية الأبعاد بتقويم ثابت.
 * - mode="hero": الأسنان تبدأ غير منتظمة ثم تنتظم، ومعها شريط «قبل / بعد» يتحكم به الزائر.
 * - mode="progress": الانتظام يساوي تقدّم علاج المريض (0..1)، ثابت.
 * يُحمَّل three.js فقط عند ظهور المكوّن، ويظهر الرسم المسطّح إلى أن يجهز المشهد أو إن لم يدعم الجهاز WebGL.
 */
export function Smile3D({
  mode = 'hero',
  progress = 1,
  className,
}: {
  mode?: 'hero' | 'progress';
  progress?: number;
  className?: string;
}) {
  const wrap = React.useRef<HTMLDivElement>(null);
  const canvas = React.useRef<HTMLCanvasElement>(null);
  const sceneRef = React.useRef<SmileScene | null>(null);
  const [ready, setReady] = React.useState(false);
  const [failed, setFailed] = React.useState(false);
  const [value, setValue] = React.useState(mode === 'hero' ? 0 : progress);
  const [touched, setTouched] = React.useState(false);
  const valueRef = React.useRef(value);
  valueRef.current = value;

  React.useEffect(() => {
    const el = wrap.current;
    const cv = canvas.current;
    if (!el || !cv) return;
    let disposed = false;
    let raf = 0;
    let visible = false;
    let started = false;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const mobile = window.matchMedia('(max-width: 767px)').matches || navigator.hardwareConcurrency <= 4;

    const loop = (t: number) => {
      if (disposed) return;
      const scene = sceneRef.current;
      if (scene && visible) scene.render(reduced ? 0 : t);
      if (!reduced) raf = requestAnimationFrame(loop);
    };

    const start = async () => {
      if (started) return;
      started = true;
      try {
        const test = document.createElement('canvas');
        if (!test.getContext('webgl2') && !test.getContext('webgl')) throw new Error('no webgl');
        const { createSmileScene } = await import('./smile-scene');
        if (disposed) return;
        const scene = createSmileScene(cv, { mobile });
        sceneRef.current = scene;
        const { width, height } = el.getBoundingClientRect();
        scene.resize(width, height);
        scene.setAlignment(mode === 'hero' && !reduced ? 0 : valueRef.current);
        setReady(true);
        if (mode === 'hero') setValue(reduced ? 1 : 0);
        if (reduced) {
          scene.setAlignment(mode === 'hero' ? 1 : valueRef.current);
          scene.render(0);
        } else raf = requestAnimationFrame(loop);
      } catch {
        setFailed(true);
      }
    };

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) start();
    }, { rootMargin: '200px' });
    io.observe(el);

    const ro = new ResizeObserver(() => {
      const { width, height } = el.getBoundingClientRect();
      sceneRef.current?.resize(width, height);
      if (reduced) sceneRef.current?.render(0);
    });
    ro.observe(el);

    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      sceneRef.current?.setPointer(((e.clientX - r.left) / r.width - 0.5) * 2, ((e.clientY - r.top) / r.height - 0.5) * 2);
    };
    window.addEventListener('pointermove', onMove, { passive: true });

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      window.removeEventListener('pointermove', onMove);
      sceneRef.current?.dispose();
      sceneRef.current = null;
    };
  }, [mode]); // eslint-disable-line react-hooks/exhaustive-deps

  // الانتظام التلقائي في الواجهة (مرة واحدة) حتى يلمس الزائر الشريط
  React.useEffect(() => {
    if (!ready || mode !== 'hero' || touched) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let raf = 0;
    const t0 = performance.now() + 700;
    const tick = (t: number) => {
      const k = Math.min(1, Math.max(0, (t - t0) / 3200));
      const eased = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
      setValue(eased);
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [ready, mode, touched]);

  React.useEffect(() => {
    if (mode === 'progress') setValue(progress);
  }, [mode, progress]);

  React.useEffect(() => {
    sceneRef.current?.setAlignment(value);
  }, [value]);

  return (
    <div className={cn('relative', className)}>
      <div ref={wrap} className="relative h-full w-full">
        <canvas
          ref={canvas}
          className={cn('absolute inset-0 h-full w-full transition-opacity duration-700', ready && !failed ? 'opacity-100' : 'opacity-0')}
          aria-label="نموذج ثلاثي الأبعاد لأسنان مع تقويم ثابت"
          role="img"
        />
        {(!ready || failed) && (
          <div className="absolute inset-0 flex items-center justify-center p-6">
            <AlignVisual className={cn('max-w-md', !failed && 'animate-pulse')} />
          </div>
        )}
      </div>

      {mode === 'hero' && ready && !failed && (
        <div className="absolute inset-x-6 bottom-4 sm:inset-x-10">
          <label className="flex items-center gap-3 rounded-2xl border border-white/60 bg-white/75 px-4 py-2.5 text-xs text-muted shadow-soft backdrop-blur">
            <span className="shrink-0">قبل</span>
            <input
              type="range"
              min={0}
              max={100}
              value={Math.round(value * 100)}
              onChange={(e) => {
                setTouched(true);
                setValue(Number(e.target.value) / 100);
              }}
              aria-label="حرّك لترى الأسنان قبل التقويم وبعده"
              className="smile-range h-1.5 w-full cursor-pointer appearance-none rounded-full bg-orchid-100"
              style={{ background: `linear-gradient(to left, #1D7B80 ${value * 100}%, #DAEDED ${value * 100}%)` }}
            />
            <span className="shrink-0">بعد</span>
          </label>
        </div>
      )}
    </div>
  );
}
