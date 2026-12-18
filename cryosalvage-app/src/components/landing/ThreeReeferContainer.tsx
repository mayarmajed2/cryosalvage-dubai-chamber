"use client";

import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";

export type ContainerVisualState = "cyan" | "amber" | "mint" | "coral";
export type TwinViewMode = "exterior" | "cutaway" | "xray";
export type TwinCargoKind = "avocados" | "citrus" | "seafood" | "pharma";

interface Props {
  state?: ContainerVisualState;
  viewMode?: TwinViewMode;
  showHeatmap?: boolean;
  cargoKind?: TwinCargoKind;
  zoomLevel?: number;
  interactive?: boolean;
  resetSignal?: number;
  className?: string;
}

const STATE_COLORS: Record<ContainerVisualState, number> = {
  cyan: 0x06b6d4,
  amber: 0xf59e0b,
  mint: 0x10b981,
  coral: 0xef4444,
};

function createBrushedMetalTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#808080";
    ctx.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y += 2) {
      const v = 116 + Math.floor(Math.random() * 24);
      ctx.fillStyle = `rgb(${v},${v},${v})`;
      ctx.fillRect(0, y, 256, 1);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 2);
  return tex;
}

function createSoftMistTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext("2d");
  if (ctx) {
    const g = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
    g.addColorStop(0, "rgba(242, 250, 255, 0.55)");
    g.addColorStop(0.5, "rgba(69, 230, 255, 0.2)");
    g.addColorStop(1, "rgba(69, 230, 255, 0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 64);
  }
  return new THREE.CanvasTexture(c);
}

function createHeatmapTexture(state: ContainerVisualState): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 64;
  const ctx = c.getContext("2d");
  if (ctx) {
    const g = ctx.createLinearGradient(0, 0, 256, 0);
    if (state === "coral") {
      g.addColorStop(0, "rgba(255, 180, 84, 0.72)");
      g.addColorStop(0.45, "rgba(255, 100, 124, 0.88)");
      g.addColorStop(1, "rgba(255, 45, 85, 0.94)");
    } else if (state === "amber") {
      g.addColorStop(0, "rgba(69, 230, 255, 0.65)");
      g.addColorStop(0.5, "rgba(255, 180, 84, 0.82)");
      g.addColorStop(1, "rgba(255, 130, 60, 0.88)");
    } else if (state === "mint") {
      g.addColorStop(0, "rgba(69, 230, 255, 0.52)");
      g.addColorStop(0.5, "rgba(66, 232, 180, 0.68)");
      g.addColorStop(1, "rgba(66, 232, 180, 0.52)");
    } else {
      g.addColorStop(0, "rgba(69, 230, 255, 0.8)");
      g.addColorStop(0.6, "rgba(86, 139, 255, 0.64)");
      g.addColorStop(1, "rgba(255, 180, 84, 0.74)");
    }
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 64);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  return tex;
}

