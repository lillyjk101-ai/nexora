import React, { useEffect, useRef, useState } from 'react';
import { RotateCcw, ZoomIn, ZoomOut } from 'lucide-react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { PartialPCBuildSelection } from '../types/nexora';

interface PC3DPreviewProps {
  build: PartialPCBuildSelection;
}

const DEFAULT_CAM_POS = new THREE.Vector3(3.38, 1.82, 3.92);
const DEFAULT_TARGET = new THREE.Vector3(0, -0.02, 0);

function disposeObjectTree(root: THREE.Object3D) {
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (mesh.geometry) {
      mesh.geometry.dispose();
    }
    if (mesh.material) {
      if (Array.isArray(mesh.material)) {
        mesh.material.forEach((m) => m.dispose());
      } else {
        mesh.material.dispose();
      }
    }
  });
}

function createRGBFan(
  radius: number,
  accentColor: string,
  shroudMat: THREE.Material,
  bladeMat: THREE.Material,
  hubMat: THREE.Material
): THREE.Group {
  const fan = new THREE.Group();

  // Outer fan frame ring
  const frameRing = new THREE.Mesh(
    new THREE.TorusGeometry(radius, radius * 0.13, 10, 28),
    shroudMat
  );
  fan.add(frameRing);

  // Illuminated ARGB inner halo ring
  const glowRing = new THREE.Mesh(
    new THREE.TorusGeometry(radius * 0.87, radius * 0.045, 8, 28),
    new THREE.MeshBasicMaterial({ color: accentColor })
  );
  fan.add(glowRing);

  // Center metallic bearing hub
  const hub = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 0.25, radius * 0.25, radius * 0.18, 16),
    hubMat
  );
  hub.rotation.x = Math.PI / 2;
  fan.add(hub);

  // 7 Swept Impeller Blades
  const bladeCount = 7;
  for (let b = 0; b < bladeCount; b++) {
    const angle = (b / bladeCount) * Math.PI * 2;
    const pivot = new THREE.Group();
    pivot.rotation.z = angle;

    const blade = new THREE.Mesh(
      new THREE.BoxGeometry(radius * 0.56, radius * 0.18, radius * 0.04),
      bladeMat
    );
    blade.position.x = radius * 0.52;
    blade.rotation.x = 0.45;
    pivot.add(blade);
    fan.add(pivot);
  }

  return fan;
}

