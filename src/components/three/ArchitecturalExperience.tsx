import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { Layers, RotateCcw, Sun, Sunset } from 'lucide-react';

type Mood = 'dusk' | 'day';
type FocusPart = 'all' | 'roof' | 'louver' | 'core' | 'pool';

const FOCUS_NOTES: Record<FocusPart, { label: string; note: string; explode: number }> = {
  all: {
    label: 'Ensemble',
    note: 'Illustration architecturale générique composée de 4 strates indépendantes.',
    explode: 0,
  },
  roof: {
    label: 'Toiture',
    note: 'Dalle en béton architectonique en porte-à-faux avec sous-face champagne et puits de lumière.',
    explode: 0.9,
  },
  louver: {
    label: 'Brise-soleil',
    note: '26 ventelles verticales en aluminium bronze instanciées pour filtrer l’ensoleillement tropical.',
    explode: 0.65,
  },
  core: {
    label: 'Noyau pierre',
    note: 'Murs porteurs en pierre travertin procédurale offrant inertie thermique et intimité.',
    explode: 0.45,
  },
  pool: {
    label: 'Terrasse & bassin',
    note: 'Socle minéral avec bassin à débordement et plantations architecturales.',
    explode: 0.15,
  },
};

const _dummy = new THREE.Object3D();
const _targetBg = new THREE.Color();
const _targetFog = new THREE.Color();
const _targetKey = new THREE.Color();
const _targetHemiSky = new THREE.Color();
const _targetHemiGround = new THREE.Color();

function createTravertine(aniso: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#e3dacb';
  ctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 140; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(130,110,85,0.06)' : 'rgba(255,252,245,0.08)';
    ctx.fillRect(0, (i / 140) * 512, 512, 1 + (i % 4));
  }
  ctx.strokeStyle = 'rgba(100,85,68,0.14)';
  ctx.lineWidth = 1.5;
  for (let r = 0; r < 4; r++) {
    const y = r * 128;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(512, y);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 1.5);
  tex.anisotropy = aniso;
  return tex;
}

function createConcrete(aniso: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#5c6361';
  ctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 96; i++) {
    const v = 82 + ((i * 19) % 24);
    ctx.fillStyle = `rgba(${v},${v + 4},${v + 2},0.22)`;
    ctx.fillRect(0, (i / 96) * 512, 512, 4);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  tex.anisotropy = aniso;
  return tex;
}

