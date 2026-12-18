"use client";

import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";

interface PortInfo {
  name: string;
  subtitle: string;
  lat: number;
  lng: number;
  isHub: boolean;
}

const PORTS: PortInfo[] = [
  { name: "Dubai — Jebel Ali Port", subtitle: "Primary Cold-Chain Hub · 25.00°N, 55.06°E", lat: 25.0, lng: 55.06, isHub: true },
  { name: "Rotterdam", subtitle: "Northern Europe Corridor · 51.92°N, 4.48°E", lat: 51.92, lng: 4.48, isHub: false },
  { name: "Singapore", subtitle: "Asia-Pacific Re-Export · 1.29°N, 103.85°E", lat: 1.29, lng: 103.85, isHub: false },
  { name: "Mombasa", subtitle: "East Africa Produce · 4.04°S, 39.67°E", lat: -4.04, lng: 39.67, isHub: false },
  { name: "Mumbai (Nhava Sheva)", subtitle: "South Asia Corridor · 18.95°N, 72.83°E", lat: 18.95, lng: 72.83, isHub: false },
  { name: "Alexandria", subtitle: "Mediterranean Citrus · 31.20°N, 29.92°E", lat: 31.2, lng: 29.92, isHub: false },
  { name: "Jeddah", subtitle: "Red Sea Gateway · 21.49°N, 39.19°E", lat: 21.49, lng: 39.19, isHub: false },
];

function latLngToVec3(lat: number, lng: number, radius: number): THREE.Vector3 {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lng + 180) * (Math.PI / 180);
  return new THREE.Vector3(
    -radius * Math.sin(phi) * Math.cos(theta),
    radius * Math.cos(phi),
    radius * Math.sin(phi) * Math.sin(theta)
  );
}

