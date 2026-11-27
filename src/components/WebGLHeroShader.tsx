import { useEffect, useRef } from 'react';

const VERTEX_SHADER = `
  attribute vec2 a_position;
  void main() {
    gl_Position = vec4(a_position, 0.0, 1.0);
  }
`;

const FRAGMENT_SHADER = `
  precision mediump float;
  uniform vec2 u_resolution;
  uniform vec2 u_mouse;
  uniform vec2 u_mouseVel;
  uniform vec2 u_clickPos;
  uniform float u_clickAge;
  uniform float u_time;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  float fbm(vec2 p) {
    float v = 0.0;
    v += 0.56 * noise(p);
    p = mat2(0.8, 0.6, -0.6, 0.8) * p * 2.08;
    v += 0.36 * noise(p);
    return v;
  }

  void main() {
    vec2 uv = gl_FragCoord.xy / u_resolution.xy;
    float aspect = u_resolution.x / max(u_resolution.y, 1.0);
    vec2 p = (uv - 0.5) * vec2(aspect, 1.0);

    // Cursor magnetic vortex + velocity pull
    vec2 m = (u_mouse - 0.5) * vec2(aspect, 1.0);
    vec2 toMouse = p - m;
    float dist = length(toMouse);
    float pull = exp(-dist * 2.1);
    vec2 warpedP = p - toMouse * pull * 0.24 + u_mouseVel * pull * 0.45;

    // Expanding click shockwave ring
    vec2 c = (u_clickPos - 0.5) * vec2(aspect, 1.0);
    float clickDist = length(p - c);
    float ringRadius = u_clickAge * 1.15;
    float ring = exp(-abs(clickDist - ringRadius) * 18.0) * exp(-u_clickAge * 1.4);
    warpedP += normalize(p - c + 0.0001) * ring * 0.08;

    float t = u_time * 0.18;
    float f = fbm(warpedP * 2.25 + vec2(t, -t * 0.65) + pull * 0.45);

    float contour = abs(fract(f * 7.6) - 0.5);
    float line = smoothstep(0.055, 0.0, contour);

    vec3 base = vec3(0.035, 0.035, 0.043);    // #09090b matte obsidian
    vec3 ridge = vec3(0.125, 0.082, 0.085);  // elevated crimson charcoal
    vec3 crimson = vec3(0.89, 0.14, 0.15);   // #dc2626 true crimson
    vec3 spark = vec3(1.0, 0.32, 0.28);      // luminous highlight on interaction

    vec3 col = mix(base, ridge, smoothstep(0.2, 0.85, f));
    col += vec3(0.95, 0.94, 0.91) * line * 0.055;
    col += crimson * line * (0.28 + pull * 0.95);
    col += crimson * pull * 0.22;
    col += spark * ring * 0.85;

    float vig = smoothstep(1.38, 0.25, length(p));
    col *= mix(0.62, 1.0, vig);

    gl_FragColor = vec4(col, 1.0);
  }
`;

/**
 * Interactive 60fps WebGL contour backdrop with cursor vortex distortion and click shockwave rings.
 */
export function WebGLHeroShader() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const gl = canvas.getContext('webgl', { antialias: false, powerPreference: 'high-performance' });
    if (!gl) return;

    const compile = (type: number, source: string) => {
      const shader = gl.createShader(type);
      if (!shader) return null;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        gl.deleteShader(shader);
        return null;
      }
      return shader;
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

    const resLoc = gl.getUniformLocation(program, 'u_resolution');
    const mouseLoc = gl.getUniformLocation(program, 'u_mouse');
    const velLoc = gl.getUniformLocation(program, 'u_mouseVel');
    const clickPosLoc = gl.getUniformLocation(program, 'u_clickPos');
    const clickAgeLoc = gl.getUniformLocation(program, 'u_clickAge');
    const timeLoc = gl.getUniformLocation(program, 'u_time');

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const targetMouse = { x: 0.68, y: 0.5 };
    const currentMouse = { x: 0.68, y: 0.5 };
    const mouseVel = { x: 0, y: 0 };
    const clickPos = { x: 0.5, y: 0.5 };
    let clickStartTime = -10;

    const resize = () => {
      const scale = 0.45;
      canvas.width = Math.max(320, Math.floor(canvas.clientWidth * scale));
      canvas.height = Math.max(240, Math.floor(canvas.clientHeight * scale));
      gl.viewport(0, 0, canvas.width, canvas.height);
    };

    resize();

    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / Math.max(rect.width, 1);
      const ny = 1 - (e.clientY - rect.top) / Math.max(rect.height, 1);
      mouseVel.x = Math.max(-0.25, Math.min(0.25, nx - targetMouse.x));
      mouseVel.y = Math.max(-0.25, Math.min(0.25, ny - targetMouse.y));
      targetMouse.x = nx;
      targetMouse.y = ny;
    };

    const onPointerDown = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      if (e.clientY > rect.bottom || e.clientY < rect.top) return;
      clickPos.x = (e.clientX - rect.left) / Math.max(rect.width, 1);
      clickPos.y = 1 - (e.clientY - rect.top) / Math.max(rect.height, 1);
      clickStartTime = (performance.now() - start) * 0.001;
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

    let rafId = 0;
    const start = performance.now();

    const draw = (now: number) => {
      if (isVisible) {
        const elapsed = prefersReduced ? 1.2 : (now - start) * 0.001;
        currentMouse.x += (targetMouse.x - currentMouse.x) * 0.1;
        currentMouse.y += (targetMouse.y - currentMouse.y) * 0.1;
        mouseVel.x *= 0.88;
        mouseVel.y *= 0.88;

        const clickAge = clickStartTime < 0 ? 10.0 : Math.max(0.0, elapsed - clickStartTime);

        gl.uniform2f(resLoc, canvas.width, canvas.height);
        gl.uniform2f(mouseLoc, currentMouse.x, currentMouse.y);
        gl.uniform2f(velLoc, mouseVel.x, mouseVel.y);
        gl.uniform2f(clickPosLoc, clickPos.x, clickPos.y);
        gl.uniform1f(clickAgeLoc, clickAge);
        gl.uniform1f(timeLoc, elapsed);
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
