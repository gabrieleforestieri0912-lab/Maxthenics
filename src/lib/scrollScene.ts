import {
  ACESFilmicToneMapping, BoxGeometry, BufferAttribute, BufferGeometry, Color, DirectionalLight, LatheGeometry, Mesh, MeshBasicMaterial,
  MeshStandardMaterial, PCFShadowMap, PerspectiveCamera, PMREMGenerator, Points, Scene, ShaderMaterial, Vector2, WebGLRenderer,
  type Object3D,
} from 'three';

/** Fondo delle sezioni 3D: lo stesso di `bg-zinc-950`. */
export const BACKGROUND = 0x131210;

/** Dati di un fotogramma: `t` e' la tappa (0, 1, 2...), `speed` la velocita' dello scroll fra -1 e 1. */
export interface Frame {
  t: number;
  speed: number;
  dt: number;
  wide: boolean;
}

export interface Stage {
  scene: Scene;
  camera: PerspectiveCamera;
  canvas: HTMLCanvasElement;
  dust: Dust;
}

/** Costruisce gli oggetti e restituisce la funzione che li muove: `true` se qualcosa si sta ancora muovendo. */
export type Build = (stage: Stage) => (frame: Frame) => boolean;

export interface MountOptions {
  build: Build;
  /** Tappa richiesta dallo scroll */
  progress: () => number;
  reducedMotion: boolean;
}

export const clamp = (x: number, min: number, max: number) => Math.min(Math.max(x, min), max);
export const mix = (a: number, b: number, f: number) => a + (b - a) * f;

/** Passa da una tappa alla successiva lasciando un tratto fermo su ognuna. */
export function holdStep(t: number, last: number): number {
  const c = clamp(t, 0, last);
  const i = Math.floor(c);
  const f = clamp((c - i - 0.18) / 0.64, 0, 1);
  return i + f * f * f * (f * (6 * f - 15) + 10);
}

/** Molla smorzata: gli anelli dondolano e si fermano da soli. */
export class Spring {
  value = 0;
  private velocity = 0;
  constructor(private stiffness: number, private damping: number, private limit: number) {}
  step(push: number, dt: number) {
    for (let k = 0; k < 4; k++) {
      this.velocity += ((-this.stiffness * this.value - this.damping * this.velocity + push) * dt) / 4;
      this.value += (this.velocity * dt) / 4;
    }
    this.value = clamp(this.value, -this.limit, this.limit);
    return Math.abs(this.value) + Math.abs(this.velocity) > 0.003;
  }
}

/** Polvere di magnesite: granelli che si alzano, rallentano nell'aria e svaniscono. */
export class Dust {
  readonly points: Points<BufferGeometry, ShaderMaterial>;
  private next = 0;
  private alive = 0;
  private velocity: Float32Array;
  private life: Float32Array;
  private span: Float32Array;
  private strength: Float32Array;

