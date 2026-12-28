import { useEffect, useRef } from "react";

type Variant = "hero" | "pipeline" | "docs";
type ThreeModule = typeof import("three");
type SceneHandle = { pause: () => void };

let activeScene: SceneHandle | null = null;

const ACCENT = 0xd4a72c;
const INK = 0xe8eef8;
const LINE = 0x4e7ca8;

function createHeroScene(THREE: ThreeModule, width: number, height: number) {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(55, width / height, 0.1, 100);
  camera.position.set(0, 4.4, 13);
  camera.lookAt(0, 0.2, 0);

  const cols = 44;
  const rows = 26;
  const count = cols * rows;
  const positions = new Float32Array(count * 3);
  const base = new Float32Array(count * 3);
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const i = (r * cols + c) * 3;
      base[i] = (c - cols / 2) * 0.62;
      base[i + 2] = (r - rows / 2) * 0.62;
    }
  }
  positions.set(base);

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  const material = new THREE.PointsMaterial({
    color: ACCENT,
    size: 0.075,
    transparent: true,
    opacity: 0.85,
    depthWrite: false,
  });
  const points = new THREE.Points(geometry, material);
  scene.add(points);

  const update = (t: number) => {
    const attr = geometry.getAttribute("position");
    const array = attr.array as Float32Array;
    for (let i = 0; i < count; i++) {
      const x = base[i * 3];
      const z = base[i * 3 + 2];
      array[i * 3 + 1] =
        Math.sin(x * 0.35 + t * 0.6) * 0.55 +
        Math.cos(z * 0.28 + t * 0.45) * 0.45;
    }
    attr.needsUpdate = true;
    points.rotation.y = Math.sin(t * 0.1) * 0.1;
    points.rotation.z = 0.08;
  };

  return { scene, camera, update };
}

function createPipelineScene(
  THREE: ThreeModule,
  width: number,
  height: number,
) {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(50, width / height, 0.1, 100);
  camera.position.set(0, 2.6, 8.2);
  camera.lookAt(0, 0, 0);

  const group = new THREE.Group();
  group.rotation.x = 0.42;
  scene.add(group);

  const steps = 8;
  const radius = 3.3;
  const ringPoints = [];
  const nodeGeometry = new THREE.SphereGeometry(0.14, 16, 12);
  const inkMaterial = new THREE.MeshBasicMaterial({ color: INK });
  const accentMaterial = new THREE.MeshBasicMaterial({ color: ACCENT });

  for (let i = 0; i < steps; i++) {
    const angle = (i / steps) * Math.PI * 2;
    const x = Math.cos(angle) * radius;
    const z = Math.sin(angle) * radius;
    ringPoints.push(new THREE.Vector3(x, 0, z));
    const node = new THREE.Mesh(
      nodeGeometry,
      i === 0 ? accentMaterial : inkMaterial,
    );
    node.position.set(x, 0, z);
    group.add(node);
  }

  const loopGeometry = new THREE.BufferGeometry().setFromPoints(ringPoints);
  const loop = new THREE.LineLoop(
    loopGeometry,
    new THREE.LineBasicMaterial({
      color: LINE,
      transparent: true,
      opacity: 0.7,
    }),
  );
  group.add(loop);

  const runner = new THREE.Mesh(nodeGeometry, accentMaterial);
  group.add(runner);

  const update = (t: number) => {
    group.rotation.y = t * 0.18;
    const angle = t * 0.9;
    runner.position.set(Math.cos(angle) * radius, 0, Math.sin(angle) * radius);
  };

  return { scene, camera, update };
}

function createDocsScene(THREE: ThreeModule, width: number, height: number) {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(50, width / height, 0.1, 100);
  camera.position.set(0, 1.2, 7.6);
  camera.lookAt(0, 0, 0);

  const group = new THREE.Group();
  scene.add(group);

  const shapes = [
    {
      geometry: new THREE.BoxGeometry(1.5, 1.5, 1.5),
      color: INK,
      pos: [-1.5, 0.3, 0],
    },
    {
      geometry: new THREE.OctahedronGeometry(1.05),
      color: ACCENT,
      pos: [1.4, -0.2, 0.4],
    },
    {
      geometry: new THREE.BoxGeometry(0.9, 0.9, 0.9),
      color: LINE,
      pos: [0.2, 1.3, -0.6],
    },
  ];

  const meshes = shapes.map((shape) => {
    const edges = new THREE.EdgesGeometry(shape.geometry);
    const line = new THREE.LineSegments(
      edges,
      new THREE.LineBasicMaterial({ color: shape.color }),
    );
    line.position.set(shape.pos[0], shape.pos[1], shape.pos[2]);
    group.add(line);
    return line;
  });

  const update = (t: number) => {
    group.rotation.y = t * 0.2;
    meshes.forEach((mesh, i) => {
      mesh.rotation.x = t * (0.2 + i * 0.12);
      mesh.rotation.z = t * 0.15;
    });
  };

  return { scene, camera, update };
}

