/**
 * Luz volumétrica del hero «Capas»: un haz que cae sobre la factura, polvo en suspensión
 * y niebla baja. WebGL crudo, un solo triángulo, sin dependencias. Se dibuja a media
 * resolución y a ~30 fps porque todo lo que pinta es suave y lento.
 */

export type LightState = {
  /** Centro del objeto en px CSS, desde la esquina superior izquierda del lienzo. */
  fx: number;
  fy: number;
  /** Intensidad del haz, 0..1. */
  on: number;
};

const VERT = `attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`;

const FRAG = `
precision highp float;
uniform vec2 uRes;
uniform vec2 uFocus;
uniform float uTime;
uniform float uOn;

float hash(vec2 p){
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
             mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}
float fbm(vec2 p){
  float a = 0.5, s = 0.0;
  for (int i = 0; i < 4; i++) { s += a * noise(p); p = p * 2.03 + vec2(17.1, 9.2); a *= 0.5; }
  return s;
}

void main(){
  vec2 uv = gl_FragCoord.xy / uRes;
  vec2 p = (gl_FragCoord.xy - uFocus) / uRes.y;

  vec3 col = vec3(0.0275, 0.0392, 0.0745);
  col += vec3(0.008, 0.013, 0.040) * smoothstep(1.3, 0.0, length(p - vec2(0.0, -0.6)));

  // Haz: nace arriba y un poco a la derecha del objeto, y cae sobre él.
  vec2 src = vec2(0.24, 1.12);
  vec2 d = p - src;
  vec2 axis = normalize(-src);
  float along = dot(d, axis);
  float across = dot(d, vec2(-axis.y, axis.x));
  float ang = across / max(along, 0.001);
  float cone = exp(-pow(ang / 0.2, 2.0) * 1.5) * smoothstep(0.0, 0.3, along);
  float rays = 0.7 + 0.3 * noise(vec2(ang * 24.0 + 3.0, uTime * 0.05));
  rays *= 0.86 + 0.14 * noise(vec2(ang * 64.0, uTime * 0.035 + 7.0));
  float fall = smoothstep(2.4, 0.9, along) / (1.0 + along * along * 0.5);
  float dust = fbm(p * vec2(1.7, 1.2) + vec2(uTime * 0.012, uTime * 0.02));
  float beam = cone * rays * fall * (0.4 + 0.95 * dust);
  vec3 beamCol = mix(vec3(0.19, 0.28, 0.86), vec3(0.6, 0.71, 1.0), cone * cone);
  col += beamCol * beam * 0.74 * uOn;

  // Halo: la hoja devuelve luz al aire que la rodea.
  vec2 h = p * vec2(1.0, 0.82);
  col += vec3(0.15, 0.22, 0.62) * exp(-dot(h, h) * 4.0) * 0.4 * uOn;

  // Piso: la luz se posa bajo el objeto y una niebla baja se arrastra.
  float fy = p.y + 0.47;
  float pool = exp(-p.x * p.x * 3.0 - fy * fy * 70.0);
  col += vec3(0.2, 0.28, 0.82) * pool * 0.3 * uOn;
  float low = smoothstep(0.05, -0.62, p.y) * fbm(vec2(p.x * 1.3 - uTime * 0.018, p.y * 3.2 + uTime * 0.008));
  col += vec3(0.045, 0.065, 0.19) * low * 0.6;

  col *= 1.0 - 0.42 * smoothstep(0.55, 1.35, length((uv - 0.5) * vec2(1.3, 1.05)) * 1.5);
  col += (hash(gl_FragCoord.xy + fract(uTime) * 61.0) - 0.5) * (2.2 / 255.0);
  gl_FragColor = vec4(col, 1.0);
}`;

function compile(gl: WebGLRenderingContext, type: number, source: string) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return null;
  return shader;
}

/**
 * Enciende la luz. Devuelve la función que la apaga, o null si no hay WebGL utilizable
 * (en ese caso queda el haz en CSS que ya está debajo).
 */
export function startLight(canvas: HTMLCanvasElement, read: () => LightState, still: boolean): (() => void) | null {
  const gl = canvas.getContext("webgl", {
    alpha: false,
    antialias: false,
    depth: false,
    stencil: false,
    powerPreference: "low-power",
    failIfMajorPerformanceCaveat: true,
  });
  if (!gl) return null;

  const vs = compile(gl, gl.VERTEX_SHADER, VERT);
  const fs = compile(gl, gl.FRAGMENT_SHADER, FRAG);
  const program = gl.createProgram();
  if (!vs || !fs || !program) return null;
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);

  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(program, "p");
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

  const uRes = gl.getUniformLocation(program, "uRes");
  const uFocus = gl.getUniformLocation(program, "uFocus");
  const uTime = gl.getUniformLocation(program, "uTime");
  const uOn = gl.getUniformLocation(program, "uOn");

  /** Media resolución: el haz y la niebla no tienen detalle fino; el grano va aparte, en CSS. */
  const SCALE = 0.5;
  let cssW = 1;
  let cssH = 1;
  const resize = () => {
    cssW = canvas.clientWidth || 1;
    cssH = canvas.clientHeight || 1;
    const w = Math.max(2, Math.min(1280, Math.round(cssW * SCALE)));
    const h = Math.max(2, Math.min(900, Math.round(cssH * SCALE)));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
      gl.viewport(0, 0, w, h);
    }
  };

  let raf = 0;
  let visible = true;
  let alive = true;
  let odd = false;
  let shown = false;
  const start = performance.now();

  const draw = () => {
    const state = read();
    const kx = canvas.width / cssW;
    const ky = canvas.height / cssH;
    gl.uniform2f(uRes, canvas.width, canvas.height);
    gl.uniform2f(uFocus, state.fx * kx, (cssH - state.fy) * ky);
    gl.uniform1f(uTime, still ? 12 : (performance.now() - start) / 1000);
    gl.uniform1f(uOn, state.on);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (!shown) {
      shown = true;
      canvas.classList.add("is-on");
    }
  };

  const loop = () => {
    raf = 0;
    if (!alive || !visible || document.hidden) return;
    odd = !odd;
    if (odd) draw();
    raf = requestAnimationFrame(loop);
  };
  const wake = () => {
    if (!raf && alive && visible && !document.hidden && !still) raf = requestAnimationFrame(loop);
  };

  const onResize = () => {
    resize();
    if (still) draw();
  };
  const observer =
    typeof IntersectionObserver === "function"
      ? new IntersectionObserver(([entry]) => {
          visible = entry.isIntersecting;
          wake();
        })
      : null;
  const onLost = (event: Event) => {
    event.preventDefault();
    alive = false;
    canvas.classList.remove("is-on");
  };

  resize();
  draw();
  observer?.observe(canvas);
  window.addEventListener("resize", onResize);
  document.addEventListener("visibilitychange", wake);
  canvas.addEventListener("webglcontextlost", onLost);
  wake();

  return () => {
    alive = false;
    if (raf) cancelAnimationFrame(raf);
    observer?.disconnect();
    window.removeEventListener("resize", onResize);
    document.removeEventListener("visibilitychange", wake);
    canvas.removeEventListener("webglcontextlost", onLost);
  };
}
