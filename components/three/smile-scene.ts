/**
 * مشهد ثلاثي الأبعاد لابتسامة مع تقويم ثابت — مبني إجرائياً بالكامل (بدون ملفات نماذج خارجية).
 * Procedural upper + lower dental arches with PBR enamel, wet gums, steel brackets and an archwire.
 * Units are millimetres. `setAlignment(0..1)` moves teeth from crowded (0) to aligned (1).
 */
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

type ToothType = 'central' | 'lateral' | 'canine' | 'premolar' | 'molar';
type ToothSpec = { type: ToothType; w: number; h: number; d: number };

// أبعاد تقريبية حقيقية بالمليمتر (العرض، ارتفاع التاج، العمق)
const UPPER: ToothSpec[] = [
  { type: 'central', w: 8.6, h: 10.6, d: 7.0 },
  { type: 'lateral', w: 6.6, h: 9.0, d: 6.2 },
  { type: 'canine', w: 7.6, h: 10.2, d: 8.0 },
  { type: 'premolar', w: 7.0, h: 8.4, d: 9.0 },
  { type: 'premolar', w: 6.6, h: 7.8, d: 9.0 },
  { type: 'molar', w: 10.2, h: 7.4, d: 11.0 },
  { type: 'molar', w: 9.2, h: 7.0, d: 10.6 },
];
const LOWER: ToothSpec[] = [
  { type: 'central', w: 5.4, h: 9.0, d: 5.9 },
  { type: 'lateral', w: 5.9, h: 9.4, d: 6.2 },
  { type: 'canine', w: 6.9, h: 10.6, d: 7.6 },
  { type: 'premolar', w: 7.0, h: 8.2, d: 7.8 },
  { type: 'premolar', w: 7.1, h: 7.9, d: 8.2 },
  { type: 'molar', w: 11.0, h: 7.4, d: 10.4 },
  { type: 'molar', w: 10.4, h: 6.9, d: 10.0 },
];

const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

// ───────── شكل السن ─────────

function profile(type: ToothType, v: number) {
  // v: 0 = الحافة القاطعة/الإطباقية، 1 = عنق السن
  switch (type) {
    case 'central':
    case 'lateral':
      return { fx: 1 - 0.3 * Math.pow(v, 1.4), fz: 0.3 + 0.7 * Math.pow(smooth(0, 0.85, v), 0.7), p: 2.7 };
    case 'canine':
      return { fx: 0.55 + 0.45 * smooth(0, 0.38, v) - 0.22 * smooth(0.55, 1, v), fz: 0.5 + 0.5 * smooth(0, 0.6, v), p: 2.2 };
    case 'premolar':
      return { fx: 0.84 + 0.16 * Math.sin(Math.PI * Math.min(1, v * 1.1)) - 0.12 * smooth(0.6, 1, v), fz: 0.9 + 0.1 * Math.sin(Math.PI * v), p: 2.3 };
    case 'molar':
      return { fx: 0.9 + 0.1 * Math.sin(Math.PI * v) - 0.1 * smooth(0.55, 1, v), fz: 0.9 + 0.1 * Math.sin(Math.PI * v), p: 3.0 };
  }
}

/** موضع سطح الوجه الشفوي للسن عند ارتفاع v (لتثبيت الحاصرة على السطح). */
export function labialZ(spec: ToothSpec, v: number) {
  const { fz } = profile(spec.type, v);
  return (spec.d / 2) * fz * (1 + 0.08 * Math.sin(Math.PI * v));
}