  constructor(private count: number) {
    const geometry = new BufferGeometry();
    geometry.setAttribute('position', new BufferAttribute(new Float32Array(count * 3), 3));
    geometry.setAttribute('aSize', new BufferAttribute(new Float32Array(count), 1));
    geometry.setAttribute('aAlpha', new BufferAttribute(new Float32Array(count), 1));
    this.velocity = new Float32Array(count * 3);
    this.life = new Float32Array(count);
    this.span = new Float32Array(count).fill(1);
    this.strength = new Float32Array(count);
    const material = new ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: { uScale: { value: 1 } },
      vertexShader: `attribute float aSize; attribute float aAlpha; uniform float uScale; varying float vAlpha;
        void main() {
          vAlpha = aAlpha;
          vec4 p = modelViewMatrix * vec4(position, 1.0);
          gl_PointSize = aSize * uScale / -p.z;
          gl_Position = projectionMatrix * p;
        }`,
      fragmentShader: `varying float vAlpha;
        void main() {
          float d = length(gl_PointCoord - 0.5) * 2.0;
          gl_FragColor = vec4(0.94, 0.92, 0.88, vAlpha * pow(max(1.0 - d, 0.0), 1.6));
        }`,
    });
    this.points = new Points(geometry, material);
    this.points.frustumCulled = false;
    this.points.renderOrder = 20;
  }

  emit(x: number, y: number, z: number, vx: number, vy: number, vz: number) {
    const i = this.next;
    this.next = (i + 1) % this.count;
    const { position, aSize } = this.points.geometry.attributes;
    position.setXYZ(i, x, y, z);
    // Pochi sbuffi larghi e trasparenti, molti granelli piccoli e netti
    const puff = Math.random() < 0.22;
    aSize.setX(i, puff ? 0.12 + Math.random() * 0.22 : 0.012 + Math.random() * 0.022);
    this.strength[i] = puff ? 0.07 : 0.75;
    this.span[i] = this.life[i] = puff ? 1.2 + Math.random() : 0.7 + Math.random() * 1.3;
    this.velocity.set([vx, vy, vz], i * 3);
    this.alive = Math.max(this.alive, this.life[i]);
  }

  step(dt: number, scale: number) {
    if (this.alive <= 0) return false;
    this.alive -= dt;
    this.points.material.uniforms.uScale.value = scale;
    const { position, aAlpha, aSize } = this.points.geometry.attributes;
    const drag = Math.exp(-2.4 * dt);
    for (let i = 0; i < this.count; i++) {
      if (this.life[i] <= 0) continue;
      this.life[i] -= dt;
      const j = i * 3;
      this.velocity[j] *= drag;
      this.velocity[j + 1] = this.velocity[j + 1] * drag - 0.16 * dt;
      this.velocity[j + 2] *= drag;
      position.setXYZ(
        i,
        position.getX(i) + this.velocity[j] * dt,
        position.getY(i) + this.velocity[j + 1] * dt,
        position.getZ(i) + this.velocity[j + 2] * dt
      );
      const f = Math.max(this.life[i] / this.span[i], 0);
      aAlpha.setX(i, this.strength[i] * Math.min(f * 1.6, 1) * Math.min((1 - f) * 12, 1));
    }
    position.needsUpdate = aAlpha.needsUpdate = aSize.needsUpdate = true;
    return true;
  }
}

const metal = (color: number, metalness: number, roughness: number) => new MeshStandardMaterial({ color, metalness, roughness });
/** Un materiale per tipo, condiviso da tutti i pezzi della scena. */
export const createMaterials = () => ({
  steel: metal(0xb9b4ab, 1, 0.3),
  black: metal(0x4a453e, 0.6, 0.42),
  iron: metal(0x57514a, 0.8, 0.45),
  red: metal(0xb81616, 0.2, 0.45),
  wood: metal(0xb98650, 0, 0.55),
  chalk: metal(0xefeae0, 0, 1),
  strap: metal(0x1a1713, 0, 0.85),
});

/** Profilo di un disco in ghisa di raggio `r`, con mozzo e bordo in rilievo. */
export function plateGeometry(r: number) {
  const w = 0.055;
  const profile = [
    [0.06, -w], [0.17, -w], [0.2, -w * 0.45], [r * 0.76, -w * 0.45], [r * 0.82, -w], [r * 0.97, -w], [r, -w * 0.6],
    [r, w * 0.6], [r * 0.97, w], [r * 0.82, w], [r * 0.76, w * 0.45], [0.2, w * 0.45], [0.17, w], [0.06, w], [0.06, -w],
  ];
  return new LatheGeometry(profile.map(([x, y]) => new Vector2(x, y)), 64);
}

export function sun(scene: Scene, position: [number, number, number], intensity: number, reach: number) {
  const key = new DirectionalLight(0xfff1dc, intensity);
  key.position.set(...position);
  key.castShadow = true;
  key.shadow.mapSize.setScalar(window.innerWidth >= 1024 ? 2048 : 1024);
  key.shadow.bias = -0.0004;
  key.shadow.normalBias = 0.02;
  Object.assign(key.shadow.camera, { left: -reach, right: reach, top: reach, bottom: -reach, near: 0.1, far: 26 });
  scene.add(key, key.target);
  return key;
}