function buildScene(
  host: HTMLElement,
  THREE: ThreeModule,
  variant: Variant,
): () => void {
  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: true,
    powerPreference: "low-power",
  });
  renderer.setClearColor(0x000000, 0);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

  const canvas = renderer.domElement;
  canvas.className = "scene-canvas";
  canvas.setAttribute("aria-hidden", "true");

  let width = Math.max(host.clientWidth, 1);
  let height = Math.max(host.clientHeight, 1);
  renderer.setSize(width, height, false);
  canvas.style.width = "100%";
  canvas.style.height = "100%";
  host.appendChild(canvas);

  const built =
    variant === "hero"
      ? createHeroScene(THREE, width, height)
      : variant === "pipeline"
        ? createPipelineScene(THREE, width, height)
        : createDocsScene(THREE, width, height);

  let raf = 0;
  const t0 = performance.now();

  const tick = (now: number) => {
    raf = requestAnimationFrame(tick);
    built.update((now - t0) / 1000);
    renderer.render(built.scene, built.camera);
  };

  const handle: SceneHandle = {
    pause() {
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
      if (activeScene === handle) activeScene = null;
    },
  };

  const play = () => {
    if (raf) return;
    if (activeScene && activeScene !== handle) activeScene.pause();
    activeScene = handle;
    raf = requestAnimationFrame(tick);
  };

  const visibility = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) play();
        else handle.pause();
      }
    },
    { rootMargin: "80px" },
  );
  visibility.observe(host);

  const resizeObserver = new ResizeObserver(() => {
    width = Math.max(host.clientWidth, 1);
    height = Math.max(host.clientHeight, 1);
    built.camera.aspect = width / height;
    built.camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
  });
  resizeObserver.observe(host);

  return () => {
    handle.pause();
    visibility.disconnect();
    resizeObserver.disconnect();
    built.scene.traverse((object) => {
      const mesh = object as {
        geometry?: { dispose?: () => void };
        material?: { dispose?: () => void };
      };
      mesh.geometry?.dispose?.();
      mesh.material?.dispose?.();
    });
    renderer.dispose();
    canvas.remove();
  };
}

export default function Scene3D({ variant }: { variant: Variant }) {
  const hostRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const nav = navigator as Navigator & {
      deviceMemory?: number;
      connection?: { saveData?: boolean };
    };
    const cores = nav.hardwareConcurrency ?? 8;
    const lowEnd =
      cores <= 2 ||
      window.innerWidth <= 820 ||
      (nav.deviceMemory !== undefined && nav.deviceMemory <= 2) ||
      nav.connection?.saveData === true;

    if (reduced || lowEnd) {
      host.dataset.fallback = "1";
      return;
    }

    let cancelled = false;
    let dispose: (() => void) | null = null;
    let started = false;
    let io: IntersectionObserver | null = null;
    let onLoad: (() => void) | null = null;

    const start = () => {
      if (started || cancelled) return;
      started = true;
      import("three")
        .then((THREE) => {
          if (cancelled || !hostRef.current) return;
          dispose = buildScene(hostRef.current, THREE, variant);
        })
        .catch(() => {
          host.dataset.fallback = "1";
        });
    };

    if (variant === "hero") {
      // 首屏不加载 three（§3.2）：等页面 load 完、空闲时再初始化 hero 场景。
      const arm = () => {
        const ric = (
          window as unknown as {
            requestIdleCallback?: (
              cb: () => void,
              opts?: { timeout: number },
            ) => void;
          }
        ).requestIdleCallback;
        if (typeof ric === "function") ric(() => start(), { timeout: 2000 });
        else window.setTimeout(start, 150);
      };
      if (document.readyState === "complete") arm();
      else {
        onLoad = arm;
        window.addEventListener("load", onLoad, { once: true });
      }
    } else {
      io = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) if (entry.isIntersecting) start();
        },
        { rootMargin: "120px" },
      );
      io.observe(host);
    }

    return () => {
      cancelled = true;
      io?.disconnect();
      if (onLoad) window.removeEventListener("load", onLoad);
      dispose?.();
      dispose = null;
    };
  }, [variant]);

  return (
    <div
      ref={hostRef}
      className={`scene scene--${variant}`}
      aria-hidden="true"
    />
  );
}
