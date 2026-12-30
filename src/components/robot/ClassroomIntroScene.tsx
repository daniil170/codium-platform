"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { createCodiumRobot } from "@/lib/robot/createCodiumRobot";
import { RobotAnimator, type RobotAction } from "@/lib/robot/animations";

interface ClassroomIntroSceneProps {
  dark?: boolean;
  enableOrbit?: boolean;
  className?: string;
}

export function ClassroomIntroScene({
  dark = false,
  enableOrbit = true,
  className = "w-full h-full",
}: ClassroomIntroSceneProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    const width = Math.max(container.clientWidth, 1);
    const height = Math.max(container.clientHeight, 1);

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 60);
    camera.position.set(2.9, 2.55, 4.75);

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
    renderer.toneMappingExposure = 1.06;
    container.appendChild(renderer.domElement);

    let controls: OrbitControls | null = null;
    if (enableOrbit) {
      controls = new OrbitControls(camera, renderer.domElement);
      controls.target.set(0, 1.05, -0.2);
      controls.enablePan = false;
      controls.enableZoom = false;
      controls.enableDamping = true;
      controls.dampingFactor = 0.08;
      controls.minPolarAngle = Math.PI * 0.18;
      controls.maxPolarAngle = Math.PI * 0.48;
      controls.update();
    } else {
      camera.lookAt(0, 1.05, -0.2);
    }

    const geometries: THREE.BufferGeometry[] = [];
    const materials: THREE.Material[] = [];
    const textures: THREE.Texture[] = [];

    const addGeom = <T extends THREE.BufferGeometry>(g: T): T => {
      geometries.push(g);
      return g;
    };
    const addMat = <T extends THREE.Material>(m: T): T => {
      materials.push(m);
      return m;
    };

    // Lights
    scene.add(new THREE.HemisphereLight("#fff7ed", "#312e81", 1.15));
    const sun = new THREE.DirectionalLight("#fffbeb", 2.0);
    sun.position.set(4, 6.5, 4.5);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    sun.shadow.camera.near = 0.5;
    sun.shadow.camera.far = 20;
    sun.shadow.camera.left = -4.5;
    sun.shadow.camera.right = 4.5;
    sun.shadow.camera.top = 4.5;
    sun.shadow.camera.bottom = -4.5;
    scene.add(sun);

    const boardGlowLight = new THREE.PointLight("#818cf8", 1.2, 6);
    boardGlowLight.position.set(0, 2.0, -1.2);
    scene.add(boardGlowLight);

    // Classroom Floor & Back Wall
    const floorMat = addMat(
      new THREE.MeshStandardMaterial({
        color: dark ? "#18181b" : "#f6ead7",
        roughness: 0.85,
      })
    );
    const floor = new THREE.Mesh(
      addGeom(new THREE.BoxGeometry(7.2, 0.16, 6.2)),
      floorMat
    );
    floor.position.set(0, -0.08, 0.35);
    floor.receiveShadow = true;
    scene.add(floor);

    const wallMat = addMat(
      new THREE.MeshStandardMaterial({
        color: dark ? "#1e1b2e" : "#fff7ed",
        roughness: 0.9,
      })
    );
    const backWall = new THREE.Mesh(
      addGeom(new THREE.BoxGeometry(7.2, 3.3, 0.16)),
      wallMat
    );
    backWall.position.set(0, 1.55, -2.15);
    backWall.receiveShadow = true;
    scene.add(backWall);

    // Chalkboard Canvas Texture
    const boardCanvas = document.createElement("canvas");
    boardCanvas.width = 1024;
    boardCanvas.height = 512;
    const bctx = boardCanvas.getContext("2d")!;
    const boardTexture = new THREE.CanvasTexture(boardCanvas);
    boardTexture.colorSpace = THREE.SRGBColorSpace;
    textures.push(boardTexture);

    const drawBoard = (t: number) => {
      bctx.fillStyle = "#132a24";
      bctx.fillRect(0, 0, 1024, 512);

      // Subtle grid
      bctx.strokeStyle = "rgba(255,255,255,0.06)";
      bctx.lineWidth = 2;
      for (let x = 0; x < 1024; x += 64) {
        bctx.beginPath();
        bctx.moveTo(x, 0);
        bctx.lineTo(x, 512);
        bctx.stroke();
      }
      for (let y = 0; y < 512; y += 64) {
        bctx.beginPath();
        bctx.moveTo(0, y);
        bctx.lineTo(1024, y);
        bctx.stroke();
      }

      // Title
      bctx.fillStyle = "#fdba74";
      bctx.font = "bold 46px sans-serif";
      bctx.fillText("Codium School · Урок ИИ и кода", 56, 86);

      // Code lines
      bctx.fillStyle = "#e2e8f0";
      bctx.font = "bold 30px monospace";
      bctx.fillText("const robot = 'Коди-Бот';", 56, 165);
      bctx.fillStyle = "#86efac";
      bctx.fillText("const prompt = [Роль, Задача, Стиль];", 56, 220);
      bctx.fillStyle = "#93c5fd";
      bctx.fillText("if (idea) { launchProject(); }", 56, 275);

      // Diagram on right side
      bctx.strokeStyle = "#f97316";
      bctx.lineWidth = 6;
      bctx.strokeRect(700, 120, 260, 240);
      bctx.fillStyle = "#ffffff";
      bctx.font = "bold 42px sans-serif";
      bctx.fillText("^   ^", 785, 220);
      bctx.fillStyle = "#f97316";
      bctx.font = "bold 28px sans-serif";
      bctx.fillText("AI + HTML + JS", 726, 315);

      // Animated pointer highlight dot moving along code
      const dotX = 56 + ((Math.sin(t * 2.2) + 1) * 0.5) * 520;
      bctx.beginPath();
      bctx.arc(dotX, 345, 14, 0, Math.PI * 2);
      bctx.fillStyle = "#fb923c";
      bctx.fill();

      bctx.fillStyle = "#a7f3d0";
      bctx.font = "26px sans-serif";
      bctx.fillText("Старт потока · Создай свой первый сайт!", 56, 430);

      boardTexture.needsUpdate = true;
    };
    drawBoard(0);

    const frameMat = addMat(
      new THREE.MeshStandardMaterial({ color: "#b45309", roughness: 0.65 })
    );
    const boardFrame = new THREE.Mesh(
      addGeom(new THREE.BoxGeometry(3.85, 1.95, 0.08)),
      frameMat
    );
    boardFrame.position.set(0.15, 1.68, -2.04);
    boardFrame.castShadow = true;
    scene.add(boardFrame);

    const boardFace = new THREE.Mesh(
      addGeom(new THREE.PlaneGeometry(3.65, 1.75)),
      addMat(
        new THREE.MeshStandardMaterial({
          map: boardTexture,
          roughness: 0.55,
          emissiveMap: boardTexture,
          emissive: new THREE.Color("#ffffff"),
          emissiveIntensity: 0.25,
        })
      )
    );
    boardFace.position.set(0.15, 1.68, -1.995);
    scene.add(boardFace);

    // Teacher Codi-Bot standing next to chalkboard with Pointer Stick (Указка)
    const rig = createCodiumRobot();
    rig.root.scale.setScalar(0.84);
    rig.root.position.set(-1.32, 0, -1.25);
    rig.root.rotation.y = 0.72;
    scene.add(rig.root);

    // Attach pointer stick (указка) to right hand
    const pointerStickGroup = new THREE.Group();
    const stickShaft = new THREE.Mesh(
      addGeom(new THREE.CylinderGeometry(0.016, 0.022, 1.05, 12)),
      addMat(new THREE.MeshStandardMaterial({ color: "#e2e8f0", roughness: 0.3 }))
    );
    stickShaft.position.set(0, -0.52, 0);
    pointerStickGroup.add(stickShaft);

    const stickTip = new THREE.Mesh(
      addGeom(new THREE.SphereGeometry(0.042, 12, 12)),
      addMat(
        new THREE.MeshStandardMaterial({
          color: "#f97316",
          emissive: "#f97316",
          emissiveIntensity: 1.5,
        })
      )
    );
    stickTip.position.set(0, -1.04, 0);
    pointerStickGroup.add(stickTip);

    // Tilt pointer forward slightly in hand
    pointerStickGroup.position.set(0, -0.04, 0.04);
    pointerStickGroup.rotation.x = Math.PI * 0.38;
    rig.rightHand.add(pointerStickGroup);

    // Build 4 Student Desks + Seated Student Characters
    const woodMat = addMat(
      new THREE.MeshStandardMaterial({ color: "#d97706", roughness: 0.65 })
    );
    const metalMat = addMat(
      new THREE.MeshStandardMaterial({ color: "#334155", roughness: 0.45, metalness: 0.5 })
    );
    const skinMat = addMat(
      new THREE.MeshStandardMaterial({ color: "#fde68a", roughness: 0.6 })
    );
    const screenGlowMat = addMat(
      new THREE.MeshStandardMaterial({
        color: "#6366f1",
        emissive: "#818cf8",
        emissiveIntensity: 0.85,
      })
    );

    const studentHeads: THREE.Group[] = [];
    const deskPositions: Array<{ x: number; z: number; hoodie: string }> = [
      { x: -0.95, z: 0.45, hoodie: "#f97316" },
      { x: 0.95, z: 0.45, hoodie: "#6366f1" },
      { x: -0.95, z: 1.75, hoodie: "#10b981" },
      { x: 0.95, z: 1.75, hoodie: "#f43f5e" },
    ];

    for (const d of deskPositions) {
      const group = new THREE.Group();
      group.position.set(d.x, 0, d.z);
      scene.add(group);

      // Desk top
      const deskTop = new THREE.Mesh(
        addGeom(new THREE.BoxGeometry(1.1, 0.07, 0.62)),
        woodMat
      );
      deskTop.position.set(0, 0.64, 0);
      deskTop.castShadow = true;
      deskTop.receiveShadow = true;
      group.add(deskTop);

      // Desk legs
      for (const lx of [-0.46, 0.46]) {
        for (const lz of [-0.24, 0.24]) {
          const leg = new THREE.Mesh(
            addGeom(new THREE.CylinderGeometry(0.025, 0.025, 0.62, 8)),
            metalMat
          );
          leg.position.set(lx, 0.31, lz);
          leg.castShadow = true;
          group.add(leg);
        }
      }

      // Open miniature laptop on desk facing student (+Z)
      const laptopBase = new THREE.Mesh(
        addGeom(new THREE.BoxGeometry(0.36, 0.025, 0.24)),
        metalMat
      );
      laptopBase.position.set(0, 0.685, 0.04);
      group.add(laptopBase);

      const laptopLid = new THREE.Mesh(
        addGeom(new THREE.BoxGeometry(0.36, 0.22, 0.02)),
        screenGlowMat
      );
      laptopLid.position.set(0, 0.79, -0.06);
      laptopLid.rotation.x = -0.22;
      group.add(laptopLid);

      // Seated Student facing chalkboard (-Z)
      const student = new THREE.Group();
      student.position.set(0, 0, 0.5);
      group.add(student);

      const chairSeat = new THREE.Mesh(
        addGeom(new THREE.BoxGeometry(0.42, 0.05, 0.4)),
        metalMat
      );
      chairSeat.position.set(0, 0.38, 0.04);
      student.add(chairSeat);

      const hoodieMat = addMat(
        new THREE.MeshStandardMaterial({ color: d.hoodie, roughness: 0.5 })
      );
      const body = new THREE.Mesh(
        addGeom(new THREE.CapsuleGeometry(0.16, 0.24, 8, 12)),
        hoodieMat
      );
      body.position.set(0, 0.64, 0);
      body.castShadow = true;
      student.add(body);

      const headGroup = new THREE.Group();
      headGroup.position.set(0, 0.96, 0);
      student.add(headGroup);

      const head = new THREE.Mesh(
        addGeom(new THREE.SphereGeometry(0.155, 16, 16)),
        skinMat
      );
      head.castShadow = true;
      headGroup.add(head);

      const hair = new THREE.Mesh(
        addGeom(new THREE.SphereGeometry(0.162, 14, 14, 0, Math.PI * 2, 0, Math.PI * 0.55)),
        addMat(new THREE.MeshStandardMaterial({ color: "#27272a", roughness: 0.7 }))
      );
      hair.rotation.x = -0.2;
      headGroup.add(hair);

      studentHeads.push(headGroup);
    }

    const animator = new RobotAnimator();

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
    let lastBoardRedraw = 0;

    const tick = (now: number) => {
      rafId = requestAnimationFrame(tick);
      const dt = Math.min((now - prev) / 1000, 0.05);
      prev = now;
      elapsed += dt;

      controls?.update();

      // Cycle robot presentation actions: point at board -> talk -> wave -> point
      const cycle = elapsed % 9.5;
      let action: RobotAction = "point";
      if (cycle < 4.0) action = "point";
      else if (cycle < 7.2) action = "talk";
      else action = "wave";

      animator.update(rig, dt, {
        action,
        expressionOverride: null,
        followCursor: false,
        idleLife: true,
        pointerX: Math.sin(elapsed * 0.9) * 0.35,
        pointerY: 0.15,
        isMoving: false,
        moveSpeed: 0,
      });

      // Students nod attentively while watching board/robot
      studentHeads.forEach((h, idx) => {
        h.rotation.x = Math.sin(elapsed * 2.2 + idx * 1.4) * 0.06 - 0.05;
        h.rotation.y = Math.sin(elapsed * 0.9 + idx * 1.1) * 0.14;
      });

      if (elapsed - lastBoardRedraw > 0.08) {
        drawBoard(elapsed);
        lastBoardRedraw = elapsed;
      }

      renderer.render(scene, camera);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      controls?.dispose();
      rig.dispose();
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((tx) => tx.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [dark, enableOrbit]);

  return <div ref={containerRef} className={className} />;
}