function toothGeometry(spec: ToothSpec): THREE.BufferGeometry {
  const { type, w, h, d } = spec;
  const geo = new THREE.BoxGeometry(1, 1, 1, 22, 30, 16);
  const pos = geo.attributes.position;
  const colors: number[] = [];
  const cervical = new THREE.Color('#E2CFAE');
  const body = new THREE.Color('#F3ECDF');
  const edge = new THREE.Color('#D9E2E6');
  const tmp = new THREE.Color();
  const posterior = type === 'premolar' || type === 'molar';

  for (let i = 0; i < pos.count; i++) {
    const x0 = pos.getX(i);
    const y0 = pos.getY(i);
    const z0 = pos.getZ(i);
    let v = y0 + 0.5; // 0..1
    const { fx, fz, p } = profile(type, v);

    // مقطع فائق الإهليلج (superellipse) في المستوى XZ
    const m = Math.max(Math.abs(x0), Math.abs(z0)) * 2;
    const ang = Math.atan2(z0, x0);
    const c = Math.cos(ang);
    const s = Math.sin(ang);
    let X = Math.sign(c) * Math.pow(Math.abs(c), 2 / p) * 0.5 * m;
    let Z = Math.sign(s) * Math.pow(Math.abs(s), 2 / p) * 0.5 * m;

    // تدوير الطرفين (قبة)
    const tipR = posterior ? 0.14 : type === 'canine' ? 0.2 : 0.07;
    const tipMin = posterior ? 0.25 : type === 'canine' ? 0.12 : 0.62;
    if (v < tipR) {
      const k = Math.sqrt(Math.max(0, 1 - Math.pow((tipR - v) / tipR, 2)));
      const f = tipMin + (1 - tipMin) * k;
      X *= f;
      Z *= f;
    }
    if (v > 0.93) {
      const k = Math.sqrt(Math.max(0, 1 - Math.pow((v - 0.93) / 0.07, 2)));
      X *= 0.55 + 0.45 * k;
      Z *= 0.55 + 0.45 * k;
    }

    // تحدّب الوجه الشفوي، وتسطّح الوجه اللساني للقواطع
    if (Z > 0) Z *= 1 + 0.08 * Math.sin(Math.PI * v);
    else if (!posterior) Z *= 0.85;

    let Y = v;
    // زوايا الحافة القاطعة مدوّرة قليلاً
    if (!posterior && type !== 'canine' && v < 0.2) Y += 0.06 * Math.pow(Math.abs(2 * X), 4) * (1 - v / 0.2);
    // حدبات الأسنان الخلفية
    if (posterior && y0 < -0.49) {
      const cusps = type === 'molar' ? [[-0.22, 0.22], [0.22, 0.22], [-0.22, -0.22], [0.22, -0.22]] : [[0, 0.24], [0, -0.24]];
      let sum = 0;
      for (const [cx, cz] of cusps) sum += Math.exp(-((X - cx) ** 2 + (Z - cz) ** 2) / 0.018);
      Y -= 0.07 * (Math.min(sum, 1) - 0.45);
    }
    if (type === 'canine' && y0 < -0.49) Y -= 0.05 * Math.exp(-(X * X + Z * Z) / 0.02);

    pos.setXYZ(i, X * w * fx, Y * h, Z * d * fz);

    // تدرّج لون المينا: مصفر عند العنق، شفاف مزرق عند الحافة
    v = Math.min(1, Math.max(0, v));
    if (v < 0.35) tmp.copy(edge).lerp(body, smooth(0, 0.35, v));
    else tmp.copy(body).lerp(cervical, smooth(0.45, 1, v));
    colors.push(tmp.r, tmp.g, tmp.b);
  }
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geo.deleteAttribute('normal');
  geo.deleteAttribute('uv');
  const merged = mergeVertices(geo, 1e-4);
  merged.computeVertexNormals();
  geo.dispose();
  return merged;
}

// ───────── القوس السني ─────────

/** منحنى القوس: z = -k x² - c x⁴ (الأمام عند z=0) مع جدول طول القوس. */
function makeArch(k: number, c: number) {
  const xs: number[] = [];
  const ls: number[] = [];
  let len = 0;
  let px = 0;
  let pz = 0;
  for (let x = 0; x <= 45; x += 0.05) {
    const z = -k * x * x - c * x ** 4;
    if (x > 0) len += Math.hypot(x - px, z - pz);
    xs.push(x);
    ls.push(len);
    px = x;
    pz = z;
  }
  return (s: number) => {
    const sign = s < 0 ? -1 : 1;
    const a = Math.abs(s);
    let i = ls.findIndex((l) => l >= a);
    if (i < 1) i = 1;
    const t = (a - ls[i - 1]) / (ls[i] - ls[i - 1] || 1);
    const x = xs[i - 1] + (xs[i] - xs[i - 1]) * t;
    const z = -k * x * x - c * x ** 4;
    const dz = -2 * k * x - 4 * c * x ** 3;
    const n = new THREE.Vector2(-dz, 1).normalize(); // للخارج
    return { x: x * sign, z, nx: n.x * sign, nz: n.y };
  };
}