export const PC3DPreview: React.FC<PC3DPreviewProps> = ({ build }) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const [webglFallback, setWebglFallback] = useState(false);

  const controlsRef = useRef<OrbitControls | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const desiredDistanceRef = useRef<number | null>(null);
  const resetAnimRef = useRef(false);
  const requestRenderRef = useRef<() => void>(() => {});
  const pcGroupRef = useRef<THREE.Group | null>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      const probeCanvas = document.createElement('canvas');
      const probeGl =
        probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
      if (!probeGl) {
        setWebglFallback(true);
        return;
      }

      const dbg = probeGl.getExtension('WEBGL_debug_renderer_info');
      const rendererName = dbg
        ? String(probeGl.getParameter(dbg.UNMASKED_RENDERER_WEBGL))
        : '';
      const isSoftwareGl = /SwiftShader|llvmpipe|Software Rasterizer/i.test(
        rendererName
      );

      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
        alpha: false,
      });
      renderer.setPixelRatio(
        isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2)
      );
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.12;
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.shadowMap.enabled = !isSoftwareGl;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      renderer.setClearColor('#EEF0F6', 1);
      renderer.setSize(container.clientWidth, container.clientHeight);
      container.appendChild(renderer.domElement);

      const scene = new THREE.Scene();

      // Clean bright studio environment reflection map
      const pmrem = new THREE.PMREMGenerator(renderer);
      const roomEnv = new RoomEnvironment();
      const envRT = pmrem.fromScene(roomEnv, 0.04);
      scene.environment = envRT.texture;
      scene.environmentIntensity = 0.85;
      roomEnv.dispose();

      const camera = new THREE.PerspectiveCamera(
        38,
        Math.max(1, container.clientWidth) / Math.max(1, container.clientHeight),
        0.1,
        50
      );
      camera.position.copy(DEFAULT_CAM_POS);
      cameraRef.current = camera;

      // Crisp Light-Studio Lighting + Signature Purple Accent
      const hemi = new THREE.HemisphereLight('#FFFFFF', '#CBD5E1', 1.15);
      scene.add(hemi);

      const keyLight = new THREE.DirectionalLight('#FFFFFF', 2.2);
      keyLight.position.set(4.5, 6.5, 4.5);
      scene.add(keyLight);

      const fillLight = new THREE.DirectionalLight('#E0E7FF', 1.1);
      fillLight.position.set(-4.0, 3.0, 2.5);
      scene.add(fillLight);

      const interiorPurple = new THREE.PointLight('#8B5CF6', 4.5, 8, 1.4);
      interiorPurple.position.set(0.55, 0.25, 0.55);
      scene.add(interiorPurple);

      // Matte studio plinth disc under PC tower
      const stageDisc = new THREE.Mesh(
        new THREE.CylinderGeometry(1.48, 1.56, 0.045, 56),
        new THREE.MeshStandardMaterial({
          color: '#E2E4EE',
          metalness: 0.25,
          roughness: 0.42,
        })
      );
      stageDisc.position.y = -1.24;
      scene.add(stageDisc);

      const stageRing = new THREE.Mesh(
        new THREE.TorusGeometry(1.51, 0.013, 12, 72),
        new THREE.MeshBasicMaterial({ color: '#7C3AED' })
      );
      stageRing.rotation.x = Math.PI / 2;
      stageRing.position.y = -1.215;
      scene.add(stageRing);

      const pcGroup = new THREE.Group();
      scene.add(pcGroup);
      pcGroupRef.current = pcGroup;

      const controls = new OrbitControls(camera, renderer.domElement);
      controls.target.copy(DEFAULT_TARGET);
      controls.enablePan = false;
      controls.enableDamping = !isSoftwareGl;
      controls.dampingFactor = 0.08;
      controls.minDistance = 2.4;
      controls.maxDistance = 6.2;
      controls.maxPolarAngle = Math.PI * 0.55;
      controls.minPolarAngle = Math.PI * 0.16;
      controls.update();
      controlsRef.current = controls;

      let frameRequested = false;
      let lastTimeMs = performance.now();

      const afterDraw = () => {
        const nowMs = performance.now();
        const dt = Math.min(0.05, Math.max(0.001, (nowMs - lastTimeMs) / 1000));
        lastTimeMs = nowMs;
        let needsAnother = false;

        if (desiredDistanceRef.current !== null) {
          const offset = camera.position.clone().sub(controls.target);
          const currentDist = offset.length();
          const nextDist = THREE.MathUtils.damp(
            currentDist,
            desiredDistanceRef.current,
            8,
            dt
          );
          offset.normalize().multiplyScalar(nextDist);
          camera.position.copy(controls.target).add(offset);

          if (Math.abs(nextDist - desiredDistanceRef.current) < 0.02) {
            desiredDistanceRef.current = null;
          } else {
            needsAnother = true;
          }
        }

        if (resetAnimRef.current) {
          camera.position.x = THREE.MathUtils.damp(
            camera.position.x,
            DEFAULT_CAM_POS.x,
            7,
            dt
          );
          camera.position.y = THREE.MathUtils.damp(
            camera.position.y,
            DEFAULT_CAM_POS.y,
            7,
            dt
          );
          camera.position.z = THREE.MathUtils.damp(
            camera.position.z,
            DEFAULT_CAM_POS.z,
            7,
            dt
          );
          controls.target.x = THREE.MathUtils.damp(
            controls.target.x,
            DEFAULT_TARGET.x,
            7,
            dt
          );
          controls.target.y = THREE.MathUtils.damp(
            controls.target.y,
            DEFAULT_TARGET.y,
            7,
            dt
          );
          controls.target.z = THREE.MathUtils.damp(
            controls.target.z,
            DEFAULT_TARGET.z,
            7,
            dt
          );

          if (camera.position.distanceTo(DEFAULT_CAM_POS) < 0.03) {
            camera.position.copy(DEFAULT_CAM_POS);
            controls.target.copy(DEFAULT_TARGET);
            resetAnimRef.current = false;
          } else {
            needsAnother = true;
          }
        }

        if (needsAnother) {
          requestRender();
        }
      };

      const renderFrame = () => {
        frameRequested = false;
        controls.update();
        renderer.render(scene, camera);
        afterDraw();
      };

      const requestRender = () => {
        if (frameRequested) return;
        frameRequested = true;
        window.requestAnimationFrame(renderFrame);
      };
      requestRenderRef.current = requestRender;

      const onControlChange = () => requestRender();
      controls.addEventListener('change', onControlChange);

      const handleResize = () => {
        if (!container) return;
        const w = Math.max(1, container.clientWidth);
        const h = Math.max(1, container.clientHeight);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
        requestRender();
      };
      const resizeObserver = new ResizeObserver(handleResize);
      resizeObserver.observe(container);

      requestRender();

      return () => {
        resizeObserver.disconnect();
        controls.removeEventListener('change', onControlChange);
        controls.dispose();
        disposeObjectTree(scene);
        envRT.dispose();
        pmrem.dispose();
        renderer.dispose();
        if (renderer.domElement.parentNode === container) {
          container.removeChild(renderer.domElement);
        }
      };
    } catch {
      setWebglFallback(true);
    }
  }, []);

  // Rebuild detailed workstation hardware geometry cleanly when parts change
  useEffect(() => {
    const pcGroup = pcGroupRef.current;
    if (!pcGroup) return;

    while (pcGroup.children.length > 0) {
      const child = pcGroup.children[0];
      pcGroup.remove(child);
      disposeObjectTree(child);
    }

    const pcCase = build['Case'];
    const cpu = build['Processor'];
    const gpu = build['Graphics Card'];
    const mobo = build['Motherboard'];
    const ram = build['Memory'];
    const cooler = build['Cooler'];
    const psu = build['Power Supply'];
    const storage = build['Storage'];

    const isCompact = pcCase?.formFactor === 'mATX';
    const isWoodFront = pcCase?.id === 'case-fractal-north-xl';
    const accentHex = cooler?.accentHex || gpu?.accentHex || '#8B5CF6';

    const caseW = 0.96;
    const caseH = isCompact ? 1.8 : 2.08;
    const caseD = isCompact ? 1.6 : 1.88;

    const frameMat = new THREE.MeshStandardMaterial({
      color: '#1C1D24',
      metalness: 0.78,
      roughness: 0.28,
    });
    const trimMat = new THREE.MeshStandardMaterial({
      color: '#52525E',
      metalness: 0.85,
      roughness: 0.22,
    });
    const innerMat = new THREE.MeshStandardMaterial({
      color: '#111218',
      metalness: 0.45,
      roughness: 0.55,
    });
    const fanShroudMat = new THREE.MeshStandardMaterial({
      color: '#22242E',
      metalness: 0.6,
      roughness: 0.36,
    });
    const fanBladeMat = new THREE.MeshStandardMaterial({
      color: '#343646',
      metalness: 0.4,
      roughness: 0.35,
    });

    // 4 Machined Chassis Feet
    const footCoords: [number, number][] = [
      [caseW / 2 - 0.12, caseD / 2 - 0.14],
      [-caseW / 2 + 0.12, caseD / 2 - 0.14],
      [caseW / 2 - 0.12, -caseD / 2 + 0.14],
      [-caseW / 2 + 0.12, -caseD / 2 + 0.14],
    ];
    footCoords.forEach(([fx, fz]) => {
      const foot = new THREE.Mesh(
        new THREE.CylinderGeometry(0.065, 0.072, 0.09, 20),
        trimMat
      );
      foot.position.set(fx, -caseH / 2 - 0.045, fz);
      pcGroup.add(foot);
    });

    // Bottom & Top Chassis Plates + Top Mesh Grill Insert
    const bottomPlate = new THREE.Mesh(
      new THREE.BoxGeometry(caseW, 0.07, caseD),
      frameMat
    );
    bottomPlate.position.y = -caseH / 2 + 0.035;
    pcGroup.add(bottomPlate);

    const topPlate = new THREE.Mesh(
      new THREE.BoxGeometry(caseW, 0.07, caseD),
      frameMat
    );
    topPlate.position.y = caseH / 2 - 0.035;
    pcGroup.add(topPlate);

    const topMeshGrill = new THREE.Mesh(
      new THREE.BoxGeometry(caseW - 0.22, 0.015, caseD - 0.3),
      trimMat
    );
    topMeshGrill.position.set(0, caseH / 2 + 0.005, -0.04);
    pcGroup.add(topMeshGrill);

    // Rear Exhaust Wall + Interior Motherboard Tray + Cable Routing Bar
    const backWall = new THREE.Mesh(
      new THREE.BoxGeometry(caseW, caseH - 0.08, 0.065),
      frameMat
    );
    backWall.position.z = -caseD / 2 + 0.032;
    pcGroup.add(backWall);

    const rightPanel = new THREE.Mesh(
      new THREE.BoxGeometry(0.055, caseH - 0.08, caseD - 0.08),
      innerMat
    );
    rightPanel.position.x = -caseW / 2 + 0.028;
    pcGroup.add(rightPanel);

    const cableBar = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, caseH - 0.56, 0.14),
      trimMat
    );
    cableBar.position.set(-caseW / 2 + 0.12, 0.12, 0.42);
    pcGroup.add(cableBar);

    // 4 Chamfered Corner Posts
    const pillarPositions: [number, number][] = [
      [caseW / 2 - 0.028, caseD / 2 - 0.028],
      [-caseW / 2 + 0.028, caseD / 2 - 0.028],
      [caseW / 2 - 0.028, -caseD / 2 + 0.028],
      [-caseW / 2 + 0.028, -caseD / 2 + 0.028],
    ];
    pillarPositions.forEach(([px, pz]) => {
      const pillar = new THREE.Mesh(
        new THREE.BoxGeometry(0.05, caseH, 0.05),
        frameMat
      );
      pillar.position.set(px, 0, pz);
      pcGroup.add(pillar);
    });

    // 3x Illuminated Front Intake Fans (always mounted inside front chamber)
    for (let f = 0; f < 3; f++) {
      const intakeFan = createRGBFan(
        0.2,
        accentHex,
        fanShroudMat,
        fanBladeMat,
        trimMat
      );
      intakeFan.position.set(0.04, -0.34 + f * 0.46, caseD / 2 - 0.12);
      pcGroup.add(intakeFan);
    }

    // Rear 120mm Exhaust Fan
    const rearFan = createRGBFan(
      0.18,
      accentHex,
      fanShroudMat,
      fanBladeMat,
      trimMat
    );
    rearFan.position.set(0.05, 0.44, -caseD / 2 + 0.09);
    pcGroup.add(rearFan);

    // Front Panel (Walnut Vertical Slats for Fractal North XL OR Crystal Tempered Glass)
    if (isWoodFront) {
      const slatMat = new THREE.MeshStandardMaterial({
        color: '#6E4735',
        roughness: 0.52,
        metalness: 0.12,
      });
      for (let i = -3; i <= 3; i++) {
        const slat = new THREE.Mesh(
          new THREE.BoxGeometry(0.055, caseH - 0.16, 0.045),
          slatMat
        );
        slat.position.set(i * 0.11, 0, caseD / 2 - 0.022);
        pcGroup.add(slat);
      }
    } else {
      const frontGlass = new THREE.Mesh(
        new THREE.BoxGeometry(caseW - 0.06, caseH - 0.1, 0.025),
        new THREE.MeshPhysicalMaterial({
          color: '#E2E8F0',
          transparent: true,
          opacity: 0.18,
          roughness: 0.06,
          metalness: 0.1,
        })
      );
      frontGlass.position.z = caseD / 2 - 0.015;
      pcGroup.add(frontGlass);
    }

    // Left Crystal Tempered Glass Panel
    const sideGlass = new THREE.Mesh(
      new THREE.BoxGeometry(0.018, caseH - 0.12, caseD - 0.1),
      new THREE.MeshPhysicalMaterial({
        color: '#E2E8F0',
        transparent: true,
        opacity: 0.14,
        roughness: 0.05,
        metalness: 0.12,
      })
    );
    sideGlass.position.x = caseW / 2 - 0.012;
    pcGroup.add(sideGlass);

    // Detailed Motherboard Assembly (PCB + VRM Heatsinks + Rear I/O Armor + Chipset Block)
    const moboH = mobo?.formFactor === 'mATX' ? 0.9 : 1.12;
    const moboMesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.05, moboH, 0.92),
      new THREE.MeshStandardMaterial({
        color: '#191B24',
        metalness: 0.55,
        roughness: 0.35,
      })
    );
    moboMesh.position.set(-caseW / 2 + 0.105, 0.18, -0.16);
    pcGroup.add(moboMesh);

    const vrmLeft = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, 0.48, 0.14),
      trimMat
    );
    vrmLeft.position.set(-caseW / 2 + 0.14, 0.42, -0.5);
    pcGroup.add(vrmLeft);

    const vrmAccent = new THREE.Mesh(
      new THREE.BoxGeometry(0.02, 0.36, 0.025),
      new THREE.MeshBasicMaterial({ color: mobo?.accentHex || '#8B5CF6' })
    );
    vrmAccent.position.set(-caseW / 2 + 0.185, 0.42, -0.5);
    pcGroup.add(vrmAccent);

    const vrmTop = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, 0.12, 0.36),
      trimMat
    );
    vrmTop.position.set(-caseW / 2 + 0.14, 0.64, -0.22);
    pcGroup.add(vrmTop);

    const chipsetHeatsink = new THREE.Mesh(
      new THREE.BoxGeometry(0.05, 0.24, 0.28),
      frameMat
    );
    chipsetHeatsink.position.set(-caseW / 2 + 0.135, -0.12, 0.06);
    pcGroup.add(chipsetHeatsink);

    // 24-Pin Braided ATX Cable Curve
    const atxCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-caseW / 2 + 0.12, 0.14, 0.34),
      new THREE.Vector3(-caseW / 2 + 0.2, 0.14, 0.28),
      new THREE.Vector3(-caseW / 2 + 0.14, 0.14, 0.22),
    ]);
    const atxCable = new THREE.Mesh(
      new THREE.TubeGeometry(atxCurve, 12, 0.032, 8, false),
      frameMat
    );
    pcGroup.add(atxCable);

    // CPU Socket + Liquid Cooler Pump + Top Radiator + Fans + Curved Coolant Tubes
    if (cpu) {
      const socketPlate = new THREE.Mesh(
        new THREE.BoxGeometry(0.06, 0.22, 0.22),
        trimMat
      );
      socketPlate.position.set(-caseW / 2 + 0.14, 0.32, -0.2);
      pcGroup.add(socketPlate);
    }

    if (cooler) {
      const radLen = cooler.radiatorMm === 360 ? 1.38 : 1.05;
      const radiator = new THREE.Mesh(
        new THREE.BoxGeometry(0.46, 0.08, radLen),
        frameMat
      );
      radiator.position.set(0.0, caseH / 2 - 0.13, -0.02);
      pcGroup.add(radiator);

      const radFanCount = cooler.radiatorMm === 360 ? 3 : 2;
      for (let rf = 0; rf < radFanCount; rf++) {
        const zPos =
          radFanCount === 3 ? -0.45 + rf * 0.44 : -0.24 + rf * 0.46;
        const topFan = createRGBFan(
          0.18,
          cooler.accentHex || '#8B5CF6',
          fanShroudMat,
          fanBladeMat,
          trimMat
        );
        topFan.rotation.x = Math.PI / 2;
        topFan.position.set(0.0, caseH / 2 - 0.18, zPos);
        pcGroup.add(topFan);
      }

      // Circular IPS/ARGB CPU Pump Head
      const pumpBody = new THREE.Mesh(
        new THREE.CylinderGeometry(0.14, 0.14, 0.11, 28),
        frameMat
      );
      pumpBody.rotation.z = Math.PI / 2;
      pumpBody.position.set(-caseW / 2 + 0.2, 0.32, -0.2);
      pcGroup.add(pumpBody);

      const pumpFace = new THREE.Mesh(
        new THREE.CircleGeometry(0.11, 28),
        innerMat
      );
      pumpFace.rotation.y = Math.PI / 2;
      pumpFace.position.set(-caseW / 2 + 0.258, 0.32, -0.2);
      pcGroup.add(pumpFace);

      const pumpRing = new THREE.Mesh(
        new THREE.TorusGeometry(0.115, 0.015, 10, 32),
        new THREE.MeshBasicMaterial({ color: cooler.accentHex || '#8B5CF6' })
      );
      pumpRing.rotation.y = Math.PI / 2;
      pumpRing.position.set(-caseW / 2 + 0.26, 0.32, -0.2);
      pcGroup.add(pumpRing);

      // Dual Sweeping Braided Liquid Cooling Tubes connecting Pump to Radiator
      const tubeMat = new THREE.MeshStandardMaterial({
        color: '#18181F',
        roughness: 0.65,
        metalness: 0.2,
      });
      const tubeCurveA = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-caseW / 2 + 0.21, 0.39, -0.11),
        new THREE.Vector3(-0.08, 0.62, 0.22),
        new THREE.Vector3(0.04, caseH / 2 - 0.24, 0.56),
        new THREE.Vector3(0.04, caseH / 2 - 0.14, 0.58),
      ]);
      const tubeCurveB = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-caseW / 2 + 0.21, 0.31, -0.09),
        new THREE.Vector3(-0.04, 0.52, 0.26),
        new THREE.Vector3(-0.04, caseH / 2 - 0.24, 0.52),
        new THREE.Vector3(-0.04, caseH / 2 - 0.14, 0.54),
      ]);
      pcGroup.add(
        new THREE.Mesh(new THREE.TubeGeometry(tubeCurveA, 20, 0.024, 8, false), tubeMat),
        new THREE.Mesh(new THREE.TubeGeometry(tubeCurveB, 20, 0.024, 8, false), tubeMat)
      );
    }

    // 4x Sculpted DDR5 Memory Modules
    if (ram) {
      const ramGlowMat = new THREE.MeshBasicMaterial({
        color: ram.accentHex || '#8B5CF6',
      });
      for (let i = 0; i < 4; i++) {
        const stick = new THREE.Mesh(
          new THREE.BoxGeometry(0.11, 0.32, 0.024),
          trimMat
        );
        stick.position.set(-caseW / 2 + 0.17, 0.33, 0.04 + i * 0.048);
        pcGroup.add(stick);

        const glowStrip = new THREE.Mesh(
          new THREE.BoxGeometry(0.022, 0.31, 0.02),
          ramGlowMat
        );
        glowStrip.position.set(-caseW / 2 + 0.23, 0.33, 0.04 + i * 0.048);
        pcGroup.add(glowStrip);
      }
    }

    // Sculpted Triple-Slot RTX Graphics Card + Backplate + 12V-2x6 Cable
    if (gpu) {
      const gpuGroup = new THREE.Group();
      gpuGroup.position.set(-0.06, -0.06, -0.02);

      const gpuShroud = new THREE.Mesh(
        new THREE.BoxGeometry(0.4, 0.145, 1.06),
        frameMat
      );
      gpuGroup.add(gpuShroud);

      const gpuBackplate = new THREE.Mesh(
        new THREE.BoxGeometry(0.39, 0.02, 1.04),
        trimMat
      );
      gpuBackplate.position.y = 0.082;
      gpuGroup.add(gpuBackplate);

      // Side GeForce/Radeon Lightbar Accent
      const gpuAccentStrip = new THREE.Mesh(
        new THREE.BoxGeometry(0.02, 0.026, 0.88),
        new THREE.MeshBasicMaterial({ color: gpu.accentHex || '#8B5CF6' })
      );
      gpuAccentStrip.position.set(0.205, 0.02, 0.0);
      gpuGroup.add(gpuAccentStrip);

      // 3x Recessed Axial Fans beneath Shroud
      for (let gf = -1; gf <= 1; gf++) {
        const gpuFan = new THREE.Mesh(
          new THREE.CylinderGeometry(0.14, 0.14, 0.02, 24),
          innerMat
        );
        gpuFan.position.set(0, -0.075, gf * 0.32);
        gpuGroup.add(gpuFan);
      }

      // Braided 12V-2x6 Power Lead curving downward
      const pwrCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.14, 0.02, 0.22),
        new THREE.Vector3(0.25, -0.18, 0.24),
        new THREE.Vector3(0.14, -0.45, 0.22),
      ]);
      gpuGroup.add(
        new THREE.Mesh(new THREE.TubeGeometry(pwrCurve, 14, 0.022, 8, false), innerMat)
      );

      pcGroup.add(gpuGroup);
    }

    // M.2 NVMe Storage Heatsink
    if (storage) {
      const ssd = new THREE.Mesh(
        new THREE.BoxGeometry(0.04, 0.08, 0.34),
        new THREE.MeshStandardMaterial({
          color: storage.accentHex || '#6366F1',
          metalness: 0.78,
          roughness: 0.25,
        })
      );
      ssd.position.set(-caseW / 2 + 0.14, 0.08, -0.18);
      pcGroup.add(ssd);
    }

    // Bottom Power Supply Chamber Shroud
    const psuShroud = new THREE.Mesh(
      new THREE.BoxGeometry(caseW - 0.1, 0.36, caseD - 0.14),
      frameMat
    );
    psuShroud.position.set(0, -caseH / 2 + 0.25, 0);
    pcGroup.add(psuShroud);

    if (psu) {
      const psuWindow = new THREE.Mesh(
        new THREE.BoxGeometry(0.02, 0.14, 0.44),
        innerMat
      );
      psuWindow.position.set(caseW / 2 - 0.048, -caseH / 2 + 0.25, -0.34);
      pcGroup.add(psuWindow);

      const psuLed = new THREE.Mesh(
        new THREE.BoxGeometry(0.02, 0.024, 0.38),
        new THREE.MeshBasicMaterial({ color: psu.accentHex || '#10B981' })
      );
      psuLed.position.set(caseW / 2 - 0.045, -caseH / 2 + 0.29, -0.34);
      pcGroup.add(psuLed);
    }

    pcGroup.position.y = -0.02;
    requestRenderRef.current();
  }, [build]);

  const handleZoom = (delta: number) => {
    const controls = controlsRef.current;
    const camera = cameraRef.current;
    if (!controls || !camera) return;
    resetAnimRef.current = false;
    const current = camera.position.distanceTo(controls.target);
    desiredDistanceRef.current = THREE.MathUtils.clamp(
      current + delta,
      controls.minDistance,
      controls.maxDistance
    );
    requestRenderRef.current();
  };

  const handleRestore = () => {
    desiredDistanceRef.current = null;
    resetAnimRef.current = true;
    requestRenderRef.current();
  };

  return (
    <div className="relative rounded-2xl bg-white border border-zinc-200 overflow-hidden shadow-sm">
      {/* Studio Stage Top Header */}
      <div className="px-5 pt-4 pb-3 flex items-center justify-between gap-3 border-b border-zinc-200 bg-white">
        <div>
          <span className="block text-[11px] font-mono font-semibold uppercase tracking-[0.2em] text-violet-600">
            Interactive 3D Workstation
          </span>
          <span className="block text-xs font-medium text-zinc-700 mt-0.5">
            {build['Case']?.name || 'Workstation Chassis'}
          </span>
        </div>
        <span className="text-[11px] font-mono text-zinc-500">
          Drag to rotate
        </span>
      </div>

      {/* WebGL Canvas Container */}
      <div
        ref={mountRef}
        data-testid="pc-3d-canvas-stage"
        className="relative w-full h-[360px] sm:h-[390px] bg-[#EEF0F6] cursor-grab active:cursor-grabbing"
      >
        {webglFallback && (
          <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center text-zinc-600">
            <p className="text-sm font-semibold text-zinc-950">
              3D Chassis Preview Unavailable
            </p>
            <p className="text-xs mt-1 max-w-xs">
              WebGL rendering is disabled in this environment. Select parts on the left to inspect compatibility and pricing.
            </p>
          </div>
        )}
      </div>

      {/* Camera Action Controls */}
      <div className="px-4 py-3 border-t border-zinc-200 bg-zinc-50 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => handleZoom(-0.7)}
            aria-label="Zoom In 3D PC"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white hover:bg-violet-50 border border-zinc-200 hover:border-violet-400 text-xs font-semibold text-zinc-700 hover:text-violet-700 transition-colors cursor-pointer"
          >
            <ZoomIn className="w-3.5 h-3.5" />
            <span>Zoom In</span>
          </button>
          <button
            type="button"
            onClick={() => handleZoom(0.7)}
            aria-label="Zoom Out 3D PC"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white hover:bg-violet-50 border border-zinc-200 hover:border-violet-400 text-xs font-semibold text-zinc-700 hover:text-violet-700 transition-colors cursor-pointer"
          >
            <ZoomOut className="w-3.5 h-3.5" />
            <span>Zoom Out</span>
          </button>
        </div>

        <button
          type="button"
          onClick={handleRestore}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white hover:bg-zinc-100 border border-zinc-200 text-xs font-semibold text-zinc-700 hover:text-zinc-950 transition-colors cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Restore Position</span>
        </button>
      </div>
    </div>
  );
};
