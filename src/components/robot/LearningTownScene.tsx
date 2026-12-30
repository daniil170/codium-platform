"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { createCodiumRobot } from "@/lib/robot/createCodiumRobot";
import {
  RobotAnimator,
  type IdleQuirk,
  type RobotAction,
} from "@/lib/robot/animations";

const TOWN_SPOTS: Array<{
  name: string;
  x: number;
  z: number;
  action: RobotAction;
}> = [
  { name: "Школа уроков", x: -2.0, z: -1.35, action: "point" },
  { name: "Видеостудия LiveKit", x: 2.0, z: -1.35, action: "wave" },
  { name: "Центральная площадь", x: 0, z: 0.75, action: "idle" },
  { name: "Лаборатория ИИ и кода", x: -2.1, z: 1.3, action: "talk" },
  { name: "Арена Лиги и игр", x: 2.1, z: 1.3, action: "celebrate" },
  { name: "Магазин Коди-Бота", x: 0, z: -2.2, action: "idle" },
];

const QUIRK_LABELS: Record<IdleQuirk, string> = {
  touchFace: "Коди-Бот задумчиво поглаживает экран",
  hop: "Коди-Бот радостно прыгает!",
  sneeze: "Апчхи! Коди-Бот чихнул!",
  lookAround: "Коди-Бот осматривает городок",
  stretch: "Коди-Бот делает разминку",
  happyWiggle: "Коди-Бот танцует на площади!",
};

export interface LearningTownSceneProps {
  triggerCommand?: {
    type: "action" | "quirk";
    value: RobotAction | IdleQuirk;
    id: number;
  } | null;
  onStatusChange?: (status: string) => void;
  className?: string;
}