type ToothRig = {
  group: THREE.Group; // يحمل السن والحاصرة
  base: { pos: THREE.Vector3; rotY: number };
  off: { n: number; y: number; rotY: number; rotZ: number; rotX: number };
  slot: THREE.Object3D; // نقطة مرور السلك
  wired: boolean; // الضاحك الثاني الخلفي (الرحى الثانية) خارج السلك
  normal: THREE.Vector2;
};

function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function buildArch(opts: {
  specs: ToothSpec[];
  k: number;
  c: number;
  gap: number;
  enamel: THREE.Material;
  gum: THREE.Material;
  metal: THREE.Material;
  ligature: THREE.Material;
  seed: number;
}) {
  const { specs, k, c, gap } = opts;
  const arch = makeArch(k, c);
  const root = new THREE.Group();
  const rigs: ToothRig[] = [];
  const rand = seeded(opts.seed);
  const toothGeos = new Map<ToothSpec, THREE.BufferGeometry>();
  const bracketBase = new THREE.BoxGeometry(3.3, 3.1, 0.35);
  const bracketBody = new THREE.BoxGeometry(2.3, 2.0, 1.0);
  const wing = new THREE.BoxGeometry(0.8, 0.7, 0.9);
  const tube = new THREE.BoxGeometry(4.2, 2.0, 1.2);
  const tie = new THREE.TorusGeometry(1.35, 0.28, 10, 24);

  // المواضع على طول القوس من خط المنتصف للخارج
  const centers: { s: number; spec: ToothSpec }[] = [];
  let acc = 0.15;
  for (const spec of specs) {
    centers.push({ s: acc + spec.w / 2, spec });
    acc += spec.w + 0.25;
  }
  const all = [...centers.map((t) => ({ ...t, s: -t.s })).reverse(), ...centers];

  for (const { s, spec } of all) {
    if (!toothGeos.has(spec)) toothGeos.set(spec, toothGeometry(spec));
    const p = arch(s);
    const group = new THREE.Group();
    const tooth = new THREE.Mesh(toothGeos.get(spec)!, opts.enamel);
    tooth.castShadow = true;
    group.add(tooth);

    // الحاصرة عند منتصف التاج على الوجه الشفوي
    const v = spec.type === 'molar' ? 0.45 : 0.48;
    const zSurf = labialZ(spec, v);
    const bracket = new THREE.Group();
    const order = specs.indexOf(spec);
    if (order === 5) {
      const t = new THREE.Mesh(tube, opts.metal);
      bracket.add(t);
    } else if (spec.type !== 'molar') {
      const b0 = new THREE.Mesh(bracketBase, opts.metal);
      const b1 = new THREE.Mesh(bracketBody, opts.metal);
      b1.position.z = 0.6;
      bracket.add(b0, b1);
      for (const [wx, wy] of [[-0.75, 0.95], [0.75, 0.95], [-0.75, -0.95], [0.75, -0.95]]) {
        const wg = new THREE.Mesh(wing, opts.metal);
        wg.position.set(wx, wy, 0.75);
        bracket.add(wg);
      }
      const ring = new THREE.Mesh(tie, opts.ligature);
      ring.position.z = 0.95;
      ring.scale.set(1, 1.05, 0.6);
      bracket.add(ring);
    }
    bracket.position.set(0, v * spec.h, zSurf + 0.2);
    group.add(bracket);
    const slot = new THREE.Object3D();
    slot.position.set(0, v * spec.h, zSurf + 0.95);
    group.add(slot);

    const rotY = Math.atan2(p.nx, p.nz);
    const pos = new THREE.Vector3(p.x, gap / 2, p.z);
    group.position.copy(pos);
    group.rotation.y = rotY;
    root.add(group);

    const anterior = spec.type !== 'molar';
    const amp = anterior ? 1 : 0.25;
    rigs.push({
      group,
      base: { pos, rotY },
      off: {
        n: (rand() - 0.5) * 3.4 * amp,
        y: (rand() - 0.5) * 1.6 * amp,
        rotY: (rand() - 0.5) * 0.7 * amp,
        rotZ: (rand() - 0.5) * 0.28 * amp,
        rotX: (rand() - 0.5) * 0.18 * amp,
      },
      slot,
      wired: order <= 5,
      normal: new THREE.Vector2(p.nx, p.nz),
    });
  }

  // ───── اللثة: شريط متموّج يغطي أعناق الأسنان مع حليمات بين الأسنان ─────
  const S = 260;
  const R = 22;
  const total = acc;
  const gumPos: number[] = [];
  const gumCol: number[] = [];
  const idx: number[] = [];
  const pink = new THREE.Color('#E0847C');
  const deep = new THREE.Color('#B4494D');
  const tmp = new THREE.Color();
  const specAt = (s: number) => {
    let best = centers[0];
    for (const t of centers) if (Math.abs(Math.abs(s) - t.s) < Math.abs(Math.abs(s) - best.s)) best = t;
    return best;
  };
  for (let i = 0; i <= S; i++) {
    const s = -total - 1 + ((2 * total + 2) * i) / S;
    const p = arch(s);
    const t = specAt(s);
    const half = t.spec.w / 2;
    const phase = Math.min(1, Math.abs(Math.abs(s) - t.s) / half); // 0 منتصف السن، 1 بين الأسنان
    const margin = gap / 2 + t.spec.h * 0.84 - 2.2 * Math.pow(phase, 2.2); // الحليمة تنزل بين الأسنان
    const dHalf = t.spec.d / 2;
    for (let j = 0; j <= R; j++) {
      const a = (Math.PI * j) / R; // 0 شفوي → π لساني
      const out = Math.cos(a) * (dHalf * 0.98 + 1.4 * Math.sin(a) + 0.5);
      const rise = Math.sin(a) * 6;
      const y = margin + rise;
      gumPos.push(p.x + p.nx * out, y, p.z + p.nz * out);
      tmp.copy(pink).lerp(deep, Math.min(1, rise / 6) * 0.75 + (1 - phase) * 0.08);
      gumCol.push(tmp.r, tmp.g, tmp.b);
    }
  }
  for (let i = 0; i < S; i++) {
    for (let j = 0; j < R; j++) {
      const a = i * (R + 1) + j;
      const b = a + R + 1;
      idx.push(a, b, a + 1, b, b + 1, a + 1);
    }
  }
  const gumGeo = new THREE.BufferGeometry();
  gumGeo.setAttribute('position', new THREE.Float32BufferAttribute(gumPos, 3));
  gumGeo.setAttribute('color', new THREE.Float32BufferAttribute(gumCol, 3));
  gumGeo.setIndex(idx);
  gumGeo.computeVertexNormals();
  const gum = new THREE.Mesh(gumGeo, opts.gum);
  root.add(gum);

  return { root, rigs };
}

