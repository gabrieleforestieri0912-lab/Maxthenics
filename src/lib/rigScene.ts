import {
  BoxGeometry, CanvasTexture, CylinderGeometry, Fog, Group, Mesh, MeshStandardMaterial, PlaneGeometry, RepeatWrapping, SRGBColorSpace,
  TorusGeometry, type BufferGeometry, type Material,
} from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { BACKGROUND, clamp, createMaterials, holdStep, mix, plateGeometry, Spring, sun, type Build } from './scrollScene';

type Vec = [number, number, number];

/** Inquadrature: dove sta la camera, cosa guarda, da dove comincia la nebbia. Una per blocco di testo. */
export const RIG_SHOTS: { from: Vec; to: Vec; fog: number }[] = [
  { from: [-6.4, 2.1, 6.2], to: [0.6, 1.5, 0], fog: 11 },
  { from: [-1.2, 1.45, 4.3], to: [0.1, 2.15, 0], fog: 6 },
  { from: [3.1, 1.6, 2.9], to: [4.05, 1.95, 0], fog: 6 },
  { from: [6.9, 0.95, 2], to: [8.1, 0.4, 0], fog: 6 },
  { from: [10.7, 1.35, 3.5], to: [11.95, 0.5, 0], fog: 6 },
  { from: [14.9, 1.25, 3], to: [16.1, 0.62, 0], fog: 6 },
];
const LAST = RIG_SHOTS.length - 1;

/** Gomma da palestra: nera con granelli chiari. */
function rubber() {
  const c = document.createElement('canvas');
  c.width = c.height = 512;
  const g = c.getContext('2d')!;
  g.fillStyle = '#23201c';
  g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 2600; i++) {
    g.fillStyle = Math.random() < 0.12 ? '#6a6258' : Math.random() < 0.5 ? '#2f2b26' : '#191714';
    g.fillRect(Math.random() * 512, Math.random() * 512, 1 + Math.random() * 3, 1 + Math.random() * 2);
  }
  const texture = new CanvasTexture(c);
  texture.wrapS = texture.wrapT = RepeatWrapping;
  texture.repeat.set(44, 22);
  texture.anisotropy = 8;
  texture.colorSpace = SRGBColorSpace;
  return texture;
}

