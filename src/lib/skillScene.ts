import {
  AnimationMixer, BoxGeometry, CylinderGeometry, DirectionalLight, Group, HemisphereLight, LoopOnce, Mesh, MeshStandardMaterial,
  PCFShadowMap, PerspectiveCamera, PlaneGeometry, Scene, ShadowMaterial, SkinnedMesh, Vector3, WebGLRenderer,
} from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

export type Track = 'lever' | 'press';

/** Angolo della camera (azimut, elevazione in gradi) per ogni posa dell'animazione. */
const SHOTS: Record<Track, [number, number][]> = {
  lever: [[24, -4], [38, -2], [64, 2], [60, 6], [40, 13], [70, 1]],
  press: [[-42, 6], [-62, 8], [-38, 15], [-66, 3], [-30, 1]],
};

const BONES = ['head', 'handL', 'handR', 'footL', 'footR', 'shinL', 'shinR', 'pelvis', 'uarmL', 'uarmR'];
const UP = new Vector3(0, 1, 0);
const FLOOR = -0.34;
/** Piedi delle parallele: contano nell'inquadratura della verticale. */
const FEET = [-0.19, 0.19].map((x) => new Vector3(x, FLOOR + 0.08, 0));

/** Passa da una posa alla successiva lasciando un tratto fermo su ognuna. */
export function holdStep(p: number, last: number): number {
  const c = Math.min(Math.max(p, 0), last);
  const i = Math.floor(c);
  const f = Math.min(Math.max((c - i - 0.22) / 0.56, 0), 1);
  return i + f * f * (3 - 2 * f);
}

function rod(from: Vector3, to: Vector3, radius: number, material: MeshStandardMaterial) {
  const dir = to.clone().sub(from);
  const mesh = new Mesh(new CylinderGeometry(radius, radius, dir.length(), 28), material);
  mesh.position.copy(from).addScaledVector(dir, 0.5);
  mesh.quaternion.setFromUnitVectors(UP, dir.normalize());
  mesh.castShadow = true;
  return mesh;
}

function buildGear(track: Track): Group {
  const steel = new MeshStandardMaterial({ color: '#6d6860', roughness: 0.42, metalness: 0.55 });
  const gear = new Group();
  const v = (x: number, y: number, z: number) => new Vector3(x, y, z);
  if (track === 'lever') {
    // Sbarra appesa al soffitto: i montanti salgono, cosi' non coprono mai il corpo
    gear.add(rod(v(-0.62, 0, 0), v(0.62, 0, 0), 0.016, steel));
    for (const x of [-0.62, 0.62]) gear.add(rod(v(x, -0.016, 0), v(x, 4, 0), 0.02, steel));
    return gear;
  }
  for (const x of [-0.19, 0.19]) {
    gear.add(rod(v(x, 0, -0.23), v(x, 0, 0.23), 0.018, steel));
    for (const z of [-0.17, 0.17]) {
      gear.add(rod(v(x, 0, z), v(x, FLOOR, z), 0.014, steel));
      const foot = new Mesh(new BoxGeometry(0.2, 0.02, 0.045), steel);
      foot.position.set(x, FLOOR + 0.01, z);
      foot.castShadow = true;
      gear.add(foot);
    }
  }
  const ground = new Mesh(new PlaneGeometry(9, 9), new ShadowMaterial({ opacity: 0.45 }));
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = FLOOR;
  ground.receiveShadow = true;
  gear.add(ground);
  return gear;
}

interface Options {
  track: Track;
  /** Lato dello schermo occupato dalla figura su desktop */
  side: 'left' | 'right';
  /** Posa richiesta dallo scroll: 0 e' la prima, 1 la seconda... */
  progress: () => number;
  reducedMotion: boolean;
}