/** Riflessi: tre pannelli luminosi, come i neon di una palestra di sera. */
function studio(renderer: WebGLRenderer) {
  const room = new Scene();
  room.background = new Color(0x0b0a09);
  const panel = (color: number, power: number, at: [number, number, number], size: [number, number, number]) => {
    const mesh = new Mesh(new BoxGeometry(...size), new MeshBasicMaterial({ color: new Color(color).multiplyScalar(power) }));
    mesh.position.set(...at);
    room.add(mesh);
  };
  panel(0xfff4e2, 9, [0, 6, 1], [7, 0.1, 2]);
  panel(0xfff4e2, 5, [-6, 2, 3], [0.1, 4, 1.4]);
  panel(0xe8eeff, 3, [6, 1, -3], [0.1, 5, 1.2]);
  const generator = new PMREMGenerator(renderer);
  const target = generator.fromScene(room, 0.03);
  generator.dispose();
  disposeTree(room);
  return target;
}

function disposeTree(root: Object3D) {
  root.traverse((o) => {
    if (!(o instanceof Mesh || o instanceof Points)) return;
    o.geometry.dispose();
    for (const m of [o.material].flat()) {
      (m as MeshStandardMaterial).map?.dispose();
      m.dispose();
    }
  });
}

/** Monta una scena nel canvas. `wake` va chiamata allo scroll: quando tutto e' fermo non si disegna nulla. */
export async function mountScrollScene(canvas: HTMLCanvasElement, { build, progress, reducedMotion }: MountOptions) {
  const renderer = new WebGLRenderer({ canvas, antialias: true });
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.2;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  const scene = new Scene();
  scene.background = new Color(BACKGROUND);
  const environment = studio(renderer);
  scene.environment = environment.texture;
  const camera = new PerspectiveCamera(35, 1, 0.1, 80);
  const dust = new Dust(reducedMotion ? 1 : 900);
  scene.add(dust.points);
  const update = build({ scene, camera, canvas, dust });

  let shown = progress();
  let before = shown;
  let speed = 0;
  let last = 0;
  let frame = 0;
  const draw = (dt: number) => {
    const h = canvas.clientHeight;
    if (!h) return false;
    const moving = update({ t: shown, speed: reducedMotion ? 0 : speed, dt, wide: canvas.clientWidth >= 1024 });
    const dusty = dust.step(dt, renderer.domElement.height / (2 * Math.tan((camera.fov * Math.PI) / 360)));
    renderer.render(scene, camera);
    return moving || dusty;
  };
  const tick = (now: number) => {
    frame = 0;
    const dt = last ? clamp((now - last) / 1000, 0.001, 0.05) : 1 / 60;
    last = now;
    const goal = reducedMotion ? Math.round(progress()) : progress();
    speed += (clamp((goal - before) / dt / 2.2, -1.4, 1.4) - speed) * Math.min(1, dt * 12);
    before = goal;
    shown = reducedMotion || Math.abs(goal - shown) < 0.0015 ? goal : shown + (goal - shown) * (1 - Math.exp(-dt * 9));
    const moving = draw(dt);
    if ((moving && !reducedMotion) || shown !== goal || Math.abs(speed) > 0.004) wake();
    else last = speed = 0;
  };
  const wake = () => {
    if (!frame) frame = requestAnimationFrame(tick);
  };
  const layout = () => {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, w >= 1024 ? 1.75 : 1.5));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    draw(0.001);
  };
  // Gli shader si compilano in parallelo, senza fermare la pagina
  await renderer.compileAsync(scene, camera);
  const resize = new ResizeObserver(layout);
  resize.observe(canvas);

  return {
    wake,
    dispose() {
      cancelAnimationFrame(frame);
      resize.disconnect();
      disposeTree(scene);
      environment.dispose();
      renderer.dispose();
    },
  };
}
