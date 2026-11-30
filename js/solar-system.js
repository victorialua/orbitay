import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { PLANETS, SUN, heliocentric, orbitPoints } from './data/planets.js';
import { L } from './i18n.js';
import { planetCanvas, ringCanvas, glowCanvas, sunCanvas } from './textures.js';

// Escalas "artísticas": distâncias e tamanhos reais não caberiam na tela.
const distScale = (au) => 14 * Math.pow(au, 0.6) + 6;
const sizeScale = (r) => 0.6 * Math.sqrt(r) + 0.5;
const SUN_SIZE = 4.5;

// eclíptica (x, y, z-para-cima) -> three.js (x, y-para-cima, z)
function toScene(p, out = new THREE.Vector3()) {
  const r = Math.hypot(p.x, p.y, p.z);
  const k = r > 0 ? distScale(r) / r : 0;
  return out.set(p.x * k, p.z * k, -p.y * k);
}

function texFromCanvas(cv) {
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

export function initSolarSystem({ container, labelsEl, onSelect, onDate }) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 3000);
  camera.position.set(0, 70, 150);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.06;
  controls.minDistance = 3;
  controls.maxDistance = 420;
  controls.enablePan = false;

  scene.add(new THREE.AmbientLight(0xffffff, 0.3));
  const sunLight = new THREE.PointLight(0xfff1dd, 3.2, 0, 0);
  scene.add(sunLight);

  // Fundo de estrelas
  {
    const n = 4000, pos = new Float32Array(n * 3), col = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const u = Math.random() * 2 - 1, th = Math.random() * Math.PI * 2, r = 900 + Math.random() * 300;
      const s = Math.sqrt(1 - u * u);
      pos.set([r * s * Math.cos(th), r * u, r * s * Math.sin(th)], i * 3);
      const w = 0.6 + Math.random() * 0.4, tint = Math.random();
      col.set(tint < 0.15 ? [w, w * 0.85, w * 0.7] : tint < 0.3 ? [w * 0.8, w * 0.9, w] : [w, w, w], i * 3);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    scene.add(new THREE.Points(g, new THREE.PointsMaterial({ size: 1.6, vertexColors: true, sizeAttenuation: false, transparent: true, opacity: 0.85 })));
  }

  // Sol
  const bodies = [];
  const sunMesh = new THREE.Mesh(
    new THREE.SphereGeometry(SUN_SIZE, 64, 32),
    new THREE.MeshBasicMaterial({ map: texFromCanvas(sunCanvas()) })
  );
  scene.add(sunMesh);
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({
    map: texFromCanvas(glowCanvas('255,170,80')), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true,
  }));
  glow.scale.setScalar(SUN_SIZE * 7);
  scene.add(glow);
  bodies.push({ data: SUN, mesh: sunMesh, hit: sunMesh, size: SUN_SIZE, pivot: sunMesh });

  // Cinturão de asteroides
  {
    const n = 2600, pos = new Float32Array(n * 3);
    const v = new THREE.Vector3();
    for (let i = 0; i < n; i++) {
      const r = 2.15 + Math.random() * 1.15, th = Math.random() * Math.PI * 2;
      toScene({ x: r * Math.cos(th), y: r * Math.sin(th), z: (Math.random() - 0.5) * 0.25 }, v);
      pos.set([v.x, v.y, v.z], i * 3);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    scene.add(new THREE.Points(g, new THREE.PointsMaterial({ size: 0.18, color: 0x9a8f80, transparent: true, opacity: 0.7 })));
  }

  // Planetas
  const today = new Date();
  const loader = new THREE.TextureLoader();
  loader.setCrossOrigin('anonymous');
  PLANETS.forEach((p, idx) => {
    const size = sizeScale(p.raio);
    const pivot = new THREE.Group(); // posição na órbita
    const tilt = new THREE.Group();  // inclinação do eixo
    tilt.rotation.z = THREE.MathUtils.degToRad(p.inclinacaoEixo);
    pivot.add(tilt);

    const mat = new THREE.MeshStandardMaterial({ map: texFromCanvas(planetCanvas(p.textura, 5 + idx * 13)), roughness: 1, metalness: 0 });
    if (p.textura.url) {
      loader.load(p.textura.url, (t) => { t.colorSpace = THREE.SRGBColorSpace; mat.map = t; mat.needsUpdate = true; }, undefined, () => {});
    }
    const mesh = new THREE.Mesh(new THREE.SphereGeometry(size, 64, 32), mat);
    tilt.add(mesh);

    if (p.aneis) {
      const inner = size * 1.25, outer = size * 2.3;
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(inner, outer, 128),
        new THREE.MeshBasicMaterial({ map: texFromCanvas(ringCanvas(inner, outer)), side: THREE.DoubleSide, transparent: true, depthWrite: false })
      );
      ring.rotation.x = -Math.PI / 2;
      tilt.add(ring);
    }

    // Esfera invisível maior, para facilitar o clique em planetas pequenos
    const hit = new THREE.Mesh(new THREE.SphereGeometry(Math.max(size * 1.8, 2.2), 12, 8), new THREE.MeshBasicMaterial({ visible: false }));
    pivot.add(hit);
    scene.add(pivot);

    // Linha da órbita
    const pts = orbitPoints(p, today).map((q) => toScene(q));
    const line = new THREE.LineLoop(
      new THREE.BufferGeometry().setFromPoints(pts),
      new THREE.LineBasicMaterial({ color: 0x8fb8ff, transparent: true, opacity: 0.16 })
    );
    scene.add(line);

    bodies.push({ data: p, mesh, hit, size, pivot, line });
  });

  // Rótulos HTML
  bodies.forEach((b) => {
    const el = document.createElement('button');
    el.className = 'label3d';
    el.textContent = L(b.data.nome);
    el.addEventListener('click', () => select(b.data.id));
    labelsEl.appendChild(el);
    b.label = el;
  });

  // Tempo da simulação
  let simTime = Date.now();
  let speed = 0; // dias por segundo
  let lastDateEmit = 0;

  function updatePositions() {
    const d = new Date(simTime);
    bodies.forEach((b) => {
      if (b.data === SUN) return;
      toScene(heliocentric(b.data, d), b.pivot.position);
    });
  }
  updatePositions();

  // Seleção e foco de câmera
  let selected = null;
  let tween = null;
  const tmp = new THREE.Vector3();

  function select(id) {
    const b = bodies.find((x) => x.data.id === id);
    if (!b) return;
    selected = b;
    bodies.forEach((x) => x.label.classList.toggle('ativo', x === b));
    if (b.line) bodies.forEach((x) => x.line && (x.line.material.opacity = x === b ? 0.55 : 0.12));
    else bodies.forEach((x) => x.line && (x.line.material.opacity = 0.16));
    const target = b.pivot.getWorldPosition(new THREE.Vector3());
    const dir = camera.position.clone().sub(controls.target).normalize();
    if (dir.y < 0.15) dir.y = 0.25;
    dir.normalize();
    const dist = b.data === SUN ? 28 : b.size * (b.data.aneis ? 9 : 7);
    tween = {
      t: 0,
      fromPos: camera.position.clone(), fromTarget: controls.target.clone(),
      offset: dir.multiplyScalar(dist),
    };
    onSelect?.(b.data);
  }

  function overview() {
    selected = null;
    bodies.forEach((x) => { x.label.classList.remove('ativo'); x.line && (x.line.material.opacity = 0.16); });
    tween = { t: 0, fromPos: camera.position.clone(), fromTarget: controls.target.clone(), overview: true };
    onSelect?.(null);
  }

  // Clique na cena
  const ray = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  let down = null;
  renderer.domElement.addEventListener('pointerdown', (e) => (down = [e.clientX, e.clientY]));
  renderer.domElement.addEventListener('pointerup', (e) => {
    if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 5) return;
    const r = renderer.domElement.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const hits = ray.intersectObjects(bodies.map((b) => b.hit), false);
    if (hits.length) select(bodies.find((b) => b.hit === hits[0].object).data.id);
  });
  renderer.domElement.addEventListener('pointermove', (e) => {
    const r = renderer.domElement.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    renderer.domElement.style.cursor = ray.intersectObjects(bodies.map((b) => b.hit), false).length ? 'pointer' : 'grab';
  });

  // Redimensionar
  function resize() {
    const w = container.clientWidth, h = container.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  new ResizeObserver(resize).observe(container);
  resize();

  // Só renderiza quando a seção está visível
  let visible = true;
  new IntersectionObserver(([en]) => (visible = en.isIntersecting), { threshold: 0.01 }).observe(container);

  const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const clock = new THREE.Clock();

  function frame() {
    requestAnimationFrame(frame);
    const dt = Math.min(clock.getDelta(), 0.1);
    if (!visible) return;

    if (speed) {
      simTime += speed * 86400000 * dt;
      updatePositions();
    }
    const now = performance.now();
    if (now - lastDateEmit > 200) { lastDateEmit = now; onDate?.(new Date(simTime)); }

    // rotação própria (visual, não em escala)
    sunMesh.rotation.y += dt * 0.03;
    bodies.forEach((b) => b.data !== SUN && (b.mesh.rotation.y += dt * (0.15 + 0.5 / b.size)));

    if (tween) {
      tween.t = Math.min(1, tween.t + dt / 1.4);
      const k = ease(tween.t);
      if (tween.overview) {
        controls.target.lerpVectors(tween.fromTarget, tmp.set(0, 0, 0), k);
        camera.position.lerpVectors(tween.fromPos, tmp.set(0, 70, 150), k);
      } else {
        const target = selected.pivot.getWorldPosition(new THREE.Vector3());
        controls.target.lerpVectors(tween.fromTarget, target, k);
        camera.position.lerpVectors(tween.fromPos, target.clone().add(tween.offset), k);
      }
      if (tween.t >= 1) tween = null;
    } else if (selected && selected.data !== SUN) {
      // acompanha o planeta enquanto ele se move
      const target = selected.pivot.getWorldPosition(tmp);
      const delta = target.clone().sub(controls.target);
      controls.target.add(delta);
      camera.position.add(delta);
    }

    controls.update();
    renderer.render(scene, camera);

    // rótulos
    const w = container.clientWidth, h = container.clientHeight;
    const camDist = camera.position.distanceTo(controls.target);
    bodies.forEach((b) => {
      b.pivot.getWorldPosition(tmp);
      tmp.y += b.size * 1.35;
      tmp.project(camera);
      const show = tmp.z < 1 && Math.abs(tmp.x) < 1.1 && Math.abs(tmp.y) < 1.1;
      b.label.style.display = show ? '' : 'none';
      if (show) b.label.style.transform = `translate(${((tmp.x + 1) / 2) * w}px, ${((1 - tmp.y) / 2) * h}px) translate(-50%, -100%)`;
      b.label.style.opacity = selected && selected !== b && camDist < 40 ? 0.35 : 1;
    });
  }
  frame();

  return {
    select,
    overview,
    setSpeed: (d) => (speed = d),
    today: () => { simTime = Date.now(); updatePositions(); onDate?.(new Date(simTime)); },
    getDate: () => new Date(simTime),
  };
}
