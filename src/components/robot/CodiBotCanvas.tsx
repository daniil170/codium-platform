"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { createCodiumRobot } from "@/lib/robot/createCodiumRobot";
import {
  RobotAnimator,
  type IdleQuirk,
  type RobotAction,
} from "@/lib/robot/animations";
import type { RobotExpression } from "@/lib/robot/faceScreen";

export interface CodiBotCanvasProps {
  /** Текущее действие робота */
  action?: RobotAction;
  /** Принудительная эмоция экрана (null = автоматическая по действию/настроению) */
  expression?: RobotExpression | null;
  /** Автономные случайные эмоции и реакции в покое (прыжки, чих, поглаживание) */
  idleLife?: boolean;
  /** Слежение головы и глаз за курсором мыши */
  followCursor?: boolean;
  /** Разрешить вращение мышкой (для маленького виджета можно выключить) */
  enableOrbit?: boolean;
  /** Разовая реакция, которую можно передать пропсом (меняйте id) */
  triggerQuirk?: { quirk: IdleQuirk; id: number } | null;
  /** Позиция камеры по умолчанию */
  cameraPosition?: [number, number, number];
  /** Точка взгляда камеры по умолчанию */
  cameraTarget?: [number, number, number];
  /** Сохранять буфер WebGL для скриншотов / печати */
  preserveDrawingBuffer?: boolean;
  /** Колбэк для получения PNG-снимка 3D-робота (например, для PDF/печати) */
  onSnapshot?: (dataUrl: string) => void;
  /** Клик по роботу */
  onClick?: () => void;
  className?: string;
}

export function CodiBotCanvas({
  action = "idle",
  expression = null,
  idleLife = true,
  followCursor = true,
  enableOrbit = false,
  triggerQuirk = null,
  cameraPosition = [0.55, 1.55, 3.65],
  cameraTarget = [0, 1.22, 0],
  preserveDrawingBuffer = false,
  onSnapshot,
  onClick,
  className = "w-full h-full",
}: CodiBotCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const animatorRef = useRef<RobotAnimator | null>(null);

  const stateRef = useRef({
    action,
    expression,
    idleLife,
    followCursor,
  });

  useEffect(() => {
    stateRef.current = { action, expression, idleLife, followCursor };
  }, [action, expression, idleLife, followCursor]);

  useEffect(() => {
    if (triggerQuirk && animatorRef.current) {
      animatorRef.current.triggerQuirk(triggerQuirk.quirk);
    }
  }, [triggerQuirk]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    const width = Math.max(container.clientWidth, 1);
    const height = Math.max(container.clientHeight, 1);

    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 50);
    camera.position.set(...cameraPosition);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      preserveDrawingBuffer,
      powerPreference: "high-performance",
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2.5));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.94;
    container.appendChild(renderer.domElement);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envRT = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envRT.texture;
    scene.environmentIntensity = 0.34;
    roomEnv.dispose();
    pmremGenerator.dispose();

    let controls: OrbitControls | null = null;
    if (enableOrbit) {
      controls = new OrbitControls(camera, renderer.domElement);
      controls.target.set(...cameraTarget);
      controls.enablePan = false;
      controls.enableZoom = false;
      controls.enableDamping = true;
      controls.dampingFactor = 0.08;
      controls.update();
    } else {
      camera.lookAt(...cameraTarget);
    }

    const hemi = new THREE.HemisphereLight("#fff7ed", "#52525b", 0.55);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight("#fffaf0", 1.35);
    keyLight.position.set(2.8, 5.2, 4.6);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight("#e0e7ff", 0.45);
    fillLight.position.set(-3.4, 2.6, 3.2);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight("#818cf8", 0.7);
    rimLight.position.set(-1.5, 3.0, -4.0);
    scene.add(rimLight);

    const rig = createCodiumRobot();
    scene.add(rig.root);

    const animator = new RobotAnimator();
    animatorRef.current = animator;

    const pointer = new THREE.Vector2(0, 0);
    const onPointerMove = (e: PointerEvent) => {
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });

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
    let frameCount = 0;
    let snapshotCaptured = false;

    const tick = (now: number) => {
      rafId = requestAnimationFrame(tick);
      const dt = Math.min((now - prev) / 1000, 0.05);
      prev = now;

      const cur = stateRef.current;
      controls?.update();

      animator.update(rig, dt, {
        action: cur.action,
        expressionOverride: cur.expression,
        followCursor: cur.followCursor,
        idleLife: cur.idleLife,
        pointerX: pointer.x,
        pointerY: pointer.y,
        isMoving: false,
        moveSpeed: 0,
      });

      renderer.render(scene, camera);
      frameCount += 1;
      if (
        onSnapshot &&
        preserveDrawingBuffer &&
        !snapshotCaptured &&
        frameCount === 12
      ) {
        snapshotCaptured = true;
        try {
          onSnapshot(renderer.domElement.toDataURL("image/png"));
        } catch {
          // ignore snapshot error
        }
      }
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onPointerMove);
      resizeObserver.disconnect();
      controls?.dispose();
      envRT.dispose();
      rig.dispose();
      renderer.dispose();
      animatorRef.current = null;
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enableOrbit]);

  return (
    <div
      ref={containerRef}
      onClick={onClick}
      className={className}
      role={onClick ? "button" : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={
        onClick
          ? (e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onClick();
              }
            }
          : undefined
      }
    />
  );
}
