import { useEffect, useRef } from 'react';

export type FieldMode = 'liquid' | 'vortex' | 'ripple';

interface InteractiveHeroFieldProps {
  mode: FieldMode;
  syncKey: number;
}

const VERTEX_SHADER = `
  attribute vec2 a_position;
  varying vec2 v_uv;
  void main() {
    v_uv = a_position * 0.5 + 0.5;
    gl_Position = vec4(a_position, 0.0, 1.0);
  }
`;

const FRAGMENT_SHADER = `
  precision mediump float;
  varying vec2 v_uv;
  uniform float u_time;
  uniform vec2 u_resolution;
  uniform vec2 u_mouse;
  uniform sampler2D u_touch;

  // Analytical silk fold field for smooth, high-contrast velvet ribbons
  float silkField(vec2 p, float t) {
    float v = 0.0;
    vec2 q = p;
    for (float i = 1.0; i <= 3.0; i += 1.0) {
      q.x += sin(q.y * 1.45 + t * (0.55 + i * 0.14) + i * 1.3) * (0.42 / i);
      q.y += cos(q.x * 1.35 - t * (0.45 + i * 0.12) + i * 2.1) * (0.42 / i);
      v += sin(q.x * 1.6 + q.y * 1.2 + t * 0.4) / i;
    }
    return v * 0.5 + 0.5;
  }

  void main() {
    float aspect = u_resolution.x / max(u_resolution.y, 1.0);
    vec2 uv = v_uv;

    // Sample offscreen 96x96 TouchTexture (rg = signed velocity centered at 0.5, b = wake energy)
    vec4 touch = texture2D(u_touch, uv);
    vec2 force = (touch.rg - 0.5) * 2.0;
    float energy = touch.b;

    // Liquid refraction displacement
    vec2 distortedUv = uv - force * 0.18;
    vec2 p = (distortedUv - 0.5) * vec2(aspect, 1.0) * 1.95;

    // Soft direct cursor lens pull
    vec2 m = (u_mouse - 0.5) * vec2(aspect, 1.0) * 1.95;
    float mDist = length(p - m);
    float mGlow = exp(-mDist * 1.45);
    p -= normalize(p - m + 0.0001) * mGlow * 0.12;

    float t = u_time * 0.42;
    float s = silkField(p, t);
    float sx = silkField(p + vec2(0.02, 0.0), t);
    float sy = silkField(p + vec2(0.0, 0.02), t);

    // Specular ridge sheen along flowing silk folds
    vec3 normal = normalize(vec3((s - sx) * 8.0, (s - sy) * 8.0, 1.0));
    vec3 lightDir = normalize(vec3(0.45 + (u_mouse.x - 0.5) * 0.6, 0.65 + (u_mouse.y - 0.5) * 0.6, 0.9));
    float spec = pow(max(dot(normal, lightDir), 0.0), 10.0);
    float ridge = smoothstep(0.42, 0.95, s);

    // Curated Obsidian + Smoked Charcoal + Velvet Crimson Silk Palette
    vec3 voidBlack = vec3(0.035, 0.035, 0.043);    // #09090b
    vec3 satinCharcoal = vec3(0.082, 0.075, 0.088);
    vec3 velvetCrimson = vec3(0.42, 0.045, 0.075);
    vec3 pureCrimson = vec3(0.863, 0.149, 0.149);  // #dc2626
    vec3 warmPaper = vec3(0.953, 0.941, 0.91);     // #f3f0e8

    vec3 col = mix(voidBlack, satinCharcoal, smoothstep(0.15, 0.65, s));
    col = mix(col, velvetCrimson, ridge * 0.68);
    col += pureCrimson * spec * (0.28 + energy * 0.65 + mGlow * 0.35);
    col += pureCrimson * energy * 0.24;
    col += warmPaper * pow(spec, 3.0) * (0.04 + energy * 0.12);

    // Keep text legibility crisp via soft peripheral vignette
    float vig = smoothstep(1.55, 0.35, length((uv - 0.5) * vec2(aspect, 1.0)));
    col *= mix(0.68, 1.0, vig);

    gl_FragColor = vec4(col, 1.0);
  }
`;