export function ThreeReeferContainer({
  state = "cyan",
  viewMode = "exterior",
  showHeatmap = false,
  cargoKind = "avocados",
  zoomLevel = 1,
  interactive = true,
  resetSignal = 0,
  className = "w-full h-[380px] sm:h-[440px]",
}: Props) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const accentColorRef = useRef<THREE.Color>(new THREE.Color(STATE_COLORS[state]));
  const viewModeRef = useRef<TwinViewMode>(viewMode);
  const showHeatmapRef = useRef<boolean>(showHeatmap);
  const zoomRef = useRef<number>(zoomLevel);
  const stateRef = useRef<ContainerVisualState>(state);
  const resetFnRef = useRef<(() => void) | null>(null);
  const heatmapMatRef = useRef<THREE.MeshBasicMaterial | null>(null);
  const cargoGroupRef = useRef<THREE.Group | null>(null);
  const [webglFailed, setWebglFailed] = useState(false);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    if (resetSignal > 0 && resetFnRef.current) {
      resetFnRef.current();
    }
  }, [resetSignal]);

  useEffect(() => {
    accentColorRef.current.setHex(STATE_COLORS[state]);
    stateRef.current = state;
    if (heatmapMatRef.current) {
      heatmapMatRef.current.map?.dispose();
      heatmapMatRef.current.map = createHeatmapTexture(state);
      heatmapMatRef.current.needsUpdate = true;
    }
  }, [state]);

  useEffect(() => {
    viewModeRef.current = viewMode;
  }, [viewMode]);

  useEffect(() => {
    showHeatmapRef.current = showHeatmap;
  }, [showHeatmap]);

  useEffect(() => {
    zoomRef.current = zoomLevel;
  }, [zoomLevel]);

  // Populate realistic open-top slatted produce crates & accurate fruit/cargo models
  const populateCargo = (group: THREE.Group, kind: TwinCargoKind) => {
    while (group.children.length > 0) {
      group.remove(group.children[0]);
    }

    const woodMat = new THREE.MeshStandardMaterial({
      color: 0x7c5c3b,
      metalness: 0.05,
      roughness: 0.88,
    });
    const crateWallMat = new THREE.MeshStandardMaterial({
      color: kind === "pharma" ? 0xe0f2fe : 0x1b344a,
      metalness: 0.25,
      roughness: 0.58,
    });
    const calyxMat = new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.6 });

    // Accurate fruit geometries
    const avocadoGeo = new THREE.SphereGeometry(0.068, 12, 10);
    avocadoGeo.scale(0.85, 1.25, 0.85);
    const avocadoMat = new THREE.MeshStandardMaterial({ color: 0x2d5a27, roughness: 0.65, metalness: 0.05 });

    const berryGeo = new THREE.ConeGeometry(0.056, 0.11, 10);
    berryGeo.rotateX(Math.PI);
    const berryMat = new THREE.MeshStandardMaterial({ color: 0xe11d48, roughness: 0.35, metalness: 0.05 });

    const orangeGeo = new THREE.SphereGeometry(0.066, 12, 10);
    const orangeMat = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.55, metalness: 0.04 });

    const mangoGeo = new THREE.SphereGeometry(0.068, 12, 10);
    mangoGeo.scale(1.25, 0.85, 0.9);
    const mangoMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.42, metalness: 0.05 });

    const salmonGeo = new THREE.BoxGeometry(0.24, 0.055, 0.11);
    const salmonMat = new THREE.MeshStandardMaterial({ color: 0xfb7185, roughness: 0.3, metalness: 0.1 });
    const iceMat = new THREE.MeshStandardMaterial({ color: 0xbae6fd, roughness: 0.2, metalness: 0.15 });

    const xCols = [-1.26, -0.42, 0.42, 1.26];
    const zRows = [-0.36, 0.36];

    xCols.forEach((x, xi) => {
      zRows.forEach((z, zi) => {
        // Slatted Euro-pallet
        const palletBase = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.06, 0.62), woodMat);
        palletBase.position.set(x, -0.73, z);
        group.add(palletBase);

        // Two stacked open-top vented crates
        [0, 1].forEach((layer) => {
          const cy = -0.49 + layer * 0.44;
          const cw = 0.62;
          const ch = 0.28;
          const cd = 0.54;

          // Crate floor & 4 vented rim walls
          const floor = new THREE.Mesh(new THREE.BoxGeometry(cw, 0.03, cd), crateWallMat);
          floor.position.set(x, cy - ch / 2, z);
          group.add(floor);

          const frontRim = new THREE.Mesh(new THREE.BoxGeometry(cw, ch, 0.03), crateWallMat);
          frontRim.position.set(x, cy, z + cd / 2);
          group.add(frontRim);

          const backRim = new THREE.Mesh(new THREE.BoxGeometry(cw, ch, 0.03), crateWallMat);
          backRim.position.set(x, cy, z - cd / 2);
          group.add(backRim);

          const leftRim = new THREE.Mesh(new THREE.BoxGeometry(0.03, ch, cd), crateWallMat);
          leftRim.position.set(x - cw / 2, cy, z);
          group.add(leftRim);

          const rightRim = new THREE.Mesh(new THREE.BoxGeometry(0.03, ch, cd), crateWallMat);
          rightRim.position.set(x + cw / 2, cy, z);
          group.add(rightRim);

          const isAlt = (xi + zi + layer) % 2 === 1;

          if (kind === "seafood") {
            const iceBed = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.1, 0.46), iceMat);
            iceBed.position.set(x, cy - 0.04, z);
            group.add(iceBed);
            [-0.12, 0.12].forEach((fz) => {
              const fillet = new THREE.Mesh(salmonGeo, salmonMat);
              fillet.position.set(x, cy + 0.05, z + fz);
              group.add(fillet);
            });
          } else {
            for (let px = -1; px <= 1; px++) {
              for (let pz = -0.5; pz <= 0.5; pz += 1) {
                const fx = x + px * 0.165;
                const fy = cy + 0.05;
                const fz = z + pz * 0.175;

                if (kind === "avocados") {
                  if (isAlt) {
                    const berry = new THREE.Mesh(berryGeo, berryMat);
                    berry.position.set(fx, fy + 0.02, fz);
                    group.add(berry);
                    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.015, 0.02, 6), calyxMat);
                    cap.position.set(fx, fy + 0.08, fz);
                    group.add(cap);
                  } else {
                    const avo = new THREE.Mesh(avocadoGeo, avocadoMat);
                    avo.rotation.z = 0.25;
                    avo.position.set(fx, fy + 0.02, fz);
                    group.add(avo);
                  }
                } else {
                  const mesh = new THREE.Mesh(
                    isAlt ? mangoGeo : orangeGeo,
                    isAlt ? mangoMat : orangeMat
                  );
                  mesh.position.set(fx, fy + 0.02, fz);
                  group.add(mesh);
                }
              }
            }
          }
        });
      });
    });
  };

  useEffect(() => {
    if (cargoGroupRef.current) {
      populateCargo(cargoGroupRef.current, cargoKind);
    }
  }, [cargoKind]);

  useEffect(() => {
    const el = mountRef.current;
    if (!el) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    const width = el.clientWidth || 560;
    const height = el.clientHeight || 400;
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.24;
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    // Clear cutaway camera framing so interior cargo crates are unmistakably visible on load
    const camera = new THREE.PerspectiveCamera(29, width / height, 0.1, 100);
    const baseCamDist = 7.9;
    camera.position.set(3.85, 2.52, 6.15);
    camera.lookAt(0, -0.04, 0);

    // Bright Daylight Atmospheric Lighting (White Refrigerated Surfaces & Light-Blue Sky Reflections)
    scene.add(new THREE.HemisphereLight(0xffffff, 0xbcd9fa, 1.35));
    scene.add(new THREE.AmbientLight(0xeef6ff, 0.65));

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.65);
    keyLight.position.set(5.5, 9.5, 6.5);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0x93c5fd, 0.85);
    fillLight.position.set(-6, 5, 5);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0x06b6d4, 0.75);
    rimLight.position.set(-7, 4.5, -5.5);
    scene.add(rimLight);

    const interiorLight = new THREE.PointLight(0xffffff, 2.4, 8.5);
    interiorLight.position.set(0, 0.55, 0.8);
    scene.add(interiorLight);

    const accentPoint = new THREE.PointLight(STATE_COLORS[stateRef.current], 1.2, 12);
    accentPoint.position.set(0, -1.35, 2.0);
    scene.add(accentPoint);

    const root = new THREE.Group();
    scene.add(root);

    const brushedTex = createBrushedMetalTexture();

    // --- 1. CRISP WHITE REFRIGERATED CONTAINER HULL WITH LIGHT-BLUE METALLIC REFLECTIONS ---
    const solidHullMat = new THREE.MeshStandardMaterial({
      color: 0xeef5fc,
      metalness: 0.28,
      roughness: 0.36,
      bumpMap: brushedTex,
      bumpScale: 0.012,
      transparent: true,
      opacity: 1,
    });
    const frontWallMat = new THREE.MeshStandardMaterial({
      color: 0xf7fbff,
      metalness: 0.26,
      roughness: 0.34,
      bumpMap: brushedTex,
      bumpScale: 0.012,
      transparent: true,
      opacity: 1,
    });
    const ribMat = new THREE.MeshStandardMaterial({
      color: 0xd5e6f8,
      metalness: 0.36,
      roughness: 0.34,
      transparent: true,
      opacity: 1,
    });

    const floorMesh = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.08, 1.68), solidHullMat);
    floorMesh.position.y = -0.82;
    root.add(floorMesh);

    const roofMesh = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.08, 1.68), solidHullMat);
    roofMesh.position.y = 0.82;
    root.add(roofMesh);

    // Internal Ceiling Air-Chute Ventilation Duct (Aluminum)
    const ductMat = new THREE.MeshStandardMaterial({ color: 0x9fb8cf, metalness: 0.85, roughness: 0.25 });
    const airDuct = new THREE.Mesh(new THREE.BoxGeometry(3.7, 0.07, 0.55), ductMat);
    airDuct.position.set(-0.08, 0.72, 0);
    root.add(airDuct);

    const backWall = new THREE.Mesh(new THREE.BoxGeometry(4.2, 1.6, 0.08), solidHullMat);
    backWall.position.z = -0.82;
    root.add(backWall);

    const rearDoor = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.6, 1.64), solidHullMat);
    rearDoor.position.x = 2.08;
    root.add(rearDoor);

    const lockBarMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.92, roughness: 0.18 });
    [-0.36, -0.14, 0.14, 0.36].forEach((zOff) => {
      const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 1.48, 8), lockBarMat);
      bar.position.set(2.15, 0, zOff);
      root.add(bar);
    });
    // Center rubber door seam gasket & door hinges
    const gasketMat = new THREE.MeshStandardMaterial({ color: 0x081d3f, roughness: 0.85, metalness: 0.1 });
    const seam = new THREE.Mesh(new THREE.BoxGeometry(0.02, 1.54, 0.03), gasketMat);
    seam.position.set(2.14, 0, 0);
    root.add(seam);
    [-0.55, 0, 0.55].forEach((hy) => {
      [-0.78, 0.78].forEach((hz) => {
        const hinge = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.08, 0.07), lockBarMat);
        hinge.position.set(2.13, hy, hz);
        root.add(hinge);
      });
    });

    // Soft Ground Contact Shadow Plane directly beneath container
    const shadowCanvas = document.createElement("canvas");
    shadowCanvas.width = 128;
    shadowCanvas.height = 128;
    const sCtx = shadowCanvas.getContext("2d");
    if (sCtx) {
      const sg = sCtx.createRadialGradient(64, 64, 10, 64, 64, 60);
      sg.addColorStop(0, "rgba(8, 29, 63, 0.28)");
      sg.addColorStop(0.65, "rgba(8, 29, 63, 0.1)");
      sg.addColorStop(1, "rgba(8, 29, 63, 0)");
      sCtx.fillStyle = sg;
      sCtx.fillRect(0, 0, 128, 128);
    }
    const contactShadow = new THREE.Mesh(
      new THREE.PlaneGeometry(5.2, 2.8),
      new THREE.MeshBasicMaterial({
        map: new THREE.CanvasTexture(shadowCanvas),
        transparent: true,
        depthWrite: false,
      })
    );
    contactShadow.rotation.x = -Math.PI / 2;
    contactShadow.position.y = -1.17;
    scene.add(contactShadow);

    const ribGeo = new THREE.BoxGeometry(0.08, 1.48, 0.06);
    for (let i = -9; i <= 9; i++) {
      const bRib = new THREE.Mesh(ribGeo, ribMat);
      bRib.position.set(i * 0.2, 0, -0.86);
      root.add(bRib);
    }

    const frontWallGroup = new THREE.Group();
    const frontWallMesh = new THREE.Mesh(new THREE.BoxGeometry(4.16, 1.58, 0.07), frontWallMat);
    frontWallMesh.position.z = 0.82;
    frontWallGroup.add(frontWallMesh);
    for (let i = -9; i <= 9; i++) {
      const fRib = new THREE.Mesh(ribGeo, frontWallMat);
      fRib.position.set(i * 0.2, 0, 0.86);
      frontWallGroup.add(fRib);
    }
    root.add(frontWallGroup);

    // ISO Corner Castings
    const frameMat = new THREE.MeshStandardMaterial({ color: 0x20476e, metalness: 0.9, roughness: 0.18 });
    const cornerGeo = new THREE.BoxGeometry(0.18, 0.18, 0.18);
    [-2.08, 2.08].forEach((cx) => {
      [-0.82, 0.82].forEach((cy) => {
        [-0.82, 0.82].forEach((cz) => {
          const casting = new THREE.Mesh(cornerGeo, frameMat);
          casting.position.set(cx, cy, cz);
          root.add(casting);
        });
      });
    });

    // --- 2. DETAILED REFRIGERATION & VENTILATION UNIT ---
    const reeferUnitMat = new THREE.MeshStandardMaterial({
      color: 0xdcebf7,
      metalness: 0.62,
      roughness: 0.26,
      bumpMap: brushedTex,
      bumpScale: 0.01,
    });
    const reeferUnit = new THREE.Mesh(new THREE.BoxGeometry(0.3, 1.54, 1.54), reeferUnitMat);
    reeferUnit.position.set(-2.13, 0, 0);
    root.add(reeferUnit);

    // Slatted Lower Evaporator Ventilation Louvers
    const louverMat = new THREE.MeshStandardMaterial({ color: 0x091b2e, metalness: 0.75, roughness: 0.35 });
    for (let l = 0; l < 5; l++) {
      const slat = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.035, 1.1), louverMat);
      slat.position.set(-2.29, -0.15 - l * 0.1, 0);
      root.add(slat);
    }

    const fanBladeMat = new THREE.MeshStandardMaterial({ color: 0x45e6ff, metalness: 0.65, roughness: 0.28 });
    const fans: THREE.Group[] = [];
    [-0.36, 0.36].forEach((zOff) => {
      const housing = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.27, 0.08, 24), louverMat);
      housing.rotation.z = Math.PI / 2;
      housing.position.set(-2.29, 0.32, zOff);
      root.add(housing);

      const bladeGroup = new THREE.Group();
      bladeGroup.position.set(-2.33, 0.32, zOff);
      for (let b = 0; b < 4; b++) {
        const blade = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.42, 0.055), fanBladeMat);
        blade.rotation.x = (b * Math.PI) / 4;
        bladeGroup.add(blade);
      }
      root.add(bladeGroup);
      fans.push(bladeGroup);
    });

    const ledMat = new THREE.MeshBasicMaterial({ color: STATE_COLORS[stateRef.current] });
    const ledBar = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.09, 0.52), ledMat);
    ledBar.position.set(-2.3, -0.66, 0);
    root.add(ledBar);

    // --- 3. REALISTIC INTERIOR CARGO CRATES ---
    const cargoGroup = new THREE.Group();
    populateCargo(cargoGroup, cargoKind);
    cargoGroupRef.current = cargoGroup;
    root.add(cargoGroup);

    // --- 4. INTERNAL THERMAL HEATMAP ---
    const heatmapMat = new THREE.MeshBasicMaterial({
      map: createHeatmapTexture(stateRef.current),
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    heatmapMatRef.current = heatmapMat;
    const heatmapMesh = new THREE.Group();
    const heatTopPlane = new THREE.Mesh(new THREE.PlaneGeometry(3.85, 1.44), heatmapMat);
    heatTopPlane.rotation.x = -Math.PI / 2;
    heatTopPlane.position.set(0, 0.44, 0);
    const heatBackPlane = new THREE.Mesh(new THREE.PlaneGeometry(3.85, 1.32), heatmapMat);
    heatBackPlane.position.set(0, -0.02, -0.74);
    heatmapMesh.add(heatTopPlane, heatBackPlane);
    root.add(heatmapMesh);

    // --- 5. FROSTED EDGES & AI SCANNING BEAM ---
    const edgesMat = new THREE.LineBasicMaterial({
      color: STATE_COLORS[stateRef.current],
      transparent: true,
      opacity: 0.52,
    });
    root.add(
      new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(4.26, 1.7, 1.7)), edgesMat)
    );

    const beamMat = new THREE.MeshBasicMaterial({
      color: STATE_COLORS[stateRef.current],
      transparent: true,
      opacity: 0.16,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const scanBeam = new THREE.Mesh(new THREE.PlaneGeometry(0.06, 1.84), beamMat);
    scanBeam.rotation.y = Math.PI / 2;
    const scanFrame = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.BoxGeometry(0.04, 1.8, 1.8)),
      new THREE.LineBasicMaterial({
        color: STATE_COLORS[stateRef.current],
        transparent: true,
        opacity: 0.88,
      })
    );
    const scannerGroup = new THREE.Group();
    scannerGroup.add(scanBeam);
    scannerGroup.add(scanFrame);
    root.add(scannerGroup);

    // --- 6. THERMAL SENSORS ---
    const sensorMat = new THREE.MeshBasicMaterial({ color: STATE_COLORS[stateRef.current] });
    const sensorHaloMat = new THREE.MeshBasicMaterial({
      color: STATE_COLORS[stateRef.current],
      transparent: true,
      opacity: 0.45,
      side: THREE.DoubleSide,
    });
    const sensors = [
      [-1.55, 0.66, 0.62],
      [-0.2, 0.66, 0.0],
      [1.1, 0.66, 0.62],
      [1.75, -0.32, 0.0],
    ].map(([x, y, z]) => {
      const grp = new THREE.Group();
      grp.position.set(x, y, z);
      const s = new THREE.Mesh(new THREE.SphereGeometry(0.068, 16, 16), sensorMat);
      const halo = new THREE.Mesh(new THREE.RingGeometry(0.095, 0.13, 20), sensorHaloMat);
      halo.lookAt(3.85, 2.5, 6.1);
      grp.add(s, halo);
      root.add(grp);
      return grp;
    });

    // --- 7. ANIMATED COLD AIRFLOW STREAMLINES ---
    const airCount = 120;
    const airPos = new Float32Array(airCount * 3);
    for (let i = 0; i < airCount; i++) {
      airPos[i * 3] = -1.9 + Math.random() * 3.8;
      airPos[i * 3 + 1] = 0.56 + (Math.random() - 0.5) * 0.18;
      airPos[i * 3 + 2] = (Math.random() - 0.5) * 1.28;
    }
    const airGeo = new THREE.BufferGeometry();
    airGeo.setAttribute("position", new THREE.BufferAttribute(airPos, 3));
    const airPoints = new THREE.Points(
      airGeo,
      new THREE.PointsMaterial({
        color: 0x45e6ff,
        size: 0.048,
        transparent: true,
        opacity: 0.65,
        depthWrite: false,
      })
    );
    root.add(airPoints);

    // --- 8. SUBTLE VOLUMETRIC COLD MIST SPRITES ---
    const mistTex = createSoftMistTexture();
    const mistCount = 34;
    const mistPos = new Float32Array(mistCount * 3);
    for (let i = 0; i < mistCount; i++) {
      mistPos[i * 3] = -2.0 + Math.random() * 4.1;
      mistPos[i * 3 + 1] = -0.7 + Math.random() * 1.4;
      mistPos[i * 3 + 2] = (Math.random() - 0.5) * 1.7;
    }
    const mistGeo = new THREE.BufferGeometry();
    mistGeo.setAttribute("position", new THREE.BufferAttribute(mistPos, 3));
    const mistPoints = new THREE.Points(
      mistGeo,
      new THREE.PointsMaterial({
        map: mistTex,
        size: 0.42,
        transparent: true,
        opacity: 0.28,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    root.add(mistPoints);

    // --- 9. SUBTLE ANIMATED PERSPECTIVE GRID + PLATFORM RING ---
    const gridHelper = new THREE.GridHelper(11, 22, 0x06b6d4, 0x93c5fd);
    gridHelper.position.y = -1.18;
    const gridMaterials = Array.isArray(gridHelper.material)
      ? gridHelper.material
      : [gridHelper.material];
    gridMaterials.forEach((m) => {
      m.transparent = true;
      m.opacity = 0.28;
    });
    scene.add(gridHelper);

    const platformRing = new THREE.Mesh(
      new THREE.RingGeometry(2.38, 2.44, 64),
      new THREE.MeshBasicMaterial({
        color: STATE_COLORS[stateRef.current],
        transparent: true,
        opacity: 0.3,
        side: THREE.DoubleSide,
      })
    );
    platformRing.rotation.x = -Math.PI / 2;
    platformRing.position.y = -1.16;
    scene.add(platformRing);

    // Drag, Touch & Zoom (Stabilized framing with zero clipping & gentle idle resume)
    const DEFAULT_ROT_Y = -0.34;
    const DEFAULT_ROT_X = 0.22;
    let isDragging = false;
    let lastInteractionTime = -10;
    let prevX = 0;
    let prevY = 0;
    let targetRotY = DEFAULT_ROT_Y;
    let targetRotX = DEFAULT_ROT_X;
    let curRotY = targetRotY;
    let curRotX = targetRotX;
    let wheelZoomOffset = 0;

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    resetFnRef.current = () => {
      targetRotY = DEFAULT_ROT_Y;
      targetRotX = DEFAULT_ROT_X;
      wheelZoomOffset = 0;
      lastInteractionTime = -10;
    };

    const onPointerDown = (e: PointerEvent) => {
      if (!interactive) return;
      isDragging = true;
      lastInteractionTime = clock.getElapsedTime();
      prevX = e.clientX;
      prevY = e.clientY;
      try {
        (e.target as HTMLElement)?.setPointerCapture?.(e.pointerId);
      } catch {
        // ignore
      }
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!interactive || !isDragging) return;
      targetRotY += (e.clientX - prevX) * 0.0085;
      targetRotX = Math.max(-0.5, Math.min(0.6, targetRotX + (e.clientY - prevY) * 0.006));
      prevX = e.clientX;
      prevY = e.clientY;
      lastInteractionTime = clock.getElapsedTime();
    };
    const onPointerUp = () => {
      if (isDragging) {
        isDragging = false;
        lastInteractionTime = clock.getElapsedTime();
      }
    };
    const onWheel = (e: WheelEvent) => {
      if (!interactive) return;
      e.preventDefault();
      wheelZoomOffset = Math.max(-0.22, Math.min(0.28, wheelZoomOffset - e.deltaY * 0.00045));
      lastInteractionTime = clock.getElapsedTime();
    };

    const dom = renderer.domElement;
    dom.style.touchAction = interactive ? "none" : "auto";
    dom.addEventListener("pointerdown", onPointerDown);
    dom.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerup", onPointerUp);
    window.addEventListener("pointercancel", onPointerUp);

    const onResize = () => {
      if (!el) return;
      const w = el.clientWidth || 560;
      const h = el.clientHeight || 400;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", onResize);
    const resizeObs = new ResizeObserver(onResize);
    resizeObs.observe(el);

    let animId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      const t = clock.getElapsedTime();
      const targetColor = accentColorRef.current;

      accentPoint.color.lerp(targetColor, 0.08);
      ledMat.color.lerp(targetColor, 0.08);
      edgesMat.color.lerp(targetColor, 0.08);
      beamMat.color.lerp(targetColor, 0.08);
      (scanFrame.material as THREE.LineBasicMaterial).color.lerp(targetColor, 0.08);
      sensorMat.color.lerp(targetColor, 0.08);
      sensorHaloMat.color.lerp(targetColor, 0.08);
      (platformRing.material as THREE.MeshBasicMaterial).color.lerp(targetColor, 0.08);

      const vm = viewModeRef.current;
      const targetFrontOp = vm === "exterior" ? 1 : vm === "xray" ? 0.14 : 0.0;
      const targetHullOp = vm === "xray" ? 0.16 : 1.0;

      frontWallMat.opacity += (targetFrontOp - frontWallMat.opacity) * 0.1;
      frontWallGroup.visible = frontWallMat.opacity > 0.02;
      solidHullMat.opacity += (targetHullOp - solidHullMat.opacity) * 0.1;
      ribMat.opacity += (targetHullOp - ribMat.opacity) * 0.1;

      const targetHeatOp = showHeatmapRef.current ? 0.7 : 0.0;
      heatmapMat.opacity += (targetHeatOp - heatmapMat.opacity) * 0.1;
      heatmapMesh.visible = heatmapMat.opacity > 0.02;

      // Responsive framing: comfortable padding so corners, ring & grid never clip
      const aspectBoost = camera.aspect < 1.38 ? (1.38 - camera.aspect) * 2.55 : 0;
      const totalZoom = Math.max(0.76, Math.min(1.32, zoomRef.current + wheelZoomOffset));
      const desiredDist = (baseCamDist + 0.45 + aspectBoost) / totalZoom;
      const dir = camera.position.clone().normalize();
      camera.position.lerp(dir.multiplyScalar(desiredDist), 0.08);
      camera.lookAt(0, -0.08, 0);

      // Pause idle motion during interaction and gently resume 1.8s after interaction ends
      const idleFactor =
        prefersReducedMotion || isDragging
          ? 0
          : Math.min(1, Math.max(0, (t - lastInteractionTime - 1.8) / 1.4));

      curRotY += (targetRotY - curRotY) * 0.08;
      curRotX += (targetRotX - curRotX) * 0.08;
      root.rotation.y = curRotY + Math.sin(t * 0.35) * 0.045 * idleFactor;
      root.rotation.x = curRotX;
      root.position.y = Math.sin(t * 0.95) * 0.035 * idleFactor;
      if (!prefersReducedMotion) {
        gridHelper.position.z = ((t * 0.2) % 0.5) - 0.25;
      }

      fans.forEach((f, idx) => {
        if (!prefersReducedMotion) {
          f.rotation.x = t * (idx === 0 ? 8 : -8);
        }
      });

      scannerGroup.position.x = prefersReducedMotion ? 0 : Math.sin(t * 1.05) * 1.96;

      const sScale = prefersReducedMotion ? 1 : 0.9 + Math.sin(t * 3.2) * 0.18;
      sensors.forEach((s) => s.scale.setScalar(sScale));

      if (!prefersReducedMotion) {
        const aAttr = airGeo.getAttribute("position") as THREE.BufferAttribute;
        for (let i = 0; i < airCount; i++) {
          let x = aAttr.getX(i) + 0.025;
          if (x > 1.92) x = -1.9;
          aAttr.setX(i, x);
        }
        aAttr.needsUpdate = true;

        const mAttr = mistGeo.getAttribute("position") as THREE.BufferAttribute;
        for (let i = 0; i < mistCount; i++) {
          let x = mAttr.getX(i) + 0.006;
          let y = mAttr.getY(i) - 0.002;
          if (x > 2.05) x = -2.0;
          if (y < -0.78) y = 0.65;
          mAttr.setX(i, x);
          mAttr.setY(i, y);
        }
        mAttr.needsUpdate = true;
      }

      renderer.render(scene, camera);
      if (!readyMarked) {
        readyMarked = true;
        setIsReady(true);
      }
      animId = requestAnimationFrame(animate);
    };

    let readyMarked = false;
    animate();

    return () => {
      cancelAnimationFrame(animId);
      resetFnRef.current = null;
      dom.removeEventListener("pointerdown", onPointerDown);
      dom.removeEventListener("wheel", onWheel);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("pointercancel", onPointerUp);
      window.removeEventListener("resize", onResize);
      resizeObs.disconnect();
      brushedTex.dispose();
      mistTex.dispose();
      heatmapMat.map?.dispose();
      renderer.dispose();
      if (dom.parentElement === el) el.removeChild(dom);
    };
  }, [interactive]);

  if (webglFailed) {
    return (
      <div className={`${className} flex items-center justify-center rounded-2xl border border-[#45E6FF]/20 bg-[#091B2E]/60`}>
        <div className="font-mono text-xs text-[#45E6FF]">3D Digital Twin View</div>
      </div>
    );
  }

  return (
    <div
      ref={mountRef}
      className={`relative ${className} ${interactive ? "cursor-grab active:cursor-grabbing" : ""} select-none`}
    >
      {!isReady && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-2 transition-opacity duration-300"
        >
          <svg
            viewBox="0 0 260 150"
            className="w-56 h-32 opacity-70 animate-pulse"
            fill="none"
          >
            <ellipse cx="130" cy="118" rx="92" ry="20" stroke="#08B4CB" strokeOpacity="0.35" strokeDasharray="4 4" />
            <polygon points="52,54 148,26 212,56 116,84" fill="#F4F7FA" fillOpacity="0.35" stroke="#08B4CB" strokeWidth="1.4" />
            <polygon points="52,54 116,84 116,124 52,94" fill="#DFE9F1" fillOpacity="0.3" stroke="#08B4CB" strokeWidth="1.4" />
            <polygon points="116,84 212,56 212,96 116,124" fill="#FFFFFF" fillOpacity="0.4" stroke="#08B4CB" strokeWidth="1.4" />
          </svg>
          <span className="font-mono text-[10px] tracking-wider uppercase text-[#08B4CB]/80">
            Initializing 3D Digital Twin…
          </span>
        </div>
      )}
    </div>
  );
}
