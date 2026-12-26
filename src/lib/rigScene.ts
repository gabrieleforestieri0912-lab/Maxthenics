import {
  BoxGeometry, CanvasTexture, Color, CylinderGeometry, ExtrudeGeometry, Float32BufferAttribute, Fog, Group, Matrix4, Mesh, MeshBasicMaterial,
  MeshStandardMaterial, PlaneGeometry, PointLight, Points, PointsMaterial, BufferGeometry, RepeatWrapping, Shape, SRGBColorSpace, TorusGeometry,
  type Material,
} from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { BACKGROUND, clamp, createMaterials, plateGeometry, Spring, sun, type Build } from './scrollScene';

type Vec = [number, number, number];

/**
 * Il volo: tappa, posizione della camera, punto guardato. A ogni tappa intera l'attrezzo e' davanti alla camera,
 * a meta' strada la camera ci passa in mezzo. Le tappe intere sono i blocchi di testo di RigScroll.
 */
export const RIG_PATH: [t: number, from: Vec, to: Vec][] = [
  [0, [-3.7, 1.55, -3.1], [2.6, 1.6, 0.1]],
  [0.5, [-1.6, 1.6, -0.9], [3, 1.9, 0]],
  [1, [0.9, 1.58, -0.12], [3.3, 2.1, 0.05]],
  [1.5, [2.75, 1.6, 0], [6.4, 2, 0]],
  [2, [4.05, 1.5, -0.12], [6.5, 1.95, 0.05]],
  [2.5, [6.1, 1.62, 0], [8.8, 1.74, 0]],
  [3, [7.1, 1.72, -0.08], [9, 1.74, 0.04]],
  [3.5, [9.4, 1.45, 0], [12, 0.85, 0]],
  [4, [11.9, 0.85, -0.06], [13.8, 0.4, 0.06]],
  [4.5, [14, 1.15, -0.55], [17, 0.65, 0.15]],
  [5, [15.5, 1.2, -0.75], [17.1, 0.5, 0.2]],
  [5.4, [19, 1.4, -0.75], [21.6, 0.8, 0]],
  [5.7, [21.1, 1.5, -2.1], [21.8, 0.75, 0]],
  [6, [23.9, 1.5, -1.5], [21.8, 0.72, 0]],
];
const LAST = RIG_PATH[RIG_PATH.length - 1][0];

/** Punto della curva alla tappa `t`: passa per ogni tappa senza fermarsi ne' cambiare velocita' di colpo. */
export function flight(t: number, end: 1 | 2): Vec {
  const at = clamp(t, 0, LAST);
  const i = clamp(RIG_PATH.findIndex(([k]) => k >= at) - 1, 0, RIG_PATH.length - 2);
  const slope = (j: number, a: number) => {
    const [p, n] = [RIG_PATH[Math.max(j - 1, 0)], RIG_PATH[Math.min(j + 1, RIG_PATH.length - 1)]];
    return (n[end][a] - p[end][a]) / (n[0] - p[0]);
  };
  const [a, b] = [RIG_PATH[i], RIG_PATH[i + 1]];
  const span = b[0] - a[0];
  const f = (at - a[0]) / span;
  const [f2, f3] = [f * f, f * f * f];
  return [0, 1, 2].map((k) =>
    (2 * f3 - 3 * f2 + 1) * a[end][k] + (f3 - 2 * f2 + f) * span * slope(i, k) + (3 * f2 - 2 * f3) * b[end][k] + (f3 - f2) * span * slope(i + 1, k)
  ) as Vec;
}

function canvasTexture(size: number, draw: (g: CanvasRenderingContext2D) => void, repeat: [number, number] = [1, 1]) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  draw(c.getContext('2d')!);
  const texture = new CanvasTexture(c);
  texture.wrapS = texture.wrapT = RepeatWrapping;
  texture.repeat.set(...repeat);
  texture.anisotropy = 8;
  texture.colorSpace = SRGBColorSpace;
  return texture;
}

