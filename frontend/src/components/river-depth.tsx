'use client';

import { useEffect, useRef, type RefObject } from 'react';
import { riverFragment, riverVertex } from './river-shaders';

function riverMesh(columns = 48, rows = 30) {
  const points: number[] = [];
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < columns; col++) {
      const left = col / columns, right = (col + 1) / columns;
      const top = row / rows, bottom = (row + 1) / rows;
      points.push(left, top, right, top, left, bottom, right, top, right, bottom, left, bottom);
    }
  }
  return new Float32Array(points);
}

function prepareRiver(gl: WebGLRenderingContext) {
  const program = gl.createProgram();
  const texture = gl.createTexture();
  const buffer = gl.createBuffer();
  function dispose() {
    gl.useProgram(null);
    gl.deleteProgram(program);
    gl.deleteBuffer(buffer);
    gl.deleteTexture(texture);
  }
  if (!program || !texture || !buffer) { dispose(); return; }
  for (const [type, text] of [[gl.VERTEX_SHADER, riverVertex], [gl.FRAGMENT_SHADER, riverFragment]] as const) {
    const shader = gl.createShader(type);
    if (!shader) { dispose(); return; }
    gl.shaderSource(shader, text);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) { dispose(); return; }
  gl.useProgram(program);
  const mesh = riverMesh();
  const vertexCount = mesh.length / 2;
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, mesh, gl.STATIC_DRAW);
  const point = gl.getAttribLocation(program, 'point');
  gl.enableVertexAttribArray(point);
  gl.vertexAttribPointer(point, 2, gl.FLOAT, false, 0, 0);
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  const camera = gl.getUniformLocation(program, 'camera');
  const cropUniform = gl.getUniformLocation(program, 'crop');
  const range = gl.getUniformLocation(program, 'sourceRange');
  const time = gl.getUniformLocation(program, 'seconds');
  const touch = gl.getUniformLocation(program, 'touchWave');
  return {
    dispose,
    upload(image: HTMLImageElement) {
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, image);
      return gl.getError() === gl.NO_ERROR;
    },
    resize(crop: Float32Array, origin: number, fraction: number) {
      gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
      gl.uniform4fv(cropUniform, crop);
      gl.uniform2f(range, origin, fraction);
    },
    draw(x: number, y: number, z: number, elapsed: number, ripple: Float32Array) {
      gl.uniform3f(camera, x, y, z);
      gl.uniform3fv(touch, ripple);
      gl.uniform1f(time, elapsed);
      gl.drawArrays(gl.TRIANGLES, 0, vertexCount);
    },
  };
}

type RiverProps = {
  scene: RefObject<HTMLDivElement | null>;
  photo: RefObject<HTMLImageElement | null>;
  className: string;
};