/** Il modello e' un GLB compresso con gzip (vedi tools/figure/web.py): i .glb non vengono compressi dalla CDN. */
async function loadFigure(track: Track) {
  const res = await fetch(`/3d/${track}.bin`);
  if (!res.ok || !res.body) throw new Error(`Modello 3D non disponibile (${res.status})`);
  const glb = await new Response(res.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  return new GLTFLoader().parseAsync(glb, '');
}

/** I pantaloncini sono dipinti sulla stessa superficie: `_cloth` e' la distanza dall'orlo, positiva sulla stoffa. */
function paintShorts(material: MeshStandardMaterial) {
  material.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nattribute float _cloth;\nvarying float vCloth;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvCloth = _cloth;');
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying float vCloth;')
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
        float edge = max(fwidth(vCloth), 0.0004);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.50, 0.013, 0.013), smoothstep(-edge, edge, vCloth));`,
      );
  };
}

/** Monta la figura nel canvas. `wake` va chiamata allo scroll: a pagina ferma non si disegna nulla. */
export async function mountSkillScene(canvas: HTMLCanvasElement, { track, side, progress, reducedMotion }: Options) {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;

  const gltf = await loadFigure(track).catch((error) => {
    renderer.dispose();
    throw error;
  });

  const scene = new Scene();
  const figure = gltf.scene;
  /** Una mesh per posa, tutte sullo stesso scheletro: si vede quella della posa piu' vicina. */
  const bodies = SHOTS[track].map((_, i) => figure.getObjectByName(`pose${i}`)!);
  figure.traverse((o) => {
    if (!(o instanceof SkinnedMesh)) return;
    o.frustumCulled = false;
    o.castShadow = o.receiveShadow = true;
    const material = o.material as MeshStandardMaterial;
    material.color.set('#d9d3c8');
    paintShorts(material);
  });
  scene.add(figure, buildGear(track));

  // Una luce dura di lato, come una finestra di palestra; il resto resta in ombra
  const key = new DirectionalLight('#ffefd9', 4.2);
  key.castShadow = true;
  key.shadow.mapSize.setScalar(canvas.clientWidth >= 1024 ? 2048 : 1024);
  key.shadow.radius = 2.5;
  key.shadow.bias = -0.0006;
  key.shadow.normalBias = 0.012;
  Object.assign(key.shadow.camera, { left: -1.6, right: 1.6, top: 1.6, bottom: -1.6, near: 0.5, far: 9 });
  const back = new DirectionalLight('#ffffff', 1.5);
  scene.add(new HemisphereLight('#cfc9bf', '#2a2622', 0.62), key, key.target, back, back.target);

  const mixer = new AnimationMixer(figure);
  const clip = gltf.animations.find((a) => a.name === track)!;
  const action = mixer.clipAction(clip);
  action.setLoop(LoopOnce, 1);
  action.clampWhenFinished = true;
  action.play();
  const last = SHOTS[track].length - 1;
  const pose = (t: number) => {
    action.paused = false;
    action.time = Math.min(t, clip.duration - 1e-4);
    mixer.update(0);
    bodies.forEach((b, i) => (b.visible = i === Math.round(t)));
    figure.updateMatrixWorld(true);
  };

  const camera = new PerspectiveCamera(26, 1, 0.1, 40);
  const joints = BONES.map((n) => figure.getObjectByName(n)!);
  const axes = (az: number, el: number) => {
    const a = (az * Math.PI) / 180;
    const e = (el * Math.PI) / 180;
    const dir = new Vector3(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e));
    const right = new Vector3().crossVectors(UP, dir).normalize();
    return { dir, right, up: new Vector3().crossVectors(dir, right) };
  };

  let frames: { target: Vector3; distance: number }[] = [];
  /** Per ogni posa: centro e distanza che la fanno stare nella zona libera dal testo. */
  const layout = () => {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
    renderer.setSize(w, h, false);
    const wide = w >= 1024;
    const area = wide ? { x: side === 'right' ? 0.71 : 0.29, y: 0.51, w: 0.44, h: 0.72 } : { x: 0.5, y: 0.33, w: 0.84, h: 0.42 };
    camera.aspect = w / h;
    camera.setViewOffset(w, h, (0.5 - area.x) * w, (0.5 - area.y) * h, w, h);
    const tan = Math.tan((camera.fov * Math.PI) / 360);
    frames = SHOTS[track].map(([az, el], i) => {
      pose(i);
      const { dir, right, up } = axes(az, el);
      const pts = [...joints.map((j) => j.getWorldPosition(new Vector3())), ...(track === 'press' ? FEET : [])];
      const span = (axis: Vector3) => {
        const d = pts.map((p) => p.dot(axis));
        return [Math.min(...d) - 0.13, Math.max(...d) + 0.13];
      };
      const [x0, x1] = span(right);
      const [y0, y1] = span(up);
      const [z0, z1] = span(dir);
      const target = right.clone().multiplyScalar((x0 + x1) / 2).addScaledVector(up, (y0 + y1) / 2).addScaledVector(dir, (z0 + z1) / 2);
      return { target, distance: Math.max((x1 - x0) / 2 / (tan * camera.aspect * area.w), (y1 - y0) / 2 / (tan * area.h)) + (z1 - z0) / 2 };
    });
  };

  let shown = -1;
  let frame = 0;
  const draw = () => {
    if (!frames.length) return;
    const t = holdStep(shown, last);
    const i = Math.min(Math.floor(t), last - 1);
    const f = t - i;
    const mix = (a: number, b: number) => a + (b - a) * f;
    pose(t);
    const [from, to] = [SHOTS[track][i], SHOTS[track][i + 1]];
    const { dir, right } = axes(mix(from[0], to[0]), mix(from[1], to[1]));
    const target = frames[i].target.clone().lerp(frames[i + 1].target, f);
    camera.position.copy(target).addScaledVector(dir, mix(frames[i].distance, frames[i + 1].distance));
    camera.lookAt(target);
    camera.updateProjectionMatrix();
    // Le luci seguono la camera: l'ombra cade sempre dallo stesso lato dello schermo
    key.target.position.copy(target);
    key.position.copy(target).addScaledVector(dir, 1.9).addScaledVector(right, -2.6).addScaledVector(UP, 3.2);
    back.target.position.copy(target);
    back.position.copy(target).addScaledVector(dir, -2.6).addScaledVector(right, 2).addScaledVector(UP, 1.6);
    renderer.render(scene, camera);
  };

  const tick = () => {
    frame = 0;
    const goal = reducedMotion ? Math.round(progress()) : progress();
    const next = shown < 0 || reducedMotion || Math.abs(goal - shown) < 0.002 ? goal : shown + (goal - shown) * 0.16;
    if (next !== shown) {
      shown = next;
      draw();
    }
    if (shown !== goal) wake();
  };
  const wake = () => {
    if (!frame) frame = requestAnimationFrame(tick);
  };
  const resize = new ResizeObserver(() => {
    layout();
    draw();
    wake();
  });

  layout();
  // Gli shader si compilano in parallelo, senza fermare la pagina
  await renderer.compileAsync(scene, camera);
  resize.observe(canvas);
  wake();

  return {
    wake,
    dispose() {
      cancelAnimationFrame(frame);
      resize.disconnect();
      mixer.stopAllAction();
      scene.traverse((o) => {
        if (!(o instanceof Mesh)) return;
        o.geometry.dispose();
        (o.material as MeshStandardMaterial).dispose();
      });
      renderer.dispose();
    },
  };
}
