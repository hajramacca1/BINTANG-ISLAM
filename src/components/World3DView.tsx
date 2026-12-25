import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  ArrowLeft,
  BookOpen,
  Building2,
  Castle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Compass,
  Coins,
  Crown,
  Flower2,
  HeartHandshake,
  Lamp,
  Lock,
  Search,
  Shield,
  Sparkles,
  Sprout,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { PALACE_STYLE_ART, type PalaceStyleId } from '../game/assets';
import {
  STORY_CATEGORY_LABELS,
  WORLD_STORIES_200,
  type NpcRoleId,
  type StoryCategory,
  type WorldStory,
  type WorldStoryChoice,
} from '../game/stories100Data';
import {
  CITY_FACILITIES,
  DECOR_ITEMS,
  GARDEN_TIERS,
  NPC_PROFILES,
  PALACE_STAGES,
  PALACE_STYLES,
  SEED_CATALOG,
} from '../game/worldShopData';
import {
  canClaimCityLeader,
  getBerkahMultiplier,
  getNextStoryForNpc,
  getUnlockedPlotCount,
  LEADER_STORY_REQUIREMENT,
} from '../game/worldRules';
import {
  buildPlantMesh,
  buildStaticEnvironment,
  createPlayerAvatar,
  createWorldTextures,
  GARDEN_PLOT_LAYOUT,
  rebuildCityFacilitiesGroup,
  rebuildDecorGroup,
  rebuildPalaceGroup,
  WORLD_PLAYABLE_RADIUS,
  type StaticWorldRefs,
  type WorldTextures,
} from '../game/world3dBuilder';
import {
  playCorrectSound,
  playGentleWrongSound,
  playPahalaSpark,
  playTapSound,
  playVictoryFanfare,
} from '../game/sound';
import type { PlayerProgress } from '../game/types';

type ActiveModal =
  | null
  | { kind: 'story'; story: WorldStory; npcName: string }
  | { kind: 'catalog' }
  | { kind: 'shop'; tab: 'istana' | 'dekor' | 'kota' | 'pemimpin' | 'kebun' }
  | { kind: 'garden' };

interface World3DViewProps {
  progress: PlayerProgress;
  onBackToMap: () => void;
  onToggleMute: () => void;
  onCompleteStoryChoice: (params: {
    storyId: string;
    basePoints: number;
    tier: 'utama' | 'biasa' | 'keliru';
    isSedekah?: boolean;
    isIbadah?: boolean;
  }) => { earnedPoints: number; newMultiplier: number };
  onCollectOrb: () => void;
  onBuyPalace: () => { ok: boolean; reason?: string };
  onSetPalaceStyle: (styleId: PalaceStyleId) => void;
  onBuyDecor: (itemId: string) => { ok: boolean; reason?: string };
  onBuyCityFacility: (facilityId: string) => { ok: boolean; reason?: string };
  onClaimCityLeader: () => { ok: boolean; reason?: string };
  onBuyGarden: () => { ok: boolean; reason?: string };
  onPlantSeed: (plotIndex: number, seedId: string) => { ok: boolean; reason?: string };
  onSelectSeed: (seedId: string) => void;
  onHarvestGarden: () => { ok: boolean; harvestedPoints: number };
}

function detectSoftwareWebGL(): boolean {
  if (typeof document === 'undefined') return false;
  const probeCanvas = document.createElement('canvas');
  const gl =
    probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
  if (!gl) return true;
  let software = false;
  try {
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    if (ext) {
      const renderer = String(
        gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) || '',
      );
      software = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(
        renderer,
      );
    }
  } catch {
    software = false;
  } finally {
    gl.getExtension('WEBGL_lose_context')?.loseContext();
  }
  return software;
}