/** Una struttura di allenamento lunga venti metri: la camera la percorre un attrezzo alla volta. */
export const buildRig: Build = ({ scene, camera, canvas, dust }) => {
  const m = createMaterials();
  const fog = new Fog(BACKGROUND, 6, 15);
  scene.fog = fog;
  const light = sun(scene, [-2, 6.5, 4.5], 2.6, 7);

  const add = (geometry: BufferGeometry, material: Material, at: Vec, parent: Group | typeof scene = scene) => {
    const mesh = new Mesh(geometry, material);
    mesh.position.set(...at);
    mesh.castShadow = mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  };
  const rod = (radius: number, length: number, material: Material, at: Vec, axis: 'x' | 'y' | 'z' = 'y') => {
    const mesh = add(new CylinderGeometry(radius, radius, length, 32), material, at);
    if (axis === 'x') mesh.rotation.z = Math.PI / 2;
    if (axis === 'z') mesh.rotation.x = Math.PI / 2;
    return mesh;
  };

  const floor = add(new PlaneGeometry(88, 44), new MeshStandardMaterial({ map: rubber(), roughness: 0.95 }), [8, 0, 0]);
  const line = add(new PlaneGeometry(60, 0.07), new MeshStandardMaterial({ color: 0x7a0f0f, roughness: 0.9 }), [8, 0.004, 1.25]);
  floor.rotation.x = line.rotation.x = -Math.PI / 2;
  floor.castShadow = line.castShadow = false;

  // Telaio
  for (let x = -2; x <= 18; x += 4) {
    for (const z of [-0.95, 0.95]) add(new BoxGeometry(0.1, 3.1, 0.1), m.black, [x, 1.55, z]);
    add(new BoxGeometry(0.1, 0.1, 2), m.black, [x, 3.05, 0]);
  }
  for (const z of [-0.95, 0.95]) add(new BoxGeometry(20, 0.1, 0.1), m.black, [8, 3.05, z]);

  // Sbarra, con la magnesite dove si mettono le mani
  rod(0.03, 4, m.steel, [0, 2.5, 0], 'x');
  for (const x of [-1.95, 1.95]) {
    rod(0.03, 0.55, m.black, [x, 2.77, 0]);
    rod(0.055, 0.09, m.red, [x, 2.5, 0], 'x');
  }
  const grips = [-0.12, 0.52];
  for (const x of grips) rod(0.0325, 0.16, m.chalk, [x, 2.5, 0], 'x');

  // Anelli
  add(new BoxGeometry(0.1, 0.1, 2), m.black, [4, 3.05, 0]);
  const rings = [-0.27, 0.27].map((z, i) => {
    const swing = new Group();
    const hold = new Group();
    swing.position.set(4, 3, z);
    hold.position.y = -1.05;
    add(new BoxGeometry(0.035, 1.05, 0.006), m.strap, [0, -0.525, 0], swing);
    add(new TorusGeometry(0.125, 0.018, 20, 64), m.wood, [0, -0.115, 0], hold);
    add(new BoxGeometry(0.05, 0.05, 0.03), m.red, [0, 0.02, 0], hold);
    swing.add(hold);
    scene.add(swing);
    return { swing, hold, spring: new Spring(16 + i * 3, 1.1, 0.5), side: i ? 1 : -1 };
  });

  // Parallele basse
  for (const z of [-0.24, 0.24]) {
    rod(0.022, 0.75, m.wood, [8.1, 0.34, z], 'x');
    for (const x of [7.72, 8.48]) rod(0.026, 0.02, m.red, [x, 0.34, z], 'x');
    for (const x of [7.83, 8.37]) {
      rod(0.016, 0.32, m.black, [x, 0.17, z]);
      add(new BoxGeometry(0.035, 0.02, 0.24), m.black, [x, 0.01, z]);
    }
  }

  // Panca con la presa dietro la testa
  add(new RoundedBoxGeometry(1.35, 0.1, 0.32, 5, 0.035), new MeshStandardMaterial({ color: 0x6d1212, roughness: 0.62 }), [12.1, 0.48, 0]);
  add(new BoxGeometry(1.28, 0.03, 0.24), m.black, [12.1, 0.42, 0]);
  for (const x of [11.6, 12.6]) {
    add(new BoxGeometry(0.06, 0.4, 0.06), m.black, [x, 0.2, 0]);
    add(new BoxGeometry(0.06, 0.05, 0.6), m.black, [x, 0.025, 0]);
  }
  rod(0.022, 0.52, m.steel, [11.32, 0.57, 0], 'z');
  for (const z of [-0.24, 0.24]) rod(0.018, 0.57, m.black, [11.32, 0.285, z]);

  // Zavorra: i dischi scendono sul perno
  rod(0.05, 1.25, m.steel, [16.1, 0.62, 0]);
  add(new CylinderGeometry(0.3, 0.33, 0.05, 48), m.black, [16.1, 0.025, 0]);
  const plates = [0.46, 0.46, 0.4, 0.4, 0.33, 0.28].map((r, i) => ({ mesh: add(plateGeometry(r), i === 5 ? m.red : m.iron, [16.1, 0, 0]), landed: false }));

  return ({ t, speed, dt, wide }) => {
    // La scena sta nella zona libera dal testo: a destra su desktop, in alto sul telefono
    const { clientWidth: w, clientHeight: h } = canvas;
    camera.setViewOffset(w, h, wide ? -w * 0.16 : 0, h * (wide ? 0.02 : 0.14), w, h);
    const held = holdStep(t, LAST);
    const i = Math.min(Math.floor(held), LAST - 1);
    const f = held - i;
    const [a, b] = [RIG_SHOTS[i], RIG_SHOTS[i + 1]];
    const at = (k: number) => mix(a.to[k], b.to[k], f);
    const from = (k: number) => mix(a.from[k], b.from[k], f);
    // In verticale la camera arretra, altrimenti l'attrezzo esce dai lati
    const back = wide ? 1 : clamp(0.95 / camera.aspect, 1, 1.75);
    camera.position.set(at(0) + (from(0) - at(0)) * back, at(1) + (from(1) - at(1)) * back, from(2) * back);
    camera.lookAt(at(0), at(1), 0);
    fog.near = mix(a.fog, b.fog, f) * back;
    fog.far = fog.near + 9;
    light.position.set(at(0) - 2, 6.5, 4.5);
    light.target.position.set(at(0), 0, 0);

    let moving = false;
    for (const { swing, hold, spring, side } of rings) {
      moving = spring.step(-speed * 5, dt) || moving;
      swing.rotation.set(side * Math.abs(spring.value) * 0.12, 0, spring.value);
      hold.rotation.set(0, 0.9 + spring.value * 1.4, spring.value * 0.35);
    }
    // Chi scorre veloce davanti alla sbarra scuote la magnesite
    if (t < 2 && Math.abs(speed) > 0.12) {
      for (const x of grips) {
        for (let k = 0; k < 3; k++) {
          dust.emit(x + (Math.random() - 0.5) * 0.2, 2.47, (Math.random() - 0.5) * 0.05, (Math.random() - 0.5) * 0.5, -Math.random() * 0.4, Math.random() * 0.4);
        }
      }
    }
    plates.forEach((plate, k) => {
      const drop = clamp((t - LAST + 0.97 - k * 0.1) / 0.3, 0, 1);
      const y = 0.11 + k * 0.115;
      plate.mesh.visible = drop > 0;
      plate.mesh.position.y = y + (1 - drop * drop) * (2.6 + k * 0.2);
      if (drop === 1 && !plate.landed && speed > 0) {
        for (let n = 0; n < 26; n++) {
          const angle = Math.random() * Math.PI * 2;
          const push = 0.3 + Math.random() * 0.7;
          dust.emit(16.1 + Math.cos(angle) * 0.4, y - 0.04, Math.sin(angle) * 0.4, Math.cos(angle) * push, 0.1 + Math.random() * 0.3, Math.sin(angle) * push);
        }
      }
      plate.landed = drop === 1;
    });
    return moving;
  };
};
