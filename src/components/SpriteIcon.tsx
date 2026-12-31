import React from 'react';
import { BLOCK_UVS, getBlockFaceCoord, getCachedTileDataURLs } from '../game/textures';
import { ItemId } from '../game/types';

interface SpriteIconProps {
  atlasUrl: string;
  col: number;
  row: number;
  size?: number;
  itemId?: ItemId;
}

/**
 * Renders crisp Minecraft-authentic icons:
 * - Cubic blocks render as isometric 3D cubes showing exact top, left & right faces with directional shading.
 * - Tools, items, flora, torches, and lily pads render as razor-sharp pixel-art sprites.
 */
export const SpriteIcon: React.FC<SpriteIconProps> = ({ atlasUrl, col, row, size = 36, itemId }) => {
  const tileMap = getCachedTileDataURLs();

  if (typeof itemId === 'number' && tileMap) {
    const cfg = BLOCK_UVS[itemId];
    if (cfg && !cfg.cross && !cfg.torch && !cfg.vines && !cfg.lily) {
      const [tc, tr] = getBlockFaceCoord(itemId, 'top');
      const [lc, lr] = getBlockFaceCoord(itemId, 'front');
      const [rc, rr] = getBlockFaceCoord(itemId, 'right');
      const topUrl = tileMap.get(`${tc},${tr}`);
      const leftUrl = tileMap.get(`${lc},${lr}`);
      const rightUrl = tileMap.get(`${rc},${rr}`);

      if (topUrl && leftUrl && rightUrl) {
        // Pre-skewed CSS isometric cube faces inside exact square bounds
        const faceSize = Math.round(size * 0.52);
        return (
          <span
            className="relative inline-block shrink-0 pointer-events-none select-none"
            style={{ width: size, height: size, filter: 'drop-shadow(0 2px 2px rgba(0,0,0,0.45))' }}
            aria-hidden="true"
          >
            {/* Top face */}
            <img
              src={topUrl}
              alt=""
              className="absolute pixelated"
              style={{
                width: faceSize,
                height: faceSize,
                left: '50%',
                top: '50%',
                transform: 'translate(-50%, -98%) scaleY(0.56) rotate(45deg)',
                filter: 'brightness(1.06)',
              }}
            />
            {/* Left face */}
            <img
              src={leftUrl}
              alt=""
              className="absolute pixelated"
              style={{
                width: faceSize,
                height: faceSize,
                left: '50%',
                top: '50%',
                transformOrigin: 'top right',
                transform: 'translate(-100%, -22%) skewY(28deg) scaleX(0.74)',
                filter: 'brightness(0.84)',
              }}
            />
            {/* Right face */}
            <img
              src={rightUrl}
              alt=""
              className="absolute pixelated"
              style={{
                width: faceSize,
                height: faceSize,
                left: '50%',
                top: '50%',
                transformOrigin: 'top left',
                transform: 'translate(0%, -22%) skewY(-28deg) scaleX(0.74)',
                filter: 'brightness(0.66)',
              }}
            />
          </span>
        );
      }
    }
  }

  const singleUrl = tileMap?.get(`${col},${row}`);
  if (singleUrl) {
    return (
      <img
        src={singleUrl}
        alt=""
        className="inline-block pixelated shrink-0 pointer-events-none select-none"
        style={{
          width: size,
          height: size,
          filter: 'drop-shadow(0 1px 1px rgba(0,0,0,0.6))',
        }}
        aria-hidden="true"
      />
    );
  }

  if (!atlasUrl) {
    return <span className="inline-block bg-stone-700/60 rounded" style={{ width: size, height: size }} />;
  }
  const sheetSize = size * 32;
  return (
    <span
      className="inline-block pixelated shrink-0"
      style={{
        width: size,
        height: size,
        backgroundImage: `url(${atlasUrl})`,
        backgroundPosition: `-${col * size}px -${row * size}px`,
        backgroundSize: `${sheetSize}px ${sheetSize}px`,
        filter: 'drop-shadow(0 1px 1px rgba(0,0,0,0.55))',
      }}
      aria-hidden="true"
    />
  );
};