export function RiverDepth({ scene, photo, className }: RiverProps) {
  const surface = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = surface.current, stage = scene.current, image = photo.current;
    if (!canvas || !stage || !image) return;
    const motion = window.matchMedia('(prefers-reduced-motion: no-preference)');
    const listeners = new AbortController();
    const options = { signal: listeners.signal };
    const crop = new Float32Array(4);
    const ripple = new Float32Array([0, 0, 3]);
    let renderer: ReturnType<typeof prepareRiver>;
    let disabled = false;
    let textureSource = '';
    let origin = 0, fraction = 1;
    let frame = 0, timer = 0;
    let lastDraw = 0, elapsed = 0, touchedAt = -3;
    let lookX = 0, lookY = 0, travel = 0;

    function stop() {
      cancelAnimationFrame(frame);
      window.clearTimeout(timer);
      lastDraw = 0;
    }

    function draw(now: number) {
      if (!renderer || !canvas || !stage) return;
      const dt = lastDraw ? Math.min(.1, (now - lastDraw) / 1000) : 0;
      lastDraw = now;
      elapsed += dt;
      const ease = 1 - Math.exp(-10 * dt);
      const style = stage.style;
      lookX += (Number(style.getPropertyValue('--look-x')) - lookX) * ease;
      lookY += (Number(style.getPropertyValue('--look-y')) - lookY) * ease;
      travel += (Number(style.getPropertyValue('--travel')) - travel) * ease;
      ripple[2] = elapsed - touchedAt;
      renderer.draw(lookX, lookY, travel, elapsed, ripple);
      canvas.style.visibility = 'visible';
      // Wake only for frames we can display. The water needs at most 30 updates/s.
      timer = window.setTimeout(() => { frame = requestAnimationFrame(draw); }, 1000 / 30 - 5);
    }

    function sync() {
      stop();
      if (!canvas || !stage || !image) return;
      const active = stage.dataset.awake === 'true' && stage.dataset.ready === 'true';
      if (disabled || !active || document.hidden || !motion.matches || !image.complete || !image.naturalWidth) {
        canvas.style.visibility = 'hidden';
        return;
      }
      try {
        if (!renderer) {
          const gl = canvas.getContext('webgl', { alpha: false, antialias: false, depth: false, powerPreference: 'low-power' });
          renderer = gl ? prepareRiver(gl) : undefined;
          if (!renderer) { disabled = true; return; }
        }
        if (image.currentSrc !== textureSource) {
          if (!renderer.upload(image)) throw new Error('Texture unavailable');
          textureSource = image.currentSrc;
        }
        const width = canvas.clientWidth, height = canvas.clientHeight;
        if (!width || !height) return;
        const pixelBudget = width < 740 ? 241_000 : 1_050_000;
        const pixelRatio = Math.min(window.devicePixelRatio, 1.5, Math.sqrt(pixelBudget / (width * height)));
        const targetWidth = Math.round(width * pixelRatio), targetHeight = Math.round(height * pixelRatio);
        if (canvas.width !== targetWidth) canvas.width = targetWidth;
        if (canvas.height !== targetHeight) canvas.height = targetHeight;
        const cover = Math.max(width / image.naturalWidth, height / image.naturalHeight);
        const [focusX, focusY] = getComputedStyle(image).objectPosition.split(' ').map(position => parseFloat(position) / 100);
        crop[0] = width / (image.naturalWidth * cover);
        crop[1] = height / (image.naturalHeight * cover);
        crop[2] = (1 - crop[0]) * focusX;
        crop[3] = (1 - crop[1]) * focusY;
        const portrait = image.naturalWidth < image.naturalHeight;
        // The portrait plate is a 708px window starting at x=914 on the 1774px master.
        origin = portrait ? 914 / 1774 : 0;
        fraction = portrait ? 708 / 1774 : 1;
        renderer.resize(crop, origin, fraction);
        frame = requestAnimationFrame(draw);
      } catch {
        renderer?.dispose();
        renderer = undefined;
        disabled = true;
        canvas.style.visibility = 'hidden';
      }
    }

    function disturbWater(event: MouseEvent) {
      if (!canvas || canvas.style.visibility !== 'visible' || !event.detail ||
          (event.target instanceof Element && event.target.closest('a,button'))) return;
      const rect = canvas.getBoundingClientRect();
      const y = crop[3] + crop[1] * (event.clientY - rect.top) / rect.height;
      if (y < 0.685) return;
      ripple[0] = origin + fraction * (crop[2] + crop[0] * (event.clientX - rect.left) / rect.width);
      ripple[1] = y;
      touchedAt = elapsed;
    }

    canvas.addEventListener('webglcontextlost', event => {
      event.preventDefault();
      stop();
      canvas.style.visibility = 'hidden';
      renderer = undefined;
      disabled = true;
    }, options);
    canvas.addEventListener('webglcontextrestored', () => {
      textureSource = '';
      disabled = false;
      sync();
    }, options);
    stage.parentElement?.addEventListener('click', disturbWater, { ...options, passive: true });
    image.addEventListener('load', sync, options);
    motion.addEventListener('change', sync, options);
    document.addEventListener('visibilitychange', sync, options);
    const visibility = new MutationObserver(sync);
    visibility.observe(stage, { attributes: true, attributeFilter: ['data-ready', 'data-awake'] });
    const size = new ResizeObserver(sync);
    size.observe(canvas);
    sync();
    return () => {
      stop();
      listeners.abort();
      visibility.disconnect();
      size.disconnect();
      renderer?.dispose();
      canvas.style.visibility = 'hidden';
    };
  }, [photo, scene]);

  return <canvas ref={surface} className={className} style={{ visibility: 'hidden' }} aria-hidden="true" />;
}