/** Gomma da palestra: nera con granelli chiari, in piastre da un metro. */
const rubber = () => canvasTexture(1024, (g) => {
  g.fillStyle = '#23201c';
  g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 9000; i++) {
    g.fillStyle = Math.random() < 0.1 ? '#6a6258' : Math.random() < 0.5 ? '#2f2b26' : '#191714';
    g.fillRect(Math.random() * 1024, Math.random() * 1024, 1 + Math.random() * 4, 1 + Math.random() * 3);
  }
  g.fillStyle = '#0c0b0a';
  for (const at of [0, 512]) {
    g.fillRect(at, 0, 5, 1024);
    g.fillRect(0, at, 1024, 5);
  }
}, [44, 22]);

/** Un tratto di montante da 10 cm: il foro per i perni, con il bordo consumato. */
const punched = () => canvasTexture(128, (g) => {
  g.fillStyle = '#fff';
  g.fillRect(0, 0, 128, 128);
  for (const [r, color] of [[19, '#d9d2c6'], [15, '#0d0c0b']] as const) {
    g.fillStyle = color;
    g.beginPath();
    g.arc(64, 64, r, 0, Math.PI * 2);
    g.fill();
  }
});

const FRAMES = [0, 3.2, 6.4, 9.6, 12.8, 16, 19.2];
const HALF = 1.25; // meta' larghezza della struttura
const TOP = 3.05;
const RINGS = 8.5; // dove pendono gli anelli
const PIN = 21.8; // dove sta la zavorra