interface TrailPoint {
  x: number;
  y: number;
  vx: number;
  vy: number;
  age: number;
  maxAge: number;
  radius: number;
  isRing?: boolean;
}

/**
 * 2025/2026 Liquid Silk + TouchTexture Refraction Hero Background (60fps, zero dots/blobs).
 */
export function InteractiveHeroField({ mode, syncKey }: InteractiveHeroFieldProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const modeRef = useRef<FieldMode>(mode);
  modeRef.current = mode;

  const trailsRef = useRef<TrailPoint[]>([]);
  const mountedRef = useRef(false);

  // Inject gentle silk ripple when active Hero showcase transitions
  useEffect(() => {
    if (!mountedRef.current) {
      mountedRef.current = true;
      return;
    }
    trailsRef.current.push({
      x: 0.7,
      y: 0.5,
      vx: 0.018,
      vy: -0.012,
      age: 0,
      maxAge: 52,
      radius: 26,
      isRing: true,
    });
  }, [syncKey]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const gl = canvas.getContext('webgl', { antialias: false, powerPreference: 'high-performance' });
    if (!gl) return;

    const compile = (type: number, source: string) => {
      const s = gl.createShader(type);
      if (!s) return null;
      gl.shaderSource(s, source);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
        gl.deleteShader(s);
        return null;
      }
      return s;
    };

    const vs = compile(gl.VERTEX_SHADER, VERTEX_SHADER);
    const fs = compile(gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
    if (!vs || !fs) return;

    const program = gl.createProgram();
    if (!program) return;
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
    gl.useProgram(program);

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW
    );

    const posLoc = gl.getAttribLocation(program, 'a_position');
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    // Offscreen 96x96 TouchTexture canvas
    const texSize = 96;
    const touchCanvas = document.createElement('canvas');
    touchCanvas.width = texSize;
    touchCanvas.height = texSize;
    const tCtx = touchCanvas.getContext('2d');
    if (!tCtx) return;

    tCtx.fillStyle = 'rgb(128, 128, 0)';
    tCtx.fillRect(0, 0, texSize, texSize);

    const touchTex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, touchTex);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 1);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

    const timeLoc = gl.getUniformLocation(program, 'u_time');
    const resLoc = gl.getUniformLocation(program, 'u_resolution');
    const mouseLoc = gl.getUniformLocation(program, 'u_mouse');
    const touchLoc = gl.getUniformLocation(program, 'u_touch');

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const targetMouse = { x: 0.72, y: 0.5, lx: 0.72, ly: 0.5 };
    const smoothMouse = { x: 0.72, y: 0.5 };
    const trails = trailsRef.current;

    const resize = () => {
      const scale = Math.min(window.devicePixelRatio || 1, 1.25);
      canvas.width = Math.max(320, Math.floor(canvas.clientWidth * scale));
      canvas.height = Math.max(240, Math.floor(canvas.clientHeight * scale));
      gl.viewport(0, 0, canvas.width, canvas.height);
    };
    resize();

    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      if (e.clientY < rect.top || e.clientY > rect.bottom) return;

      const nx = (e.clientX - rect.left) / Math.max(rect.width, 1);
      const ny = 1 - (e.clientY - rect.top) / Math.max(rect.height, 1);
      let vx = nx - targetMouse.lx;
      let vy = ny - targetMouse.ly;

      if (modeRef.current === 'vortex') {
        const rotX = -vy * 1.4 + vx * 0.5;
        const rotY = vx * 1.4 + vy * 0.5;
        vx = rotX;
        vy = rotY;
      }

      if (Math.hypot(vx, vy) > 0.0015) {
        trails.push({
          x: nx,
          y: ny,
          vx: Math.max(-0.08, Math.min(0.08, vx)),
          vy: Math.max(-0.08, Math.min(0.08, vy)),
          age: 0,
          maxAge: modeRef.current === 'ripple' ? 60 : 46,
          radius: modeRef.current === 'ripple' ? 18 : 14,
          isRing: modeRef.current === 'ripple',
        });
      }

      targetMouse.lx = nx;
      targetMouse.ly = ny;
      targetMouse.x = nx;
      targetMouse.y = ny;
    };

    const onPointerDown = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      if (e.clientY < rect.top || e.clientY > rect.bottom) return;
      const nx = (e.clientX - rect.left) / Math.max(rect.width, 1);
      const ny = 1 - (e.clientY - rect.top) / Math.max(rect.height, 1);
      trails.push({
        x: nx,
        y: ny,
        vx: 0.04,
        vy: 0.04,
        age: 0,
        maxAge: 62,
        radius: 30,
        isRing: true,
      });
    };

    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });

    let isVisible = true;
    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 }
    );
    observer.observe(canvas);

    const start = performance.now();
    let rafId = 0;

    const updateTouchTexture = () => {
      tCtx.fillStyle = 'rgba(128, 128, 0, 0.08)';
      tCtx.fillRect(0, 0, texSize, texSize);

      for (let i = trails.length - 1; i >= 0; i--) {
        const pt = trails[i];
        pt.age += 1;
        if (pt.age >= pt.maxAge) {
          trails.splice(i, 1);
          continue;
        }

        const life = 1 - pt.age / pt.maxAge;
        const px = pt.x * texSize;
        const py = (1 - pt.y) * texSize;
        const rVal = Math.max(0, Math.min(255, Math.round(128 + pt.vx * 1600 * life)));
        const gVal = Math.max(0, Math.min(255, Math.round(128 + pt.vy * 1600 * life)));
        const bVal = Math.max(0, Math.min(255, Math.round(255 * life)));

        if (pt.isRing) {
          const rad = 3 + (pt.age / pt.maxAge) * pt.radius;
          tCtx.strokeStyle = `rgba(${rVal}, ${gVal}, ${bVal}, ${life * 0.75})`;
          tCtx.lineWidth = 2.6;
          tCtx.beginPath();
          tCtx.arc(px, py, rad, 0, Math.PI * 2);
          tCtx.stroke();
        } else {
          const rad = pt.radius * (0.45 + 0.55 * life);
          const grad = tCtx.createRadialGradient(px, py, 0, px, py, rad);
          grad.addColorStop(0, `rgba(${rVal}, ${gVal}, ${bVal}, ${life * 0.75})`);
          grad.addColorStop(1, 'rgba(128, 128, 0, 0)');
          tCtx.fillStyle = grad;
          tCtx.beginPath();
          tCtx.arc(px, py, rad, 0, Math.PI * 2);
          tCtx.fill();
        }
      }

      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, touchTex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, touchCanvas);
    };

    const draw = (now: number) => {
      if (isVisible) {
        const elapsed = prefersReduced ? 1.2 : (now - start) * 0.001;
        smoothMouse.x += (targetMouse.x - smoothMouse.x) * 0.07;
        smoothMouse.y += (targetMouse.y - smoothMouse.y) * 0.07;

        updateTouchTexture();

        gl.uniform1f(timeLoc, elapsed);
        gl.uniform2f(resLoc, canvas.width, canvas.height);
        gl.uniform2f(mouseLoc, smoothMouse.x, smoothMouse.y);
        gl.uniform1i(touchLoc, 0);
        gl.drawArrays(gl.TRIANGLES, 0, 6);
      }
      if (!prefersReduced) {
        rafId = requestAnimationFrame(draw);
      }
    };

    rafId = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(rafId);
      observer.disconnect();
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
    />
  );
}
