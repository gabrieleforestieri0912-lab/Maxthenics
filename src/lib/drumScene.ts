import {
  CanvasTexture, Color, CylinderGeometry, DoubleSide, Group, Mesh, MeshBasicMaterial, PlaneGeometry, SRGBColorSpace,
} from 'three';
import { clamp, createMaterials, mix, pause, plateGeometry, sun, type Build } from './scrollScene';

const RADIUS = 1.62;
const WIDTH = 6.3;

/** Grana del gesso: toglie colore qua e la', come una scritta fatta a mano su una lavagna. */
function grain() {
  const small = document.createElement('canvas');
  small.width = small.height = 256;
  const g = small.getContext('2d')!;
  for (let i = 0; i < 3400; i++) {
    g.fillStyle = `rgba(0,0,0,${Math.random() * 0.55})`;
    g.fillRect(Math.random() * 256, Math.random() * 256, 1 + Math.random() * 5, 0.6 + Math.random() * 1.2);
  }
  return small;
}

/** Le parole girano attorno a un bilanciere. Quella davanti e' scritta con la magnesite, e la perde quando cambia. */
export const buildDrum = (words: string[]): Build => async ({ scene, camera, canvas, dust }) => {
  const TEXTURE = window.innerWidth >= 1024 ? 2048 : 1024;
  const m = createMaterials();
  sun(scene, [-2, 4, 6], 2.2, 6);
  const angle = (Math.PI * 2) / words.length;
  const height = angle * RADIUS * 0.84;
  const texH = Math.round((TEXTURE * height) / WIDTH);
  const family = getComputedStyle(canvas).fontFamily;
  const chalk = grain();
  const drum = new Group();
  const barbell = new Group();
  scene.add(drum, barbell);

  const items: { mesh: Mesh<PlaneGeometry, MeshBasicMaterial>; ink: [number, number][] }[] = [];
  for (const [i, word] of words.entries()) {
    await pause();
    const c = document.createElement('canvas');
    c.width = TEXTURE;
    c.height = texH;
    const g = c.getContext('2d', { willReadFrequently: true })!;
    let size = texH * 0.98;
    const font = () => (g.font = `600 expanded ${size}px ${family}`);
    font();
    const wide = g.measureText(word).width;
    if (wide > TEXTURE * 0.84) {
      size *= (TEXTURE * 0.84) / wide;
      font();
    }
    g.fillStyle = '#fff';
    g.textAlign = 'center';
    g.fillText(word, TEXTURE / 2, texH * 0.5 + size * 0.27);
    g.globalCompositeOperation = 'destination-out';
    g.fillStyle = g.createPattern(chalk, 'repeat')!;
    g.fillRect(0, 0, TEXTURE, texH);

    // Punti presi dentro le lettere: da qui si stacca la polvere
    const pixels = g.getImageData(0, 0, TEXTURE, texH).data;
    const ink: [number, number][] = [];
    for (let k = 0; k < 6000 && ink.length < 500; k++) {
      const x = Math.floor(Math.random() * TEXTURE);
      const y = Math.floor(Math.random() * texH);
      if (pixels[(y * TEXTURE + x) * 4 + 3] > 120) ink.push([(x / TEXTURE - 0.5) * WIDTH, (0.5 - y / texH) * height]);
    }

    const map = new CanvasTexture(c);
    map.anisotropy = 8;
    map.colorSpace = SRGBColorSpace;
    const geometry = new PlaneGeometry(WIDTH, height, 1, 20);
    const p = geometry.attributes.position;
    for (let k = 0; k < p.count; k++) {
      const a = p.getY(k) / RADIUS;
      p.setY(k, RADIUS * Math.sin(a));
      p.setZ(k, RADIUS * Math.cos(a));
    }
    const mesh = new Mesh(geometry, new MeshBasicMaterial({ map, transparent: true, side: DoubleSide, forceSinglePass: true, depthWrite: false, toneMapped: false }));
    mesh.rotation.x = i * angle;
    drum.add(mesh);
    items.push({ mesh, ink });
  }

  // Il bilanciere si interrompe al centro: l'impugnatura e' la parola
  for (const side of [-1, 1]) {
    const part = (geometry: CylinderGeometry | ReturnType<typeof plateGeometry>, material: (typeof m)[keyof typeof m], x: number) => {
      const mesh = new Mesh(geometry, material);
      mesh.position.x = side * x;
      mesh.rotation.z = Math.PI / 2;
      mesh.castShadow = mesh.receiveShadow = true;
      barbell.add(mesh);
    };
    part(new CylinderGeometry(0.085, 0.085, 5, 32), m.steel, 5.95);
    part(plateGeometry(0.62), m.iron, 3.7);
    part(plateGeometry(0.46), m.iron, 3.83);
    part(new CylinderGeometry(0.15, 0.15, 0.14, 40), m.red, 3.52);
  }

  const near = new Color(0xfaf8f4);
  const far = new Color(0x3a352f);
  let front = 0;
  const shed = (count: number, push: number) => {
    const { ink } = items[front];
    for (let k = 0; k < count && ink.length; k++) {
      const [x, y] = ink[Math.floor(Math.random() * ink.length)];
      dust.emit(x, y, RADIUS + 0.03, (Math.random() - 0.5) * 0.7, push * (0.3 + Math.random() * 0.9) + (Math.random() - 0.5) * 0.4, Math.random() * 0.9);
    }
  };

  return ({ t, speed, wide }) => {
    const q = clamp(speed, -1, 1);
    front = clamp(Math.round(t), 0, words.length - 1);
    if (Math.abs(q) > 0.08) shed(Math.ceil(Math.abs(q) * 7), q);

    drum.rotation.x = barbell.rotation.x = -t * angle;
    drum.scale.set(1, 1 + Math.abs(q) * 0.2, 1 + Math.abs(q) * 0.2);
    items.forEach(({ mesh }, k) => {
      const facing = Math.cos((k - t) * angle);
      const f = clamp((facing - 0.76) / 0.23, 0, 1);
      mesh.material.color.lerpColors(far, near, f * f);
      mesh.material.opacity = mix(facing < 0 ? 0.28 : 0.75, 1, f);
      mesh.renderOrder = facing * 10;
      mesh.position.x = q * (k % 2 ? 0.3 : -0.3) * (1 - f * 0.6);
    });
    const fit = (WIDTH + (wide ? 0.5 : 0.1)) / (2 * Math.tan((camera.fov * Math.PI) / 360) * camera.aspect) + RADIUS;
    camera.position.set(0, 0.25, Math.max(8.2, fit));
    camera.lookAt(0, -0.1, 0);
    return false;
  };
};
