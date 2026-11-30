import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { planetCanvas, glowCanvas } from './textures.js';
import { t } from './i18n.js';

const EARTH_TEX = 'https://cdn.jsdelivr.net/gh/mrdoob/three.js@r169/examples/textures/planets/earth_atmos_2048.jpg';
const R = 5;                // raio da Terra na cena
const EARTH_KM = 6371;
const ALT_EXAGGERATION = 2; // a altitude real (~420 km) ficaria quase colada no globo

const $ = (id) => document.getElementById(id);

function latLonToVec(lat, lon, r, out = new THREE.Vector3()) {
  const la = THREE.MathUtils.degToRad(lat), lo = THREE.MathUtils.degToRad(lon);
  return out.set(r * Math.cos(la) * Math.cos(lo), r * Math.sin(la), -r * Math.cos(la) * Math.sin(lo));
}
const altR = (altKm) => R * (1 + (altKm * ALT_EXAGGERATION) / EARTH_KM);

// Ponto subsolar aproximado (onde o Sol está a pino), para desenhar dia e noite.
function subsolar(date) {
  const start = Date.UTC(date.getUTCFullYear(), 0, 0);
  const day = (date - start) / 86400000;
  const g = (2 * Math.PI / 365.25) * (day - 1);
  const decl = 23.44 * Math.sin((2 * Math.PI / 365.25) * (day - 81));
  const eot = 9.87 * Math.sin(2 * g) - 7.53 * Math.cos(g) - 1.5 * Math.sin(g); // minutos
  const utcH = date.getUTCHours() + date.getUTCMinutes() / 60 + date.getUTCSeconds() / 3600;
  const lon = -15 * (utcH - 12 + eot / 60);
  return { lat: decl, lon: ((lon + 540) % 360) - 180 };
}