export function LearningTownScene({
  triggerCommand = null,
  onStatusChange,
  className = "w-full h-full",
}: LearningTownSceneProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const animatorRef = useRef<RobotAnimator | null>(null);
  const manualActionRef = useRef<{ action: RobotAction; until: number } | null>(
    null
  );
  const statusCbRef = useRef(onStatusChange);

  useEffect(() => {
    statusCbRef.current = onStatusChange;
  }, [onStatusChange]);

  useEffect(() => {
    if (!triggerCommand || !animatorRef.current) return;
    if (triggerCommand.type === "quirk") {
      const q = triggerCommand.value as IdleQuirk;
      manualActionRef.current = {
        action: "idle",
        until: performance.now() + 2600,
      };
      animatorRef.current.triggerQuirk(q);
      statusCbRef.current?.(QUIRK_LABELS[q]);
    } else {
      const act = triggerCommand.value as RobotAction;
      manualActionRef.current = {
        action: act,
        until: performance.now() + 3000,
      };
      statusCbRef.current?.("Коди-Бот выполняет команду!");
    }
  }, [triggerCommand]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    const width = Math.max(container.clientWidth, 1);
    const height = Math.max(container.clientHeight, 1);

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 80);
    camera.position.set(0, 5.4, 7.6);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, 0.4, -0.35);
    controls.enablePan = false;
    controls.enableZoom = false;
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.minPolarAngle = Math.PI * 0.18;
    controls.maxPolarAngle = Math.PI * 0.43;
    controls.update();

    const geometries: THREE.BufferGeometry[] = [];
    const materials: THREE.Material[] = [];

    const addGeom = <T extends THREE.BufferGeometry>(g: T): T => {
      geometries.push(g);
      return g;
    };
    const addMat = <T extends THREE.Material>(m: T): T => {
      materials.push(m);
      return m;
    };

    // Lighting
    scene.add(new THREE.HemisphereLight("#fff7ed", "#312e81", 1.25));
    const sun = new THREE.DirectionalLight("#fffbeb", 2.0);
    sun.position.set(6, 9, 5);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    sun.shadow.camera.left = -6;
    sun.shadow.camera.right = 6;
    sun.shadow.camera.top = 6;
    sun.shadow.camera.bottom = -6;
    scene.add(sun);

    // Town Island Ground & Paths
    const grassMat = addMat(
      new THREE.MeshStandardMaterial({ color: "#bef264", roughness: 0.9 })
    );
    const soilMat = addMat(
      new THREE.MeshStandardMaterial({ color: "#d97706", roughness: 0.85 })
    );
    const pathMat = addMat(
      new THREE.MeshStandardMaterial({ color: "#fef3c7", roughness: 0.8 })
    );
    const plazaMat = addMat(
      new THREE.MeshStandardMaterial({ color: "#e2e8f0", roughness: 0.75 })
    );

    const islandTop = new THREE.Mesh(
      addGeom(new THREE.CylinderGeometry(5.1, 5.2, 0.28, 40)),
      grassMat
    );
    islandTop.position.set(0, -0.14, -0.2);
    islandTop.receiveShadow = true;
    scene.add(islandTop);

    const islandBase = new THREE.Mesh(
      addGeom(new THREE.CylinderGeometry(5.1, 4.4, 0.45, 40)),
      soilMat
    );
    islandBase.position.set(0, -0.5, -0.2);
    scene.add(islandBase);

    const plaza = new THREE.Mesh(
      addGeom(new THREE.CylinderGeometry(1.55, 1.55, 0.04, 32)),
      plazaMat
    );
    plaza.position.set(0, 0.02, 0);
    plaza.receiveShadow = true;
    scene.add(plaza);

    // Central mini robot beacon / monument
    const monumentBase = new THREE.Mesh(
      addGeom(new THREE.CylinderGeometry(0.45, 0.55, 0.2, 16)),
      addMat(new THREE.MeshStandardMaterial({ color: "#334155", roughness: 0.5 }))
    );
    monumentBase.position.set(0, 0.12, -0.2);
    scene.add(monumentBase);

    const crystal = new THREE.Mesh(
      addGeom(new THREE.OctahedronGeometry(0.24)),
      addMat(
        new THREE.MeshStandardMaterial({
          color: "#f97316",
          emissive: "#f97316",
          emissiveIntensity: 0.9,
          roughness: 0.2,
        })
      )
    );
    crystal.position.set(0, 0.55, -0.2);
    scene.add(crystal);

    // Road spokes to buildings
    const buildPath = (x: number, z: number, len: number, rotY: number) => {
      const p = new THREE.Mesh(
        addGeom(new THREE.BoxGeometry(0.55, 0.03, len)),
        pathMat
      );
      p.position.set(x, 0.015, z);
      p.rotation.y = rotY;
      p.receiveShadow = true;
      scene.add(p);
    };
    buildPath(-1.3, -0.9, 2.7, 0.9);
    buildPath(1.3, -0.9, 2.7, -0.9);
    buildPath(-1.35, 0.9, 2.6, -0.9);
    buildPath(1.35, 0.9, 2.6, 0.9);
    buildPath(0, -1.65, 2.5, 0);

    // Helper for stylized cute buildings
    const createBuilding = ({
      x,
      z,
      wallColor,
      roofColor,
      w = 1.25,
      h = 1.05,
      d = 1.15,
      glowColor = "#818cf8",
      antenna = false,
      dome = false,
    }: {
      x: number;
      z: number;
      wallColor: string;
      roofColor: string;
      w?: number;
      h?: number;
      d?: number;
      glowColor?: string;
      antenna?: boolean;
      dome?: boolean;
    }) => {
      const g = new THREE.Group();
      g.position.set(x, 0, z);
      scene.add(g);

      const wall = new THREE.Mesh(
        addGeom(new THREE.BoxGeometry(w, h, d)),
        addMat(new THREE.MeshStandardMaterial({ color: wallColor, roughness: 0.6 }))
      );
      wall.position.y = h / 2;
      wall.castShadow = true;
      wall.receiveShadow = true;
      g.add(wall);

      if (dome) {
        const dMesh = new THREE.Mesh(
          addGeom(
            new THREE.SphereGeometry(
              Math.min(w, d) * 0.48,
              18,
              14,
              0,
              Math.PI * 2,
              0,
              Math.PI * 0.5
            )
          ),
          addMat(
            new THREE.MeshStandardMaterial({ color: roofColor, roughness: 0.45 })
          )
        );
        dMesh.position.y = h;
        dMesh.castShadow = true;
        g.add(dMesh);
      } else {
        const roof = new THREE.Mesh(
          addGeom(new THREE.ConeGeometry(Math.max(w, d) * 0.72, 0.62, 4)),
          addMat(
            new THREE.MeshStandardMaterial({ color: roofColor, roughness: 0.55 })
          )
        );
        roof.position.y = h + 0.31;
        roof.rotation.y = Math.PI / 4;
        roof.castShadow = true;
        g.add(roof);
      }

      const win = new THREE.Mesh(
        addGeom(new THREE.BoxGeometry(w * 0.52, h * 0.34, 0.04)),
        addMat(
          new THREE.MeshStandardMaterial({
            color: glowColor,
            emissive: glowColor,
            emissiveIntensity: 0.9,
          })
        )
      );
      win.position.set(0, h * 0.55, d / 2 + 0.015);
      g.add(win);

      const door = new THREE.Mesh(
        addGeom(new THREE.BoxGeometry(0.28, 0.42, 0.04)),
        addMat(new THREE.MeshStandardMaterial({ color: "#1e293b", roughness: 0.7 }))
      );
      door.position.set(0, 0.21, d / 2 + 0.015);
      g.add(door);

      if (antenna) {
        const mast = new THREE.Mesh(
          addGeom(new THREE.CylinderGeometry(0.025, 0.035, 0.65, 8)),
          addMat(new THREE.MeshStandardMaterial({ color: "#94a3b8", metalness: 0.6 }))
        );
        mast.position.set(0, h + 0.65, 0);
        g.add(mast);
        const beacon = new THREE.Mesh(
          addGeom(new THREE.SphereGeometry(0.08, 12, 12)),
          addMat(
            new THREE.MeshStandardMaterial({
              color: "#f97316",
              emissive: "#f97316",
              emissiveIntensity: 1.5,
            })
          )
        );
        beacon.position.set(0, h + 0.98, 0);
        g.add(beacon);
      }
    };

    // 5 Campus Buildings
    createBuilding({
      x: -2.95,
      z: -2.05,
      wallColor: "#fff7ed",
      roofColor: "#f97316",
      glowColor: "#fb923c",
    }); // Школа уроков
    createBuilding({
      x: 2.95,
      z: -2.05,
      wallColor: "#eef2ff",
      roofColor: "#6366f1",
      glowColor: "#818cf8",
      dome: true,
      antenna: true,
    }); // Видеостудия
    createBuilding({
      x: -3.05,
      z: 1.85,
      wallColor: "#1e293b",
      roofColor: "#06b6d4",
      glowColor: "#22d3ee",
    }); // Лаборатория ИИ
    createBuilding({
      x: 3.05,
      z: 1.85,
      wallColor: "#fefce8",
      roofColor: "#eab308",
      glowColor: "#facc15",
      dome: true,
    }); // Арена Лиги
    createBuilding({
      x: 0,
      z: -3.25,
      wallColor: "#ecfdf5",
      roofColor: "#10b981",
      glowColor: "#34d399",
      w: 1.4,
      h: 0.9,
      d: 1.0,
    }); // Магазин

    // Stylized Trees around island edge
    const treePositions = [
      [-4.1, -0.4],
      [-3.8, -3.1],
      [-1.4, -3.6],
      [1.4, -3.6],
      [3.8, -3.1],
      [4.1, -0.4],
      [-4.0, 0.7],
      [4.0, 0.7],
      [-1.6, 3.3],
      [1.6, 3.3],
    ];
    const trunkMat = addMat(
      new THREE.MeshStandardMaterial({ color: "#92400e", roughness: 0.85 })
    );
    const leafMat = addMat(
      new THREE.MeshStandardMaterial({ color: "#22c55e", roughness: 0.75 })
    );
    for (const [tx, tz] of treePositions) {
      const trunk = new THREE.Mesh(
        addGeom(new THREE.CylinderGeometry(0.06, 0.08, 0.32, 8)),
        trunkMat
      );
      trunk.position.set(tx, 0.16, tz);
      trunk.castShadow = true;
      scene.add(trunk);

      const foliage = new THREE.Mesh(
        addGeom(new THREE.ConeGeometry(0.28, 0.62, 10)),
        leafMat
      );
      foliage.position.set(tx, 0.54, tz);
      foliage.castShadow = true;
      scene.add(foliage);
    }

    // Target click marker ring on ground
    const targetRing = new THREE.Mesh(
      addGeom(new THREE.RingGeometry(0.22, 0.3, 24)),
      addMat(
        new THREE.MeshBasicMaterial({
          color: "#f97316",
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0,
        })
      )
    );
    targetRing.rotation.x = -Math.PI / 2;
    targetRing.position.y = 0.035;
    scene.add(targetRing);

    // Real 3D Codi-Bot running inside the town!
    const rig = createCodiumRobot();
    rig.root.scale.setScalar(0.56);
    rig.root.position.set(0, 0, 0.8);
    scene.add(rig.root);

    const animator = new RobotAnimator();
    animatorRef.current = animator;

    // Autonomous Patrol & Click-to-Run State
    let spotIdx = 0;
    const targetPos = new THREE.Vector3(
      TOWN_SPOTS[0].x,
      0,
      TOWN_SPOTS[0].z
    );
    let currentStopAction: RobotAction = "idle";
    let pauseTimer = 1.0;
    let isPatrolMoving = true;
    let ringAlpha = 0;

    statusCbRef.current?.(`Коди-Бот бежит в «${TOWN_SPOTS[0].name}»`);

    // Click ground to send robot running there
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();
    let downPos = { x: 0, y: 0 };

    const onPointerDown = (e: PointerEvent) => {
      downPos = { x: e.clientX, y: e.clientY };
    };
    const onPointerUp = (e: PointerEvent) => {
      const dist = Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y);
      if (dist > 8) return; // ignore orbit drag
      const rect = renderer.domElement.getBoundingClientRect();
      pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObject(islandTop);
      if (hits.length > 0) {
        const pt = hits[0].point;
        const clampedLen = Math.min(Math.hypot(pt.x, pt.z), 3.3);
        const angle = Math.atan2(pt.z, pt.x);
        targetPos.set(Math.cos(angle) * clampedLen, 0, Math.sin(angle) * clampedLen);
        targetRing.position.set(targetPos.x, 0.04, targetPos.z);
        ringAlpha = 0.9;
        isPatrolMoving = true;
        currentStopAction = "wave";
        manualActionRef.current = null;
        statusCbRef.current?.("Коди-Бот бежит к указанной точке!");
      }
    };

    renderer.domElement.addEventListener("pointerdown", onPointerDown);
    renderer.domElement.addEventListener("pointerup", onPointerUp);

    const resizeObserver = new ResizeObserver(() => {
      if (!container) return;
      const w = Math.max(container.clientWidth, 1);
      const h = Math.max(container.clientHeight, 1);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObserver.observe(container);

    let rafId = 0;
    let prev = performance.now();
    let elapsed = 0;

    const tick = (now: number) => {
      rafId = requestAnimationFrame(tick);
      const dt = Math.min((now - prev) / 1000, 0.05);
      prev = now;
      elapsed += dt;

      controls.update();

      // Rotate central crystal smoothly
      crystal.rotation.y += dt * 1.4;
      crystal.position.y = 0.56 + Math.sin(elapsed * 2.5) * 0.06;

      // Fade click ring
      if (ringAlpha > 0) {
        ringAlpha = Math.max(0, ringAlpha - dt * 1.1);
        (targetRing.material as THREE.MeshBasicMaterial).opacity = ringAlpha;
      }

      const manual =
        manualActionRef.current && now < manualActionRef.current.until
          ? manualActionRef.current.action
          : null;

      let movingNow = false;

      if (manual) {
        movingNow = false;
      } else if (isPatrolMoving) {
        const dx = targetPos.x - rig.root.position.x;
        const dz = targetPos.z - rig.root.position.z;
        const dist = Math.hypot(dx, dz);

        if (dist > 0.12) {
          movingNow = true;
          const speed = 1.65;
          const step = Math.min(dist, speed * dt);
          rig.root.position.x += (dx / dist) * step;
          rig.root.position.z += (dz / dist) * step;

          const desiredYaw = Math.atan2(dx, dz);
          let diff = desiredYaw - rig.root.rotation.y;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          rig.root.rotation.y += diff * Math.min(1, dt * 10);
        } else {
          isPatrolMoving = false;
          pauseTimer = 3.2 + Math.random() * 2.5;
          if (Math.random() < 0.65) {
            const quirks: IdleQuirk[] = [
              "hop",
              "happyWiggle",
              "lookAround",
              "sneeze",
              "touchFace",
              "stretch",
            ];
            const picked = quirks[Math.floor(Math.random() * quirks.length)];
            animator.triggerQuirk(picked);
            statusCbRef.current?.(QUIRK_LABELS[picked]);
          } else {
            statusCbRef.current?.(`Остановился: ${TOWN_SPOTS[spotIdx].name}`);
          }
        }
      } else {
        // Face camera gently when standing
        let diff = -rig.root.rotation.y;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        rig.root.rotation.y += diff * Math.min(1, dt * 3.5);

        pauseTimer -= dt;
        if (pauseTimer <= 0) {
          spotIdx = (spotIdx + 1 + Math.floor(Math.random() * 2)) % TOWN_SPOTS.length;
          const nextSpot = TOWN_SPOTS[spotIdx];
          targetPos.set(nextSpot.x, 0, nextSpot.z);
          currentStopAction = nextSpot.action;
          isPatrolMoving = true;
          statusCbRef.current?.(`Бежит к локации «${nextSpot.name}»`);
        }
      }

      animator.update(rig, dt, {
        action: manual ?? (isPatrolMoving ? "walk" : currentStopAction),
        expressionOverride: null,
        followCursor: false,
        idleLife: true,
        pointerX: Math.sin(elapsed) * 0.4,
        pointerY: 0.1,
        isMoving: movingNow,
        moveSpeed: 1.5,
      });

      renderer.render(scene, camera);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      renderer.domElement.removeEventListener("pointerdown", onPointerDown);
      renderer.domElement.removeEventListener("pointerup", onPointerUp);
      resizeObserver.disconnect();
      controls.dispose();
      rig.dispose();
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      renderer.dispose();
      animatorRef.current = null;
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return <div ref={containerRef} className={className} />;
}