/** Una struttura di allenamento lunga venti metri. La camera ci vola in mezzo: sotto le sbarre, fra gli anelli, lungo le parallele. */
export const buildRig: Build = ({ scene, camera, canvas, dust }) => {
  const m = createMaterials();
  const post = m.black.clone();
  post.map = punched();
  const lamp = new MeshBasicMaterial({ color: new Color(0xffe9c8).multiplyScalar(2.2) });
  const pad = new MeshStandardMaterial({ color: 0x6d1212, roughness: 0.62 });
  scene.fog = new Fog(BACKGROUND, 6, 27);
  const light = sun(scene, [-2, 6.5, -4.5], 2.8, 7.5);
  const glow = new PointLight(0xffe9c8, 7, 9, 1.8);
  scene.add(glow);

  // I pezzi fermi si fondono in una sola mesh per materiale: centinaia di bulloni, una manciata di disegni
  const fixed = new Map<Material, BufferGeometry[]>();
  const put = (geometry: BufferGeometry, material: Material, at: Vec, turn?: Matrix4) => {
    const piece = geometry.index ? geometry.toNonIndexed() : geometry;
    if (turn) piece.applyMatrix4(turn);
    piece.translate(...at);
    fixed.set(material, [...(fixed.get(material) ?? []), piece]);
  };
  const alongX = () => new Matrix4().makeRotationZ(Math.PI / 2);
  const alongZ = () => new Matrix4().makeRotationX(Math.PI / 2);
  const turnFor = { x: alongX, y: () => undefined, z: alongZ };
  type Axis = keyof typeof turnFor;
  const box = (w: number, h: number, d: number, material: Material, at: Vec) => put(new BoxGeometry(w, h, d), material, at);
  const rod = (radius: number, length: number, material: Material, at: Vec, axis: Axis = 'y') =>
    put(new CylinderGeometry(radius, radius, length, 24), material, at, turnFor[axis]());
  const bolt = (at: Vec, axis: Axis = 'y') => put(new CylinderGeometry(0.013, 0.013, 0.014, 6), m.steel, at, turnFor[axis]());
  /** Profilo quadro forato da 10 cm */
  const beam = (length: number, at: Vec, axis: Axis = 'y') => {
    const geometry = new RoundedBoxGeometry(0.1, length, 0.1, 2, 0.01);
    const uv = geometry.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setY(i, uv.getY(i) * length * 10);
    put(geometry, post, at, turnFor[axis]());
  };
  /** Sbarra fra i due lati, con i morsetti sui montanti */
  const bar = (x: number, y: number, radius = 0.0165) => {
    rod(radius, HALF * 2, m.steel, [x, y, 0], 'z');
    for (const z of [-HALF, HALF]) {
      const inside = z - Math.sign(z) * 0.075;
      box(0.13, 0.13, 0.05, m.red, [x, y, inside]);
      rod(0.03, 0.03, m.steel, [x, y, inside - Math.sign(z) * 0.035], 'z');
    }
  };

  // Pavimento
  const floor = new Mesh(new PlaneGeometry(88, 44), new MeshStandardMaterial({ map: rubber(), roughness: 0.95 }));
  floor.position.x = 10;
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);
  for (const z of [-1.75, 1.75]) box(24, 0.004, 0.06, m.red, [9.6, 0.002, z]);

  // Telaio: montanti con piastra a terra, travi, fazzoletti d'angolo e una lampada per ogni portale
  const corner = new Shape().moveTo(0, 0).lineTo(0.3, 0).lineTo(0.3, -0.05).lineTo(0.05, -0.3).lineTo(0, -0.3).closePath();
  const gusset = (x: number, z: number, along: 1 | -1) => {
    const outside = z + Math.sign(z) * 0.054;
    const plate = new ExtrudeGeometry(corner, { depth: 0.008, bevelEnabled: false }).translate(0, 0, -0.004);
    put(plate, m.red, [x - along * 0.05, TOP + 0.05, outside], along < 0 ? new Matrix4().makeRotationY(Math.PI) : undefined);
    for (const [dx, dy] of [[0.05, -0.05], [0.2, -0.05], [0.05, -0.2]]) bolt([x - along * 0.05 + along * dx, TOP + 0.05 + dy, outside + Math.sign(z) * 0.008], 'z');
  };
  FRAMES.forEach((x, i) => {
    for (const z of [-HALF, HALF]) {
      beam(TOP - 0.05, [x, (TOP - 0.05) / 2, z]);
      box(0.24, 0.014, 0.24, m.black, [x, 0.007, z]);
      for (const dx of [-0.09, 0.09]) for (const dz of [-0.09, 0.09]) bolt([x + dx, 0.02, z + dz]);
      if (i < FRAMES.length - 1) gusset(x, z, 1);
      if (i) gusset(x, z, -1);
    }
    beam(HALF * 2 - 0.1, [x, TOP, 0], 'z');
    box(0.05, 0.035, 1.9, m.black, [x + 0.1, TOP - 0.02, 0]);
    box(0.03, 0.012, 1.84, lamp, [x + 0.1, TOP - 0.042, 0]);
  });
  const length = FRAMES[FRAMES.length - 1];
  for (const z of [-HALF, HALF]) beam(length + 0.1, [length / 2, TOP, z], 'x');

  beam(HALF * 2 - 0.1, [RINGS, TOP, 0], 'z');

  // Sbarra alta con la magnesite dove si mettono le mani; piu' avanti quella delle leve, piu' bassa
  bar(FRAMES[1], 2.42);
  bar(FRAMES[2], 2.16);
  const grips = [-0.32, 0.32];
  for (const z of grips) {
    rod(0.0185, 0.17, m.chalk, [FRAMES[1], 2.42, z], 'z');
    rod(0.0185, 0.17, m.chalk, [FRAMES[2], 2.16, z * 0.8], 'z');
  }

  // Scala orizzontale sopra la testa, poi sbarre laterali a due altezze
  for (const z of [-0.5, 0.5]) box(3.1, 0.07, 0.04, m.black, [4.8, 2.82, z]);
  for (let x = 3.6; x < 6.2; x += 0.4) rod(0.0165, 1, m.steel, [x, 2.82, 0], 'z');
  for (const y of [2.1, 1.05]) rod(0.0165, 3.1, m.steel, [1.6, y, HALF], 'x');
  rod(0.0165, 3.1, m.steel, [4.8, 1.3, HALF], 'x');

  // Parallele alte: due corrimano su piedi separati, cosi' in mezzo si passa
  for (const z of [-0.33, 0.33]) {
    rod(0.021, 2.5, m.wood, [11.2, 1.22, z], 'x');
    for (const x of [9.95, 12.45]) rod(0.026, 0.03, m.red, [x, 1.22, z], 'x');
    for (const x of [10.35, 12.05]) {
      rod(0.024, 1.2, m.black, [x, 0.61, z]);
      rod(0.034, 0.14, m.red, [x, 1.1, z]);
      box(0.08, 0.03, 0.5, m.black, [x, 0.015, z + Math.sign(z) * 0.18]);
      for (const dz of [0.02, 0.34]) bolt([x, 0.035, z + Math.sign(z) * dz]);
    }
  }

  // Parallele basse
  for (const z of [-0.24, 0.24]) {
    rod(0.02, 0.75, m.wood, [13.75, 0.34, z], 'x');
    for (const x of [13.37, 14.13]) rod(0.024, 0.02, m.red, [x, 0.34, z], 'x');
    for (const x of [13.48, 14.02]) {
      rod(0.015, 0.32, m.black, [x, 0.17, z]);
      box(0.035, 0.02, 0.24, m.black, [x, 0.01, z]);
    }
  }

  // Spalliera di legno sul lato destro
  for (const x of [13.1, 14.4, 15.7]) box(0.05, 2.6, 0.13, m.wood, [x, 1.3, HALF - 0.02]);
  for (let y = 0.3; y < 2.6; y += 0.17) put(new CylinderGeometry(0.019, 0.019, 2.6, 12), m.wood, [14.4, y, HALF - 0.06], alongX());

  // Panca con la presa dietro la testa
  const bench = 17.1;
  put(new RoundedBoxGeometry(1.35, 0.1, 0.32, 5, 0.035), pad, [bench, 0.48, 0.2]);
  box(1.28, 0.03, 0.24, m.black, [bench, 0.42, 0.2]);
  for (const x of [bench - 0.5, bench + 0.5]) {
    box(0.06, 0.4, 0.06, m.black, [x, 0.2, 0.2]);
    box(0.06, 0.05, 0.6, m.black, [x, 0.025, 0.2]);
  }
  rod(0.022, 0.52, m.steel, [bench + 0.78, 0.57, 0.2], 'z');
  for (const z of [-0.04, 0.44]) rod(0.018, 0.57, m.black, [bench + 0.78, 0.285, z]);

  // Perno della zavorra, dischi di scorta appoggiati all'ultimo montante
  rod(0.05, 1.25, m.steel, [PIN, 0.62, 0]);
  put(new CylinderGeometry(0.3, 0.33, 0.05, 48), m.black, [PIN, 0.025, 0]);
  for (const [k, r] of [0.46, 0.4].entries()) put(plateGeometry(r), m.iron, [19.42 + k * 0.13, r, HALF], new Matrix4().makeRotationZ(Math.PI / 2 - 0.14));

  // Box per i salti, in fondo
  for (const [side, at, z] of [[0.75, 25.6, 1.3], [0.6, 25.3, 0.2], [0.5, 25.9, -1.1]]) box(side, side * 0.8, side, m.wood, [at, side * 0.4, z]);

  for (const [material, pieces] of fixed) {
    const mesh = new Mesh(mergeGeometries(pieces), material);
    for (const piece of pieces) piece.dispose();
    mesh.castShadow = material !== lamp;
    mesh.receiveShadow = true;
    scene.add(mesh);
  }

  // Anelli appesi nella terza campata: si aprono quando la camera ci passa in mezzo
  const rings = [-0.27, 0.27].map((z, i) => {
    const swing = new Group();
    const hold = new Group();
    const add = (geometry: BufferGeometry, material: Material, y: number, parent: Group) => {
      const mesh = new Mesh(geometry, material);
      mesh.position.y = y;
      mesh.castShadow = mesh.receiveShadow = true;
      parent.add(mesh);
    };
    swing.position.set(RINGS, TOP, z);
    hold.position.y = -1.2;
    add(new BoxGeometry(0.03, 1.2, 0.004), m.strap, -0.6, swing);
    add(new BoxGeometry(0.042, 0.06, 0.03), m.black, -0.75, swing);
    add(new BoxGeometry(0.12, 0.012, 0.11), m.strap, -0.055, swing);
    add(new TorusGeometry(0.118, 0.016, 20, 64), m.wood, -0.115, hold);
    add(new BoxGeometry(0.034, 0.05, 0.022), m.strap, 0.012, hold);
    swing.add(hold);
    scene.add(swing);
    return { swing, hold, spring: new Spring(16 + i * 3, 1.1, 0.5), side: i ? 1 : -1 };
  });

  const plates = [0.46, 0.46, 0.4, 0.4, 0.33, 0.28].map((r, i) => {
    const mesh = new Mesh(plateGeometry(r), i === 5 ? m.red : m.iron);
    mesh.position.x = PIN;
    mesh.castShadow = mesh.receiveShadow = true;
    scene.add(mesh);
    return { mesh, landed: false };
  });

  // Pulviscolo sospeso: fermo nell'aria, e' la camera che ci passa attraverso
  const motes = new BufferGeometry();
  motes.setAttribute('position', new Float32BufferAttribute(
    Array.from({ length: 700 }, () => [-4 + Math.random() * 30, 0.2 + Math.random() * 3, (Math.random() - 0.5) * 5]).flat(), 3
  ));
  const grain = canvasTexture(32, (g) => {
    const soft = g.createRadialGradient(16, 16, 0, 16, 16, 16);
    soft.addColorStop(0, '#fff');
    soft.addColorStop(1, 'transparent');
    g.fillStyle = soft;
    g.fillRect(0, 0, 32, 32);
  });
  scene.add(new Points(motes, new PointsMaterial({ map: grain, color: 0xefe6d6, size: 0.014, transparent: true, opacity: 0.5, depthWrite: false })));

  return ({ t, speed, dt, wide }) => {
    // Il centro del volo sta nella zona libera dal testo: a destra su desktop, in alto sul telefono
    const { clientWidth: w, clientHeight: h } = canvas;
    camera.fov = wide ? 54 : 70;
    camera.setViewOffset(w, h, wide ? -w * 0.16 : 0, h * (wide ? 0.02 : 0.14), w, h);
    const [x, y, z] = flight(t, 1);
    const [tx, ty, tz] = flight(t, 2);
    camera.position.set(x, y, z);
    camera.lookAt(tx, ty, tz);
    light.position.set(x - 0.5, 6.5, -4.5);
    light.target.position.set(x + 2, 0, 0);
    glow.position.set(x + (tx - x) * 0.45, 2.5, z - 0.5);

    let moving = false;
    // Piu' la camera e' vicina, piu' gli anelli si scostano
    const part = Math.exp(-(((x - RINGS) / 0.75) ** 2)) * 0.3;
    for (const { swing, hold, spring, side } of rings) {
      moving = spring.step(speed * 5, dt) || moving;
      swing.rotation.set(-side * part, 0, spring.value);
      hold.rotation.set(0, Math.PI / 2 - side * 0.5 + spring.value * 1.2, spring.value * 0.35);
    }
    // Chi passa veloce sotto la sbarra si prende la magnesite addosso
    if (t > 0.5 && t < 1.6 && Math.abs(speed) > 0.12) {
      for (const at of grips) {
        for (let k = 0; k < 3; k++) {
          dust.emit(FRAMES[1] + (Math.random() - 0.5) * 0.05, 2.4, at + (Math.random() - 0.5) * 0.2, (Math.random() - 0.7) * 0.5, -Math.random() * 0.5, (Math.random() - 0.5) * 0.5);
        }
      }
    }
    plates.forEach((plate, k) => {
      const drop = clamp((t - LAST + 0.62 - k * 0.08) / 0.2, 0, 1);
      const rest = 0.11 + k * 0.115;
      plate.mesh.visible = drop > 0;
      plate.mesh.position.y = rest + (1 - drop * drop) * (2.6 + k * 0.2);
      if (drop === 1 && !plate.landed && speed > 0) {
        for (let n = 0; n < 26; n++) {
          const angle = Math.random() * Math.PI * 2;
          const push = 0.3 + Math.random() * 0.7;
          dust.emit(PIN + Math.cos(angle) * 0.4, rest - 0.04, Math.sin(angle) * 0.4, Math.cos(angle) * push, 0.1 + Math.random() * 0.3, Math.sin(angle) * push);
        }
      }
      plate.landed = drop === 1;
    });
    return moving;
  };
};
