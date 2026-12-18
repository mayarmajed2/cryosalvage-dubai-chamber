"use client";

import React, { useEffect, useRef } from "react";
import L from "leaflet";
import { ContainerScenario } from "@/lib/mockContainers";
import { SafetyGrade } from "@/lib/spoilageEngine";

interface Props {
  container: ContainerScenario;
  activeGrade?: SafetyGrade;
  rescueExecuted: boolean;
  buyerName?: string;
}

const PORT_COORDS: Record<string, [number, number]> = {
  "jebel-ali-avocado": [25.0045, 55.0608],
  "jebel-ali-citrus": [25.0162, 55.0725],
  "jebel-ali-salmon": [24.9912, 55.0495],
};

const DEST_COORDS: Record<SafetyGrade, { pos: [number, number]; label: string; color: string }> = {
  GRADE_A: { pos: [25.1765, 55.3982], label: "Al Aweer Central Market", color: "#10B981" },
  GRADE_B: { pos: [24.9855, 55.1642], label: "DIP Pasteurization Facility", color: "#F59E0B" },
  GRADE_C: { pos: [24.8565, 55.0735], label: "DIC Biofuel & Composting", color: "#EF4444" },
};

export default function DubaiPortMap({
  container,
  activeGrade = "GRADE_A",
  rescueExecuted,
  buyerName,
}: Props) {
  const mapElRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const layerGroupRef = useRef<L.LayerGroup | null>(null);

  useEffect(() => {
    if (!mapElRef.current || mapInstanceRef.current) return;

    const map = L.map(mapElRef.current, {
      center: [25.075, 55.22],
      zoom: 10,
      zoomControl: false,
      attributionControl: false,
    });

    // Bright Daylight Voyager CartoDB Dubai map tiles
    L.tileLayer("https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png", {
      maxZoom: 18,
    }).addTo(map);

    L.control.zoom({ position: "bottomright" }).addTo(map);
    mapInstanceRef.current = map;
    layerGroupRef.current = L.layerGroup().addTo(map);

    return () => {
      map.remove();
      mapInstanceRef.current = null;
      layerGroupRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapInstanceRef.current;
    const group = layerGroupRef.current;
    if (!map || !group) return;

    group.clearLayers();

    const origin = PORT_COORDS[container.id] ?? [25.0045, 55.0608];
    const dest = DEST_COORDS[activeGrade];
    const routeColor = rescueExecuted ? "#10B981" : dest.color;

    L.circle(origin, {
      radius: 18000,
      color: "#2563EB",
      weight: 1.2,
      opacity: 0.35,
      fillColor: "#06B6D4",
      fillOpacity: 0.06,
      dashArray: "4 4",
    }).addTo(group);

    L.polyline([origin, dest.pos], {
      color: routeColor,
      weight: rescueExecuted ? 3.5 : 2.6,
      opacity: 0.92,
      dashArray: rescueExecuted ? undefined : "6 6",
    }).addTo(group);

    const originIcon = L.divIcon({
      className: "custom-pin",
      html: `<div style="display:flex;align-items:center;gap:6px;transform:translate(-8px,-50%);">
        <span style="width:12px;height:12px;border-radius:999px;background:#081D3F;border:2.5px solid #FFFFFF;box-shadow:0 2px 8px rgba(8,29,63,0.4);display:inline-block;"></span>
        <span style="background:#081D3F;color:#FFFFFF;font-size:11px;font-weight:700;padding:3px 8px;border-radius:6px;white-space:nowrap;">${container.containerNo}</span>
      </div>`,
      iconSize: [0, 0],
    });
    L.marker(origin, { icon: originIcon }).addTo(group);

    const destIcon = L.divIcon({
      className: "custom-pin",
      html: `<div style="display:flex;align-items:center;gap:6px;transform:translate(-8px,-50%);">
        <span style="width:12px;height:12px;border-radius:999px;background:${routeColor};border:2.5px solid #FFFFFF;box-shadow:0 2px 8px rgba(0,0,0,0.25);display:inline-block;"></span>
        <span style="background:#FFFFFF;color:#081D3F;border:1px solid #D5E6FB;font-size:11px;font-weight:700;padding:3px 8px;border-radius:6px;white-space:nowrap;box-shadow:0 2px 6px rgba(8,29,63,0.12);">${buyerName ? buyerName.split(" ").slice(0, 3).join(" ") : dest.label}</span>
      </div>`,
      iconSize: [0, 0],
    });
    L.marker(dest.pos, { icon: destIcon }).addTo(group);

    map.fitBounds(L.latLngBounds([origin, dest.pos]).pad(0.35), { animate: true, duration: 0.6 });
  }, [container.id, container.containerNo, activeGrade, rescueExecuted, buyerName]);

  return (
    <div className="relative w-full h-[250px] rounded-2xl overflow-hidden border border-[#D5E6FB] bg-[#DCEEFE]">
      <div ref={mapElRef} className="w-full h-full" />
      <div className="pointer-events-none absolute top-3 left-3 z-[400] flex items-center gap-2 rounded-lg bg-white/95 backdrop-blur border border-[#D5E6FB] px-3 py-1.5 shadow-sm">
        <span
          className="h-2 w-2 rounded-full"
          style={{ backgroundColor: rescueExecuted ? "#10B981" : DEST_COORDS[activeGrade].color }}
        />
        <span className="font-mono text-[11px] font-bold text-[#081D3F]">
          {container.terminal} → {DEST_COORDS[activeGrade].label}
        </span>
      </div>
    </div>
  );
}
