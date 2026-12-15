import { useEffect, useRef } from 'react';

const FRAME_COUNT = 187;
const CACHE_LIMIT = 12;

function frameUrl(index) {
  return `/frames/frame_${String(index + 1).padStart(3, '0')}.webp`;
}

export default function FrameSequence({ controllerRef, onReady, onError }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext('2d', { alpha: false, desynchronized: true });
    if (!canvas || !context) {
      onError?.();
      return undefined;
    }

    const cache = new Map();
    let currentFrame = 0;
    let disposed = false;
    let didBecomeReady = false;
    let resizeObserver;

    const draw = (image) => {
      if (disposed || !image?.naturalWidth) return;
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      if (!width || !height) return;

      const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
      const pixelWidth = Math.round(width * ratio);
      const pixelHeight = Math.round(height * ratio);
      if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
        canvas.width = pixelWidth;
        canvas.height = pixelHeight;
      }

      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      context.fillStyle = '#050605';
      context.fillRect(0, 0, width, height);

      // Contain preserves the full original 9:16 frame without cropping.
      const scale = Math.min(width / image.naturalWidth, height / image.naturalHeight);
      const drawWidth = image.naturalWidth * scale;
      const drawHeight = image.naturalHeight * scale;
      const x = (width - drawWidth) / 2;
      const y = (height - drawHeight) / 2;
      context.drawImage(image, x, y, drawWidth, drawHeight);
    };

    const trimCache = () => {
      if (cache.size <= CACHE_LIMIT) return;
      const keep = new Set([
        currentFrame,
        currentFrame - 1,
        currentFrame + 1,
        currentFrame + 2
      ]);
      for (const key of cache.keys()) {
        if (cache.size <= CACHE_LIMIT) break;
        if (!keep.has(key)) cache.delete(key);
      }
    };

    const loadFrame = (index, shouldDraw = false) => {
      if (index < 0 || index >= FRAME_COUNT || disposed) return;
      const cached = cache.get(index);
      if (cached) {
        // Refresh insertion order so recently used images stay in the small cache.
        cache.delete(index);
        cache.set(index, cached);
        if (shouldDraw && index === currentFrame && cached.complete) draw(cached);
        return;
      }

      const image = new Image();
      cache.set(index, image);
      image.decoding = 'async';
      image.onload = () => {
        if (disposed) return;
        if (!didBecomeReady && index === 0) {
          didBecomeReady = true;
          onReady?.();
        }
        if (shouldDraw && index === currentFrame) draw(image);
        trimCache();
      };
      image.onerror = () => {
        if (index === 0) onError?.();
        cache.delete(index);
      };
      image.src = frameUrl(index);
    };

    const goTo = (requestedFrame) => {
      const next = Math.max(0, Math.min(FRAME_COUNT - 1, Math.round(requestedFrame)));
      currentFrame = next;
      loadFrame(next, true);

      // Small directional neighborhood: avoids decoding all 187 images into memory.
      loadFrame(next + 1);
      loadFrame(next + 2);
      loadFrame(next - 1);
      trimCache();
    };

    controllerRef.current = { goTo, frameCount: FRAME_COUNT };
    goTo(0);

    const resize = () => {
      const image = cache.get(currentFrame);
      if (image?.complete && image.naturalWidth) draw(image);
    };
    resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);

    return () => {
      disposed = true;
      resizeObserver?.disconnect();
      if (controllerRef.current?.goTo === goTo) controllerRef.current = null;
      cache.clear();
    };
  }, [controllerRef, onReady, onError]);

  return <canvas ref={canvasRef} className="frame-canvas" aria-hidden="true" />;
}