function canvasTex(cv) {
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export function initISSGlobe(container) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 500);
  camera.position.set(0, 4, 16);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.enablePan = false;
  controls.minDistance = 7;
  controls.maxDistance = 40;

  scene.add(new THREE.AmbientLight(0x8899bb, 0.35));
  const sun = new THREE.DirectionalLight(0xffffff, 2.6);
  scene.add(sun);

  const earthMat = new THREE.MeshPhongMaterial({
    map: canvasTex(planetCanvas({ tipo: 'terra', cores: ['#123a6b', '#2e6b46', '#cfc6a0'] }, 21)),
    shininess: 12,
    specular: 0x223344,
  });
  const loader = new THREE.TextureLoader();
  loader.setCrossOrigin('anonymous');
  loader.load(EARTH_TEX, (t) => {
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    earthMat.map = t;
    earthMat.needsUpdate = true;
  });
  scene.add(new THREE.Mesh(new THREE.SphereGeometry(R, 96, 48), earthMat));

  // atmosfera (brilho atrás do globo)
  const atm = new THREE.Sprite(new THREE.SpriteMaterial({
    map: canvasTex(glowCanvas('110,170,255')), blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, opacity: 0.55,
  }));
  atm.scale.setScalar(R * 3.1);
  atm.renderOrder = -1;
  scene.add(atm);

  // estrelas
  {
    const n = 1500, pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const u = Math.random() * 2 - 1, th = Math.random() * Math.PI * 2, s = Math.sqrt(1 - u * u);
      pos.set([200 * s * Math.cos(th), 200 * u, 200 * s * Math.sin(th)], i * 3);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    scene.add(new THREE.Points(g, new THREE.PointsMaterial({ size: 1.3, sizeAttenuation: false, color: 0xffffff, transparent: true, opacity: 0.7 })));
  }

  // ISS: núcleo + brilho pulsante
  const iss = new THREE.Group();
  iss.add(new THREE.Mesh(new THREE.SphereGeometry(0.07, 16, 8), new THREE.MeshBasicMaterial({ color: 0xffffff })));
  const issGlow = new THREE.Sprite(new THREE.SpriteMaterial({
    map: canvasTex(glowCanvas('255,214,140')), blending: THREE.AdditiveBlending, transparent: true, depthWrite: false,
  }));
  iss.add(issGlow);
  iss.visible = false;
  scene.add(iss);

  // linha vertical até o chão
  const dropGeo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]);
  scene.add(new THREE.Line(dropGeo, new THREE.LineBasicMaterial({ color: 0xffd68c, transparent: true, opacity: 0.5 })));

  // trajetória: passado (contínua) e futuro (tracejada)
  const pastLine = new THREE.Line(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: 0xffd68c, transparent: true, opacity: 0.4 }));
  const futureLine = new THREE.Line(new THREE.BufferGeometry(), new THREE.LineDashedMaterial({ color: 0x8fd3ff, transparent: true, opacity: 0.7, dashSize: 0.12, gapSize: 0.08 }));
  scene.add(pastLine, futureLine);

  const userMark = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 8), new THREE.MeshBasicMaterial({ color: 0xff7ab6 }));
  userMark.visible = false;
  scene.add(userMark);

  let from = null, to = null, lerpT = 1;
  let follow = true;

  const updateSun = () => latLonToVec(subsolar(new Date()).lat, subsolar(new Date()).lon, 100, sun.position);
  updateSun();
  setInterval(updateSun, 60000);

  const followBtn = $('iss-follow');
  const setFollow = (v) => {
    follow = v;
    followBtn.classList.toggle('ativo', v);
    followBtn.textContent = v ? t('iss.following') : t('iss.follow');
  };
  followBtn.addEventListener('click', () => setFollow(!follow));
  controls.addEventListener('start', () => follow && setFollow(false));

  function resize() {
    const w = container.clientWidth, h = container.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  new ResizeObserver(resize).observe(container);
  resize();

  let visible = true;
  new IntersectionObserver(([en]) => (visible = en.isIntersecting), { threshold: 0.01 }).observe(container);

  const clock = new THREE.Clock();
  const tmp = new THREE.Vector3();
  const want = new THREE.Vector3();
  (function frame() {
    requestAnimationFrame(frame);
    const dt = Math.min(clock.getDelta(), 0.1);
    if (!visible) return;
    if (from && to && lerpT < 1) {
      lerpT = Math.min(1, lerpT + dt / 3);
      const r = from.length() + (to.length() - from.length()) * lerpT;
      iss.position.copy(from).normalize().lerp(tmp.copy(to).normalize(), lerpT).normalize().multiplyScalar(r);
    }
    if (iss.visible) {
      const p = dropGeo.attributes.position;
      p.setXYZ(0, iss.position.x, iss.position.y, iss.position.z);
      tmp.copy(iss.position).setLength(R);
      p.setXYZ(1, tmp.x, tmp.y, tmp.z);
      p.needsUpdate = true;
      issGlow.scale.setScalar(0.75 + Math.sin(performance.now() / 300) * 0.15);
      if (follow) {
        want.copy(iss.position).setLength(15);
        want.y += 1.5;
        camera.position.lerp(want, 0.03);
      }
    }
    controls.update();
    renderer.render(scene, camera);
  })();

  return {
    setISS(d) {
      const pos = latLonToVec(d.latitude, d.longitude, altR(d.altitude));
      from = iss.visible ? iss.position.clone() : pos.clone();
      to = pos;
      lerpT = iss.visible ? 0 : 1;
      if (!iss.visible) iss.position.copy(pos);
      iss.visible = true;
    },
    setTrack({ now, pts }) {
      const past = [], future = [];
      for (let i = 0; i < pts.length - 1; i++) {
        const a = latLonToVec(pts[i].latitude, pts[i].longitude, 1);
        const b = latLonToVec(pts[i + 1].latitude, pts[i + 1].longitude, 1);
        const rA = altR(pts[i].altitude), rB = altR(pts[i + 1].altitude);
        const arr = pts[i + 1].timestamp <= now ? past : future;
        const q = new THREE.Quaternion().setFromUnitVectors(a, b);
        const id = new THREE.Quaternion();
        for (let k = 0; k <= 12; k++) {
          const qk = id.clone().slerp(q, k / 12);
          arr.push(a.clone().applyQuaternion(qk).multiplyScalar(rA + (rB - rA) * (k / 12)));
        }
      }
      pastLine.geometry.dispose();
      pastLine.geometry = new THREE.BufferGeometry().setFromPoints(past);
      futureLine.geometry.dispose();
      futureLine.geometry = new THREE.BufferGeometry().setFromPoints(future);
      futureLine.computeLineDistances();
    },
    setUser({ lat, lon }) {
      latLonToVec(lat, lon, R * 1.004, userMark.position);
      userMark.visible = true;
    },
  };
}
