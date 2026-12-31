import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { createPlayerRig, PlayerRig, syncPlayerRigEquipment } from '../game/playerModel';
import { HUDState, ITEM_MAP } from '../game/types';

interface PlayerPaperDollProps {
  hud: HUDState;
  atlasUrl: string;
}

/**
 * Live 3D rotatable character replica inside the inventory/crafting dialog.
 * Mirrors equipped armor, offhand shield, active held item, and HP/damage state in real time.
 */
export const PlayerPaperDoll: React.FC<PlayerPaperDollProps> = ({ hud, atlasUrl }) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const rigRef = useRef<PlayerRig | null>(null);
  const matsRef = useRef<{ opaque: THREE.MeshStandardMaterial; cutout: THREE.MeshStandardMaterial } | null>(null);
  const bodyMatsRef = useRef<THREE.MeshStandardMaterial[]>([]);
  const yawRef = useRef(0.32);
  const draggingRef = useRef(false);
  const lastXRef = useRef(0);
  const hudRef = useRef(hud);
  hudRef.current = hud;

  const [webglFailed, setWebglFailed] = useState(false);

  const hpRatio = Math.max(0, Math.min(1, hud.hp / Math.max(1, hud.maxHp)));
  const isHurt = hud.hp < hud.maxHp;
  const isCritical = hpRatio <= 0.4;
  const heldId = hud.toolbarSlots[hud.activeSlot] ?? null;
  const heldDef = heldId !== null ? ITEM_MAP.get(heldId) : null;
  const shieldDef = hud.equipment.offhand !== null ? ITEM_MAP.get(hud.equipment.offhand) : null;

  useEffect(() => {
    const host = containerRef.current;
    if (!host) return;

    let renderer: THREE.WebGLRenderer | null = null;
    let tex: THREE.Texture | null = null;
    let rafId = 0;

    try {
      const width = host.clientWidth || 220;
      const height = host.clientHeight || 168;
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' });
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(width, height);
      host.innerHTML = '';
      host.appendChild(renderer.domElement);

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(32, width / height, 0.1, 20);
      camera.position.set(0, 1.08, 3.65);
      camera.lookAt(0, 0.88, 0);

      const hemi = new THREE.HemisphereLight(0xdbeafe, 0x334155, 1.15);
      const key = new THREE.DirectionalLight(0xfff7e6, 1.25);
      key.position.set(2.4, 3.6, 3.2);
      const rim = new THREE.DirectionalLight(0x67e8f9, 0.45);
      rim.position.set(-2.2, 1.8, -2.5);
      scene.add(hemi, key, rim);

      // Subtle round wooden/stone pedestal under player boots
      const pedestal = new THREE.Mesh(
        new THREE.CylinderGeometry(0.62, 0.72, 0.09, 18),
        new THREE.MeshStandardMaterial({ color: 0x26382d, roughness: 0.88 })
      );
      pedestal.position.set(0, -0.045, 0);
      scene.add(pedestal);

      const loader = new THREE.TextureLoader();
      tex = loader.load(atlasUrl);
      tex.magFilter = THREE.NearestFilter;
      tex.minFilter = THREE.NearestFilter;
      tex.generateMipmaps = false;
      tex.colorSpace = THREE.SRGBColorSpace;

      const opaqueMat = new THREE.MeshStandardMaterial({
        map: tex,
        vertexColors: true,
        roughness: 0.82,
        metalness: 0.04,
      });
      const cutoutMat = new THREE.MeshStandardMaterial({
        map: tex,
        vertexColors: true,
        alphaTest: 0.42,
        side: THREE.DoubleSide,
        roughness: 0.85,
      });
      matsRef.current = { opaque: opaqueMat, cutout: cutoutMat };

      const rig = createPlayerRig();
      rigRef.current = rig;
      scene.add(rig.root);

      // Collect non-armor character body materials so we can tint red when hurt/low HP
      const bodyMats = new Set<THREE.MeshStandardMaterial>();
      rig.root.traverse((obj) => {
        if (obj instanceof THREE.Mesh && obj.material instanceof THREE.MeshStandardMaterial) {
          if (
            obj !== rig.helmetMesh &&
            obj !== rig.chestMesh &&
            obj !== rig.legOverlayL &&
            obj !== rig.legOverlayR &&
            obj !== rig.bootMeshL &&
            obj !== rig.bootMeshR
          ) {
            bodyMats.add(obj.material);
          }
        }
      });
      bodyMatsRef.current = Array.from(bodyMats);

      const initHud = hudRef.current;
      syncPlayerRigEquipment(rig, initHud.equipment, initHud.toolbarSlots[initHud.activeSlot] ?? null, matsRef.current);

      const startMs = performance.now();
      const renderLoop = () => {
        rafId = requestAnimationFrame(renderLoop);
        const t = (performance.now() - startMs) * 0.001;
        const cur = hudRef.current;
        const hpFrac = Math.max(0, Math.min(1, cur.hp / Math.max(1, cur.maxHp)));
        const dmgFrac = 1 - hpFrac;

        // Gentle idle breathing + optional drag rotation
        if (!draggingRef.current) {
          yawRef.current += 0.004;
        }
        rig.root.rotation.set(dmgFrac > 0.55 ? 0.14 : 0, yawRef.current, 0);
        rig.root.position.set(0, Math.sin(t * 2.2) * 0.015 - (dmgFrac > 0.55 ? 0.06 : 0), 0);
        rig.headGroup.rotation.set(Math.sin(t * 1.4) * 0.05 + (dmgFrac > 0.55 ? 0.12 : 0), Math.sin(t * 0.9) * 0.12, 0);
        rig.leftArmPivot.rotation.set(cur.equipment.offhand ? -0.42 : Math.sin(t * 2.2) * 0.05, 0, -0.08);
        rig.rightArmPivot.rotation.set(
          cur.toolbarSlots[cur.activeSlot] !== null ? -0.52 + Math.sin(t * 2.2) * 0.04 : Math.sin(t * 2.2 + Math.PI) * 0.05,
          0,
          0.08
        );
        rig.leftLegPivot.rotation.x = dmgFrac > 0.55 ? -0.14 : 0;
        rig.rightLegPivot.rotation.x = dmgFrac > 0.55 ? 0.1 : 0;

        // Live damage visual state: warm crimson emissive pulse scaling with missing HP
        const pulse = dmgFrac > 0 ? (0.45 + 0.55 * Math.abs(Math.sin(t * (dmgFrac > 0.5 ? 6.5 : 3.2)))) * Math.min(0.65, dmgFrac * 0.85) : 0;
        for (const m of bodyMatsRef.current) {
          m.emissive.setRGB(pulse * 0.95, 0, 0);
          m.emissiveIntensity = pulse;
        }

        renderer!.render(scene, camera);
      };
      renderLoop();
    } catch {
      setWebglFailed(true);
    }

    return () => {
      cancelAnimationFrame(rafId);
      if (rigRef.current) {
        rigRef.current.root.traverse((obj) => {
          if (obj instanceof THREE.Mesh) {
            obj.geometry.dispose();
          }
        });
        rigRef.current = null;
      }
      if (matsRef.current) {
        matsRef.current.opaque.dispose();
        matsRef.current.cutout.dispose();
        matsRef.current = null;
      }
      if (tex) tex.dispose();
      if (renderer) {
        renderer.dispose();
        if (renderer.domElement.parentNode === host) {
          host.removeChild(renderer.domElement);
        }
      }
    };
  }, [atlasUrl]);

  // Keep armor, shield, and right-hand held item strictly in sync with inventory changes
  useEffect(() => {
    if (!rigRef.current || !matsRef.current) return;
    syncPlayerRigEquipment(rigRef.current, hud.equipment, heldId, matsRef.current);
  }, [hud.equipment, heldId]);

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    draggingRef.current = true;
    lastXRef.current = e.clientX;
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    const dx = e.clientX - lastXRef.current;
    lastXRef.current = e.clientX;
    yawRef.current += dx * 0.015;
  };
  const onPointerUp = () => {
    draggingRef.current = false;
  };

  return (
    <div className="relative rounded-lg bg-[#0d1612] border border-emerald-500/35 overflow-hidden select-none">
      <div className="flex items-center justify-between px-2 py-1 border-b border-white/10 text-[10px]">
        <span className="font-bold text-emerald-300 uppercase tracking-wider">Mô phỏng nhân vật</span>
        <span
          className={`font-mono-num font-bold ${
            isCritical ? 'text-rose-400' : isHurt ? 'text-amber-300' : 'text-lime-300'
          }`}
        >
          HP {hud.hp}/{hud.maxHp}
        </span>
      </div>

      <div
        ref={containerRef}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        title="Kéo ngang để xoay 360°"
        className={`relative w-full h-[156px] cursor-grab active:cursor-grabbing flex items-center justify-center ${
          isCritical ? 'bg-[radial-gradient(circle_at_center,rgba(225,29,72,0.24),transparent_72%)]' : ''
        }`}
      >
        {webglFailed && (
          <div className="flex flex-col items-center gap-1 text-center px-2">
            <div className="w-9 h-9 rounded bg-[#efc29e] border-2 border-[#2f1e16] flex items-center justify-center text-xs font-bold text-[#2f1e16]">
              :)
            </div>
            <div className="w-12 h-11 rounded bg-[#1d6f82] border border-white/20 text-[9px] text-white flex items-center justify-center">
              Giáp {hud.armorPoints}
            </div>
          </div>
        )}
      </div>

      <div className="px-2 py-1 border-t border-white/10 bg-[#09110d] flex items-center justify-between gap-1 text-[10px]">
        <span className="text-slate-300 truncate max-w-[115px]" title={heldDef?.name ?? 'Tay không'}>
          Tay: <strong className="text-white">{heldDef ? heldDef.name : 'Trống'}</strong>
        </span>
        <span className="text-sky-300 truncate max-w-[95px]" title={shieldDef?.name ?? 'Không có khiên'}>
          {shieldDef ? `🛡 ${shieldDef.name}` : isHurt ? 'Đang mất máu' : 'Kéo để xoay'}
        </span>
      </div>
    </div>
  );
};
