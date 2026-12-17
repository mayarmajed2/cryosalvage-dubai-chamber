"use client";

import React from "react";
import { ContainerScenario } from "@/lib/mockContainers";
import { SafetyGrade } from "@/lib/spoilageEngine";

interface Props {
  containers: ContainerScenario[];
  selectedId: string;
  onSelect: (id: string) => void;
  activeGrade?: SafetyGrade;
  rescueExecuted: boolean;
}

export function JebelAliRadarMap({
  containers,
  selectedId,
  onSelect,
  activeGrade,
  rescueExecuted,
}: Props) {
  const selected = containers.find((c) => c.id === selectedId) ?? containers[0];

  const targetNode =
    activeGrade === "GRADE_C"
      ? { x: 64, y: 78, label: "DIC Bio-Plant", dist: "19 km", color: "#C81E1E" }
      : activeGrade === "GRADE_B"
        ? { x: 69, y: 58, label: "DIP Juice & Processing", dist: "22 km", color: "#C27803" }
        : { x: 82, y: 31, label: "Al Aweer Market", dist: "34 km", color: "#0E7C5B" };

  return (
    <div className="relative w-full h-64 rounded-2xl border border-[#E4E2DA] bg-[#ECEAE2] overflow-hidden">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="w-full h-full">
        <defs>
          <pattern id="cartoGrid" width="8" height="8" patternUnits="userSpaceOnUse">
            <path
              d="M 8 0 L 0 0 0 8"
              fill="none"
              stroke="rgba(17, 20, 24, 0.05)"
              strokeWidth="0.3"
            />
          </pattern>
        </defs>

        <rect width="100" height="100" fill="url(#cartoGrid)" />

        {/* Arabian Gulf Water Body (Cartographic Light Blue) */}
        <path
          d="M 0 39 Q 22 45, 39 35 T 76 17 L 100 7 L 100 0 L 0 0 Z"
          fill="#DCE7F2"
          stroke="#B5CCE2"
          strokeWidth="0.5"
        />
        <text
          x="6"
          y="13"
          fill="#4A6B8A"
          fontSize="2.8"
          fontWeight="700"
          letterSpacing="0.3"
        >
          ARABIAN GULF · MARITIME APPROACH
        </text>

        {/* E11 Sheikh Zayed Road Corridor */}
        <path
          d="M 8 82 Q 36 62, 62 46 T 98 22"
          fill="none"
          stroke="#D6D3C7"
          strokeWidth="1.2"
        />

        {/* 50km Salvage Radius */}
        <circle
          cx="25"
          cy="66"
          r="29"
          fill="rgba(10, 77, 140, 0.035)"
          stroke="#0A4D8C"
          strokeOpacity="0.22"
          strokeWidth="0.45"
          strokeDasharray="1.8 1.4"
        />

        {/* Active Curved Rescue Route */}
        <path
          d={`M ${selected.coordinates.x} ${selected.coordinates.y} Q ${(selected.coordinates.x + targetNode.x) / 2 - 4} ${(selected.coordinates.y + targetNode.y) / 2 - 10} ${targetNode.x} ${targetNode.y}`}
          fill="none"
          stroke={rescueExecuted ? "#0E7C5B" : targetNode.color}
          strokeWidth={rescueExecuted ? "1.2" : "0.85"}
          strokeDasharray={rescueExecuted ? "none" : "2.2 1.4"}
        />

        {/* Buyer Destination Nodes */}
        <g>
          <circle cx="82" cy="31" r="2.1" fill="#0E7C5B" stroke="#FFFFFF" strokeWidth="0.6" />
          <text x="54" y="26.5" fill="#111418" fontSize="2.9" fontWeight="700">
            Al Aweer Central Market
          </text>
        </g>

        <g>
          <circle cx="69" cy="58" r="1.9" fill="#C27803" stroke="#FFFFFF" strokeWidth="0.6" />
          <text x="58" y="53.5" fill="#4B4942" fontSize="2.7" fontWeight="600">
            DIP / Food Processors
          </text>
        </g>

        <g>
          <circle cx="64" cy="78" r="1.9" fill="#C81E1E" stroke="#FFFFFF" strokeWidth="0.6" />
          <text x="52" y="85" fill="#4B4942" fontSize="2.7" fontWeight="600">
            DIC Biofuel / Compost
          </text>
        </g>

        {/* Port Label */}
        <text x="6" y="90" fill="#0A4D8C" fontSize="3.1" fontWeight="800">
          JEBEL ALI PORT · DP WORLD
        </text>

        {/* Container Pins */}
        {containers.map((c) => {
          const isSel = c.id === selectedId;
          const color =
            c.id === "jebel-ali-salmon"
              ? "#C81E1E"
              : c.id === "jebel-ali-citrus"
                ? "#C27803"
                : "#0A4D8C";
          return (
            <g key={c.id} onClick={() => onSelect(c.id)} className="cursor-pointer">
              {isSel && (
                <circle
                  cx={c.coordinates.x}
                  cy={c.coordinates.y}
                  r="4.8"
                  fill={color}
                  fillOpacity="0.14"
                  stroke={color}
                  strokeWidth="0.5"
                />
              )}
              <circle
                cx={c.coordinates.x}
                cy={c.coordinates.y}
                r={isSel ? "2.4" : "1.7"}
                fill={color}
                stroke="#FFFFFF"
                strokeWidth="0.6"
              />
              <text
                x={c.coordinates.x + 3.6}
                y={c.coordinates.y + 1}
                fill={isSel ? "#111418" : "#5C5A52"}
                fontSize={isSel ? "3" : "2.4"}
                fontWeight={isSel ? "800" : "600"}
              >
                {c.containerNo}
              </text>
            </g>
          );
        })}
      </svg>

      {/* Top-Right Architectural Pill */}
      <div className="absolute top-3 right-3 flex items-center gap-2 rounded-full bg-white/95 border border-[#DCD9CE] px-3 py-1 text-[10px] font-bold uppercase tracking-[0.12em] text-[#111418] shadow-xs">
        <span className="h-2 w-2 rounded-full bg-[#0E7C5B]" />
        50 km Port Radius · {targetNode.dist}
      </div>
    </div>
  );
}
