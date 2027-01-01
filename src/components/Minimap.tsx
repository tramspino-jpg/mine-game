import React, { useEffect, useRef, useState } from 'react';
import { getBiomeAt } from '../game/noise';
import { WAYPOINT_COLORS, WorldWaypoint } from '../game/settings';
import { BiomeType } from '../game/types';

interface MinimapProps {
  playerX: number;
  playerZ: number;
  homeX: number;
  homeZ: number;
  yaw: number;
  waypoints?: WorldWaypoint[];
  onAddWaypoint?: (name: string, x?: number, y?: number, z?: number, color?: string) => void;
  onRemoveWaypoint?: (id: string) => void;
}

const BIOME_COLORS: Record<BiomeType, string> = {
  plains: '#6ea84f',
  swamp: '#4d7c63',
  forest: '#3d7334',
  forest_sleep: '#c46a34',
  snow: '#dce9f2',
  desert: '#d9be6f',
  ocean: '#2a6f9e',
  volcanic: '#7a3326',
  river: '#49a8c9',
  sakura_glade: '#f4a2c8',
  jungle: '#2a7531',
  spruce_forest: '#3b6b59',
  deep_dark: '#0f3d47',
};

function getCardinalArrow(dx: number, dz: number): string {
  const angle = Math.atan2(dx, -dz) * (180 / Math.PI);
  if (angle >= -22.5 && angle < 22.5) return 'B';
  if (angle >= 22.5 && angle < 67.5) return 'ĐB';
  if (angle >= 67.5 && angle < 112.5) return 'Đ';
  if (angle >= 112.5 && angle < 157.5) return 'ĐN';
  if (angle >= -67.5 && angle < -22.5) return 'TB';
  if (angle >= -112.5 && angle < -67.5) return 'T';
  if (angle >= -157.5 && angle < -112.5) return 'TN';
  return 'N';
}

