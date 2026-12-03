"use client";

import { useRef, useEffect, type MutableRefObject } from "react";
import type { PuzzleId } from "../../config/escapeConfig";
import { ROOM_BOUNDS, STATION_COORDS } from "./roomSceneBuilder";

export interface PlayerPose {
  x: number;
  z: number;
  yaw: number;
}

interface RoomMinimapProps {
  playerPoseRef: MutableRefObject<PlayerPose>;
  solvedIds: PuzzleId[];
  activePuzzleId: PuzzleId;
}

const ERA_COLORS = ["#7cd4ff", "#d0bcff", "#6ee7b7"] as const;

function toMapCoords(x: number, z: number): [number, number] {
  const mapX = 10 + ((x - ROOM_BOUNDS.minX) / (ROOM_BOUNDS.maxX - ROOM_BOUNDS.minX)) * 80;
  const mapY = 16 + ((z - ROOM_BOUNDS.minZ) / (ROOM_BOUNDS.maxZ - ROOM_BOUNDS.minZ)) * 68;
  return [mapX, mapY];
}

export default function RoomMinimap({
  playerPoseRef,
  solvedIds,
  activePuzzleId,
}: RoomMinimapProps) {
  const markerRef = useRef<SVGPolygonElement | null>(null);
  const frameId = useRef<number | null>(null);

  useEffect(() => {
    const updateMarker = () => {
      const { x, z, yaw } = playerPoseRef.current;
      const [mx, my] = toMapCoords(x, z);
      const headingDeg = (Math.atan2(Math.sin(yaw), -Math.cos(yaw)) * 180) / Math.PI;

      if (markerRef.current) {
        markerRef.current.setAttribute(
          "transform",
          `translate(${mx}, ${my}) rotate(${headingDeg})`,
        );
      }

      frameId.current = requestAnimationFrame(updateMarker);
    };

    frameId.current = requestAnimationFrame(updateMarker);

    return () => {
      if (frameId.current !== null) {
        cancelAnimationFrame(frameId.current);
      }
    };
  }, [playerPoseRef]);

  const [vaultX, vaultY] = toMapCoords(0, -6.8);

  return (
    <div className="pointer-events-none absolute top-3 left-3 z-10
                 border border-white/20 bg-[#05080f]/80 p-1.5 backdrop-blur"
    >
      <div className="whitespace-nowrap text-[8px] tracking-[0.22em] text-white/45">
        RADAR
      </div>
      <svg viewBox="0 0 100 94" className="h-[74px] w-[84px] sm:h-[86px] sm:w-[98px]">
        <rect
          x="10"
          y="16"
          width="80"
          height="68"
          fill="none"
          stroke="rgba(255,255,255,0.15)"
          strokeWidth="0.8"
        />

        <line x1="50" y1="16" x2="50" y2="84" stroke="rgba(255,255,255,0.08)" strokeWidth="0.5" />
        <line x1="10" y1="50" x2="90" y2="50" stroke="rgba(255,255,255,0.08)" strokeWidth="0.5" />

        {Object.entries(STATION_COORDS).map(([idStr, coord]) => {
          const id = Number(idStr) as PuzzleId;
          const [sx, sy] = toMapCoords(coord.x, coord.z);

          return (
            <g key={id}>
              <line
                x1={sx}
                y1={sy}
                x2={vaultX}
                y2={vaultY}
                stroke="rgba(255,255,255,0.08)"
                strokeWidth="0.4"
                strokeDasharray="1.5 1"
              />
              <circle
                cx={sx}
                cy={sy}
                r="2.8"
                fill={solvedIds.includes(id) ? "#6ee7b7" : ERA_COLORS[id - 1]}
                stroke="rgba(255,255,255,0.4)"
                strokeWidth={id === activePuzzleId ? 1.8 : 0.8}
                opacity={solvedIds.includes(id) ? 0.95 : 0.75}
              />
            </g>
          );
        })}

        <polygon
            points={`${vaultX},${vaultY - 4} ${vaultX + 4},${vaultY} ${vaultX},${vaultY + 4} ${vaultX - 4},${vaultY}`}
            fill="none"
            stroke="#6ee7b7"
            strokeWidth="1"
          />
        <polygon
          ref={markerRef}
          points="0,-5 3.6,3.5 0,1.5 -3.6,3.5"
          fill="#6ee7b7"
          strokeWidth="0.5"
          stroke="#6ee7b7"
        />
      </svg>
    </div>
  );
}