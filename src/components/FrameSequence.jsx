import { useEffect, useRef } from 'react';
const FRAME_COUNT = 170;
const CACHE_LIMIT = 14;
function frameUrl(index) { return `/frames/frame_${String(index + 1).padStart(3, '0')}.webp`; }

export default function FrameSequence({ controllerRef, onReady, onError }) {
  const canvasRef = useRef(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext('2d', { alpha: false, desynchronized: true });
    if (!canvas || !context) { onError?.(); return undefined; }
    const cache = new Map();
    let currentFrame = 0;
    let direction = 1;
    let disposed = false;
    let didBecomeReady = false;
    let resizeObserver;
    let drawRequest = 0;

    const getPixelRatio = () => {
      const deviceMemory = navigator.deviceMemory || 8;
      return Math.min(window.devicePixelRatio || 1, deviceMemory <= 4 ? 1.15 : 1.5);
    };
    const draw = (image) => {
      if (disposed || !image?.naturalWidth) return;
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      if (!width || !height) return;
      const ratio = getPixelRatio();
      const pixelWidth = Math.round(width * ratio);
      const pixelHeight = Math.round(height * ratio);
      if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
        canvas.width = pixelWidth;
        canvas.height = pixelHeight;
      }
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      context.fillStyle = '#050505';
      context.fillRect(0, 0, width, height);
      const scale = Math.min(width / image.naturalWidth, height / image.naturalHeight);
      const drawWidth = image.naturalWidth * scale;
      const drawHeight = image.naturalHeight * scale;
      context.drawImage(image, (width - drawWidth) / 2, (height - drawHeight) / 2, drawWidth, drawHeight);
    };
    const drawActiveFrame = () => {
      drawRequest = 0;
      const active = cache.get(currentFrame);
      if (active?.complete && active.naturalWidth) draw(active);
    };
    const scheduleDraw = () => { if (!drawRequest) drawRequest = requestAnimationFrame(drawActiveFrame); };
    const trimCache = () => {
      if (cache.size <= CACHE_LIMIT) return;
      const keep = new Set([currentFrame, currentFrame + direction, currentFrame + direction * 2, currentFrame + direction * 3, currentFrame - direction]);
      for (const key of cache.keys()) {
        if (cache.size <= CACHE_LIMIT) break;
        if (!keep.has(key)) cache.delete(key);
      }
    };
    const loadFrame = (index) => {
      if (index < 0 || index >= FRAME_COUNT || disposed) return;
      const cached = cache.get(index);
      if (cached) {
        if (index === currentFrame && cached.complete && cached.naturalWidth) scheduleDraw();
        return;
      }
      const image = new Image();
      cache.set(index, image);
      image.decoding = 'async';
      image.fetchPriority = Math.abs(index - currentFrame) <= 1 ? 'high' : 'low';
      image.onload = () => {
        if (disposed) return;
        if (!didBecomeReady && index === 0) { didBecomeReady = true; onReady?.(); }
        if (index === currentFrame) scheduleDraw();
        trimCache();
      };
      image.onerror = () => { if (index === 0) onError?.(); cache.delete(index); };
      image.src = frameUrl(index);
    };
    const goTo = (requestedFrame) => {
      const next = Math.max(0, Math.min(FRAME_COUNT - 1, Math.round(requestedFrame)));
      if (next !== currentFrame) direction = next > currentFrame ? 1 : -1;
      currentFrame = next;
      loadFrame(currentFrame);
      loadFrame(currentFrame + direction);
      loadFrame(currentFrame + direction * 2);
      loadFrame(currentFrame + direction * 3);
      loadFrame(currentFrame - direction);
      trimCache();
      const active = cache.get(currentFrame);
      if (active?.complete && active.naturalWidth) scheduleDraw();
    };
    controllerRef.current = { goTo, frameCount: FRAME_COUNT };
    goTo(0);
    resizeObserver = new ResizeObserver(scheduleDraw);
    resizeObserver.observe(canvas);
    return () => {
      disposed = true;
      if (drawRequest) cancelAnimationFrame(drawRequest);
      resizeObserver?.disconnect();
      if (controllerRef.current?.goTo === goTo) controllerRef.current = null;
      cache.clear();
    };
  }, [controllerRef, onReady, onError]);
  return <canvas ref={canvasRef} className="frame-canvas" aria-hidden="true" />;
}
