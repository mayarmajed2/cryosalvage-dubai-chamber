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

// Real GPS coordinates in Dubai
const PORT_COORDS: Record<string, [number, number]> = {
  "jebel-ali-avocado": [25.0045, 55.0608], // Jebel Ali Terminal 2
  "jebel-ali-citrus": [25.0162, 55.0725],  // Jebel Ali Terminal 1
  "jebel-ali-salmon": [24.9912, 55.0495],  // Jebel Ali Terminal 3
};

const DEST_COORDS: Record<SafetyGrade, { pos: [number, number]; label: string; color: string }> = {
  GRADE_A: {
    pos: [25.1765, 55.3982], // Al Aweer Central Fruit & Vegetable Market
    label: "Al Aweer Central Market / DIP",
    color: "#059669",
  },
  GRADE_B: {
    pos: [24.9855, 55.1642], // Dubai Investment Park (Food Processing)
    label: "DIP Pasteurization Facility",
    color: "#D97706",
  },
  GRADE_C: {
    pos: [24.8565, 55.0735], // Dubai Industrial City Bio-Plant
    label: "DIC Biofuel & Composting Plant",
    color: "#DC2626",
  },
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

    // Crisp CartoDB Voyager real Dubai street/coastline tiles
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

    const routeColor = rescueExecuted ? "#059669" : dest.color;

    // 35km subtle operational radius around Jebel Ali
    L.circle(origin, {
      radius: 18000,
      color: "#0F4C81",
      weight: 1,
      opacity: 0.25,
      fillColor: "#0F4C81",
      fillOpacity: 0.04,
      dashArray: "4 4",
    }).addTo(group);

    // Route Line
    L.polyline([origin, dest.pos], {
      color: routeColor,
      weight: rescueExecuted ? 3.5 : 2.5,
      opacity: 0.9,
      dashArray: rescueExecuted ? undefined : "6 6",
    }).addTo(group);

    // Origin Pin (Jebel Ali Port)
    const originIcon = L.divIcon({
      className: "custom-pin",
      html: `<div style="display:flex;align-items:center;gap:6px;transform:translate(-8px,-50%);">
        <span style="width:14px;height:14px;border-radius:999px;background:#0F172A;border:3px solid #FFFFFF;box-shadow:0 2px 8px rgba(0,0,0,0.35);display:inline-block;"></span>
        <span style="background:#0F172A;color:#FFFFFF;font-size:11px;font-weight:600;padding:3px 8px;border-radius:6px;white-space:nowrap;box-shadow:0 2px 6px rgba(0,0,0,0.2);">${container.containerNo}</span>
      </div>`,
      iconSize: [0, 0],
    });
    L.marker(origin, { icon: originIcon }).addTo(group);

    // Destination Pin (Buyer / Bio-Plant)
    const destIcon = L.divIcon({
      className: "custom-pin",
      html: `<div style="display:flex;align-items:center;gap:6px;transform:translate(-8px,-50%);">
        <span style="width:14px;height:14px;border-radius:999px;background:${routeColor};border:3px solid #FFFFFF;box-shadow:0 2px 8px rgba(0,0,0,0.35);display:inline-block;"></span>
        <span style="background:#FFFFFF;color:#0F172A;border:1px solid #E2E8F0;font-size:11px;font-weight:600;padding:3px 8px;border-radius:6px;white-space:nowrap;box-shadow:0 2px 6px rgba(0,0,0,0.12);">${buyerName ? buyerName.split(" ").slice(0, 3).join(" ") : dest.label}</span>
      </div>`,
      iconSize: [0, 0],
    });
    L.marker(dest.pos, { icon: destIcon }).addTo(group);

    const bounds = L.latLngBounds([origin, dest.pos]).pad(0.35);
    map.fitBounds(bounds, { animate: true, duration: 0.6 });
  }, [container.id, container.containerNo, activeGrade, rescueExecuted, buyerName]);

  return (
    <div className="relative w-full h-[270px] rounded-xl overflow-hidden border border-[#E2E8F0] bg-[#E8EEF4]">
      <div ref={mapElRef} className="w-full h-full" />
      <div className="pointer-events-none absolute top-3 left-3 z-[400] flex items-center gap-2 rounded-lg bg-white/95 backdrop-blur border border-[#E2E8F0] px-3 py-1.5 shadow-sm">
        <span
          className="h-2 w-2 rounded-full"
          style={{
            backgroundColor: rescueExecuted
              ? "#059669"
              : DEST_COORDS[activeGrade].color,
          }}
        />
        <span className="text-[11px] font-semibold text-[#0F172A]">
          {container.terminal} → {DEST_COORDS[activeGrade].label}
        </span>
      </div>
    </div>
  );
}