// ───────── المشهد ─────────

export type SmileScene = {
  setAlignment: (a: number) => void;
  setPointer: (x: number, y: number) => void;
  resize: (w: number, h: number) => void;
  render: (time: number) => void;
  dispose: () => void;
};

export function createSmileScene(canvas: HTMLCanvasElement, opts: { mobile: boolean }): SmileScene {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, opts.mobile ? 1.5 : 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = !opts.mobile;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.035).texture;
  scene.environment = envTex;

  const camera = new THREE.PerspectiveCamera(26, 1, 1, 1000);
  camera.position.set(0, 10, 150);
  camera.lookAt(0, -1, 0);

  const key = new THREE.DirectionalLight('#ffffff', 1.6);
  key.position.set(40, 60, 90);
  key.castShadow = !opts.mobile;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.camera.left = -50;
  key.shadow.camera.right = 50;
  key.shadow.camera.top = 40;
  key.shadow.camera.bottom = -40;
  key.shadow.bias = -0.0005;
  scene.add(key);
  const rim = new THREE.DirectionalLight('#BFE3E0', 0.9);
  rim.position.set(-60, 20, -40);
  scene.add(rim);
  scene.add(new THREE.HemisphereLight('#ffffff', '#cfe8e0', 0.35));

  const enamel = new THREE.MeshPhysicalMaterial({
    vertexColors: true,
    roughness: 0.2,
    metalness: 0,
    clearcoat: 0.75,
    clearcoatRoughness: 0.12,
    sheen: 0.25,
    sheenColor: new THREE.Color('#ffffff'),
    ior: 1.62,
    specularIntensity: 0.6,
    ...(opts.mobile ? {} : { transmission: 0.06, thickness: 3 }),
  });
  const gum = new THREE.MeshPhysicalMaterial({
    vertexColors: true,
    roughness: 0.42,
    clearcoat: 0.7,
    clearcoatRoughness: 0.2,
    sheen: 0.3,
    sheenColor: new THREE.Color('#FFB4A8'),
    side: THREE.DoubleSide,
  });
  const metal = new THREE.MeshStandardMaterial({ color: '#D3D8DD', metalness: 1, roughness: 0.2, envMapIntensity: 1.3 });
  const ligature = new THREE.MeshPhysicalMaterial({ color: '#A7C9C6', roughness: 0.35, clearcoat: 0.6, transmission: opts.mobile ? 0 : 0.25, thickness: 0.6 });
  const wireMat = new THREE.MeshStandardMaterial({ color: '#E3E7EA', metalness: 1, roughness: 0.16, envMapIntensity: 1.4 });

  const model = new THREE.Group();
  scene.add(model);

  const upper = buildArch({ specs: UPPER, k: 0.02, c: 0.00004, gap: 1.4, enamel, gum, metal, ligature, seed: 7 });
  const lower = buildArch({ specs: LOWER, k: 0.023, c: 0.00005, gap: 1.4, enamel, gum, metal, ligature, seed: 19 });
  lower.root.scale.y = -1;
  lower.root.position.z = -2.2; // تراكب أمامي طبيعي
  // تمركز القوس حول محور الدوران حتى لا يخرج من الإطار عند الالتفاف
  const pivot = new THREE.Group();
  pivot.position.z = 15;
  pivot.add(upper.root, lower.root);
  model.add(pivot);

  // ظل ناعم تحت الابتسامة
  const shadowCanvas = document.createElement('canvas');
  shadowCanvas.width = shadowCanvas.height = 128;
  const ctx = shadowCanvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(64, 64, 4, 64, 64, 64);
  grad.addColorStop(0, 'rgba(10,45,47,0.32)');
  grad.addColorStop(1, 'rgba(10,45,47,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  const shadowTex = new THREE.CanvasTexture(shadowCanvas);
  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(110, 60),
    new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false }),
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.set(0, -26, 0);
  scene.add(shadow);

  // السلك: يُعاد بناؤه عند تغيّر الانتظام
  const wires: THREE.Mesh[] = [];
  const tmpV = new THREE.Vector3();
  function rebuildWires() {
    for (const w of wires) {
      model.remove(w);
      w.geometry.dispose();
    }
    wires.length = 0;
    model.updateMatrixWorld(true);
    for (const arch of [upper, lower]) {
      const pts = arch.rigs.filter((r) => r.wired).map((r) => model.worldToLocal(r.slot.getWorldPosition(tmpV.clone())));
      const curve = new THREE.CatmullRomCurve3(pts, false, 'centripetal');
      const mesh = new THREE.Mesh(new THREE.TubeGeometry(curve, 160, 0.24, 8, false), wireMat);
      model.add(mesh);
      wires.push(mesh);
    }
  }

  let alignment = -1;
  function setAlignment(a: number) {
    const t = Math.min(1, Math.max(0, a));
    if (Math.abs(t - alignment) < 0.001) return;
    alignment = t;
    const e = 1 - t;
    for (const arch of [upper, lower]) {
      for (const r of arch.rigs) {
        r.group.position.set(
          r.base.pos.x + r.normal.x * r.off.n * e,
          r.base.pos.y + r.off.y * e,
          r.base.pos.z + r.normal.y * r.off.n * e,
        );
        r.group.rotation.set(r.off.rotX * e, r.base.rotY + r.off.rotY * e, r.off.rotZ * e);
      }
    }
    rebuildWires();
  }
  setAlignment(1);

  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  return {
    setAlignment,
    setPointer(x, y) {
      pointer.tx = x;
      pointer.ty = y;
    },
    resize(w, h) {
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      // ابتعاد الكاميرا على الشاشات الضيقة حتى يظهر القوس كاملاً
      camera.position.z = 142 * Math.max(1, 1.3 / camera.aspect);
      camera.updateProjectionMatrix();
    },
    render(time) {
      pointer.x += (pointer.tx - pointer.x) * 0.06;
      pointer.y += (pointer.ty - pointer.y) * 0.06;
      model.rotation.y = Math.sin(time * 0.00025) * 0.3 + pointer.x * 0.3;
      model.rotation.x = 0.08 + pointer.y * 0.12;
      renderer.render(scene, camera);
    },
    dispose() {
      scene.traverse((o) => {
        const mesh = o as THREE.Mesh;
        if (mesh.geometry) mesh.geometry.dispose();
      });
      [enamel, gum, metal, ligature, wireMat].forEach((m) => m.dispose());
      shadowTex.dispose();
      envTex.dispose();
      pmrem.dispose();
      renderer.dispose();
    },
  };
}