function createContactShadow(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  const g = ctx.createRadialGradient(128, 128, 16, 128, 128, 126);
  g.addColorStop(0, 'rgba(6,18,16,0.62)');
  g.addColorStop(0.6, 'rgba(6,18,16,0.2)');
  g.addColorStop(1, 'rgba(6,18,16,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);
  return new THREE.CanvasTexture(c);
}

function isSoftwareWebGL(): boolean {
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export default function ArchitecturalExperience() {
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const mountRef = useRef<HTMLDivElement | null>(null);

  const [exploded, setExploded] = useState(0);
  const [mood, setMood] = useState<Mood>('dusk');
  const [focus, setFocus] = useState<FocusPart>('all');
  const [resetTick, setResetTick] = useState(0);
  const [webglError, setWebglError] = useState(false);

  const explodedRef = useRef(0);
  const moodRef = useRef<Mood>('dusk');
  const resetRef = useRef(0);
  const scrollRef = useRef(0);
  const visibleRef = useRef(true);

  useEffect(() => {
    explodedRef.current = exploded;
  }, [exploded]);

  useEffect(() => {
    moodRef.current = mood;
  }, [mood]);

  useEffect(() => {
    resetRef.current = resetTick;
  }, [resetTick]);

  // Track vertical scroll progress across this section
  useEffect(() => {
    const updateScroll = () => {
      const el = wrapperRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight;
      const p = (vh - rect.top) / (vh + rect.height);
      scrollRef.current = Math.max(0, Math.min(1, p));
    };
    updateScroll();
    window.addEventListener('scroll', updateScroll, { passive: true });
    return () => window.removeEventListener('scroll', updateScroll);
  }, []);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isSoftware = isSoftwareWebGL();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftware,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglError(true);
      return;
    }

    const width = container.clientWidth || 720;
    const height = container.clientHeight || 480;

    const scene = new THREE.Scene();
    const duskBg = new THREE.Color('#102C29');
    const dayBg = new THREE.Color('#1E3F3B');
    scene.background = duskBg.clone();
    scene.fog = new THREE.FogExp2('#102C29', 0.032);

    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 100);
    const defaultPos = new THREE.Vector3(8.8, 5.2, 9.8);
    const defaultTarget = new THREE.Vector3(0, 1.35, 0);
    camera.position.copy(defaultPos);

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(isSoftware ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftware;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmrem.dispose();

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.copy(defaultTarget);
    controls.enableDamping = !isSoftware;
    controls.dampingFactor = 0.06;
    controls.enablePan = false;
    controls.enableZoom = false;
    controls.minPolarAngle = Math.PI * 0.2;
    controls.maxPolarAngle = Math.PI * 0.45;
    controls.update();

    let userInteracted = false;
    let lastReset = resetRef.current;
    const onControlStart = () => {
      userInteracted = true;
    };
    controls.addEventListener('start', onControlStart);

    // Lighting rig
    const hemi = new THREE.HemisphereLight('#b5ccc8', '#30291f', 0.72);
    scene.add(hemi);
    const key = new THREE.DirectionalLight('#ffd8a6', 2.45);
    key.position.set(10, 12, 8);
    key.castShadow = !isSoftware;
    key.shadow.mapSize.set(1024, 1024);
    key.shadow.camera.left = -7.5;
    key.shadow.camera.right = 7.5;
    key.shadow.camera.top = 7.5;
    key.shadow.camera.bottom = -7.5;
    key.shadow.bias = -0.0005;
    key.shadow.normalBias = 0.02;
    scene.add(key);

    const rim = new THREE.DirectionalLight('#c4a474', 1.2);
    rim.position.set(-9, 6, -8);
    scene.add(rim);

    const glowGround = new THREE.PointLight('#ffbd72', 4.4, 9, 2);
    glowGround.position.set(-0.6, 1.35, 0.2);
    const glowUpper = new THREE.PointLight('#ffc888', 3.0, 8, 2);
    glowUpper.position.set(0.3, 2.95, 0);

    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const travTex = createTravertine(maxAniso);
    const concTex = createConcrete(maxAniso);
    const shTex = createContactShadow();

    const matPlinth = new THREE.MeshStandardMaterial({ color: '#171A1D', roughness: 0.78, metalness: 0.14 });
    const matTrav = new THREE.MeshStandardMaterial({ map: travTex, roughness: 0.72, metalness: 0.04 });
    const matConc = new THREE.MeshStandardMaterial({ map: concTex, roughness: 0.82, metalness: 0.06 });
    const matChampagne = new THREE.MeshPhysicalMaterial({ color: '#C4A474', roughness: 0.28, metalness: 0.9, clearcoat: 0.25 });
    const matSteel = new THREE.MeshStandardMaterial({ color: '#1A2422', roughness: 0.35, metalness: 0.78 });
    const matGlass = new THREE.MeshPhysicalMaterial({
      color: '#a3c2be',
      roughness: 0.08,
      metalness: 0.15,
      transparent: true,
      opacity: 0.34,
      depthWrite: false,
      clearcoat: 1.0,
    });
    const matCoreGlow = new THREE.MeshStandardMaterial({
      color: '#ebca98',
      emissive: '#e0a557',
      emissiveIntensity: 0.65,
      roughness: 0.85,
    });
    const matPool = new THREE.MeshPhysicalMaterial({
      color: '#1b6461',
      roughness: 0.08,
      metalness: 0.12,
      clearcoat: 1.0,
      transparent: true,
      opacity: 0.9,
    });
    const matFoliage = new THREE.MeshStandardMaterial({ color: '#274d3b', roughness: 0.86 });
    const matTrunk = new THREE.MeshStandardMaterial({ color: '#4d3c2d', roughness: 0.9 });
    const matGuide = new THREE.LineBasicMaterial({ color: '#C4A474', transparent: true, opacity: 0.35 });

    const shadowPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(13, 13),
      new THREE.MeshBasicMaterial({ map: shTex, transparent: true, depthWrite: false, opacity: 0.82 })
    );
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = -0.02;
    scene.add(shadowPlane);

    const grid = new THREE.GridHelper(16, 16, 0x3b635c, 0x1b3c37);
    grid.position.y = -0.01;
    (grid.material as THREE.Material).transparent = true;
    (grid.material as THREE.Material).opacity = 0.28;
    scene.add(grid);

    const geos: THREE.BufferGeometry[] = [];
    const box = (w: number, h: number, d: number, m: THREE.Material, x: number, y: number, z: number, cast = true) => {
      const g = new THREE.BoxGeometry(w, h, d);
      geos.push(g);
      const mesh = new THREE.Mesh(g, m);
      mesh.position.set(x, y, z);
      mesh.castShadow = cast;
      mesh.receiveShadow = true;
      return mesh;
    };

    const maquette = new THREE.Group();
    scene.add(maquette);

    // Stratum 1: Base & Infinity pool
    const layerBase = new THREE.Group();
    maquette.add(layerBase);
    layerBase.add(box(7.2, 0.36, 5.8, matPlinth, 0, 0.18, 0));
    layerBase.add(box(7.26, 0.035, 5.86, matChampagne, 0, 0.365, 0, false));
    layerBase.add(box(6.7, 0.14, 5.3, matTrav, 0, 0.44, 0));
    layerBase.add(box(3.55, 0.16, 1.95, matPlinth, 1.32, 0.47, 1.48));
    const waterMesh = box(3.38, 0.08, 1.78, matPool, 1.32, 0.545, 1.48, false);
    layerBase.add(waterMesh);
    layerBase.add(box(3.46, 0.26, 0.04, matGlass, 1.32, 0.65, 2.42, false));

    const addTree = (px: number, pz: number, s = 1) => {
      const g = new THREE.Group();
      g.position.set(px, 0.51, pz);
      g.add(box(0.54 * s, 0.26 * s, 0.54 * s, matConc, 0, 0.13 * s, 0));
      const tg = new THREE.CylinderGeometry(0.035 * s, 0.05 * s, 0.62 * s, 8);
      geos.push(tg);
      const tMesh = new THREE.Mesh(tg, matTrunk);
      tMesh.position.y = 0.5 * s;
      tMesh.castShadow = true;
      g.add(tMesh);
      const cg = new THREE.DodecahedronGeometry(0.28 * s, 1);
      geos.push(cg);
      const c1 = new THREE.Mesh(cg, matFoliage);
      c1.position.y = 0.9 * s;
      c1.scale.set(1.15, 0.72, 1.05);
      c1.castShadow = true;
      g.add(c1);
      layerBase.add(g);
    };
    addTree(-2.75, 1.9, 1.05);
    addTree(-2.78, -1.9, 0.88);
    addTree(2.75, -1.85, 0.95);

    // Stratum 2: Ground floor travertine core
    const layerGround = new THREE.Group();
    maquette.add(layerGround);
    layerGround.add(glowGround);
    layerGround.add(box(1.9, 1.48, 3.1, matTrav, -1.55, 1.25, -0.55));
    layerGround.add(box(5.1, 1.48, 0.28, matTrav, 0.15, 1.25, -1.95));
    layerGround.add(box(3.15, 1.24, 2.05, matCoreGlow, 0.92, 1.14, -0.78, false));
    const groundGlass = box(3.38, 1.42, 0.06, matGlass, 0.92, 1.22, 0.32, false);
    groundGlass.renderOrder = 3;
    layerGround.add(groundGlass);
    for (let i = 0; i < 4; i++) {
      layerGround.add(box(0.055, 1.46, 0.09, matSteel, -0.72 + i * 1.1, 1.23, 0.32));
    }
    layerGround.add(box(0.11, 1.48, 0.11, matSteel, 2.55, 1.25, 0.32));
    for (let s = 0; s < 5; s++) {
      layerGround.add(box(0.55, 0.08, 0.32, matChampagne, -2.55, 0.66 + s * 0.25, -0.8 + s * 0.32));
    }

    // Stratum 3: Upper cantilevered suite + Instanced louvers
    const layerUpper = new THREE.Group();
    maquette.add(layerUpper);
    layerUpper.add(glowUpper);
    layerUpper.add(box(6.35, 0.24, 3.9, matConc, 0.02, 2.11, -0.2));
    layerUpper.add(box(6.38, 0.04, 3.94, matChampagne, 0.02, 2.235, -0.2, false));
    layerUpper.add(box(4.4, 1.18, 2.4, matCoreGlow, -0.15, 2.86, -0.62, false));
    layerUpper.add(box(1.25, 1.42, 2.85, matTrav, 2.05, 2.95, -0.45));
    const upperGlass = box(4.55, 1.38, 0.06, matGlass, -0.28, 2.94, 0.72, false);
    upperGlass.renderOrder = 4;
    layerUpper.add(upperGlass);
    const railGlass = box(5.7, 0.42, 0.04, matGlass, -0.02, 2.46, 1.66, false);
    railGlass.renderOrder = 5;
    layerUpper.add(railGlass);
    layerUpper.add(box(5.76, 0.035, 0.06, matChampagne, -0.02, 2.68, 1.66));

    const finGeo = new THREE.BoxGeometry(0.038, 1.38, 0.16);
    geos.push(finGeo);
    const fins = new THREE.InstancedMesh(finGeo, matChampagne, 26);
    fins.castShadow = !isSoftware;
    for (let i = 0; i < 26; i++) {
      _dummy.position.set(-2.65 + i * 0.14, 2.94, 0.86);
      _dummy.rotation.set(0, Math.PI * 0.12, 0);
      _dummy.updateMatrix();
      fins.setMatrixAt(i, _dummy.matrix);
    }
    fins.instanceMatrix.needsUpdate = true;
    fins.computeBoundingSphere();
    layerUpper.add(fins);

    // Stratum 4: Roof canopy
    const layerRoof = new THREE.Group();
    maquette.add(layerRoof);
    layerRoof.add(box(7.05, 0.28, 4.75, matConc, 0.12, 3.78, 0.08));
    layerRoof.add(box(7.1, 0.055, 4.8, matChampagne, 0.12, 3.64, 0.08, false));
    layerRoof.add(box(2.4, 0.28, 1.6, matSteel, -0.7, 4.04, -0.55));
    layerRoof.add(box(2.2, 0.16, 1.4, matGlass, -0.7, 4.09, -0.55, false));
    layerRoof.add(box(1.92, 0.18, 0.78, matTrav, 2.0, 3.95, 1.15));

    const guideGeo = new THREE.BufferGeometry();
    guideGeo.setAttribute(
      'position',
      new THREE.BufferAttribute(
        new Float32Array([
          -3.1, 0.5, 2.2, -3.1, 4.0, 2.2,
          3.1, 0.5, -2.2, 3.1, 4.0, -2.2,
          3.1, 0.5, 2.2, 3.1, 4.0, 2.2,
        ]),
        3
      )
    );
    geos.push(guideGeo);
    const guides = new THREE.LineSegments(guideGeo, matGuide);
    guides.visible = false;
    maquette.add(guides);

    if (!isSoftware) {
      renderer.compile(scene, camera);
    }

    // Pause rendering when scrolled off-screen
    const io = new IntersectionObserver(
      (entries) => {
        visibleRef.current = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.02 }
    );
    io.observe(container);

    const ro = new ResizeObserver(() => {
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (!w || !h) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    ro.observe(container);

    let currentExplode = 0;
    let currentDay = 0;
    let frameId = 0;
    let disposed = false;
    const clock = new THREE.Clock();

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync?.(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const st = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (st === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 6);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 6);
    }

    function tick() {
      if (disposed) return;
      const dt = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();

      if (visibleRef.current) {
        if (resetRef.current !== lastReset) {
          lastReset = resetRef.current;
          userInteracted = false;
        }

        const sp = prefersReduced ? 0 : scrollRef.current;
        const targetExplode = explodedRef.current;
        currentExplode = THREE.MathUtils.damp(currentExplode, targetExplode, 5.2, dt);

        layerBase.position.y = -currentExplode * 0.1;
        layerGround.position.y = currentExplode * 0.42;
        layerUpper.position.y = currentExplode * 1.15;
        layerRoof.position.y = currentExplode * 1.98;
        guides.visible = currentExplode > 0.05;
        matGuide.opacity = Math.min(0.45, currentExplode * 0.55);

        if (!prefersReduced) {
          waterMesh.position.y = 0.545 + Math.sin(elapsed * 1.5) * 0.008;
        }

        const rotY = prefersReduced ? -0.25 : -0.45 + sp * 0.9 + Math.sin(elapsed * 0.2) * 0.04;
        maquette.rotation.y = THREE.MathUtils.damp(
          maquette.rotation.y,
          userInteracted ? maquette.rotation.y : rotY,
          2.8,
          dt
        );

        if (!userInteracted) {
          camera.position.x = THREE.MathUtils.damp(camera.position.x, defaultPos.x - sp * 1.4, 3, dt);
          camera.position.y = THREE.MathUtils.damp(
            camera.position.y,
            defaultPos.y + currentExplode * 0.7 + (sp - 0.5) * 0.6,
            3,
            dt
          );
          camera.position.z = THREE.MathUtils.damp(camera.position.z, defaultPos.z - sp * 0.4, 3, dt);
          controls.target.y = THREE.MathUtils.damp(
            controls.target.y,
            defaultTarget.y + currentExplode * 0.62,
            3.5,
            dt
          );
        }

        const targetDay = moodRef.current === 'day' ? 1 : 0;
        currentDay = THREE.MathUtils.damp(currentDay, targetDay, 3.6, dt);
        _targetBg.copy(duskBg).lerp(dayBg, currentDay);
        (scene.background as THREE.Color).copy(_targetBg);
        _targetFog.copy(_targetBg);
        (scene.fog as THREE.FogExp2).color.copy(_targetFog);

        _targetKey.set('#ffc782').lerp(new THREE.Color('#fff5e4'), currentDay);
        key.color.copy(_targetKey);
        key.intensity = THREE.MathUtils.lerp(2.2, 2.95, currentDay);

        _targetHemiSky.set('#8db0aa').lerp(new THREE.Color('#d2e4e1'), currentDay);
        _targetHemiGround.set('#2b241d').lerp(new THREE.Color('#5a5146'), currentDay);
        hemi.color.copy(_targetHemiSky);
        hemi.groundColor.copy(_targetHemiGround);
        hemi.intensity = THREE.MathUtils.lerp(0.62, 1.05, currentDay);

        glowGround.intensity = THREE.MathUtils.lerp(5.0, 1.1, currentDay);
        glowUpper.intensity = THREE.MathUtils.lerp(3.4, 0.8, currentDay);
        matCoreGlow.emissiveIntensity = THREE.MathUtils.lerp(0.75, 0.12, currentDay);

        controls.update();
        renderer.render(scene, camera);
      }

      if (isSoftware) afterDraw(tick);
      else frameId = requestAnimationFrame(tick);
    }

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      io.disconnect();
      ro.disconnect();
      controls.removeEventListener('start', onControlStart);
      controls.dispose();
      geos.forEach((g) => g.dispose());
      shadowPlane.geometry.dispose();
      (shadowPlane.material as THREE.Material).dispose();
      grid.geometry.dispose();
      (grid.material as THREE.Material).dispose();
      travTex.dispose();
      concTex.dispose();
      shTex.dispose();
      envTex.dispose();
      [matPlinth, matTrav, matConc, matChampagne, matSteel, matGlass, matCoreGlow, matPool, matFoliage, matTrunk, matGuide].forEach((m) =>
        m.dispose()
      );
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  if (webglError) {
    return (
      <div className="flex h-[420px] items-center justify-center border border-[#21403C] bg-[#102C29] p-8 text-center text-[#DCE2E0]">
        <div>
          <p className="font-display text-[26px] text-white">Illustration architecturale</p>
          <p className="mt-2 text-[13px] text-[#BCC7C5]">
            Votre navigateur ne prend pas en charge WebGL pour afficher la maquette 3D interactive.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div ref={wrapperRef} className="w-full">
      <div className="relative w-full overflow-hidden border border-[#21403C] bg-[#102C29]">
        <div className="relative h-[300px] sm:h-[420px] md:h-[500px] lg:h-[560px] w-full">
          <div
            ref={mountRef}
            className="h-full w-full cursor-grab active:cursor-grabbing touch-pan-y"
            aria-label="Illustration architecturale 3D interactive d’une villa moderne"
          />

          {/* Quiet top-left label */}
          <div className="pointer-events-none absolute top-3 left-3 sm:top-4 sm:left-4 text-[10px] sm:text-[11px] font-mono text-[#C9D3D1] max-w-[85%]">
            Illustration architecturale 3D · Glisser pour orienter
          </div>
        </div>

        {/* Single consolidated dock: stacked below canvas on mobile, overlaid on md+ */}
        <div className="relative md:absolute md:bottom-3 md:left-1/2 md:-translate-x-1/2 z-20 w-full md:w-[min(780px,94%)] md:rounded-[2px] border-t md:border border-[#284B46] bg-[#0B1F1D] md:bg-[#0B1F1D]/95 px-3 sm:px-4 py-3 text-[#F6F4EF]">
          <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center sm:justify-between gap-2.5 sm:gap-3">
            {/* Focus inspection tabs */}
            <div className="flex items-center gap-1 overflow-x-auto no-scrollbar pb-0.5">
              {(Object.keys(FOCUS_NOTES) as FocusPart[]).map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => {
                    setFocus(key);
                    setExploded(FOCUS_NOTES[key].explode);
                  }}
                  className={`px-2.5 py-1.5 md:py-1 text-[11px] font-medium rounded-[2px] transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    focus === key
                      ? 'bg-[#C4A474] text-[#102C29]'
                      : 'text-[#C9D3D1] hover:text-white'
                  }`}
                >
                  {FOCUS_NOTES[key].label}
                </button>
              ))}
            </div>

            <div className="flex items-center justify-between sm:justify-end gap-2.5 sm:gap-3">
              <div className="flex items-center gap-2 flex-1 sm:flex-initial">
                <Layers className="h-3.5 w-3.5 text-[#C4A474] shrink-0" />
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.02}
                  value={exploded}
                  onChange={(e) => setExploded(parseFloat(e.target.value))}
                  aria-label="Niveau d'éclatement des strates"
                  className="w-full sm:w-24 max-w-[140px] accent-[#C4A474] cursor-pointer"
                />
              </div>
              <button
                type="button"
                onClick={() => setMood((m) => (m === 'dusk' ? 'day' : 'dusk'))}
                className="inline-flex items-center gap-1.5 rounded-[2px] border border-[#2C4E49] px-2.5 py-1.5 md:py-1 text-[11px] text-[#DCE2E0] hover:border-[#C4A474] cursor-pointer whitespace-nowrap shrink-0"
              >
                {mood === 'dusk' ? (
                  <>
                    <Sunset className="h-3.5 w-3.5 text-[#C4A474]" />
                    <span>Crépuscule</span>
                  </>
                ) : (
                  <>
                    <Sun className="h-3.5 w-3.5 text-[#C4A474]" />
                    <span>Zénith</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => {
                  setFocus('all');
                  setExploded(0);
                  setResetTick((n) => n + 1);
                }}
                className="inline-flex h-8 w-8 md:h-7 md:w-7 items-center justify-center rounded-[2px] border border-[#2C4E49] text-[#C9D3D1] hover:border-[#C4A474] cursor-pointer shrink-0"
                aria-label="Réinitialiser la caméra"
                title="Réinitialiser"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          <div className="mt-2 border-t border-[#21403C] pt-2 text-[12px] text-[#BCC7C5]">
            {FOCUS_NOTES[focus].note}
          </div>
        </div>
      </div>
    </div>
  );
}