// High-resolution 2048x1024 accurate world continent texture (Ocean Navy + Royal Blue fill + Luminous Turquoise coastlines)
function createAccurateEarthTexture(): THREE.CanvasTexture {
  const w = 2048;
  const h = 1024;
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d");

  if (ctx) {
    // Rich Ocean-Blue base with subtle polar depth
    const ocean = ctx.createLinearGradient(0, 0, 0, h);
    ocean.addColorStop(0, "#061836");
    ocean.addColorStop(0.25, "#0A2552");
    ocean.addColorStop(0.5, "#0E346E");
    ocean.addColorStop(0.75, "#0A2552");
    ocean.addColorStop(1, "#061836");
    ctx.fillStyle = ocean;
    ctx.fillRect(0, 0, w, h);

    // Subtle nautical graticule
    ctx.strokeStyle = "rgba(220, 238, 254, 0.07)";
    ctx.lineWidth = 1;
    for (let i = 1; i < 18; i++) {
      const x = (i / 18) * w;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let j = 1; j < 9; j++) {
      const y = (j / 9) * h;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    const toXY = (lng: number, lat: number): [number, number] => [
      ((lng + 180) / 360) * w,
      ((90 - lat) / 180) * h,
    ];

    const drawLand = (pts: [number, number][]) => {
      ctx.beginPath();
      pts.forEach(([lng, lat], i) => {
        const [x, y] = toXY(lng, lat);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.closePath();

      // Luminous landmass fill
      ctx.fillStyle = "rgba(37, 99, 235, 0.42)";
      ctx.fill();

      // Soft turquoise outer coastline glow
      ctx.save();
      ctx.shadowColor = "rgba(6, 182, 212, 0.85)";
      ctx.shadowBlur = 7;
      ctx.strokeStyle = "#22D3EE";
      ctx.lineWidth = 2.2;
      ctx.lineJoin = "round";
      ctx.stroke();
      ctx.restore();
    };

    // --- ACCURATE GEOGRAPHIC CONTINENT POLYGONS ---
    // Africa
    drawLand([
      [-17, 15], [-16, 21], [-13, 28], [-6, 36], [3, 37], [11, 37], [11, 33], [20, 32],
      [25, 31], [32, 31], [34, 27], [37, 22], [41, 15], [43, 12], [51, 12], [49, 5],
      [41, -1], [40, -10], [40, -15], [35, -20], [33, -26], [28, -33], [20, -35], [18, -34],
      [15, -26], [12, -16], [12, -6], [9, -1], [9, 4], [2, 6], [-4, 5], [-8, 5], [-13, 9], [-16, 12],
    ]);
    // Madagascar
    drawLand([[44, -25], [47, -25], [50, -15], [49, -12], [44, -18]]);

    // Arabian Peninsula & Levant
    drawLand([
      [34, 31], [36, 36], [42, 37], [48, 30], [51, 26], [56, 26], [60, 22], [54, 17],
      [45, 13], [43, 13], [40, 20], [36, 27], [34, 29],
    ]);

    // Continental Europe & Iberia & Italy & Greece
    drawLand([
      [-9, 37], [-9, 43], [-2, 43], [-5, 48], [2, 51], [6, 53], [9, 54], [10, 57],
      [14, 54], [20, 55], [24, 59], [30, 60], [34, 65], [42, 66], [48, 66], [44, 52],
      [40, 47], [34, 45], [29, 42], [24, 38], [20, 40], [16, 42], [18, 40], [16, 38],
      [13, 41], [9, 44], [5, 43], [1, 41], [-5, 36],
    ]);
    // Scandinavia
    drawLand([[5, 59], [7, 62], [14, 68], [25, 71], [31, 70], [28, 64], [22, 61], [18, 59], [13, 56], [11, 59]]);
    // UK & Ireland
    drawLand([[-6, 50], [-5, 55], [-6, 58], [-2, 58], [1, 53], [1, 51], [-3, 50]]);
    drawLand([[-10, 52], [-9, 55], [-6, 55], [-6, 52]]);

    // Asia, India, China & SE Asia
    drawLand([
      [48, 66], [68, 70], [88, 73], [112, 72], [138, 71], [168, 66], [162, 60], [142, 54],
      [135, 44], [129, 40], [126, 35], [122, 38], [118, 39], [122, 31], [119, 24], [110, 20],
      [108, 12], [104, 10], [101, 13], [103, 1], [100, 5], [98, 16], [92, 22], [88, 22],
      [81, 15], [77, 8], [73, 15], [70, 22], [66, 25], [60, 25], [56, 26], [51, 30], [48, 30], [42, 37], [40, 42], [44, 52],
    ]);
    // Japan
    drawLand([[130, 31], [136, 34], [141, 38], [145, 44], [141, 44], [139, 39], [132, 34]]);
    // Indonesia / Sumatra / Borneo
    drawLand([[95, 5], [105, -6], [106, -7], [97, 2]]);
    drawLand([[109, 1], [117, 6], [118, -3], [110, -3]]);

    // Australia & New Zealand
    drawLand([
      [114, -22], [122, -18], [130, -12], [136, -12], [142, -11], [146, -18], [153, -26],
      [150, -37], [140, -38], [131, -32], [122, -34], [115, -34], [113, -26],
    ]);
    drawLand([[167, -46], [174, -41], [178, -37], [173, -35], [171, -43]]);

    // North America & Central America
    drawLand([
      [-166, 65], [-156, 71], [-134, 69], [-110, 68], [-94, 63], [-82, 62], [-64, 59],
      [-55, 52], [-60, 46], [-70, 42], [-76, 35], [-81, 25], [-83, 30], [-90, 29], [-97, 26],
      [-96, 19], [-88, 21], [-84, 10], [-78, 8], [-82, 9], [-92, 15], [-105, 20], [-110, 24],
      [-117, 32], [-124, 42], [-125, 49], [-136, 58], [-152, 60], [-162, 58],
    ]);
    // Greenland
    drawLand([[-44, 60], [-52, 68], [-64, 78], [-32, 82], [-18, 76], [-24, 68], [-38, 62]]);

    // South America
    drawLand([
      [-78, 8], [-72, 12], [-62, 10], [-50, 1], [-35, -6], [-38, -14], [-42, -23],
      [-52, -33], [-64, -42], [-68, -54], [-73, -52], [-73, -40], [-71, -18], [-81, -5], [-80, 2],
    ]);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

export function ThreeMaritimeGlobe() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [hoveredPort, setHoveredPort] = useState<{
    port: PortInfo;
    x: number;
    y: number;
  } | null>(null);

  useEffect(() => {
    const el = mountRef.current;
    if (!el) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
    } catch {
      return;
    }

    const width = el.clientWidth || 460;
    const height = el.clientHeight || 440;
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const fovDeg = 34;
    const camera = new THREE.PerspectiveCamera(fovDeg, width / height, 0.1, 100);

    const R = 1.92;

    // Fit sphere + curved shipping arcs with comfortable padding at ALL screen sizes
    const fitCamera = (w: number, h: number) => {
      const aspect = Math.max(0.4, w / Math.max(1, h));
      const vFovRad = (fovDeg * Math.PI) / 180;
      const boundingRadius = R * 1.44;
      const distV = boundingRadius / Math.sin(vFovRad / 2);
      const distH = distV / Math.min(1, aspect);
      camera.aspect = aspect;
      camera.position.set(0, 0.35, Math.max(distV, distH));
      camera.lookAt(0, 0, 0);
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    fitCamera(width, height);

    // Subtle Atmospheric Studio Lighting
    scene.add(new THREE.AmbientLight(0xdceefe, 1.3));
    const sunLight = new THREE.DirectionalLight(0xffffff, 1.1);
    sunLight.position.set(6, 5, 8);
    scene.add(sunLight);
    const rimLight = new THREE.DirectionalLight(0x06b6d4, 0.9);
    rimLight.position.set(-7, 2, -6);
    scene.add(rimLight);

    const globeGroup = new THREE.Group();
    // Center Dubai (25°N, 55°E) facing the viewer immediately
    globeGroup.rotation.y = -2.48;
    globeGroup.rotation.x = 0.3;
    scene.add(globeGroup);

    // 1. Accurate 3D Earth Sphere
    const earthTex = createAccurateEarthTexture();
    const earthMesh = new THREE.Mesh(
      new THREE.SphereGeometry(R, 64, 48),
      new THREE.MeshPhongMaterial({
        map: earthTex,
        specular: new THREE.Color(0x38bdf8),
        shininess: 18,
      })
    );
    globeGroup.add(earthMesh);

    // 2. Soft Turquoise Atmospheric Halo
    const atmoMesh = new THREE.Mesh(
      new THREE.SphereGeometry(R * 1.045, 48, 36),
      new THREE.MeshBasicMaterial({
        color: 0x06b6d4,
        transparent: true,
        opacity: 0.12,
        side: THREE.BackSide,
      })
    );
    globeGroup.add(atmoMesh);

    // 3. Dubai Pulsing Hub Rings + Port Markers + Animated Shipping Routes
    const dubaiVec = latLngToVec3(25.0, 55.06, R * 1.016);

    const dubaiPulse1 = new THREE.Mesh(
      new THREE.RingGeometry(0.08, 0.135, 32),
      new THREE.MeshBasicMaterial({ color: 0x06b6d4, side: THREE.DoubleSide, transparent: true, opacity: 0.9 })
    );
    dubaiPulse1.position.copy(dubaiVec);
    dubaiPulse1.lookAt(dubaiVec.clone().multiplyScalar(2));
    globeGroup.add(dubaiPulse1);

    const dubaiPulse2 = new THREE.Mesh(
      new THREE.RingGeometry(0.14, 0.175, 32),
      new THREE.MeshBasicMaterial({ color: 0x22d3ee, side: THREE.DoubleSide, transparent: true, opacity: 0.5 })
    );
    dubaiPulse2.position.copy(dubaiVec);
    dubaiPulse2.lookAt(dubaiVec.clone().multiplyScalar(2));
    globeGroup.add(dubaiPulse2);

    const portHitMeshes: THREE.Mesh[] = [];
    const routeTravelers: { curve: THREE.QuadraticBezierCurve3; cargo: THREE.Mesh; offset: number }[] = [];

    PORTS.forEach((port, idx) => {
      const pVec = latLngToVec3(port.lat, port.lng, R * 1.018);

      // Visible glowing marker
      const marker = new THREE.Mesh(
        new THREE.SphereGeometry(port.isHub ? 0.072 : 0.048, 16, 16),
        new THREE.MeshBasicMaterial({ color: port.isHub ? 0x06b6d4 : 0x10b981 })
      );
      marker.position.copy(pVec);
      globeGroup.add(marker);

      // Generous invisible hover hit-sphere for easy port tooltip interaction
      const hitMesh = new THREE.Mesh(
        new THREE.SphereGeometry(0.16, 12, 12),
        new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
      );
      hitMesh.position.copy(pVec);
      hitMesh.userData = { port };
      globeGroup.add(hitMesh);
      portHitMeshes.push(hitMesh);

      if (!port.isHub) {
        const mid = dubaiVec.clone().add(pVec).multiplyScalar(0.5);
        mid.normalize().multiplyScalar(R * 1.24);
        const curve = new THREE.QuadraticBezierCurve3(dubaiVec, mid, pVec);
        const arcGeo = new THREE.BufferGeometry().setFromPoints(curve.getPoints(48));
        globeGroup.add(
          new THREE.Line(
            arcGeo,
            new THREE.LineBasicMaterial({ color: 0x06b6d4, transparent: true, opacity: 0.72 })
          )
        );

        // Moving cargo ship marker gliding along the maritime route
        const cargo = new THREE.Mesh(
          new THREE.BoxGeometry(0.055, 0.032, 0.032),
          new THREE.MeshBasicMaterial({ color: 0xf2f7ff })
        );
        globeGroup.add(cargo);
        routeTravelers.push({ curve, cargo, offset: idx * 0.16 });
      }
    });

    // Raycasting for Port Name Hover + Smooth Drag-to-Rotate
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let dragging = false;
    let isHoveringPort = false;
    let px = 0;

    const dom = renderer.domElement;

    const onDown = (e: PointerEvent) => {
      dragging = true;
      px = e.clientX;
    };
    const onUp = () => {
      dragging = false;
    };
    const onMove = (e: PointerEvent) => {
      const rect = dom.getBoundingClientRect();
      if (dragging) {
        globeGroup.rotation.y += (e.clientX - px) * 0.006;
        px = e.clientX;
        return;
      }

      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);

      const hits = raycaster.intersectObjects(portHitMeshes, false);
      if (hits.length > 0) {
        const port = hits[0].object.userData.port as PortInfo;
        isHoveringPort = true;
        dom.style.cursor = "pointer";
        setHoveredPort({
          port,
          x: e.clientX - rect.left,
          y: e.clientY - rect.top,
        });
      } else {
        if (isHoveringPort) {
          isHoveringPort = false;
          dom.style.cursor = "grab";
          setHoveredPort(null);
        }
      }
    };
    const onLeave = () => {
      isHoveringPort = false;
      setHoveredPort(null);
    };

    dom.addEventListener("pointerdown", onDown);
    dom.addEventListener("pointermove", onMove);
    dom.addEventListener("pointerleave", onLeave);
    window.addEventListener("pointerup", onUp);

    const onResize = () => {
      if (!el) return;
      fitCamera(el.clientWidth || 460, el.clientHeight || 440);
    };
    const ro = new ResizeObserver(onResize);
    ro.observe(el);

    let animId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      const t = clock.getElapsedTime();
      if (!dragging && !isHoveringPort) {
        globeGroup.rotation.y += 0.0015;
      }

      // Dubai double pulsing beacon
      const p1 = 1 + ((t * 0.9) % 1) * 0.9;
      dubaiPulse1.scale.setScalar(p1);
      (dubaiPulse1.material as THREE.MeshBasicMaterial).opacity = 0.9 * (1 - ((t * 0.9) % 1));

      const p2 = 1 + (((t * 0.9) + 0.5) % 1) * 0.9;
      dubaiPulse2.scale.setScalar(p2);
      (dubaiPulse2.material as THREE.MeshBasicMaterial).opacity = 0.7 * (1 - (((t * 0.9) + 0.5) % 1));

      // Move cargo vessels along routes
      routeTravelers.forEach(({ curve, cargo, offset }) => {
        const u = (t * 0.22 + offset) % 1;
        const pos = curve.getPointAt(u);
        const nextPos = curve.getPointAt(Math.min(0.999, u + 0.02));
        cargo.position.copy(pos);
        cargo.lookAt(nextPos);
      });

      renderer.render(scene, camera);
      animId = requestAnimationFrame(animate);
    };
    animate();

    return () => {
      cancelAnimationFrame(animId);
      dom.removeEventListener("pointerdown", onDown);
      dom.removeEventListener("pointermove", onMove);
      dom.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("pointerup", onUp);
      ro.disconnect();
      earthTex.dispose();
      renderer.dispose();
      if (dom.parentElement === el) el.removeChild(dom);
    };
  }, []);

  return (
    <div className="relative w-full h-[400px] sm:h-[460px] select-none">
      <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

      {/* Dynamic Hover Port Tooltip */}
      {hoveredPort && (
        <div
          className="pointer-events-none absolute z-20 -translate-x-1/2 -translate-y-full -mt-3 rounded-xl bg-[#081D3F]/95 border border-[#06B6D4]/50 px-3.5 py-2 shadow-lg backdrop-blur"
          style={{ left: hoveredPort.x, top: hoveredPort.y }}
        >
          <div className="flex items-center gap-1.5">
            <span
              className="h-2 w-2 rounded-full"
              style={{ backgroundColor: hoveredPort.port.isHub ? "#06B6D4" : "#10B981" }}
            />
            <span className="text-xs font-bold text-[#F2F7FF] whitespace-nowrap">
              {hoveredPort.port.name}
            </span>
          </div>
          <div className="font-mono text-[10px] text-[#B8D4F5] mt-0.5 whitespace-nowrap">
            {hoveredPort.port.subtitle}
          </div>
        </div>
      )}

      <div className="pointer-events-none absolute bottom-2 left-1/2 -translate-x-1/2 rounded-full bg-[#081D3F] border border-[#06B6D4]/40 px-3.5 py-1 font-mono text-[10px] font-semibold text-[#DCEEFE] shadow-sm whitespace-nowrap">
        HOVER PORTS TO INSPECT · DRAG TO ROTATE
      </div>
    </div>
  );
}
