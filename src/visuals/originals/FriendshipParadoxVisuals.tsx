import React, { useState } from "react";
import { motion } from "framer-motion";

interface PartyNode {
  id: number;
  x: number;
  y: number;
  neighbors: number[];
  label: string;
}

const PARTY_NODES: PartyNode[] = [
  { id: 0, x: 140, y: 78, neighbors: [1, 2, 3, 4, 5, 6, 7], label: "Hub" },
  { id: 1, x: 64, y: 38, neighbors: [0, 2], label: "A" },
  { id: 2, x: 52, y: 92, neighbors: [0, 1], label: "B" },
  { id: 3, x: 96, y: 130, neighbors: [0], label: "C" },
  { id: 4, x: 186, y: 130, neighbors: [0], label: "D" },
  { id: 5, x: 226, y: 92, neighbors: [0, 6], label: "E" },
  { id: 6, x: 214, y: 38, neighbors: [0, 5], label: "F" },
  { id: 7, x: 140, y: 20, neighbors: [0], label: "G" },
];

export const FriendshipHookVisual: React.FC = () => {
  return (
    <div className="relative w-full h-full flex flex-col items-center justify-between p-3.5 select-none">
      <svg viewBox="0 0 220 205" className="w-full flex-1 min-h-0 max-w-[235px]">
        {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
          const angle = (i * 45 * Math.PI) / 180;
          const x = 110 + Math.cos(angle) * 72;
          const y = 102 + Math.sin(angle) * 72;
          return (
            <g key={i}>
              <line x1="110" y1="102" x2={x} y2={y} stroke="rgba(68,207,203,0.4)" strokeWidth="1.5" />
              <motion.circle
                cx={x}
                cy={y}
                r="8.5"
                fill="#44CFCB"
                animate={{ scale: [1, 1.1, 1] }}
                transition={{ duration: 2.8, repeat: Infinity, delay: i * 0.25 }}
              />
              <text x={x} y={y + 3} textAnchor="middle" fill="#0C0B1A" fontSize="8.5" fontFamily="JetBrains Mono" fontWeight="700">
                1
              </text>
            </g>
          );
        })}
        <motion.circle
          cx="110"
          cy="102"
          r="15"
          fill="#E9A16B"
          animate={{ r: [14, 16.5, 14] }}
          transition={{ duration: 2.6, repeat: Infinity }}
        />
        <text x="110" y="106" textAnchor="middle" fill="#0C0B1A" fontSize="11" fontFamily="JetBrains Mono" fontWeight="700">8</text>
      </svg>
      <div className="text-[10px] font-mono text-center text-white/60">
        8 outer nodes have 1 friend · their only friend has 8
      </div>
    </div>
  );
};

export const FriendshipInteractiveNetwork: React.FC = () => {
  const [selectedId, setSelectedId] = useState<number>(3);
  const selected = PARTY_NODES[selectedId];
  const yourFriends = selected.neighbors.length;
  const friendsAvg =
    selected.neighbors.reduce((sum, nId) => sum + PARTY_NODES[nId].neighbors.length, 0) /
    selected.neighbors.length;

  return (
    <div className="w-full h-full flex flex-col justify-between p-4 select-none">
      <div className="flex items-center justify-between text-[11px] font-mono text-white/70">
        <span>CLICK ANY PERSON TO SAMPLE</span>
        <span className="text-symposium-amber">Node {selected.label}</span>
      </div>

      <svg viewBox="0 0 280 148" className="w-full flex-1">
        {PARTY_NODES.map((node) =>
          node.neighbors
            .filter((nId) => nId > node.id)
            .map((nId) => {
              const target = PARTY_NODES[nId];
              const isHighlighted =
                selectedId === node.id || selectedId === target.id;
              return (
                <line
                  key={`${node.id}-${nId}`}
                  x1={node.x}
                  y1={node.y}
                  x2={target.x}
                  y2={target.y}
                  stroke={isHighlighted ? "#E9A16B" : "rgba(255,255,255,0.18)"}
                  strokeWidth={isHighlighted ? 2.2 : 1.2}
                />
              );
            })
        )}

        {PARTY_NODES.map((node) => {
          const isSelected = node.id === selectedId;
          const isNeighbor = selected.neighbors.includes(node.id);
          return (
            <g
              key={node.id}
              onClick={() => setSelectedId(node.id)}
              className="cursor-pointer"
            >
              <circle
                cx={node.x}
                cy={node.y}
                r={node.id === 0 ? 15 : 11}
                fill={
                  isSelected
                    ? "#E9A16B"
                    : isNeighbor
                    ? "#44CFCB"
                    : "rgba(255,255,255,0.15)"
                }
                stroke={isSelected ? "#FFFFFF" : "rgba(255,255,255,0.25)"}
                strokeWidth={isSelected ? 2 : 1}
              />
              <text
                x={node.x}
                y={node.y + 3.5}
                textAnchor="middle"
                fill={isSelected || isNeighbor ? "#0C0B1A" : "#FFFFFF"}
                fontSize="9"
                fontFamily="JetBrains Mono"
                fontWeight="700"
              >
                {node.neighbors.length}
              </text>
            </g>
          );
        })}
      </svg>

      <div className="grid grid-cols-2 gap-2 text-center font-mono text-xs pt-1">
        <div className="rounded-md py-1.5 px-2 bg-white/5 border border-white/10">
          <span className="text-white/55 text-[10px] block">YOUR FRIENDS</span>
          <span className="text-symposium-amber font-bold">{yourFriends}</span>
        </div>
        <div className="rounded-md py-1.5 px-2 bg-white/5 border border-symposium-teal/30">
          <span className="text-white/55 text-[10px] block">FRIENDS&apos; AVG</span>
          <span className="text-symposium-teal font-bold">{friendsAvg.toFixed(1)}</span>
        </div>
      </div>
    </div>
  );
};

export const EarlyWarningOutbreakVisual: React.FC = () => {
  return (
    <div className="w-full h-full flex items-center justify-center p-4">
      <svg viewBox="0 0 280 150" className="w-full h-full">
        <line x1="28" y1="122" x2="260" y2="122" stroke="rgba(255,255,255,0.22)" />
        {/* Friend sensor curve (peaks earlier) */}
        <path
          d="M 30 120 C 70 116, 95 36, 130 36 C 165 36, 185 112, 240 120"
          fill="rgba(68,207,203,0.14)"
          stroke="#44CFCB"
          strokeWidth="2.5"
        />
        {/* Random sample curve (peaks 13 days later) */}
        <path
          d="M 55 120 C 110 118, 145 42, 180 42 C 215 42, 232 114, 258 120"
          fill="rgba(233,161,107,0.1)"
          stroke="#E9A16B"
          strokeWidth="2"
          strokeDasharray="4 4"
        />
        {/* 13-day lead time callout */}
        <line x1="130" y1="24" x2="180" y2="24" stroke="#FFFFFF" strokeWidth="1.5" />
        <text x="155" y="18" textAnchor="middle" fill="#44CFCB" fontSize="8.5" fontFamily="JetBrains Mono" fontWeight="600">
          +13 DAYS EARLY
        </text>
        <text x="95" y="138" fill="#44CFCB" fontSize="8" fontFamily="JetBrains Mono">Friends Sample</text>
        <text x="180" y="138" fill="#E9A16B" fontSize="8" fontFamily="JetBrains Mono">Random Sample</text>
      </svg>
    </div>
  );
};