export function World3DView({
  progress,
  onBackToMap,
  onToggleMute,
  onCompleteStoryChoice,
  onCollectOrb,
  onBuyPalace,
  onSetPalaceStyle,
  onBuyDecor,
  onBuyCityFacility,
  onClaimCityLeader,
  onBuyGarden,
  onPlantSeed,
  onSelectSeed,
  onHarvestGarden,
}: World3DViewProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const worldStateRef = useRef(progress.world);
  const mutedRef = useRef(progress.muted);
  const callbacksRef = useRef({
    onCollectOrb,
    openNpc: (_id: NpcRoleId) => {},
    clickPlot: (_idx: number) => {},
  });

  const [webglError, setWebglError] = useState(false);
  const [modal, setModal] = useState<ActiveModal>(null);
  const [selectedChoice, setSelectedChoice] = useState<WorldStoryChoice | null>(null);
  const [lastEarned, setLastEarned] = useState<number>(0);
  const [lastNewMult, setLastNewMult] = useState<number | null>(null);
  const [dockOpen, setDockOpen] = useState(true);
  const [toast, setToast] = useState<string | null>(null);
  const [nearbyHint, setNearbyHint] = useState<
    | null
    | { kind: 'npc'; npcId: NpcRoleId; label: string }
    | { kind: 'plot'; plotIndex: number; label: string }
  >(null);

  // Catalog filter state
  const [catFilter, setCatFilter] = useState<'semua' | StoryCategory>('semua');
  const [onlyUnread, setOnlyUnread] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Keep refs fresh for Three.js loop without restarting WebGL
  const modalOpenRef = useRef(false);
  const sceneRefs = useRef<{
    refs: StaticWorldRefs;
    textures: WorldTextures;
    camera: THREE.PerspectiveCamera;
    controls: OrbitControls;
    avatarCrown: THREE.Group;
    playerPos: THREE.Vector3;
    moveTarget: THREE.Vector3 | null;
    resetCamera: () => void;
    holdDir: { x: number; z: number };
  } | null>(null);

  const w = progress.world;
  const berkahMult = getBerkahMultiplier(w.sedekahCount, w.ibadahCount);
  const unlockedPlots = getUnlockedPlotCount(w.gardenTier);
  const plantedCount = Object.keys(w.plantedPlots).length;
  const selectedSeed =
    SEED_CATALOG.find((s) => s.id === w.selectedSeedId) ?? SEED_CATALOG[0];

  const showToast = useCallback((message: string) => {
    setToast(message);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 2800);
    return () => window.clearTimeout(t);
  }, [toast]);

  useEffect(() => {
    worldStateRef.current = progress.world;
    mutedRef.current = progress.muted;
    modalOpenRef.current = modal !== null;
  }, [progress.world, progress.muted, modal]);

  const openNpcDialog = useCallback(
    (npcId: NpcRoleId) => {
      playTapSound(mutedRef.current);
      if (npcId === 'toko') {
        setModal({ kind: 'shop', tab: 'istana' });
        return;
      }
      const profile = NPC_PROFILES.find((n) => n.id === npcId);
      const story = getNextStoryForNpc(
        npcId,
        worldStateRef.current.completedStoryIds,
      );
      setSelectedChoice(null);
      setLastEarned(0);
      setLastNewMult(null);
      setModal({
        kind: 'story',
        story,
        npcName: profile?.name ?? 'Sahabat',
      });
    },
    [],
  );

  const handleQuickPlotClick = useCallback(
    (plotIndex: number) => {
      const ws = worldStateRef.current;
      const maxPlots = getUnlockedPlotCount(ws.gardenTier);
      if (plotIndex >= maxPlots) {
        playTapSound(mutedRef.current);
        setModal({ kind: 'shop', tab: 'kebun' });
        showToast('Perluas tanah kebun dulu di Toko agar petak ini terbuka!');
        return;
      }
      if (ws.plantedPlots[plotIndex]) {
        const res = onHarvestGarden();
        if (res.ok) {
          playPahalaSpark(mutedRef.current);
          showToast(`Panen berkah kebun! +${res.harvestedPoints} pahala!`);
        }
        return;
      }
      const seed = SEED_CATALOG.find((s) => s.id === ws.selectedSeedId) ?? SEED_CATALOG[0];
      const res = onPlantSeed(plotIndex, seed.id);
      if (res.ok) {
        playCorrectSound(mutedRef.current);
        showToast(`${seed.name} berhasil ditanam di petak #${plotIndex + 1}!`);
      } else {
        playGentleWrongSound(mutedRef.current);
        showToast(res.reason ?? 'Pahala belum cukup untuk menanam bibit.');
      }
    },
    [onHarvestGarden, onPlantSeed, showToast],
  );

  useEffect(() => {
    callbacksRef.current = {
      onCollectOrb,
      openNpc: openNpcDialog,
      clickPlot: handleQuickPlotClick,
    };
  }, [onCollectOrb, openNpcDialog, handleQuickPlotClick]);

  // Synchronize 3D Palace stage & architectural style whenever palaceLevel or palaceStyleId changes
  useEffect(() => {
    const s = sceneRefs.current;
    if (!s) return;
    rebuildPalaceGroup(s.refs.palaceRoot, w.palaceLevel, s.textures, w.palaceStyleId);
  }, [w.palaceLevel, w.palaceStyleId]);

  // Synchronize 3D decor items whenever ownedDecorIds changes
  const ownedDecorKey = w.ownedDecorIds.join(',');
  useEffect(() => {
    const s = sceneRefs.current;
    if (!s) return;
    rebuildDecorGroup(
      s.refs.decorRoot,
      s.refs.fountainDrops,
      w.ownedDecorIds,
      s.textures,
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ownedDecorKey]);

  // Synchronize 3D Market, Pool, Restaurant, Park, Clock Tower, Fortress, Soldiers & Vehicles
  const ownedCityKey = w.ownedCityIds.join(',');
  useEffect(() => {
    const s = sceneRefs.current;
    if (!s) return;
    rebuildCityFacilitiesGroup(
      s.refs.cityRoot,
      s.refs.cityDynamic,
      w.ownedCityIds,
      s.textures,
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ownedCityKey]);

  // Synchronize golden City Leader crown on player avatar
  useEffect(() => {
    const s = sceneRefs.current;
    if (!s) return;
    s.avatarCrown.visible = w.isCityLeader;
  }, [w.isCityLeader]);

  // Synchronize 20 garden plots & planted meshes
  const plantedKey = JSON.stringify(w.plantedPlots);
  useEffect(() => {
    const s = sceneRefs.current;
    if (!s) return;
    const maxPlots = getUnlockedPlotCount(w.gardenTier);
    for (let i = 0; i < 20; i++) {
      const overlay = s.refs.plotLockedOverlays[i];
      if (overlay) overlay.visible = i >= maxPlots;

      const container = s.refs.plotPlantContainers[i];
      if (!container) continue;
      while (container.children.length > 0) {
        container.remove(container.children[0]);
      }
      const seedId = w.plantedPlots[i];
      if (seedId) {
        container.add(buildPlantMesh(seedId));
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [w.gardenTier, plantedKey]);

  // Initialize Three.js scene ONCE
  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const isSoftwareGl = detectSoftwareWebGL();
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: isSoftwareGl ? 'low-power' : 'high-performance',
      });
    } catch {
      setWebglError(true);
      return;
    }

    const width = Math.max(1, mount.clientWidth);
    const height = Math.max(1, mount.clientHeight);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.88;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    mount.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x9bd2ee);
    scene.fog = new THREE.FogExp2(0xc7e6f2, 0.0072);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTarget = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    scene.environmentIntensity = 0.36;
    pmrem.dispose();

    // Warm sunlit key + cool sky bounce + soft hemisphere (balanced for rich vibrant storybook colors)
    const hemi = new THREE.HemisphereLight(0xb5e0ff, 0x4f7a38, 0.48);
    scene.add(hemi);

    const sun = new THREE.DirectionalLight(0xffe9b8, 1.55);
    sun.position.set(24, 34, -18);
    sun.castShadow = !isSoftwareGl;
    sun.shadow.mapSize.set(1024, 1024);
    sun.shadow.camera.near = 5;
    sun.shadow.camera.far = 90;
    const sc = 30;
    sun.shadow.camera.left = -sc;
    sun.shadow.camera.right = sc;
    sun.shadow.camera.top = sc;
    sun.shadow.camera.bottom = -sc;
    sun.shadow.bias = -0.0005;
    scene.add(sun);

    const fill = new THREE.DirectionalLight(0x9fd0f2, 0.34);
    fill.position.set(-22, 16, 20);
    scene.add(fill);

    // Camera framed on welcoming establishing vista showing sky horizon, Palace, Masjid, Shop, NPCs & Avatar
    const camera = new THREE.PerspectiveCamera(48, width / height, 0.3, 240);
    camera.position.set(0.5, 8.8, 22.8);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.08;
    controls.minDistance = 8;
    controls.maxDistance = 42;
    controls.minPolarAngle = 0.3;
    controls.maxPolarAngle = 1.32;
    controls.target.set(0, 2.2, -3.2);
    controls.update();

    const textures = createWorldTextures(renderer.capabilities.getMaxAnisotropy());
    const refs = buildStaticEnvironment(scene, textures);

    // Build initial palace (with selected style), decor, city facilities & garden plots
    const initW = worldStateRef.current;
    rebuildPalaceGroup(refs.palaceRoot, initW.palaceLevel, textures, initW.palaceStyleId);
    rebuildDecorGroup(refs.decorRoot, refs.fountainDrops, initW.ownedDecorIds, textures);
    rebuildCityFacilitiesGroup(refs.cityRoot, refs.cityDynamic, initW.ownedCityIds, textures);
    const initMaxPlots = getUnlockedPlotCount(initW.gardenTier);
    for (let i = 0; i < 20; i++) {
      if (refs.plotLockedOverlays[i]) refs.plotLockedOverlays[i].visible = i >= initMaxPlots;
      const seedId = initW.plantedPlots[i];
      if (seedId && refs.plotPlantContainers[i]) {
        refs.plotPlantContainers[i].add(buildPlantMesh(seedId));
      }
    }

    // Playable Muslim child hero avatar starting on central plaza looking toward Palace
    const avatar = createPlayerAvatar(textures.shadowDisc);
    avatar.crown.visible = initW.isCityLeader;
    const playerPos = new THREE.Vector3(0, 0, 8.2);
    avatar.root.position.copy(playerPos);
    avatar.root.rotation.y = Math.PI; // face palace (-Z)
    scene.add(avatar.root);

    // Subtle ground click-to-walk target ring
    const marker = new THREE.Mesh(
      new THREE.RingGeometry(0.32, 0.48, 20),
      new THREE.MeshBasicMaterial({
        color: 0xe9a320,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.85,
      }),
    );
    marker.rotation.x = -Math.PI / 2;
    marker.position.y = 0.09;
    marker.visible = false;
    scene.add(marker);

    let moveTarget: THREE.Vector3 | null = null;
    const holdDir = { x: 0, z: 0 };

    const resetCamera = () => {
      camera.position.set(playerPos.x + 0.5, 8.8, playerPos.z + 14.6);
      controls.target.set(playerPos.x, 2.2, playerPos.z - 11.4);
      controls.update();
    };

    sceneRefs.current = {
      refs,
      textures,
      camera,
      controls,
      avatarCrown: avatar.crown,
      playerPos,
      moveTarget,
      resetCamera,
      holdDir,
    };

    // Keyboard movement state
    const keys = new Set<string>();
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.tagName === 'SELECT'
      ) {
        return;
      }
      const k = e.key.toLowerCase();
      if (k === 'escape' && modalOpenRef.current) {
        setModal(null);
        return;
      }
      if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'w', 'a', 's', 'd'].includes(k)) {
        keys.add(k);
        moveTarget = null;
        marker.visible = false;
      }
      if (k === 'h' && !modalOpenRef.current) {
        setDockOpen((prev) => !prev);
      }
      if (k === 'e' && !modalOpenRef.current) {
        // Trigger nearest NPC or plot
        let bestNpc: { id: NpcRoleId; d: number } | null = null;
        for (const p of NPC_PROFILES) {
          const d = Math.hypot(playerPos.x - p.x, playerPos.z - p.z);
          if (d < 4.5 && (!bestNpc || d < bestNpc.d)) bestNpc = { id: p.id, d };
        }
        if (bestNpc) {
          callbacksRef.current.openNpc(bestNpc.id);
          return;
        }
        let bestPlot: { idx: number; d: number } | null = null;
        for (const pd of GARDEN_PLOT_LAYOUT) {
          const d = Math.hypot(playerPos.x - pd.x, playerPos.z - pd.z);
          if (d < 3.0 && (!bestPlot || d < bestPlot.d)) bestPlot = { idx: pd.index, d };
        }
        if (bestPlot) callbacksRef.current.clickPlot(bestPlot.idx);
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      keys.delete(e.key.toLowerCase());
    };
    const clearKeys = () => {
      keys.clear();
      holdDir.x = 0;
      holdDir.z = 0;
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', clearKeys);
    document.addEventListener('visibilitychange', clearKeys);

    // Raycast click interaction (distinguish click vs orbit drag)
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let downX = 0;
    let downY = 0;
    const onPointerDown = (e: PointerEvent) => {
      downX = e.clientX;
      downY = e.clientY;
    };
    const onPointerUp = (e: PointerEvent) => {
      if (modalOpenRef.current) return;
      if (Math.hypot(e.clientX - downX, e.clientY - downY) > 6) return;
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);

      const hits = raycaster.intersectObjects(scene.children, true);
      for (const hit of hits) {
        const ud = hit.object.userData;
        if (ud?.kind === 'npc' && ud.npcId) {
          callbacksRef.current.openNpc(ud.npcId as NpcRoleId);
          return;
        }
        if (ud?.kind === 'plot' && typeof ud.plotIndex === 'number') {
          callbacksRef.current.clickPlot(ud.plotIndex);
          return;
        }
        if (hit.object.name === 'TerrainGround') {
          const p = hit.point;
          const clampedDist = Math.hypot(p.x, p.z);
          if (clampedDist > WORLD_PLAYABLE_RADIUS) {
            const s = WORLD_PLAYABLE_RADIUS / clampedDist;
            p.x *= s;
            p.z *= s;
          }
          moveTarget = new THREE.Vector3(p.x, 0, p.z);
          marker.position.set(p.x, 0.09, p.z);
          marker.visible = true;
          return;
        }
      }
    };
    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);

    // ResizeObserver for crisp layout transitions
    const ro = new ResizeObserver(() => {
      if (!mount) return;
      const wNew = Math.max(1, mount.clientWidth);
      const hNew = Math.max(1, mount.clientHeight);
      camera.aspect = wNew / hNew;
      camera.updateProjectionMatrix();
      renderer.setSize(wNew, hNew);
    });
    ro.observe(mount);

    // Scratch vectors allocated once outside loop
    const forwardVec = new THREE.Vector3();
    const rightVec = new THREE.Vector3();
    const moveVec = new THREE.Vector3();
    const upAxis = new THREE.Vector3(0, 1, 0);

    let disposed = false;
    let rafId = 0;
    let syncTimer = 0;
    let lastTime = performance.now();
    let elapsed = 0;
    let walkPhase = 0;
    let lastHintKey = '';

    // Helper for software WebGL fence sync pacing
    const gl = renderer.getContext() as WebGL2RenderingContext;
    const afterDraw = (next: () => void) => {
      if (!isSoftwareGl) {
        rafId = requestAnimationFrame(next);
        return;
      }
      const fence = typeof gl.fenceSync === 'function' ? gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0) : null;
      if (fence) {
        gl.flush();
        const poll = () => {
          if (disposed) {
            gl.deleteSync(fence);
            return;
          }
          const state = gl.getSyncParameter(fence, gl.SYNC_STATUS);
          if (state === gl.SIGNALED || state === gl.WAIT_FAILED) {
            gl.deleteSync(fence);
            syncTimer = window.setTimeout(() => {
              if (!disposed) next();
            }, 80);
          } else {
            syncTimer = window.setTimeout(poll, 24);
          }
        };
        poll();
      } else {
        syncTimer = window.setTimeout(() => {
          if (!disposed) next();
        }, 120);
      }
    };

    const tick = () => {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      elapsed += dt;

      // Compute camera-relative movement vector
      let inX = holdDir.x;
      let inZ = holdDir.z;
      if (!modalOpenRef.current) {
        if (keys.has('w') || keys.has('arrowup')) inZ += 1;
        if (keys.has('s') || keys.has('arrowdown')) inZ -= 1;
        if (keys.has('a') || keys.has('arrowleft')) inX -= 1;
        if (keys.has('d') || keys.has('arrowright')) inX += 1;
      }

      moveVec.set(0, 0, 0);
      if (inX !== 0 || inZ !== 0) {
        camera.getWorldDirection(forwardVec);
        forwardVec.y = 0;
        if (forwardVec.lengthSq() > 0.0001) forwardVec.normalize();
        rightVec.crossVectors(forwardVec, upAxis).normalize();
        moveVec.addScaledVector(forwardVec, inZ).addScaledVector(rightVec, inX);
        if (moveVec.lengthSq() > 1) moveVec.normalize();
      } else if (moveTarget && !modalOpenRef.current) {
        const dx = moveTarget.x - playerPos.x;
        const dz = moveTarget.z - playerPos.z;
        const dist = Math.hypot(dx, dz);
        if (dist > 0.35) {
          moveVec.set(dx / dist, 0, dz / dist);
        } else {
          moveTarget = null;
          marker.visible = false;
        }
      }

      const speed = 7.4;
      const moving = moveVec.lengthSq() > 0.01;
      if (moving) {
        const stepX = moveVec.x * speed * dt;
        const stepZ = moveVec.z * speed * dt;
        const nextX = playerPos.x + stepX;
        const nextZ = playerPos.z + stepZ;

        // Soft circular world bound & avoid stepping inside palace footprint
        const dist = Math.hypot(nextX, nextZ);
        const insidePalace = nextZ < -7.2 && nextZ > -14.8 && Math.abs(nextX) < 6.8;
        if (dist <= WORLD_PLAYABLE_RADIUS && !insidePalace) {
          const dx = nextX - playerPos.x;
          const dz = nextZ - playerPos.z;
          playerPos.x = nextX;
          playerPos.z = nextZ;
          // Follow camera smoothly while letting OrbitControls keep relative angle
          camera.position.x += dx;
          camera.position.z += dz;
          controls.target.x += dx;
          controls.target.z += dz;
        }
        const targetYaw = Math.atan2(moveVec.x, moveVec.z);
        let diff = targetYaw - avatar.root.rotation.y;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        avatar.root.rotation.y += diff * Math.min(1, dt * 10);

        walkPhase += dt * 12;
        avatar.legL.rotation.x = Math.sin(walkPhase) * 0.65;
        avatar.legR.rotation.x = -Math.sin(walkPhase) * 0.65;
        avatar.armL.rotation.x = -Math.sin(walkPhase) * 0.55;
        avatar.armR.rotation.x = Math.sin(walkPhase) * 0.55;
        avatar.body.position.y = Math.abs(Math.sin(walkPhase)) * 0.08;
      } else {
        avatar.legL.rotation.x *= 0.85;
        avatar.legR.rotation.x *= 0.85;
        avatar.armL.rotation.x *= 0.85;
        avatar.armR.rotation.x *= 0.85;
        avatar.body.position.y = Math.sin(elapsed * 2.4) * 0.025;
      }
      avatar.root.position.set(playerPos.x, 0, playerPos.z);

      // Animate floating beacon rings above NPCs
      for (let i = 0; i < refs.beaconRings.length; i++) {
        const ring = refs.beaconRings[i];
        ring.rotation.z = elapsed * 1.4 + i;
        ring.scale.setScalar(1 + Math.sin(elapsed * 2.8 + i) * 0.08);
      }

      // Animate water ripple shift
      refs.waterMesh.position.y = 0.01 + Math.sin(elapsed * 1.8) * 0.018;

      // Animate fountain water droplets if owned
      for (const drop of refs.fountainDrops.children) {
        const { angle, phase } = drop.userData as { angle: number; phase: number };
        const t = (elapsed * 1.2 + phase) % 1;
        const r = 0.15 + t * 1.45;
        const y = Math.sin(t * Math.PI) * 1.1 - t * 0.9;
        drop.position.set(Math.cos(angle) * r, y, Math.sin(angle) * r);
      }

      // Animate city vehicles, patrolling guards, helicopter & airplane
      const cd = refs.cityDynamic;
      for (const car of cd.cars) {
        const a = car.angle + elapsed * car.speed;
        car.group.position.set(Math.cos(a) * car.radius, 0, Math.sin(a) * car.radius);
        car.group.rotation.y = -a;
      }
      for (const g of cd.guards) {
        const offset = Math.sin(elapsed * 0.9 + g.phase) * g.amp;
        g.group.position.x = g.baseX + (g.axis === 'x' ? offset : 0);
        g.group.position.z = g.baseZ + (g.axis === 'z' ? offset : 0);
        g.group.position.y = Math.abs(Math.sin(elapsed * 4 + g.phase)) * 0.04;
      }
      if (cd.helicopter) {
        const ha = elapsed * 0.36;
        const hx = Math.cos(ha) * 15.5;
        const hz = Math.sin(ha) * 13.5;
        cd.helicopter.position.set(hx, 13.5 + Math.sin(elapsed * 2.2) * 0.45, hz);
        cd.helicopter.rotation.y = -ha;
        if (cd.helicopterRotor) cd.helicopterRotor.rotation.y = elapsed * 18;
        if (cd.helicopterTailRotor) cd.helicopterTailRotor.rotation.x = elapsed * 22;
      }
      if (cd.airplane) {
        const pa = -elapsed * 0.28 - 0.85;
        cd.airplane.position.set(
          Math.cos(pa) * 21.5,
          17.2 + Math.sin(elapsed * 0.9) * 0.55,
          Math.sin(pa) * 18.5,
        );
        cd.airplane.rotation.y = -pa + Math.PI;
        cd.airplane.rotation.z = -0.14;
      }

      // Animate & collect floating golden Pahala orbs
      for (const orb of refs.collectibleOrbs) {
        if (!orb.userData.active) {
          if (elapsed - orb.userData.collectedAt > 25) {
            orb.userData.active = true;
            orb.visible = true;
          }
          continue;
        }
        orb.rotation.y = elapsed * 1.8;
        orb.position.y = (orb.userData.baseY as number) + Math.sin(elapsed * 2.6 + orb.position.x) * 0.18;
        const d = Math.hypot(playerPos.x - orb.position.x, playerPos.z - orb.position.z);
        if (d < 1.55) {
          orb.userData.active = false;
          orb.userData.collectedAt = elapsed;
          orb.visible = false;
          playPahalaSpark(mutedRef.current);
          callbacksRef.current.onCollectOrb();
        }
      }

      // Check proximity hint (only calls setState when changed)
      let nextHint:
        | null
        | { kind: 'npc'; npcId: NpcRoleId; label: string }
        | { kind: 'plot'; plotIndex: number; label: string } = null;
      let bestNpcDist = 4.2;
      for (const p of NPC_PROFILES) {
        const d = Math.hypot(playerPos.x - p.x, playerPos.z - p.z);
        if (d < bestNpcDist) {
          bestNpcDist = d;
          nextHint = {
            kind: 'npc',
            npcId: p.id,
            label: p.id === 'toko' ? `Buka Toko ${p.name}` : `Bicara dengan ${p.name}`,
          };
        }
      }
      if (!nextHint) {
        for (const pd of GARDEN_PLOT_LAYOUT) {
          const d = Math.hypot(playerPos.x - pd.x, playerPos.z - pd.z);
          if (d < 2.6) {
            const ws = worldStateRef.current;
            const unlocked = pd.index < getUnlockedPlotCount(ws.gardenTier);
            const occupied = Boolean(ws.plantedPlots[pd.index]);
            nextHint = {
              kind: 'plot',
              plotIndex: pd.index,
              label: !unlocked
                ? `Petak #${pd.index + 1} (Perluas Kebun)`
                : occupied
                  ? `Panen Petak #${pd.index + 1}`
                  : `Tanam di Petak #${pd.index + 1}`,
            };
            break;
          }
        }
      }
      const hintKey = nextHint ? `${nextHint.kind}:${nextHint.label}` : '';
      if (hintKey !== lastHintKey) {
        lastHintKey = hintKey;
        setNearbyHint(nextHint);
      }

      // Click marker pulse
      if (marker.visible) {
        marker.scale.setScalar(1 + Math.sin(elapsed * 6) * 0.14);
      }

      controls.update();
      renderer.render(scene, camera);
      afterDraw(tick);
    };

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }
    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      window.clearTimeout(syncTimer);
      ro.disconnect();
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', clearKeys);
      document.removeEventListener('visibilitychange', clearKeys);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      controls.dispose();
      envTarget.dispose();
      textures.all.forEach((t) => t.dispose());
      scene.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const m = obj as THREE.Mesh;
          m.geometry?.dispose();
          if (Array.isArray(m.material)) {
            m.material.forEach((mt) => mt.dispose());
          } else {
            m.material?.dispose();
          }
        }
      });
      renderer.dispose();
      if (renderer.domElement.parentNode === mount) {
        mount.removeChild(renderer.domElement);
      }
      sceneRefs.current = null;
    };
  }, []);

  // Filtered stories for the 200-story explorer modal
  const filteredStories = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return WORLD_STORIES_200.filter((st) => {
      if (catFilter !== 'semua' && st.category !== catFilter) return false;
      if (onlyUnread && w.completedStoryIds.includes(st.id)) return false;
      if (q && !st.title.toLowerCase().includes(q) && !st.situation.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [catFilter, onlyUnread, searchQuery, w.completedStoryIds]);

  const handleChooseStoryOption = (story: WorldStory, choice: WorldStoryChoice) => {
    if (selectedChoice) return;
    setSelectedChoice(choice);
    const res = onCompleteStoryChoice({
      storyId: story.id,
      basePoints: choice.points,
      tier: choice.tier,
      isSedekah: choice.isSedekah,
      isIbadah: choice.isIbadah,
    });
    setLastEarned(res.earnedPoints);
    if (res.newMultiplier > berkahMult) {
      setLastNewMult(res.newMultiplier);
    }
    if (choice.tier === 'utama') {
      playVictoryFanfare(progress.muted);
    } else if (choice.tier === 'biasa') {
      playCorrectSound(progress.muted);
    } else {
      playGentleWrongSound(progress.muted);
    }
  };

  const handleNextStory = (currentStory: WorldStory) => {
    playTapSound(progress.muted);
    const nextIdx =
      (WORLD_STORIES_200.findIndex((s) => s.id === currentStory.id) + 1) % WORLD_STORIES_200.length;
    const nextStory = WORLD_STORIES_200[nextIdx];
    const npc = NPC_PROFILES.find((n) => n.id === nextStory.npcId);
    setSelectedChoice(null);
    setLastEarned(0);
    setLastNewMult(null);
    setModal({ kind: 'story', story: nextStory, npcName: npc?.name ?? 'Sahabat' });
  };

  const handleOpenStoryByObj = (st: WorldStory) => {
    playTapSound(progress.muted);
    const npc = NPC_PROFILES.find((n) => n.id === st.npcId);
    setSelectedChoice(null);
    setLastEarned(0);
    setLastNewMult(null);
    setModal({ kind: 'story', story: st, npcName: npc?.name ?? 'Sahabat' });
  };

  const handleHoldMove = (dx: number, dz: number) => {
    if (sceneRefs.current) {
      sceneRefs.current.holdDir.x = dx;
      sceneRefs.current.holdDir.z = dz;
    }
  };

  const nextPalaceStage = PALACE_STAGES.find((p) => p.level === w.palaceLevel + 1);
  const currentPalaceStage = PALACE_STAGES.find((p) => p.level === w.palaceLevel) ?? PALACE_STAGES[0];
  const nextGardenTier = GARDEN_TIERS.find((g) => g.tier === w.gardenTier + 1);

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-[#d7edf5] select-none">
      {/* Full-viewport 3D canvas container */}
      <div
        ref={mountRef}
        className="absolute inset-0 h-full w-full"
        aria-label="Dunia 3D Kampung Kebaikan dan Istana Pahala"
      />

      {/* Graceful fallback if WebGL is unavailable */}
      {webglError && (
        <div className="absolute inset-0 z-20 flex items-center justify-center bg-[#faf6ee] p-6">
          <div className="max-w-md rounded-2xl border border-[#dfd3bd] bg-white p-6 text-center shadow-lg">
            <h2 className="font-display text-2xl font-bold text-[#172a3a]">
              Kampung Kebaikan & Istana Pahala
            </h2>
            <p className="mt-2 text-sm text-[#516170]">
              Tampilan 3D belum bisa dibuka di perangkat ini, tapi kamu tetap bisa memainkan semua 200 cerita kebaikan, membangun istana, pasar, dan menjadi Pemimpin Kota!
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-2">
              <button
                type="button"
                onClick={() => setModal({ kind: 'catalog' })}
                className="rounded-xl bg-[#0d7a67] px-4 py-2.5 text-sm font-semibold text-white cursor-pointer"
              >
                Buka 200 Cerita
              </button>
              <button
                type="button"
                onClick={() => setModal({ kind: 'shop', tab: 'istana' })}
                className="rounded-xl bg-[#c98216] px-4 py-2.5 text-sm font-semibold text-white cursor-pointer"
              >
                Toko Istana
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Top compact HUD bar (opaque warm parchment, zero backdrop-filter) */}
      <header className="relative z-10 flex items-center justify-between gap-2 border-b border-[#dfd3bd] bg-[#faf6ee]/95 px-3 py-2 sm:px-5">
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={() => {
              playTapSound(progress.muted);
              onBackToMap();
            }}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#dfd3bd] bg-white px-3 py-1.5 text-sm font-semibold text-[#172a3a] hover:bg-[#f1e9da] cursor-pointer whitespace-nowrap"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span className="hidden sm:inline">Peta Level</span>
          </button>

          <div className="hidden md:flex flex-col leading-tight pl-1">
            <span className="font-display text-sm font-bold text-[#172a3a]">
              Kampung Kebaikan 3D
            </span>
            <span className="text-[11px] font-medium text-[#516170]">
              {currentPalaceStage.name}
            </span>
          </div>
        </div>

        {/* Essential live counters */}
        <div className="flex items-center gap-2 sm:gap-3 text-xs sm:text-sm font-bold tabular-nums">
          <div className="inline-flex items-center gap-1.5 rounded-xl border border-[#e8c67e] bg-[#fbf1dc] px-2.5 py-1.5 text-[#8a5607]">
            <Coins className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span data-testid="spendable-pahala">{w.spendablePahala}</span>
            <span className="hidden sm:inline font-semibold text-[11px]">Pahala</span>
          </div>

          <div
            className="inline-flex items-center gap-1 rounded-xl border border-[#b4dfd5] bg-[#e2f3ef] px-2.5 py-1.5 text-[#0d7a67]"
            title="Rajin sedekah & ibadah memperbesar pengali pahala!"
          >
            <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{berkahMult.toFixed(berkahMult % 1 === 0 ? 1 : 2)}×</span>
            <span className="hidden sm:inline font-semibold text-[11px]">Berkah</span>
          </div>

          {w.isCityLeader && (
            <div
              className="hidden sm:inline-flex items-center gap-1 rounded-xl border border-[#e8c67e] bg-[#fff4cf] px-2.5 py-1.5 text-[#8a5607]"
              title="Kamu adalah Pemimpin Kota Kebaikan!"
            >
              <Crown className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span className="text-[11px] font-bold">Pemimpin</span>
            </div>
          )}

          <div className="hidden lg:inline-flex items-center gap-1.5 rounded-xl border border-[#dfd3bd] bg-white px-2.5 py-1.5 text-[#172a3a]">
            <BookOpen className="h-3.5 w-3.5 text-[#0d7a67]" aria-hidden="true" />
            <span data-testid="story-count">{w.completedStoryIds.length}/200</span>
          </div>

          <button
            type="button"
            onClick={onToggleMute}
            aria-label={progress.muted ? 'Nyalakan suara' : 'Bisukan suara'}
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#dfd3bd] bg-white text-[#172a3a] hover:bg-[#f1e9da] cursor-pointer"
          >
            {progress.muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          </button>
        </div>
      </header>

      {/* Brief floating toast feedback */}
      {toast && (
        <div className="pointer-events-none fixed left-1/2 top-16 z-30 -translate-x-1/2 rounded-xl border border-[#e8c67e] bg-[#fbf1dc] px-4 py-2 text-center text-sm font-semibold text-[#7a4b06] shadow-md max-w-[90vw]">
          {toast}
        </div>
      )}

      {/* Contextual proximity button when near NPC or plot */}
      {nearbyHint && !modal && (
        <div className="fixed bottom-24 left-1/2 z-10 -translate-x-1/2">
          <button
            type="button"
            onClick={() => {
              if (nearbyHint.kind === 'npc') {
                openNpcDialog(nearbyHint.npcId);
              } else {
                handleQuickPlotClick(nearbyHint.plotIndex);
              }
            }}
            className="inline-flex items-center gap-2 rounded-2xl border-2 border-[#0d7a67] bg-white px-5 py-2.5 font-display text-sm font-bold text-[#0d7a67] shadow-[0_3px_0_#095b4d] hover:bg-[#e2f3ef] cursor-pointer whitespace-nowrap"
          >
            <span>{nearbyHint.label}</span>
            <span className="rounded bg-[#e2f3ef] px-1.5 py-0.5 text-[11px] font-bold">E</span>
          </button>
        </div>
      )}

      {/* Compact mobile touch D-pad positioned cleanly above bottom dock */}
      {!modal && (
        <div className="fixed bottom-20 left-3 z-10 grid grid-cols-3 gap-1 md:hidden" aria-label="Kontrol gerak">
          <span />
          <button
            type="button"
            onPointerDown={() => handleHoldMove(0, 1)}
            onPointerUp={() => handleHoldMove(0, 0)}
            onPointerLeave={() => handleHoldMove(0, 0)}
            className="h-9 w-9 rounded-xl border border-[#dfd3bd] bg-[#faf6ee]/95 text-sm font-bold text-[#172a3a] shadow-sm"
            aria-label="Maju"
          >
            ▲
          </button>
          <span />
          <button
            type="button"
            onPointerDown={() => handleHoldMove(-1, 0)}
            onPointerUp={() => handleHoldMove(0, 0)}
            onPointerLeave={() => handleHoldMove(0, 0)}
            className="h-9 w-9 rounded-xl border border-[#dfd3bd] bg-[#faf6ee]/95 text-sm font-bold text-[#172a3a] shadow-sm"
            aria-label="Kiri"
          >
            ◀
          </button>
          <button
            type="button"
            onPointerDown={() => handleHoldMove(0, -1)}
            onPointerUp={() => handleHoldMove(0, 0)}
            onPointerLeave={() => handleHoldMove(0, 0)}
            className="h-9 w-9 rounded-xl border border-[#dfd3bd] bg-[#faf6ee]/95 text-sm font-bold text-[#172a3a] shadow-sm"
            aria-label="Mundur"
          >
            ▼
          </button>
          <button
            type="button"
            onPointerDown={() => handleHoldMove(1, 0)}
            onPointerUp={() => handleHoldMove(0, 0)}
            onPointerLeave={() => handleHoldMove(0, 0)}
            className="h-9 w-9 rounded-xl border border-[#dfd3bd] bg-[#faf6ee]/95 text-sm font-bold text-[#172a3a] shadow-sm"
            aria-label="Kanan"
          >
            ▶
          </button>
        </div>
      )}

      {/* Collapsible bottom dock (single compact row on both mobile and desktop) */}
      <div className="fixed bottom-2.5 inset-x-2 z-10 flex flex-col items-center gap-1 sm:inset-x-auto sm:bottom-3 sm:left-1/2 sm:-translate-x-1/2">
        <button
          type="button"
          onClick={() => setDockOpen((p) => !p)}
          className="hidden sm:inline-flex items-center gap-1 rounded-full border border-[#dfd3bd] bg-[#faf6ee]/95 px-3 py-0.5 text-[11px] font-semibold text-[#516170] hover:text-[#172a3a] cursor-pointer"
        >
          <span>{dockOpen ? 'Sembunyikan Menu (H)' : 'Buka Menu (H)'}</span>
          {dockOpen ? <ChevronDown className="h-3 w-3" /> : <ChevronUp className="h-3 w-3" />}
        </button>

        {dockOpen && (
          <nav
            className="flex w-full sm:w-auto items-center justify-between sm:justify-center gap-1.5 rounded-2xl border border-[#dfd3bd] bg-[#faf6ee]/96 p-1.5 shadow-[0_4px_12px_rgba(23,42,58,0.16)] sm:gap-2 sm:p-2"
            aria-label="Menu Dunia 3D"
          >
            <button
              type="button"
              onClick={() => {
                playTapSound(progress.muted);
                setModal({ kind: 'catalog' });
              }}
              className="inline-flex min-h-[42px] flex-1 sm:flex-none items-center justify-center gap-1.5 rounded-xl bg-[#0d7a67] px-2.5 sm:px-3.5 py-2 font-display text-xs sm:text-sm font-semibold text-white hover:bg-[#0b6a59] cursor-pointer whitespace-nowrap"
            >
              <HeartHandshake className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>200 Cerita</span>
            </button>

            <button
              type="button"
              onClick={() => {
                playTapSound(progress.muted);
                setModal({ kind: 'shop', tab: 'istana' });
              }}
              className="inline-flex min-h-[42px] flex-1 sm:flex-none items-center justify-center gap-1.5 rounded-xl bg-[#c98216] px-2.5 sm:px-3.5 py-2 font-display text-xs sm:text-sm font-semibold text-white hover:bg-[#b07111] cursor-pointer whitespace-nowrap"
            >
              <Castle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="sm:hidden">Toko</span>
              <span className="hidden sm:inline">Istana & Toko</span>
            </button>

            <button
              type="button"
              onClick={() => {
                playTapSound(progress.muted);
                setModal({ kind: 'garden' });
              }}
              className="inline-flex min-h-[42px] flex-1 sm:flex-none items-center justify-center gap-1.5 rounded-xl border border-[#0e7c5b]/40 bg-[#e4f4ee] px-2.5 sm:px-3 py-2 font-display text-xs sm:text-sm font-semibold text-[#0b6147] hover:bg-[#d2ece2] cursor-pointer whitespace-nowrap"
            >
              <Sprout className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="sm:hidden">{plantedCount}/{unlockedPlots}</span>
              <span className="hidden sm:inline">Kebun ({plantedCount}/{unlockedPlots})</span>
            </button>

            <button
              type="button"
              onClick={() => {
                const res = onHarvestGarden();
                if (res.ok) {
                  playPahalaSpark(progress.muted);
                  showToast(`Alhamdulillah! Panen kebun menghasilkan +${res.harvestedPoints} pahala!`);
                } else {
                  showToast('Belum ada tanaman. Tanam bibit dulu di kebun ya!');
                }
              }}
              className="hidden sm:inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[#dfd3bd] bg-white px-3 py-2 text-xs sm:text-sm font-semibold text-[#172a3a] hover:bg-[#f1e9da] cursor-pointer whitespace-nowrap"
            >
              <Flower2 className="h-4 w-4 text-[#c98216]" aria-hidden="true" />
              <span>Panen</span>
            </button>

            <button
              type="button"
              onClick={() => sceneRefs.current?.resetCamera()}
              title="Reset sudut kamera"
              className="inline-flex min-h-[42px] shrink-0 items-center justify-center rounded-xl border border-[#dfd3bd] bg-white px-2.5 py-2 text-[#172a3a] hover:bg-[#f1e9da] cursor-pointer"
              aria-label="Reset kamera"
            >
              <Compass className="h-4 w-4" aria-hidden="true" />
            </button>
          </nav>
        )}
      </div>

      {/* Subtle inline control hint on desktop */}
      {!modal && (
        <p className="pointer-events-none fixed right-4 top-16 z-10 hidden rounded-lg border border-[#dfd3bd] bg-[#faf6ee]/90 px-2.5 py-1 text-[11px] font-medium text-[#516170] lg:block">
          WASD/Panah jalan · Klik tanah/tokoh · Seret untuk putar kamera
        </p>
      )}

      {/* MODAL 1: NPC Story Dialog */}
      {modal?.kind === 'story' && (
        <div
          className="fixed inset-0 z-40 flex items-center justify-center bg-[#172a3a]/60 p-3 sm:p-5"
          role="dialog"
          aria-modal="true"
          aria-label={modal.story.title}
        >
          <div className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl border-2 border-[#dfd3bd] bg-[#faf6ee] shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#e6dcc9] bg-white px-5 py-3.5">
              <div>
                <p className="text-xs font-bold text-[#0d7a67]">
                  Cerita #{modal.story.number} · {STORY_CATEGORY_LABELS[modal.story.category]} · {modal.npcName}
                </p>
                <h2 className="font-display text-lg sm:text-xl font-bold text-[#172a3a]">
                  {modal.story.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setModal(null)}
                aria-label="Tutup cerita"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#dfd3bd] text-[#172a3a] hover:bg-[#f1e9da] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="overflow-y-auto p-5 space-y-4">
              <div className="rounded-2xl border border-[#e6dcc9] bg-white p-4">
                <div className="mb-1.5 flex items-center justify-between text-xs font-semibold">
                  <span className="text-[#516170]">Tantangan: {modal.story.difficulty}</span>
                  <span className="text-[#0d7a67]">
                    Bonus Berkah aktif: {berkahMult.toFixed(berkahMult % 1 === 0 ? 1 : 2)}×
                  </span>
                </div>
                <p className="text-sm sm:text-base leading-relaxed text-[#172a3a]">
                  {modal.story.situation}
                </p>
              </div>

              <div className="space-y-2.5">
                {modal.story.choices.map((ch, idx) => {
                  const letter = ['A', 'B', 'C'][idx] ?? String(idx + 1);
                  const isChosen = selectedChoice?.id === ch.id;
                  const disabled = Boolean(selectedChoice);
                  return (
                    <button
                      key={ch.id}
                      type="button"
                      disabled={disabled}
                      onClick={() => handleChooseStoryOption(modal.story, ch)}
                      className={`w-full rounded-2xl border-2 p-3.5 text-left transition-colors ${
                        isChosen
                          ? ch.tier === 'utama'
                            ? 'border-[#0d7a67] bg-[#e2f3ef]'
                            : ch.tier === 'biasa'
                              ? 'border-[#c98216] bg-[#fbf1dc]'
                              : 'border-[#c84b31] bg-[#fcebe7]'
                          : disabled
                            ? 'border-[#ebe3d4] bg-white/60 opacity-65'
                            : 'border-[#dfd3bd] bg-white hover:border-[#0d7a67] hover:bg-[#f6fbf9] cursor-pointer'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <span
                          className={`mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-bold ${
                            isChosen
                              ? ch.tier === 'utama'
                                ? 'bg-[#0d7a67] text-white'
                                : ch.tier === 'biasa'
                                  ? 'bg-[#c98216] text-white'
                                  : 'bg-[#c84b31] text-white'
                              : 'bg-[#efe7d8] text-[#172a3a]'
                          }`}
                        >
                          {letter}
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="font-display text-base font-bold text-[#172a3a]">
                            {ch.label}
                          </p>
                          <p className="mt-0.5 text-xs sm:text-sm text-[#516170]">
                            {ch.detail}
                          </p>
                          {selectedChoice && (ch.isSedekah || ch.isIbadah) && isChosen && (
                            <p className="mt-1.5 text-[11px] font-semibold text-[#0d7a67]">
                              {ch.isSedekah ? 'Termasuk Sedekah (+Berkah) ' : ''}
                              {ch.isIbadah ? 'Termasuk Ibadah (+Berkah)' : ''}
                            </p>
                          )}
                        </div>
                        {selectedChoice && isChosen && (
                          <span className="shrink-0 rounded-lg bg-[#fbf1dc] px-2 py-1 text-xs font-bold text-[#8a5607] tabular-nums">
                            {lastEarned > 0 ? `+${lastEarned} Pahala` : '0 Pahala'}
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>

              {selectedChoice && (
                <div className="rounded-2xl border border-[#b4dfd5] bg-white p-4 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-display text-lg font-bold text-[#0d7a67]">
                      {selectedChoice.feedbackTitle}
                    </h3>
                    <span className="rounded-lg bg-[#e2f3ef] px-2.5 py-1 text-sm font-bold text-[#0d7a67] tabular-nums">
                      +{lastEarned} Pahala!
                    </span>
                  </div>
                  <p className="text-sm text-[#172a3a]">{selectedChoice.feedbackBody}</p>
                  {lastNewMult && (
                    <p className="rounded-xl bg-[#fbf1dc] px-3 py-1.5 text-xs font-bold text-[#8a5607]">
                      Pengali Berkah naik menjadi {lastNewMult.toFixed(lastNewMult % 1 === 0 ? 1 : 2)}× karena kamu rajin bersedekah & beribadah!
                    </p>
                  )}
                  <p className="border-t border-[#efe7d8] pt-2 text-xs italic text-[#516170]">
                    Hikmah: {modal.story.hikmah}
                  </p>
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#e6dcc9] bg-white px-5 py-3">
              <button
                type="button"
                onClick={() => setModal({ kind: 'catalog' })}
                className="rounded-xl border border-[#dfd3bd] bg-white px-3.5 py-2 text-xs sm:text-sm font-semibold text-[#172a3a] hover:bg-[#f1e9da] cursor-pointer"
              >
                Lihat Daftar 200 Cerita
              </button>
              <button
                type="button"
                onClick={() => handleNextStory(modal.story)}
                className="rounded-xl bg-[#0d7a67] px-5 py-2 text-xs sm:text-sm font-bold text-white hover:bg-[#0b6a59] cursor-pointer"
              >
                Cerita Berikutnya →
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 2: Browser for ALL 200 Stories (points hidden until answered) */}
      {modal?.kind === 'catalog' && (
        <div
          className="fixed inset-0 z-40 flex items-center justify-center bg-[#172a3a]/60 p-3 sm:p-5"
          role="dialog"
          aria-modal="true"
          aria-label="Daftar 200 Cerita Kebaikan"
        >
          <div className="flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl border-2 border-[#dfd3bd] bg-[#faf6ee] shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#e6dcc9] bg-white px-5 py-3.5">
              <div>
                <h2 className="font-display text-xl font-bold text-[#172a3a]">
                  200 Cerita Kebaikan Sehari-hari
                </h2>
                <p className="text-xs font-medium text-[#516170] tabular-nums">
                  Selesai: {w.completedStoryIds.length}/200 cerita · Sedekah: {w.sedekahCount}× · Ibadah: {w.ibadahCount}× · Pengali Berkah: {berkahMult.toFixed(berkahMult % 1 === 0 ? 1 : 2)}×
                </p>
              </div>
              <button
                type="button"
                onClick={() => setModal(null)}
                aria-label="Tutup daftar cerita"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#dfd3bd] text-[#172a3a] hover:bg-[#f1e9da] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Search & filters */}
            <div className="space-y-2.5 border-b border-[#e6dcc9] bg-[#f5efe2] px-5 py-3">
              <div className="flex flex-wrap gap-2">
                <div className="relative flex-1 min-w-[200px]">
                  <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[#7b8894]" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Cari cerita (misal: pengemis, shalat, aurat, jujur)..."
                    className="w-full rounded-xl border border-[#dfd3bd] bg-white py-2 pl-9 pr-3 text-sm text-[#172a3a]"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => setOnlyUnread((u) => !u)}
                  className={`rounded-xl border px-3 py-2 text-xs font-semibold cursor-pointer ${
                    onlyUnread
                      ? 'border-[#0d7a67] bg-[#e2f3ef] text-[#0d7a67]'
                      : 'border-[#dfd3bd] bg-white text-[#516170]'
                  }`}
                >
                  {onlyUnread ? 'Menampilkan Belum Selesai' : 'Tampilkan Belum Selesai'}
                </button>
              </div>

              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => setCatFilter('semua')}
                  className={`rounded-lg px-2.5 py-1 text-xs font-semibold cursor-pointer ${
                    catFilter === 'semua'
                      ? 'bg-[#0d7a67] text-white'
                      : 'border border-[#dfd3bd] bg-white text-[#516170]'
                  }`}
                >
                  Semua ({WORLD_STORIES_200.length})
                </button>
                {(Object.keys(STORY_CATEGORY_LABELS) as StoryCategory[]).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCatFilter(cat)}
                    className={`rounded-lg px-2.5 py-1 text-xs font-semibold cursor-pointer ${
                      catFilter === cat
                        ? 'bg-[#0d7a67] text-white'
                        : 'border border-[#dfd3bd] bg-white text-[#516170]'
                    }`}
                  >
                    {STORY_CATEGORY_LABELS[cat]}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid flex-1 grid-cols-1 gap-2.5 overflow-y-auto p-5 sm:grid-cols-2 lg:grid-cols-3">
              {filteredStories.map((st) => {
                const done = w.completedStoryIds.includes(st.id);
                return (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => handleOpenStoryByObj(st)}
                    className={`flex flex-col justify-between rounded-2xl border p-3.5 text-left transition-colors cursor-pointer ${
                      done
                        ? 'border-[#b4dfd5] bg-[#eff8f6]'
                        : 'border-[#dfd3bd] bg-white hover:border-[#0d7a67]'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between text-[11px] font-bold">
                        <span className="text-[#516170]">#{st.number} · {st.difficulty}</span>
                        {done ? (
                          <span className="inline-flex items-center gap-0.5 text-[#0d7a67]">
                            <CheckCircle2 className="h-3.5 w-3.5" /> Selesai
                          </span>
                        ) : (
                          <span className="text-[#9e640b]">Buka Cerita →</span>
                        )}
                      </div>
                      <h3 className="mt-1 font-display text-sm font-bold leading-snug text-[#172a3a]">
                        {st.title}
                      </h3>
                    </div>
                    <p className="mt-2 text-[11px] font-medium text-[#516170]">
                      {STORY_CATEGORY_LABELS[st.category]}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* MODAL 3: Palace Styles, Lamps/Furniture, Market & City, Leader & Defense, Garden */}
      {modal?.kind === 'shop' && (
        <div
          className="fixed inset-0 z-40 flex items-center justify-center bg-[#172a3a]/60 p-3 sm:p-5"
          role="dialog"
          aria-modal="true"
          aria-label="Toko Bangun Istana, Pasar, dan Kota"
        >
          <div className="flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl border-2 border-[#dfd3bd] bg-[#faf6ee] shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#e6dcc9] bg-white px-5 py-3.5">
              <div>
                <h2 className="font-display text-xl font-bold text-[#172a3a]">
                  Toko Istana, Pasar, Kota & Pertahanan
                </h2>
                <p className="text-xs font-semibold text-[#8a5607] tabular-nums">
                  Saldo Pahalamu: {w.spendablePahala} Pahala
                  {w.isCityLeader ? ' · Status: Pemimpin Kota' : ''}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setModal(null)}
                aria-label="Tutup toko"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#dfd3bd] text-[#172a3a] hover:bg-[#f1e9da] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Shop Tabs */}
            <div className="flex gap-1.5 overflow-x-auto border-b border-[#e6dcc9] bg-[#f5efe2] px-4 py-2.5 sm:px-5">
              {(
                [
                  { id: 'istana', label: 'Gaya & Istana', Icon: Castle },
                  { id: 'dekor', label: 'Lampu & Perabot', Icon: Lamp },
                  { id: 'kota', label: 'Pasar & Kota', Icon: Building2 },
                  { id: 'pemimpin', label: 'Pemimpin & Benteng', Icon: Shield },
                  { id: 'kebun', label: 'Tanah & Bibit', Icon: Sprout },
                ] as const
              ).map(({ id, label, Icon }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setModal({ kind: 'shop', tab: id })}
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl px-3 py-2 text-xs sm:text-sm font-bold cursor-pointer whitespace-nowrap ${
                    modal.tab === id
                      ? 'bg-[#0d7a67] text-white'
                      : 'border border-[#dfd3bd] bg-white text-[#172a3a]'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{label}</span>
                </button>
              ))}
            </div>

            <div className="overflow-y-auto p-5 space-y-4">
              {modal.tab === 'istana' && (
                <>
                  {/* 3 Visual Palace Architecture Choices */}
                  <div>
                    <h3 className="font-display text-base font-bold text-[#172a3a]">
                      Pilih Gaya Arsitektur Istanamu (3 Pilihan Gratis!)
                    </h3>
                    <p className="text-xs text-[#516170]">
                      Klik gambar istana favoritmu — bangunan 3D langsung berubah mengikuti gaya yang kamu pilih!
                    </p>
                    <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
                      {PALACE_STYLES.map((style) => {
                        const selected = w.palaceStyleId === style.id;
                        const art = PALACE_STYLE_ART[style.id];
                        return (
                          <button
                            key={style.id}
                            type="button"
                            onClick={() => {
                              playTapSound(progress.muted);
                              onSetPalaceStyle(style.id);
                              showToast(`Gaya istana diganti ke ${style.name}!`);
                            }}
                            className={`group flex flex-col overflow-hidden rounded-2xl border-2 text-left transition-all cursor-pointer ${
                              selected
                                ? 'border-[#0d7a67] bg-[#e2f3ef] shadow-md'
                                : 'border-[#dfd3bd] bg-white hover:border-[#0d7a67]'
                            }`}
                          >
                            <div className="relative h-32 w-full overflow-hidden bg-[#efe7d8]">
                              <img
                                src={art.src}
                                alt={art.alt}
                                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                              />
                              {selected && (
                                <span className="absolute right-2 top-2 inline-flex items-center gap-1 rounded-lg bg-[#0d7a67] px-2 py-0.5 text-[11px] font-bold text-white shadow">
                                  <CheckCircle2 className="h-3.5 w-3.5" /> Dipilih
                                </span>
                              )}
                            </div>
                            <div className="p-3">
                              <p className="text-[11px] font-semibold" style={{ color: style.accentHex }}>
                                {style.origin}
                              </p>
                              <h4 className="font-display text-sm font-bold text-[#172a3a]">
                                {style.name}
                              </h4>
                              <p className="mt-1 text-[11px] leading-snug text-[#516170]">
                                {style.description}
                              </p>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="rounded-2xl border border-[#e8c67e] bg-[#fbf1dc] p-4">
                    <p className="text-xs font-bold text-[#8a5607]">
                      Istana Saat Ini (Tahap {w.palaceLevel + 1}/5)
                    </p>
                    <h3 className="font-display text-xl font-bold text-[#172a3a]">
                      {currentPalaceStage.name}
                    </h3>
                    <p className="mt-1 text-sm text-[#516170]">
                      {currentPalaceStage.description}
                    </p>
                  </div>

                  {PALACE_STAGES.map((st) => {
                    const built = st.level <= w.palaceLevel;
                    const isNext = nextPalaceStage?.level === st.level;
                    return (
                      <div
                        key={st.level}
                        className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border p-4 ${
                          built ? 'border-[#b4dfd5] bg-[#eff8f6]' : 'border-[#dfd3bd] bg-white'
                        }`}
                      >
                        <div>
                          <p className="font-display text-base font-bold text-[#172a3a]">
                            Tahap {st.level + 1}: {st.name}
                          </p>
                          <p className="text-xs sm:text-sm text-[#516170]">{st.description}</p>
                        </div>
                        {built ? (
                          <span className="inline-flex items-center gap-1 rounded-xl bg-[#e2f3ef] px-3 py-1.5 text-xs font-bold text-[#0d7a67] shrink-0">
                            <CheckCircle2 className="h-4 w-4" /> Sudah Dibangun
                          </span>
                        ) : isNext ? (
                          <button
                            type="button"
                            onClick={() => {
                              const res = onBuyPalace();
                              if (res.ok) {
                                playVictoryFanfare(progress.muted);
                                showToast(`MasyaAllah! Berhasil membangun ${st.name}!`);
                              } else {
                                playGentleWrongSound(progress.muted);
                                showToast(res.reason ?? 'Pahala belum cukup.');
                              }
                            }}
                            className="shrink-0 rounded-xl bg-[#c98216] px-4 py-2 text-xs sm:text-sm font-bold text-white hover:bg-[#b07111] cursor-pointer tabular-nums"
                          >
                            Bangun · {st.cost} Pahala
                          </button>
                        ) : (
                          <span className="shrink-0 text-xs font-semibold text-[#7b8894] tabular-nums">
                            {st.cost} Pahala (bangun tahap sebelumnya)
                          </span>
                        )}
                      </div>
                    );
                  })}
                </>
              )}

              {modal.tab === 'kota' && (
                <div className="space-y-3">
                  <p className="text-sm text-[#516170]">
                    Hidupkan kampungmu dengan kompleks pasar, pertokoan, kolam renang modern, restoran halal, alun-alun bermain, dan menara jam!
                  </p>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {CITY_FACILITIES.filter((f) => f.group === 'kota').map((fac) => {
                      const owned = w.ownedCityIds.includes(fac.id);
                      return (
                        <div
                          key={fac.id}
                          className={`flex flex-col justify-between rounded-2xl border p-4 ${
                            owned ? 'border-[#b4dfd5] bg-[#eff8f6]' : 'border-[#dfd3bd] bg-white'
                          }`}
                        >
                          <div>
                            <div className="flex items-center justify-between text-[11px] font-bold uppercase text-[#7b8894]">
                              <span>Fasilitas Kota</span>
                              <span
                                className="h-3 w-3 rounded-full"
                                style={{ backgroundColor: fac.accentHex }}
                              />
                            </div>
                            <h3 className="mt-1 font-display text-base font-bold text-[#172a3a]">
                              {fac.name}
                            </h3>
                            <p className="mt-1 text-xs text-[#516170]">{fac.description}</p>
                          </div>
                          <div className="mt-3">
                            {owned ? (
                              <span className="inline-flex items-center gap-1 text-xs font-bold text-[#0d7a67]">
                                <CheckCircle2 className="h-4 w-4" /> Sudah Berdiri di Kota 3D
                              </span>
                            ) : (
                              <button
                                type="button"
                                onClick={() => {
                                  const res = onBuyCityFacility(fac.id);
                                  if (res.ok) {
                                    playVictoryFanfare(progress.muted);
                                    showToast(`Alhamdulillah! ${fac.name} kini hadir di kotamu!`);
                                  } else {
                                    playGentleWrongSound(progress.muted);
                                    showToast(res.reason ?? 'Pahala belum cukup.');
                                  }
                                }}
                                className="w-full rounded-xl bg-[#0d7a67] px-3 py-2 text-xs font-bold text-white hover:bg-[#0b6a59] cursor-pointer tabular-nums"
                              >
                                Bangun · {fac.cost} Pahala
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {modal.tab === 'pemimpin' && (
                <div className="space-y-4">
                  <div
                    className={`rounded-2xl border-2 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                      w.isCityLeader
                        ? 'border-[#e8c67e] bg-[#fff4cf]'
                        : canClaimCityLeader(w)
                          ? 'border-[#0d7a67] bg-[#e2f3ef]'
                          : 'border-[#dfd3bd] bg-white'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#c98216] text-white">
                        <Crown className="h-6 w-6" aria-hidden="true" />
                      </div>
                      <div>
                        <h3 className="font-display text-lg font-bold text-[#172a3a]">
                          {w.isCityLeader
                            ? 'Selamat! Kamu Pemimpin Kota Kebaikan'
                            : 'Menuju Pemimpin Kota Kebaikan'}
                        </h3>
                        <p className="text-xs sm:text-sm text-[#516170]">
                          {w.isCityLeader
                            ? 'Mahkota emas terpasang di kepalamu. Sekarang kamu bisa membangun benteng, prajurit, mobil, helikopter, dan pesawat!'
                            : `Syarat: selesaikan ${LEADER_STORY_REQUIREMENT} cerita (kini ${w.completedStoryIds.length}), atau Istana Tahap 3, atau 2 fasilitas kota (kini ${w.ownedCityIds.length}).`}
                        </p>
                      </div>
                    </div>
                    {!w.isCityLeader && (
                      <button
                        type="button"
                        onClick={() => {
                          const res = onClaimCityLeader();
                          if (res.ok) {
                            playVictoryFanfare(progress.muted);
                            showToast('MasyaAllah! Kamu resmi dilantik jadi Pemimpin Kota (+150 Pahala)!');
                          } else {
                            playGentleWrongSound(progress.muted);
                            showToast(res.reason ?? 'Syarat belum terpenuhi.');
                          }
                        }}
                        className={`shrink-0 rounded-xl px-4 py-2.5 text-xs sm:text-sm font-bold text-white cursor-pointer ${
                          canClaimCityLeader(w)
                            ? 'bg-[#c98216] hover:bg-[#b07111]'
                            : 'bg-[#94a0ab]'
                        }`}
                      >
                        Lantik Pemimpin!
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {CITY_FACILITIES.filter((f) => f.group === 'pertahanan').map((fac) => {
                      const owned = w.ownedCityIds.includes(fac.id);
                      const locked = Boolean(fac.requiresLeader && !w.isCityLeader);
                      return (
                        <div
                          key={fac.id}
                          className={`flex flex-col justify-between rounded-2xl border p-4 ${
                            owned
                              ? 'border-[#b4dfd5] bg-[#eff8f6]'
                              : locked
                                ? 'border-[#e6decf] bg-[#f5efe4] opacity-80'
                                : 'border-[#dfd3bd] bg-white'
                          }`}
                        >
                          <div>
                            <div className="flex items-center justify-between text-[11px] font-bold uppercase text-[#7b8894]">
                              <span>Keamanan & Kendaraan</span>
                              {locked ? (
                                <Lock className="h-3.5 w-3.5 text-[#8a7d69]" aria-hidden="true" />
                              ) : (
                                <span
                                  className="h-3 w-3 rounded-full"
                                  style={{ backgroundColor: fac.accentHex }}
                                />
                              )}
                            </div>
                            <h3 className="mt-1 font-display text-base font-bold text-[#172a3a]">
                              {fac.name}
                            </h3>
                            <p className="mt-1 text-xs text-[#516170]">{fac.description}</p>
                          </div>
                          <div className="mt-3">
                            {owned ? (
                              <span className="inline-flex items-center gap-1 text-xs font-bold text-[#0d7a67]">
                                <CheckCircle2 className="h-4 w-4" /> Aktif di Dunia 3D
                              </span>
                            ) : (
                              <button
                                type="button"
                                onClick={() => {
                                  const res = onBuyCityFacility(fac.id);
                                  if (res.ok) {
                                    playVictoryFanfare(progress.muted);
                                    showToast(`Luar biasa! ${fac.name} kini aktif menjaga kotamu!`);
                                  } else {
                                    playGentleWrongSound(progress.muted);
                                    showToast(res.reason ?? 'Belum bisa dibeli.');
                                  }
                                }}
                                className={`w-full rounded-xl px-3 py-2 text-xs font-bold text-white cursor-pointer tabular-nums ${
                                  locked
                                    ? 'bg-[#8d8473]'
                                    : 'bg-[#0d7a67] hover:bg-[#0b6a59]'
                                }`}
                              >
                                {locked ? 'Khusus Pemimpin Kota' : `Bangun · ${fac.cost} Pahala`}
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {modal.tab === 'dekor' && (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {DECOR_ITEMS.map((item) => {
                    const owned = w.ownedDecorIds.includes(item.id);
                    return (
                      <div
                        key={item.id}
                        className={`flex flex-col justify-between rounded-2xl border p-4 ${
                          owned ? 'border-[#b4dfd5] bg-[#eff8f6]' : 'border-[#dfd3bd] bg-white'
                        }`}
                      >
                        <div>
                          <div className="flex items-center justify-between text-[11px] font-bold uppercase text-[#7b8894]">
                            <span>{item.category}</span>
                            <span
                              className="h-3 w-3 rounded-full"
                              style={{ backgroundColor: item.accentHex }}
                            />
                          </div>
                          <h3 className="mt-1 font-display text-base font-bold text-[#172a3a]">
                            {item.name}
                          </h3>
                          <p className="mt-1 text-xs text-[#516170]">{item.description}</p>
                        </div>
                        <div className="mt-3">
                          {owned ? (
                            <span className="inline-flex items-center gap-1 text-xs font-bold text-[#0d7a67]">
                              <CheckCircle2 className="h-4 w-4" /> Terpasang di Halaman 3D
                            </span>
                          ) : (
                            <button
                              type="button"
                              onClick={() => {
                                const res = onBuyDecor(item.id);
                                if (res.ok) {
                                  playCorrectSound(progress.muted);
                                  showToast(`${item.name} kini terpasang indah di dunia 3D!`);
                                } else {
                                  playGentleWrongSound(progress.muted);
                                  showToast(res.reason ?? 'Pahala belum cukup.');
                                }
                              }}
                              className="w-full rounded-xl bg-[#0d7a67] px-3 py-2 text-xs font-bold text-white hover:bg-[#0b6a59] cursor-pointer tabular-nums"
                            >
                              Beli · {item.cost} Pahala
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {modal.tab === 'kebun' && (
                <div className="space-y-4">
                  <div className="rounded-2xl border border-[#b4dfd5] bg-[#eff8f6] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <p className="text-xs font-bold text-[#0d7a67]">
                        Lahan Kebun Saat Ini: {unlockedPlots} Petak
                      </p>
                      <p className="text-sm text-[#172a3a]">
                        {nextGardenTier
                          ? `Perluas ke ${nextGardenTier.name} seharga ${nextGardenTier.cost} pahala.`
                          : 'Alhamdulillah, tanah kebunmu sudah seluas maksimal (20 petak)!'}
                      </p>
                    </div>
                    {nextGardenTier && (
                      <button
                        type="button"
                        onClick={() => {
                          const res = onBuyGarden();
                          if (res.ok) {
                            playVictoryFanfare(progress.muted);
                            showToast(`Tanah kebun diperluas menjadi ${nextGardenTier.plots} petak!`);
                          } else {
                            playGentleWrongSound(progress.muted);
                            showToast(res.reason ?? 'Pahala belum cukup.');
                          }
                        }}
                        className="shrink-0 rounded-xl bg-[#0d7a67] px-4 py-2 text-xs sm:text-sm font-bold text-white hover:bg-[#0b6a59] cursor-pointer tabular-nums"
                      >
                        Beli Lahan · {nextGardenTier.cost}
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {SEED_CATALOG.map((s) => {
                      const active = w.selectedSeedId === s.id;
                      return (
                        <button
                          key={s.id}
                          type="button"
                          onClick={() => {
                            onSelectSeed(s.id);
                            showToast(`Bibit aktif: ${s.name}. Klik petak kebun untuk menanam!`);
                          }}
                          className={`rounded-2xl border-2 p-3.5 text-left cursor-pointer ${
                            active
                              ? 'border-[#0d7a67] bg-[#e2f3ef]'
                              : 'border-[#dfd3bd] bg-white hover:border-[#0d7a67]'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-display text-base font-bold text-[#172a3a]">
                              {s.name}
                            </span>
                            <span
                              className="h-4 w-4 rounded-full"
                              style={{ backgroundColor: s.colorHex }}
                            />
                          </div>
                          <p className="mt-0.5 text-xs text-[#516170]">{s.description}</p>
                          <p className="mt-2 text-xs font-bold text-[#8a5607] tabular-nums">
                            Tanam: {s.cost} Pahala · Panen: +{Math.round(s.harvestPoints * berkahMult)} Pahala
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* MODAL 4: Quick Garden Planting & Harvesting Manager */}
      {modal?.kind === 'garden' && (
        <div
          className="fixed inset-0 z-40 flex items-center justify-center bg-[#172a3a]/60 p-3 sm:p-5"
          role="dialog"
          aria-modal="true"
          aria-label="Kebun Kebaikan"
        >
          <div className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl border-2 border-[#dfd3bd] bg-[#faf6ee] shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#e6dcc9] bg-white px-5 py-3.5">
              <div>
                <h2 className="font-display text-xl font-bold text-[#172a3a]">
                  Kebun Kebaikan ({plantedCount}/{unlockedPlots} Terisi)
                </h2>
                <p className="text-xs font-medium text-[#516170] tabular-nums">
                  Bibit dipilih: <strong>{selectedSeed.name}</strong> ({selectedSeed.cost} Pahala) · Saldo: {w.spendablePahala}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setModal(null)}
                aria-label="Tutup kebun"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#dfd3bd] text-[#172a3a] hover:bg-[#f1e9da] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="overflow-y-auto p-5 space-y-4">
              {/* Seed selector row */}
              <div className="flex flex-wrap gap-1.5">
                {SEED_CATALOG.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => onSelectSeed(s.id)}
                    className={`rounded-xl border px-3 py-1.5 text-xs font-bold cursor-pointer ${
                      w.selectedSeedId === s.id
                        ? 'border-[#0d7a67] bg-[#0d7a67] text-white'
                        : 'border-[#dfd3bd] bg-white text-[#172a3a]'
                    }`}
                  >
                    {s.name} ({s.cost})
                  </button>
                ))}
              </div>

              {/* 20-plot visual grid matching 3D garden */}
              <div className="grid grid-cols-5 gap-2">
                {Array.from({ length: 20 }, (_, i) => {
                  const unlocked = i < unlockedPlots;
                  const plantedSeedId = w.plantedPlots[i];
                  const plantedSeed = SEED_CATALOG.find((s) => s.id === plantedSeedId);
                  return (
                    <button
                      key={i}
                      type="button"
                      onClick={() => handleQuickPlotClick(i)}
                      className={`flex h-16 flex-col items-center justify-center rounded-xl border text-center text-[10px] sm:text-xs font-bold transition-colors cursor-pointer p-1 ${
                        !unlocked
                          ? 'border-[#d6ccb8] bg-[#ebe4d7] text-[#8d8473]'
                          : plantedSeed
                            ? 'border-[#0d7a67] bg-[#e2f3ef] text-[#0d7a67]'
                            : 'border-[#a6835c] bg-[#f5ebdc] text-[#6e4a2e] hover:border-[#0d7a67]'
                      }`}
                    >
                      {!unlocked ? (
                        <span>Terkunci</span>
                      ) : plantedSeed ? (
                        <>
                          <span
                            className="h-3.5 w-3.5 rounded-full mb-0.5"
                            style={{ backgroundColor: plantedSeed.colorHex }}
                          />
                          <span className="truncate w-full">{plantedSeed.name.replace('Pohon ', '').replace('Bunga ', '')}</span>
                        </>
                      ) : (
                        <span>+ Petak {i + 1}</span>
                      )}
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#e6dcc9] pt-3">
                {nextGardenTier ? (
                  <button
                    type="button"
                    onClick={() => setModal({ kind: 'shop', tab: 'kebun' })}
                    className="rounded-xl border border-[#dfd3bd] bg-white px-3.5 py-2 text-xs font-bold text-[#172a3a] hover:bg-[#f1e9da] cursor-pointer"
                  >
                    Perluas Lahan ({nextGardenTier.plots} petak)
                  </button>
                ) : (
                  <span className="text-xs font-bold text-[#0d7a67]">
                    Semua 20 petak terbuka!
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => {
                    const res = onHarvestGarden();
                    if (res.ok) {
                      playPahalaSpark(progress.muted);
                      showToast(`Panen berkah kebun! +${res.harvestedPoints} pahala!`);
                    } else {
                      showToast('Tanam bibit dulu agar bisa dipanen.');
                    }
                  }}
                  className="rounded-xl bg-[#c98216] px-4 py-2 text-xs sm:text-sm font-bold text-white hover:bg-[#b07111] cursor-pointer"
                >
                  Panen Semua Tanaman
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