export const Minimap: React.FC<MinimapProps> = ({
  playerX,
  playerZ,
  homeX,
  homeZ,
  yaw,
  waypoints = [],
  onAddWaypoint,
  onRemoveWaypoint,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [expanded, setExpanded] = useState(false);
  const [wpName, setWpName] = useState('');
  const [wpColor, setWpColor] = useState(WAYPOINT_COLORS[0]);

  const mapSize = expanded ? 168 : 92;
  const radiusBlocks = expanded ? 84 : 46;
  const dxHome = homeX - playerX;
  const dzHome = homeZ - playerZ;
  const distHome = Math.round(Math.hypot(dxHome, dzHome));
  const dirLabel = distHome <= 3 ? 'Tại nhà' : `${distHome}m ${getCardinalArrow(dxHome, dzHome)}`;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const cells = 31;
    const cellPx = mapSize / cells;
    const half = Math.floor(cells / 2);
    const step = (radiusBlocks * 2) / cells;

    ctx.clearRect(0, 0, mapSize, mapSize);
    for (let ix = 0; ix < cells; ix++) {
      for (let iz = 0; iz < cells; iz++) {
        const wx = Math.floor(playerX + (ix - half) * step);
        const wz = Math.floor(playerZ + (iz - half) * step);
        const biome = getBiomeAt(wx, wz);
        ctx.fillStyle = BIOME_COLORS[biome];
        ctx.fillRect(ix * cellPx, iz * cellPx, Math.ceil(cellPx), Math.ceil(cellPx));
      }
    }

    ctx.strokeStyle = 'rgba(0,0,0,0.35)';
    ctx.lineWidth = 1;
    ctx.strokeRect(0.5, 0.5, mapSize - 1, mapSize - 1);

    const scale = mapSize / (radiusBlocks * 2);
    const pad = 7;

    // Home spawn pin
    const hx = Math.max(pad, Math.min(mapSize - pad, mapSize / 2 + dxHome * scale));
    const hz = Math.max(pad, Math.min(mapSize - pad, mapSize / 2 + dzHome * scale));
    ctx.fillStyle = '#0e1511';
    ctx.beginPath();
    ctx.arc(hx, hz, 5.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fbbf24';
    ctx.beginPath();
    ctx.arc(hx, hz, 3.6, 0, Math.PI * 2);
    ctx.fill();

    // Custom waypoints + red X death marker
    for (const wp of waypoints) {
      const wx = Math.max(pad, Math.min(mapSize - pad, mapSize / 2 + (wp.x - playerX) * scale));
      const wz = Math.max(pad, Math.min(mapSize - pad, mapSize / 2 + (wp.z - playerZ) * scale));
      if (wp.isDeath) {
        ctx.strokeStyle = '#0e1511';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(wx - 4, wz - 4);
        ctx.lineTo(wx + 4, wz + 4);
        ctx.moveTo(wx + 4, wz - 4);
        ctx.lineTo(wx - 4, wz + 4);
        ctx.stroke();

        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(wx - 4, wz - 4);
        ctx.lineTo(wx + 4, wz + 4);
        ctx.moveTo(wx + 4, wz - 4);
        ctx.lineTo(wx - 4, wz + 4);
        ctx.stroke();
      } else {
        ctx.fillStyle = '#0e1511';
        ctx.beginPath();
        ctx.moveTo(wx, wz - 5);
        ctx.lineTo(wx + 4.5, wz);
        ctx.lineTo(wx, wz + 5);
        ctx.lineTo(wx - 4.5, wz);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = wp.color || '#38bdf8';
        ctx.beginPath();
        ctx.moveTo(wx, wz - 3.3);
        ctx.lineTo(wx + 3, wz);
        ctx.lineTo(wx, wz + 3.3);
        ctx.lineTo(wx - 3, wz);
        ctx.closePath();
        ctx.fill();
      }
    }

    // Player facing arrow at center
    ctx.save();
    ctx.translate(mapSize / 2, mapSize / 2);
    ctx.rotate(-yaw);
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.moveTo(0, -6.5);
    ctx.lineTo(5, 5);
    ctx.lineTo(0, 2.5);
    ctx.lineTo(-5, 5);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.moveTo(0, -4.8);
    ctx.lineTo(3.4, 3.6);
    ctx.lineTo(0, 1.8);
    ctx.lineTo(-3.4, 3.6);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }, [playerX, playerZ, homeX, homeZ, yaw, mapSize, radiusBlocks, dxHome, dzHome, waypoints]);

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!expanded) {
      setExpanded(true);
      return;
    }
    if (!onAddWaypoint) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const rx = e.clientX - rect.left - mapSize / 2;
    const rz = e.clientY - rect.top - mapSize / 2;
    const scale = (radiusBlocks * 2) / mapSize;
    const wx = Math.round(playerX + rx * scale);
    const wz = Math.round(playerZ + rz * scale);
    onAddWaypoint(wpName.trim() || `Mốc ${waypoints.length + 1}`, wx, undefined, wz, wpColor);
    setWpName('');
  };

  return (
    <div className="pointer-events-auto flex flex-col items-end rounded-lg bg-[#0e1511]/88 border-2 border-[#2d3b32] p-1 shadow-[0_6px_18px_rgba(0,0,0,0.48)]">
      <div className="relative leading-none">
        <canvas
          ref={canvasRef}
          width={mapSize}
          height={mapSize}
          onClick={handleCanvasClick}
          title={expanded ? 'Bấm lên bản đồ để ghim mốc mới' : 'Bấm để phóng to bản đồ & thêm mốc'}
          className="rounded block pixelated cursor-pointer"
        />
        <span className="absolute top-0.5 left-1/2 -translate-x-1/2 text-[9px] font-bold text-white drop-shadow-[0_1px_2px_#000] pointer-events-none">
          B
        </span>
        <button
          type="button"
          tabIndex={-1}
          onClick={(e) => {
            e.currentTarget.blur();
            setExpanded((v) => !v);
          }}
          className="absolute bottom-1 right-1 px-1 py-0.5 rounded bg-black/70 text-[9px] font-semibold text-white hover:bg-emerald-700/80 cursor-pointer"
        >
          {expanded ? 'Thu' : '+'}
        </button>
      </div>

      <div className="mt-1 w-full px-1 flex items-center justify-between gap-1 text-[10px] font-mono-num text-amber-200 whitespace-nowrap">
        <span className="flex items-center gap-1">
          <span className="w-1.5 h-1.5 rounded-full bg-amber-400 inline-block" aria-hidden="true" />
          <span>{dirLabel}</span>
        </span>
        {waypoints.length > 0 && (
          <span className="text-sky-300">{waypoints.length} mốc</span>
        )}
      </div>

      {expanded && (
        <div className="mt-1.5 w-[168px] flex flex-col gap-1.5 border-t border-white/10 pt-1.5 text-[10px]">
          {onAddWaypoint && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                onAddWaypoint(wpName.trim() || `Mốc ${waypoints.length + 1}`, undefined, undefined, undefined, wpColor);
                setWpName('');
              }}
              className="flex flex-col gap-1"
            >
              <div className="flex gap-1">
                <input
                  type="text"
                  value={wpName}
                  onChange={(e) => setWpName(e.target.value)}
                  maxLength={20}
                  placeholder="Tên mốc..."
                  className="flex-1 min-w-0 px-1.5 py-0.5 rounded bg-[#090f0c] border border-white/15 text-white outline-none focus:border-sky-400"
                />
                <button
                  type="submit"
                  className="px-1.5 py-0.5 rounded bg-sky-600 hover:bg-sky-500 text-white font-bold cursor-pointer shrink-0"
                >
                  +
                </button>
              </div>
              <div className="flex items-center gap-1">
                {WAYPOINT_COLORS.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setWpColor(c)}
                    aria-label={`Chọn màu ${c}`}
                    className={`w-3.5 h-3.5 rounded-full cursor-pointer border ${wpColor === c ? 'border-white scale-110' : 'border-black/40'}`}
                    style={{ backgroundColor: c }}
                  />
                ))}
              </div>
            </form>
          )}
          {waypoints.length > 0 && (
            <div className="max-h-24 overflow-y-auto flex flex-col gap-0.5">
              {waypoints.map((wp) => {
                const dist = Math.round(Math.hypot(wp.x - playerX, wp.z - playerZ));
                return (
                  <div key={wp.id} className="flex items-center justify-between gap-1 bg-black/30 rounded px-1 py-0.5">
                    <span className="truncate flex items-center gap-1 text-slate-200">
                      <span
                        className="font-bold leading-none"
                        style={{ color: wp.isDeath ? '#ef4444' : wp.color }}
                      >
                        {wp.isDeath ? '✕' : '◆'}
                      </span>
                      <span className="truncate">{wp.name}</span>
                    </span>
                    <span className="flex items-center gap-1 shrink-0 font-mono-num text-slate-400">
                      <span>{dist}m</span>
                      {onRemoveWaypoint && (
                        <button
                          type="button"
                          onClick={() => onRemoveWaypoint(wp.id)}
                          aria-label={`Xóa mốc ${wp.name}`}
                          className="text-red-400 hover:text-red-200 font-bold cursor-pointer"
                        >
                          ×
                        </button>
                      )}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
