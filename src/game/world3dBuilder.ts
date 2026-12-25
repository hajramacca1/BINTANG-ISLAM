import * as THREE from 'three';
import { NPC_PROFILES, SEED_CATALOG } from './worldShopData';
import type { NpcRoleId } from './stories100Data';
import type { PalaceStyleId } from './assets';

export const PALACE_CENTER = { x: 0, z: -10.5 };
export const MASJID_CENTER = { x: -17.5, z: -14 };
export const SHOP_STALL_POS = { x: -6.8, z: 1.0 };
export const WORLD_PLAYABLE_RADIUS = 27.5;

export interface PlotWorldDef {
  index: number;
  x: number;
  z: number;
}

/** 20 tidy garden plots in 4 rows × 5 columns south of the courtyard */
export const GARDEN_PLOT_LAYOUT: PlotWorldDef[] = Array.from({ length: 20 }, (_, i) => {
  const col = i % 5;
  const row = Math.floor(i / 5);
  return {
    index: i,
    x: -7.2 + col * 3.6,
    z: 16.5 + row * 2.55,
  };
});

export interface WorldTextures {
  grass: THREE.CanvasTexture;
  stone: THREE.CanvasTexture;
  wood: THREE.CanvasTexture;
  soil: THREE.CanvasTexture;
  carpet: THREE.CanvasTexture;
  shadowDisc: THREE.CanvasTexture;
  all: THREE.Texture[];
}

export function groundHeightAt(x: number, z: number): number {
  const dist = Math.hypot(x, z);
  if (dist < 30) return 0;
  const t = Math.min(1, (dist - 30) / 36);
  const smooth = t * t * (3 - 2 * t);
  const wave =
    Math.sin(x * 0.08) * 1.9 +
    Math.cos(z * 0.075) * 1.7 +
    Math.sin((x + z) * 0.05) * 2.1;
  return smooth * (3.2 + wave);
}

function makeCanvas(size = 256): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  return [c, ctx];
}

function seededRand(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function createWorldTextures(maxAnisotropy: number): WorldTextures {
  const rng = seededRand(4219);
  const finalize = (
    canvas: HTMLCanvasElement,
    repeatX: number,
    repeatY: number,
    isColor = true,
  ) => {
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
    tex.anisotropy = Math.min(8, Math.max(1, maxAnisotropy));
    if (isColor) tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return tex;
  };

  // Grass meadow (rich lush sunlit storybook green)
  const [grassC, grassCtx] = makeCanvas(256);
  grassCtx.fillStyle = '#569442';
  grassCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 700; i++) {
    const x = rng() * 256;
    const y = rng() * 256;
    const r = 2 + rng() * 10;
    const tones = ['#498238', '#62a34a', '#6ca84e', '#3f7630', '#73b254'];
    grassCtx.fillStyle = tones[Math.floor(rng() * tones.length)];
    grassCtx.globalAlpha = 0.28 + rng() * 0.35;
    grassCtx.beginPath();
    grassCtx.arc(x, y, r, 0, Math.PI * 2);
    grassCtx.fill();
  }
  grassCtx.globalAlpha = 0.52;
  for (let i = 0; i < 360; i++) {
    const x = rng() * 256;
    const y = rng() * 256;
    grassCtx.fillStyle = rng() > 0.5 ? '#3a6b2d' : '#7ec25d';
    grassCtx.fillRect(x, y, 2, 6);
  }
  const grass = finalize(grassC, 22, 22);

  // Warm limestone courtyard tiles with golden diamond inlay
  const [stoneC, stoneCtx] = makeCanvas(256);
  stoneCtx.fillStyle = '#cfb791';
  stoneCtx.fillRect(0, 0, 256, 256);
  const tile = 64;
  for (let gx = 0; gx < 4; gx++) {
    for (let gy = 0; gy < 4; gy++) {
      const shade = (gx + gy) % 2 === 0 ? '#dcc6a1' : '#cab187';
      stoneCtx.fillStyle = shade;
      stoneCtx.fillRect(gx * tile + 2, gy * tile + 2, tile - 4, tile - 4);
      // subtle geometric diamond accent
      stoneCtx.strokeStyle = 'rgba(138, 98, 46, 0.38)';
      stoneCtx.lineWidth = 2;
      stoneCtx.beginPath();
      stoneCtx.moveTo(gx * tile + tile / 2, gy * tile + 8);
      stoneCtx.lineTo(gx * tile + tile - 8, gy * tile + tile / 2);
      stoneCtx.lineTo(gx * tile + tile / 2, gy * tile + tile - 8);
      stoneCtx.lineTo(gx * tile + 8, gy * tile + tile / 2);
      stoneCtx.closePath();
      stoneCtx.stroke();
    }
  }
  const stone = finalize(stoneC, 4, 4);

  // Wood planks
  const [woodC, woodCtx] = makeCanvas(256);
  woodCtx.fillStyle = '#9c6b3b';
  woodCtx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 32) {
    woodCtx.fillStyle = y % 64 === 0 ? '#a67442' : '#946233';
    woodCtx.fillRect(0, y, 256, 30);
    woodCtx.fillStyle = 'rgba(65,38,16,0.35)';
    woodCtx.fillRect(0, y + 30, 256, 2);
    for (let i = 0; i < 16; i++) {
      woodCtx.fillStyle = rng() > 0.5 ? 'rgba(220,175,120,0.12)' : 'rgba(60,35,14,0.12)';
      woodCtx.fillRect(0, y + rng() * 28, 256, 1.5);
    }
  }
  const wood = finalize(woodC, 2, 2);

  // Garden furrowed soil
  const [soilC, soilCtx] = makeCanvas(256);
  soilCtx.fillStyle = '#6f4b2c';
  soilCtx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 32) {
    soilCtx.fillStyle = '#5c3d22';
    soilCtx.fillRect(0, y + 10, 256, 12);
    soilCtx.fillStyle = '#7e5634';
    soilCtx.fillRect(0, y, 256, 10);
  }
  for (let i = 0; i < 220; i++) {
    soilCtx.fillStyle = rng() > 0.5 ? '#4e331c' : '#8b613d';
    soilCtx.fillRect(rng() * 256, rng() * 256, 4, 3);
  }
  const soil = finalize(soilC, 1, 1);

  // Crimson & gold geometric palace carpet
  const [carpC, carpCtx] = makeCanvas(256);
  carpCtx.fillStyle = '#a8342a';
  carpCtx.fillRect(0, 0, 256, 256);
  carpCtx.strokeStyle = '#e8b954';
  carpCtx.lineWidth = 10;
  carpCtx.strokeRect(10, 10, 236, 236);
  carpCtx.strokeStyle = '#0d7a67';
  carpCtx.lineWidth = 5;
  carpCtx.strokeRect(24, 24, 208, 208);
  carpCtx.fillStyle = '#e8b954';
  for (let cy = 64; cy <= 192; cy += 64) {
    carpCtx.beginPath();
    carpCtx.moveTo(128, cy - 22);
    carpCtx.lineTo(156, cy);
    carpCtx.lineTo(128, cy + 22);
    carpCtx.lineTo(100, cy);
    carpCtx.closePath();
    carpCtx.fill();
    carpCtx.fillStyle = '#0d7a67';
    carpCtx.beginPath();
    carpCtx.arc(128, cy, 8, 0, Math.PI * 2);
    carpCtx.fill();
    carpCtx.fillStyle = '#e8b954';
  }
  const carpet = finalize(carpC, 1, 3);

  // Soft radial contact shadow disc
  const [shC, shCtx] = makeCanvas(128);
  const grad = shCtx.createRadialGradient(64, 64, 6, 64, 64, 60);
  grad.addColorStop(0, 'rgba(20, 36, 40, 0.34)');
  grad.addColorStop(0.55, 'rgba(20, 36, 40, 0.14)');
  grad.addColorStop(1, 'rgba(20, 36, 40, 0)');
  shCtx.fillStyle = grad;
  shCtx.fillRect(0, 0, 128, 128);
  const shadowDisc = new THREE.CanvasTexture(shC);
  shadowDisc.needsUpdate = true;

  return {
    grass,
    stone,
    wood,
    soil,
    carpet,
    shadowDisc,
    all: [grass, stone, wood, soil, carpet, shadowDisc],
  };
}

function addShadowDisc(
  parent: THREE.Object3D,
  tex: THREE.Texture,
  radius: number,
  yOffset = 0.018,
  xOffset = 0,
  zOffset = 0,
) {
  const mat = new THREE.MeshBasicMaterial({
    map: tex,
    transparent: true,
    depthWrite: false,
    opacity: 0.56,
  });
  const disc = new THREE.Mesh(new THREE.CircleGeometry(radius, 20), mat);
  disc.rotation.x = -Math.PI / 2;
  disc.position.set(xOffset, yOffset, zOffset);
  disc.renderOrder = 1;
  parent.add(disc);
  return disc;
}

function enableShadows(obj: THREE.Object3D, cast = true, receive = true) {
  obj.traverse((child) => {
    if ((child as THREE.Mesh).isMesh) {
      const m = child as THREE.Mesh;
      m.castShadow = cast;
      m.receiveShadow = receive;
    }
  });
}

function createCrescentFinial(color = 0xe9a320, scale = 1): THREE.Group {
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({
    color,
    roughness: 0.22,
    metalness: 0.78,
    emissive: new THREE.Color(color).multiplyScalar(0.16),
  });
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.04 * scale, 0.06 * scale, 0.65 * scale, 8), mat);
  rod.position.y = 0.32 * scale;
  g.add(rod);

  const orb = new THREE.Mesh(new THREE.SphereGeometry(0.11 * scale, 10, 8), mat);
  orb.position.y = 0.48 * scale;
  g.add(orb);

  const moon = new THREE.Mesh(
    new THREE.TorusGeometry(0.19 * scale, 0.048 * scale, 8, 18, Math.PI * 1.45),
    mat,
  );
  moon.position.y = 0.78 * scale;
  moon.rotation.z = Math.PI * 0.78;
  g.add(moon);
  return g;
}

function createSkyDome(): THREE.Mesh {
  const [canvas, ctx] = makeCanvas(512);
  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0.0, '#4fa6d9');
  grad.addColorStop(0.32, '#8ed0ee');
  grad.addColorStop(0.56, '#dceef4');
  grad.addColorStop(0.68, '#f8e9c8');
  grad.addColorStop(1.0, '#cbe3c2');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  // Soft sunlit clouds
  ctx.fillStyle = 'rgba(255, 252, 245, 0.68)';
  const rng = seededRand(99);
  for (let i = 0; i < 18; i++) {
    const cx = rng() * 512;
    const cy = 110 + rng() * 145;
    for (let j = 0; j < 4; j++) {
      ctx.beginPath();
      ctx.ellipse(cx + j * 16 - 24, cy + (j % 2) * 5, 22 + rng() * 12, 9 + rng() * 5, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;

  const sky = new THREE.Mesh(
    new THREE.SphereGeometry(125, 28, 18),
    new THREE.MeshBasicMaterial({ map: tex, side: THREE.BackSide, fog: false }),
  );
  sky.name = 'SkyDome';
  return sky;
}

export interface CityDynamicRefs {
  cars: { group: THREE.Group; angle: number; speed: number; radius: number }[];
  guards: {
    group: THREE.Group;
    baseX: number;
    baseZ: number;
    axis: 'x' | 'z';
    amp: number;
    phase: number;
  }[];
  helicopter: THREE.Group | null;
  helicopterRotor: THREE.Object3D | null;
  helicopterTailRotor: THREE.Object3D | null;
  airplane: THREE.Group | null;
}

export interface StaticWorldRefs {
  waterMesh: THREE.Mesh;
  fountainDrops: THREE.Group;
  collectibleOrbs: THREE.Group[];
  beaconRings: THREE.Mesh[];
  npcGroups: Map<NpcRoleId, THREE.Group>;
  plotMeshes: THREE.Mesh[];
  plotPlantContainers: THREE.Group[];
  plotLockedOverlays: THREE.Group[];
  palaceRoot: THREE.Group;
  decorRoot: THREE.Group;
  cityRoot: THREE.Group;
  cityDynamic: CityDynamicRefs;
  sunDisc: THREE.Mesh;
}

export function buildStaticEnvironment(
  scene: THREE.Scene,
  textures: WorldTextures,
): StaticWorldRefs {
  scene.add(createSkyDome());

  // Soft glowing sun disc in sky (matches warm directional light angle)
  const sunDisc = new THREE.Mesh(
    new THREE.SphereGeometry(5.2, 16, 16),
    new THREE.MeshBasicMaterial({ color: 0xfff3c4, fog: false }),
  );
  sunDisc.position.set(58, 52, -72);
  scene.add(sunDisc);

  // Extended terrain with rolling hills on outer ring
  const terrainGeo = new THREE.PlaneGeometry(180, 180, 72, 72);
  terrainGeo.rotateX(-Math.PI / 2);
  const pos = terrainGeo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    pos.setY(i, groundHeightAt(x, z));
  }
  terrainGeo.computeVertexNormals();
  const terrain = new THREE.Mesh(
    terrainGeo,
    new THREE.MeshStandardMaterial({
      map: textures.grass,
      roughness: 0.92,
      metalness: 0.0,
    }),
  );
  terrain.receiveShadow = true;
  terrain.name = 'TerrainGround';
  scene.add(terrain);

  // Raised limestone plaza terrace beneath the Palace
  const plazaMat = new THREE.MeshStandardMaterial({
    map: textures.stone,
    roughness: 0.78,
    metalness: 0.04,
  });
  const palacePlaza = new THREE.Mesh(new THREE.BoxGeometry(17.5, 0.18, 12), plazaMat);
  palacePlaza.position.set(PALACE_CENTER.x, 0.09, PALACE_CENTER.z + 1.2);
  palacePlaza.receiveShadow = true;
  scene.add(palacePlaza);

  // Central stone promenade from palace south toward garden
  const mainWalk = new THREE.Mesh(new THREE.BoxGeometry(5.4, 0.06, 20.5), plazaMat);
  mainWalk.position.set(0, 0.03, 5.2);
  mainWalk.receiveShadow = true;
  scene.add(mainWalk);

  // Central plaza roundabout where fountain can sit
  const roundPlaza = new THREE.Mesh(new THREE.CylinderGeometry(4.2, 4.4, 0.07, 24), plazaMat);
  roundPlaza.position.set(0, 0.035, 4.5);
  roundPlaza.receiveShadow = true;
  scene.add(roundPlaza);

  // Cross-village cobbled stone paths to NPCs & Masjid
  const pathWest = new THREE.Mesh(new THREE.BoxGeometry(18, 0.05, 3.0), plazaMat);
  pathWest.position.set(-7.5, 0.025, 7.6);
  pathWest.receiveShadow = true;
  scene.add(pathWest);

  const pathEast = new THREE.Mesh(new THREE.BoxGeometry(18, 0.05, 3.0), plazaMat);
  pathEast.position.set(7.5, 0.025, 7.6);
  pathEast.receiveShadow = true;
  scene.add(pathEast);

  const pathMasjid = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.05, 16), plazaMat);
  pathMasjid.position.set(-14.2, 0.025, -1.5);
  pathMasjid.rotation.y = 0.25;
  pathMasjid.receiveShadow = true;
  scene.add(pathMasjid);

  const pathNadia = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.05, 14), plazaMat);
  pathNadia.position.set(12.2, 0.025, 1.0);
  pathNadia.rotation.y = -0.18;
  pathNadia.receiveShadow = true;
  scene.add(pathNadia);

  // Meandering turquoise stream along the south-west & west edge
  const waterGeo = new THREE.PlaneGeometry(5.8, 120, 12, 24);
  waterGeo.rotateX(-Math.PI / 2);
  const wPos = waterGeo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < wPos.count; i++) {
    const wz = wPos.getZ(i);
    wPos.setX(i, wPos.getX(i) + Math.sin(wz * 0.08) * 3.2);
  }
  waterGeo.computeVertexNormals();
  const waterMesh = new THREE.Mesh(
    waterGeo,
    new THREE.MeshStandardMaterial({
      color: 0x2ba0bd,
      roughness: 0.16,
      metalness: 0.35,
      emissive: 0x0b3f52,
      emissiveIntensity: 0.22,
    }),
  );
  waterMesh.position.set(-23.5, 0.01, 2);
  waterMesh.receiveShadow = true;
  scene.add(waterMesh);

  // River sandy banks
  const bankMat = new THREE.MeshStandardMaterial({ color: 0xdfcb9f, roughness: 0.94 });
  const bankL = new THREE.Mesh(waterGeo.clone(), bankMat);
  bankL.position.set(-23.5, -0.02, 2);
  bankL.scale.set(1.38, 1, 1);
  scene.add(bankL);

  // Cute wooden footbridge over the stream
  const bridge = createWoodenBridge(textures.wood);
  bridge.position.set(-21.8, 0.05, 7.6);
  scene.add(bridge);

  // Neighborhood Mosque landmark (NW)
  const masjid = createMasjidGroup(textures);
  masjid.position.set(MASJID_CENTER.x, 0, MASJID_CENTER.z);
  masjid.rotation.y = Math.PI * 0.14;
  scene.add(masjid);

  // Bu Aisyah's charming palace & lantern shop stall
  const shopStall = createShopStall(textures);
  shopStall.position.set(SHOP_STALL_POS.x, 0, SHOP_STALL_POS.z);
  shopStall.rotation.y = Math.PI * 0.16;
  scene.add(shopStall);

  // Garden wooden perimeter fence & entrance arch sign
  const gardenBase = createGardenEnclosure(textures);
  scene.add(gardenBase);

  // Build 20 interactive garden soil plots
  const plotMeshes: THREE.Mesh[] = [];
  const plotPlantContainers: THREE.Group[] = [];
  const plotLockedOverlays: THREE.Group[] = [];
  const plotBorderMat = new THREE.MeshStandardMaterial({
    map: textures.wood,
    roughness: 0.85,
  });

  for (const pd of GARDEN_PLOT_LAYOUT) {
    const plotGroup = new THREE.Group();
    plotGroup.position.set(pd.x, 0, pd.z);

    // Raised wooden border
    const border = new THREE.Mesh(new THREE.BoxGeometry(2.75, 0.14, 1.95), plotBorderMat);
    border.position.y = 0.07;
    border.receiveShadow = true;
    border.castShadow = true;
    plotGroup.add(border);

    // Clickable soil bed
    const soilMat = new THREE.MeshStandardMaterial({
      map: textures.soil,
      roughness: 0.94,
    });
    const soilMesh = new THREE.Mesh(new THREE.BoxGeometry(2.42, 0.16, 1.62), soilMat);
    soilMesh.position.y = 0.085;
    soilMesh.receiveShadow = true;
    soilMesh.userData = { kind: 'plot', plotIndex: pd.index };
    plotGroup.add(soilMesh);
    plotMeshes.push(soilMesh);

    // Plant mesh slot
    const plantSlot = new THREE.Group();
    plantSlot.position.y = 0.16;
    plotGroup.add(plantSlot);
    plotPlantContainers.push(plantSlot);

    // Locked subtle fence stakes / dimmed overlay
    const lockedOverlay = new THREE.Group();
    const cover = new THREE.Mesh(
      new THREE.BoxGeometry(2.44, 0.18, 1.64),
      new THREE.MeshStandardMaterial({
        color: 0x8a9c76,
        roughness: 0.95,
        transparent: true,
        opacity: 0.78,
      }),
    );
    cover.position.y = 0.1;
    lockedOverlay.add(cover);
    const ropeMat = new THREE.MeshStandardMaterial({ color: 0xc9a975, roughness: 0.82 });
    const stakeL = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.52, 6), plotBorderMat);
    stakeL.position.set(-1.12, 0.28, 0.7);
    const stakeR = stakeL.clone();
    stakeR.position.x = 1.12;
    const rope = new THREE.Mesh(new THREE.BoxGeometry(2.26, 0.05, 0.05), ropeMat);
    rope.position.set(0, 0.44, 0.7);
    lockedOverlay.add(stakeL, stakeR, rope);
    plotGroup.add(lockedOverlay);
    plotLockedOverlays.push(lockedOverlay);

    scene.add(plotGroup);
  }

  // Instanced outdoor palm & olive trees + wildflowers framing the horizon naturally
  buildInstancedFoliage(scene, textures);

  // Subtle decorative stone benches & crates near NPCs for storytelling context
  addStoryProps(scene, textures);

  // Palace & Decor roots updated dynamically from React state
  const palaceRoot = new THREE.Group();
  palaceRoot.position.set(PALACE_CENTER.x, 0.18, PALACE_CENTER.z);
  scene.add(palaceRoot);

  const decorRoot = new THREE.Group();
  scene.add(decorRoot);

  const cityRoot = new THREE.Group();
  scene.add(cityRoot);
  const cityDynamic: CityDynamicRefs = {
    cars: [],
    guards: [],
    helicopter: null,
    helicopterRotor: null,
    helicopterTailRotor: null,
    airplane: null,
  };

  const fountainDrops = new THREE.Group();
  scene.add(fountainDrops);

  // Supporting NPCs with floating golden beacon rings
  const npcGroups = new Map<NpcRoleId, THREE.Group>();
  const beaconRings: THREE.Mesh[] = [];
  for (const profile of NPC_PROFILES) {
    const npcGroup = createNpcMesh(profile.id, profile.accentHex, textures.shadowDisc);
    npcGroup.position.set(profile.x, 0, profile.z);
    // Turn toward central plaza
    npcGroup.lookAt(0, 0, 2);
    npcGroup.traverse((c) => {
      c.userData = { ...c.userData, kind: 'npc', npcId: profile.id };
    });

    // Floating golden interaction ring
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.42, 0.045, 8, 20),
      new THREE.MeshStandardMaterial({
        color: profile.id === 'toko' ? 0xf2b738 : 0xffd166,
        emissive: profile.id === 'toko' ? 0xc98216 : 0xe9a320,
        emissiveIntensity: 0.55,
        roughness: 0.25,
        metalness: 0.65,
      }),
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.y = profile.id === 'pengemis' ? 2.15 : 2.55;
    npcGroup.add(ring);
    beaconRings.push(ring);

    scene.add(npcGroup);
    npcGroups.set(profile.id, npcGroup);
  }

  // 12 Collectible floating golden Pahala orbs around walkable paths
  const orbCoords: [number, number][] = [
    [-4.5, 6.2],
    [4.5, 6.2],
    [-9.5, 1.5],
    [9.5, 1.8],
    [-12.5, -2.5],
    [12.0, 4.0],
    [-6.0, 12.2],
    [6.0, 12.2],
    [0, 12.4],
    [-15.5, 7.6],
    [15.8, 7.6],
    [0, -2.0],
  ];
  const collectibleOrbs: THREE.Group[] = [];
  const orbMat = new THREE.MeshStandardMaterial({
    color: 0xffd56b,
    emissive: 0xe69819,
    emissiveIntensity: 0.62,
    roughness: 0.2,
    metalness: 0.8,
  });
  const orbGeo = new THREE.OctahedronGeometry(0.36, 0);
  const haloGeo = new THREE.TorusGeometry(0.5, 0.03, 6, 16);
  const haloMat = new THREE.MeshBasicMaterial({ color: 0xffe8a3, transparent: true, opacity: 0.65 });

  for (const [ox, oz] of orbCoords) {
    const g = new THREE.Group();
    g.position.set(ox, 1.15, oz);
    const core = new THREE.Mesh(orbGeo, orbMat);
    const halo = new THREE.Mesh(haloGeo, haloMat);
    halo.rotation.x = Math.PI / 2;
    g.add(core, halo);
    g.userData = { baseY: 1.15, collectedAt: -999, active: true };
    scene.add(g);
    collectibleOrbs.push(g);
  }

  return {
    waterMesh,
    fountainDrops,
    collectibleOrbs,
    beaconRings,
    npcGroups,
    plotMeshes,
    plotPlantContainers,
    plotLockedOverlays,
    palaceRoot,
    decorRoot,
    cityRoot,
    cityDynamic,
    sunDisc,
  };
}

function createWoodenBridge(woodTex: THREE.Texture): THREE.Group {
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.82 });
  const deck = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.22, 3.2), mat);
  deck.position.y = 0.24;
  deck.castShadow = true;
  deck.receiveShadow = true;
  g.add(deck);

  for (const side of [-1.45, 1.45]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.12, 0.14), mat);
    rail.position.set(0, 0.96, side);
    g.add(rail);
    for (const px of [-2.9, -1.0, 1.0, 2.9]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.92, 0.16), mat);
      post.position.set(px, 0.56, side);
      post.castShadow = true;
      g.add(post);
    }
  }
  return g;
}

function createMasjidGroup(textures: WorldTextures): THREE.Group {
  const g = new THREE.Group();
  const wallMat = new THREE.MeshStandardMaterial({ color: 0xf7efe0, roughness: 0.72 });
  const domeMat = new THREE.MeshStandardMaterial({
    color: 0x0d8a75,
    roughness: 0.28,
    metalness: 0.24,
  });
  const trimMat = new THREE.MeshStandardMaterial({
    color: 0xc98216,
    roughness: 0.34,
    metalness: 0.6,
  });
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0xffd27d,
    emissive: 0xe69f28,
    emissiveIntensity: 0.55,
    roughness: 0.25,
  });

  // Base platform
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(8.8, 0.4, 7.6), new THREE.MeshStandardMaterial({ map: textures.stone, roughness: 0.8 }));
  plinth.position.y = 0.2;
  g.add(plinth);

  // Main sanctuary hall
  const hall = new THREE.Mesh(new THREE.BoxGeometry(7.2, 4.1, 6.2), wallMat);
  hall.position.y = 2.45;
  g.add(hall);

  // Roof cornice band
  const band = new THREE.Mesh(new THREE.BoxGeometry(7.55, 0.35, 6.55), domeMat);
  band.position.y = 4.55;
  g.add(band);

  // Central dome + drum + gold crescent
  const drum = new THREE.Mesh(new THREE.CylinderGeometry(2.15, 2.25, 0.75, 20), wallMat);
  drum.position.y = 5.05;
  g.add(drum);

  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(2.18, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.56),
    domeMat,
  );
  dome.position.y = 5.38;
  g.add(dome);

  const finial = createCrescentFinial(0xe9a320, 1.15);
  finial.position.y = 7.5;
  g.add(finial);

  // Tall graceful minaret
  const mBase = new THREE.Mesh(new THREE.BoxGeometry(1.55, 1.4, 1.55), wallMat);
  mBase.position.set(4.1, 1.1, 2.1);
  g.add(mBase);
  const mShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.72, 6.6, 12), wallMat);
  mShaft.position.set(4.1, 4.8, 2.1);
  g.add(mShaft);
  const mBalcony = new THREE.Mesh(new THREE.CylinderGeometry(0.88, 0.7, 0.32, 12), trimMat);
  mBalcony.position.set(4.1, 7.6, 2.1);
  g.add(mBalcony);
  const mTop = new THREE.Mesh(new THREE.ConeGeometry(0.62, 1.6, 12), domeMat);
  mTop.position.set(4.1, 8.8, 2.1);
  g.add(mTop);
  const mFinial = createCrescentFinial(0xe9a320, 0.7);
  mFinial.position.set(4.1, 9.6, 2.1);
  g.add(mFinial);

  // Arched doorway & glowing windows
  const doorArch = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 0.92, 0.28, 16), domeMat);
  doorArch.rotation.x = Math.PI / 2;
  doorArch.position.set(0, 2.38, 3.08);
  g.add(doorArch);
  const doorFrame = new THREE.Mesh(
    new THREE.BoxGeometry(1.86, 2.3, 0.22),
    domeMat,
  );
  doorFrame.position.set(0, 1.32, 3.08);
  g.add(doorFrame);
  const door = new THREE.Mesh(
    new THREE.BoxGeometry(1.36, 1.98, 0.34),
    new THREE.MeshStandardMaterial({ map: textures.wood, roughness: 0.68 }),
  );
  door.position.set(0, 1.18, 3.16);
  g.add(door);

  for (const wx of [-2.2, 2.2]) {
    const win = new THREE.Mesh(new THREE.BoxGeometry(0.84, 1.38, 0.22), glassMat);
    win.position.set(wx, 2.55, 3.12);
    g.add(win);
  }

  enableShadows(g, true, true);
  return g;
}

function createShopStall(textures: WorldTextures): THREE.Group {
  const g = new THREE.Group();
  const woodMat = new THREE.MeshStandardMaterial({ map: textures.wood, roughness: 0.8 });
  const awningA = new THREE.MeshStandardMaterial({ color: 0x0d7a67, roughness: 0.65 });
  const awningB = new THREE.MeshStandardMaterial({ color: 0xf4e8c9, roughness: 0.65 });
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xf5b83d,
    emissive: 0xd98e16,
    emissiveIntensity: 0.65,
    roughness: 0.22,
    metalness: 0.5,
  });

  // Counter base
  const counter = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.95, 1.25), woodMat);
  counter.position.y = 0.48;
  g.add(counter);

  // Corner posts
  for (const px of [-1.45, 1.45]) {
    for (const pz of [-0.5, 0.5]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.55, 0.14), woodMat);
      post.position.set(px, 1.28, pz);
      g.add(post);
    }
  }

  // Striped canopy roof
  for (let i = 0; i < 6; i++) {
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.14, 2.15), i % 2 === 0 ? awningA : awningB);
    stripe.position.set(-1.45 + i * 0.58, 2.52, 0.08);
    stripe.rotation.x = 0.18;
    g.add(stripe);
  }

  // Display lanterns & tiny model palace on counter
  for (const lx of [-0.95, 0.95]) {
    const lantern = new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 0), goldMat);
    lantern.position.set(lx, 1.22, 0.25);
    g.add(lantern);
  }
  const miniHouse = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.42, 0.55), new THREE.MeshStandardMaterial({ color: 0xfbf5e6, roughness: 0.7 }));
  miniHouse.position.set(0, 1.18, 0.0);
  const miniDome = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 10), awningA);
  miniDome.position.set(0, 1.42, 0.0);
  g.add(miniHouse, miniDome);

  g.traverse((c) => {
    c.userData = { ...c.userData, kind: 'npc', npcId: 'toko' };
  });
  addShadowDisc(g, textures.shadowDisc, 2.3);
  enableShadows(g, true, true);
  return g;
}

function createGardenEnclosure(textures: WorldTextures): THREE.Group {
  const g = new THREE.Group();
  const woodMat = new THREE.MeshStandardMaterial({ map: textures.wood, roughness: 0.85 });

  // Soft garden ground bed under all 20 plots
  const bed = new THREE.Mesh(
    new THREE.BoxGeometry(19.5, 0.04, 11.4),
    new THREE.MeshStandardMaterial({ color: 0x8dbd66, roughness: 0.95 }),
  );
  bed.position.set(0, 0.02, 20.3);
  bed.receiveShadow = true;
  g.add(bed);

  // Wooden low perimeter rails leaving a welcoming north entrance gap at x = -2.2..2.2
  const addFence = (x1: number, z1: number, x2: number, z2: number) => {
    const dx = x2 - x1;
    const dz = z2 - z1;
    const len = Math.hypot(dx, dz);
    const seg = new THREE.Group();
    seg.position.set((x1 + x2) / 2, 0, (z1 + z2) / 2);
    seg.rotation.y = -Math.atan2(dz, dx);

    const rail1 = new THREE.Mesh(new THREE.BoxGeometry(len, 0.1, 0.1), woodMat);
    rail1.position.y = 0.72;
    const rail2 = new THREE.Mesh(new THREE.BoxGeometry(len, 0.1, 0.1), woodMat);
    rail2.position.y = 0.4;
    seg.add(rail1, rail2);

    const posts = Math.max(2, Math.round(len / 2.6) + 1);
    for (let i = 0; i < posts; i++) {
      const px = -len / 2 + (len * i) / (posts - 1);
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.95, 0.14), woodMat);
      post.position.set(px, 0.47, 0);
      post.castShadow = true;
      seg.add(post);
    }
    g.add(seg);
  };

  addFence(-9.8, 14.6, -2.5, 14.6);
  addFence(2.5, 14.6, 9.8, 14.6);
  addFence(-9.8, 26.0, 9.8, 26.0);
  addFence(-9.8, 14.6, -9.8, 26.0);
  addFence(9.8, 14.6, 9.8, 26.0);

  return g;
}

function buildInstancedFoliage(scene: THREE.Scene, textures: WorldTextures) {
  const rng = seededRand(1337);
  const treeCoords: { x: number; z: number; scale: number; isPalm: boolean }[] = [];

  // Ring of natural palm and olive trees framing the village (leaving sightlines open)
  for (let i = 0; i < 46; i++) {
    const angle = (i / 46) * Math.PI * 2 + (rng() - 0.5) * 0.1;
    const radius = 29 + rng() * 20;
    const tx = Math.cos(angle) * radius;
    const tz = Math.sin(angle) * radius;
    // Keep front-south camera sightline open
    if (tz > 24 && Math.abs(tx) < 13) continue;
    // Avoid river bed
    if (Math.abs(tx + 23.5 - Math.sin(tz * 0.08) * 3.2) < 4.5) continue;
    treeCoords.push({
      x: tx,
      z: tz,
      scale: 0.85 + rng() * 0.48,
      isPalm: rng() > 0.48,
    });
  }
  // A few close storybook shade trees near NPCs
  treeCoords.push(
    { x: -13.5, z: 10.5, scale: 1.05, isPalm: false }, // shade behind Bapak Hasan
    { x: 14.2, z: 10.8, scale: 0.96, isPalm: false },
    { x: 15.8, z: -8.0, scale: 1.12, isPalm: true },
    { x: -9.8, z: -16.2, scale: 1.02, isPalm: true },
    { x: 10.2, z: -16.2, scale: 1.1, isPalm: true },
  );

  // Trunk & leafy crown instanced meshes for broadleaf olive trees
  const oliveTrees = treeCoords.filter((t) => !t.isPalm);
  const palmTrees = treeCoords.filter((t) => t.isPalm);

  const dummy = new THREE.Object3D();
  const color = new THREE.Color();

  if (oliveTrees.length > 0) {
    const trunkMesh = new THREE.InstancedMesh(
      new THREE.CylinderGeometry(0.24, 0.34, 2.3, 8),
      new THREE.MeshStandardMaterial({ color: 0x7b5332, roughness: 0.9 }),
      oliveTrees.length,
    );
    const crownMesh = new THREE.InstancedMesh(
      new THREE.IcosahedronGeometry(1.75, 1),
      new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.84 }),
      oliveTrees.length,
    );
    trunkMesh.castShadow = true;
    crownMesh.castShadow = true;
    crownMesh.receiveShadow = true;

    const crownTones = [0x4c8e50, 0x5d9c53, 0x3f7f4c, 0x6ea657];
    oliveTrees.forEach((t, i) => {
      const gy = groundHeightAt(t.x, t.z);
      dummy.position.set(t.x, gy + 1.15 * t.scale, t.z);
      dummy.rotation.set(0, rng() * Math.PI * 2, 0);
      dummy.scale.setScalar(t.scale);
      dummy.updateMatrix();
      trunkMesh.setMatrixAt(i, dummy.matrix);

      dummy.position.set(t.x, gy + 2.8 * t.scale, t.z);
      dummy.scale.set(t.scale * 1.08, t.scale * 0.88, t.scale * 1.08);
      dummy.updateMatrix();
      crownMesh.setMatrixAt(i, dummy.matrix);
      color.setHex(crownTones[i % crownTones.length]);
      crownMesh.setColorAt(i, color);
      addShadowDisc(scene, textures.shadowDisc, 1.8 * t.scale, gy + 0.02, t.x, t.z);
    });
    trunkMesh.instanceMatrix.needsUpdate = true;
    crownMesh.instanceMatrix.needsUpdate = true;
    if (crownMesh.instanceColor) crownMesh.instanceColor.needsUpdate = true;
    scene.add(trunkMesh, crownMesh);
  }

  // Date palm trees with lush multi-frond fan canopies
  if (palmTrees.length > 0) {
    const trunkMesh = new THREE.InstancedMesh(
      new THREE.CylinderGeometry(0.17, 0.3, 4.6, 8),
      new THREE.MeshStandardMaterial({ color: 0x7c5330, roughness: 0.9 }),
      palmTrees.length,
    );
    trunkMesh.castShadow = true;

    const frondsPerPalm = 6;
    const frondGeo = new THREE.ConeGeometry(0.45, 2.55, 4);
    frondGeo.scale(1, 1, 0.26);
    frondGeo.translate(0, 1.25, 0);
    const frondMesh = new THREE.InstancedMesh(
      frondGeo,
      new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.74 }),
      palmTrees.length * frondsPerPalm,
    );
    frondMesh.castShadow = true;

    let fIdx = 0;
    palmTrees.forEach((t, i) => {
      const gy = groundHeightAt(t.x, t.z);
      dummy.position.set(t.x, gy + 2.3 * t.scale, t.z);
      dummy.rotation.set((rng() - 0.5) * 0.08, rng() * Math.PI * 2, (rng() - 0.5) * 0.08);
      dummy.scale.setScalar(t.scale);
      dummy.updateMatrix();
      trunkMesh.setMatrixAt(i, dummy.matrix);

      const crownY = gy + 4.45 * t.scale;
      for (let f = 0; f < frondsPerPalm; f++) {
        const yaw = (f / frondsPerPalm) * Math.PI * 2 + (rng() - 0.5) * 0.22;
        const droop = 1.05 + (f % 2) * 0.26;
        dummy.position.set(t.x, crownY, t.z);
        dummy.rotation.set(0, yaw, droop);
        dummy.scale.setScalar(t.scale * (0.95 + rng() * 0.16));
        dummy.updateMatrix();
        frondMesh.setMatrixAt(fIdx, dummy.matrix);
        color.setHex(f % 2 === 0 ? 0x2f7d43 : 0x43914b);
        frondMesh.setColorAt(fIdx, color);
        fIdx++;
      }
      addShadowDisc(scene, textures.shadowDisc, 1.7 * t.scale, gy + 0.02, t.x, t.z);
    });
    trunkMesh.instanceMatrix.needsUpdate = true;
    frondMesh.instanceMatrix.needsUpdate = true;
    if (frondMesh.instanceColor) frondMesh.instanceColor.needsUpdate = true;
    scene.add(trunkMesh, frondMesh);
  }

  // Cheerful wildflower tufts scattered on inner meadow
  const flowerCount = 65;
  const flowerMesh = new THREE.InstancedMesh(
    new THREE.SphereGeometry(0.14, 6, 5),
    new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.65 }),
    flowerCount,
  );
  const fColors = [0xf7d060, 0xf28ba8, 0xffffff, 0xffab5e, 0x89d6c6];
  for (let i = 0; i < flowerCount; i++) {
    const angle = rng() * Math.PI * 2;
    const rad = 11.5 + rng() * 14.5;
    const fx = Math.cos(angle) * rad;
    const fz = Math.sin(angle) * rad;
    dummy.position.set(fx, 0.12, fz);
    dummy.scale.setScalar(0.75 + rng() * 0.7);
    dummy.updateMatrix();
    flowerMesh.setMatrixAt(i, dummy.matrix);
    color.setHex(fColors[i % fColors.length]);
    flowerMesh.setColorAt(i, color);
  }
  flowerMesh.instanceMatrix.needsUpdate = true;
  if (flowerMesh.instanceColor) flowerMesh.instanceColor.needsUpdate = true;
  scene.add(flowerMesh);
}

function addStoryProps(scene: THREE.Scene, textures: WorldTextures) {
  // Mat & bowl beside Bapak Hasan (-11, 8)
  const mat = new THREE.Mesh(
    new THREE.BoxGeometry(1.7, 0.04, 1.25),
    new THREE.MeshStandardMaterial({ color: 0xd1b37c, roughness: 0.92 }),
  );
  mat.position.set(-11, 0.03, 8.2);
  scene.add(mat);

  // Spilled woven basket + oranges beside Kakek Karim (11, 8.5)
  const basketMat = new THREE.MeshStandardMaterial({ map: textures.wood, roughness: 0.88 });
  const basket = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.24, 0.42, 10), basketMat);
  basket.position.set(11.9, 0.21, 9.05);
  basket.rotation.z = Math.PI * 0.44;
  basket.castShadow = true;
  scene.add(basket);

  const orangeMat = new THREE.MeshStandardMaterial({ color: 0xf28c28, roughness: 0.5 });
  const appleMat = new THREE.MeshStandardMaterial({ color: 0xd9483b, roughness: 0.45 });
  for (let i = 0; i < 4; i++) {
    const fruit = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), i % 2 === 0 ? orangeMat : appleMat);
    fruit.position.set(12.2 + (i % 2) * 0.28, 0.11, 8.85 + Math.floor(i / 2) * 0.28);
    scene.add(fruit);
  }

  // Garden wooden bench near Nadia (13, -5)
  const bench = new THREE.Group();
  const seat = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.12, 0.65), basketMat);
  seat.position.y = 0.52;
  const back = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.55, 0.1), basketMat);
  back.position.set(0, 0.86, -0.28);
  const legL = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.52, 0.58), basketMat);
  legL.position.set(-0.85, 0.26, 0);
  const legR = legL.clone();
  legR.position.x = 0.85;
  bench.add(seat, back, legL, legR);
  bench.position.set(14.5, 0, -5.8);
  bench.rotation.y = -Math.PI * 0.35;
  enableShadows(bench, true, true);
  scene.add(bench);

  // Watering can beside Pak Umar
  const can = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.22, 0.34, 10),
    new THREE.MeshStandardMaterial({ color: 0x0d7a67, roughness: 0.35, metalness: 0.45 }),
  );
  can.position.set(2.35, 0.17, 14.3);
  can.castShadow = true;
  scene.add(can);
}

/** Rebuild the hero Palace / House stage (0..4) in 3 selectable architectural styles */
export function rebuildPalaceGroup(
  palaceRoot: THREE.Group,
  level: number,
  textures: WorldTextures,
  styleId: PalaceStyleId = 'klasik',
) {
  while (palaceRoot.children.length > 0) {
    palaceRoot.remove(palaceRoot.children[0]);
  }

  const g = new THREE.Group();
  const creamMat = new THREE.MeshStandardMaterial({ color: 0xf9f1e1, roughness: 0.68 });
  const marbleMat = new THREE.MeshStandardMaterial({ color: 0xfcfaf5, roughness: 0.36, metalness: 0.08 });
  const woodMat = new THREE.MeshStandardMaterial({ map: textures.wood, roughness: 0.82 });
  const roofTerraMat = new THREE.MeshStandardMaterial({ color: 0xbf5232, roughness: 0.72 });
  const terraWallMat = new THREE.MeshStandardMaterial({ color: 0xdfab88, roughness: 0.74 });
  const domeMat = new THREE.MeshStandardMaterial({ color: 0x0d8a75, roughness: 0.24, metalness: 0.3 });
  const poolWaterMat = new THREE.MeshStandardMaterial({
    color: 0x1ca7bd,
    roughness: 0.1,
    metalness: 0.35,
    emissive: 0x094552,
    emissiveIntensity: 0.2,
  });
  const glassModernMat = new THREE.MeshStandardMaterial({
    color: 0x2f88b8,
    roughness: 0.14,
    metalness: 0.55,
    emissive: 0x1a567a,
    emissiveIntensity: 0.25,
  });
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xe9a320,
    roughness: 0.22,
    metalness: 0.78,
    emissive: 0x995e05,
    emissiveIntensity: 0.18,
  });
  const glowWindowMat = new THREE.MeshStandardMaterial({
    color: 0xffe49e,
    emissive: 0xf2a522,
    emissiveIntensity: 0.62,
    roughness: 0.18,
  });

  // Helper for horseshoe colonnade arches (Al-Hamra)
  const addAlhambraArcade = (width: number, zPos: number, count: number, height: number) => {
    const beam = new THREE.Mesh(new THREE.BoxGeometry(width + 0.3, 0.36, 0.55), creamMat);
    beam.position.set(0, height + 0.12, zPos);
    g.add(beam);
    const tileCap = new THREE.Mesh(new THREE.BoxGeometry(width + 0.55, 0.22, 0.9), roofTerraMat);
    tileCap.position.set(0, height + 0.38, zPos + 0.05);
    tileCap.rotation.x = 0.12;
    g.add(tileCap);
    for (let i = 0; i <= count; i++) {
      const x = -width / 2 + (width * i) / count;
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, height, 10), creamMat);
      col.position.set(x, height / 2, zPos);
      g.add(col);
      if (i < count) {
        const ax = x + width / count / 2;
        const arch = new THREE.Mesh(
          new THREE.TorusGeometry((width / count) * 0.44, 0.11, 6, 14, Math.PI),
          creamMat,
        );
        arch.position.set(ax, height - 0.32, zPos);
        g.add(arch);
      }
    }
  };

  if (level === 0) {
    // Stage 0: Rumah Kayu Sederhana + subtle accent reflecting selected style!
    const body = new THREE.Mesh(
      new THREE.BoxGeometry(5.0, 2.8, 4.0),
      styleId === 'modern' ? marbleMat : styleId === 'alhambra' ? terraWallMat : woodMat,
    );
    body.position.y = 1.4;
    g.add(body);

    if (styleId === 'modern') {
      const flatRoof = new THREE.Mesh(new THREE.BoxGeometry(5.7, 0.28, 4.8), woodMat);
      flatRoof.position.y = 2.95;
      g.add(flatRoof);
      const glassWall = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.9, 0.16), glassModernMat);
      glassWall.position.set(0.75, 1.35, 2.04);
      g.add(glassWall);
      const louver = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.9, 0.18), goldMat);
      for (let i = 0; i < 4; i++) {
        const lv = louver.clone();
        lv.position.set(-1.6 + i * 0.28, 1.35, 2.06);
        g.add(lv);
      }
    } else {
      const roof = new THREE.Mesh(new THREE.ConeGeometry(4.1, 2.0, 4), roofTerraMat);
      roof.position.y = 3.8;
      roof.rotation.y = Math.PI / 4;
      g.add(roof);
      if (styleId === 'alhambra') {
        addAlhambraArcade(4.6, 2.95, 3, 2.0);
        const miniPool = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.08, 1.15), poolWaterMat);
        miniPool.position.set(0, 0.06, 4.15);
        g.add(miniPool);
      } else {
        const miniDome = new THREE.Mesh(
          new THREE.SphereGeometry(0.92, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.55),
          domeMat,
        );
        miniDome.position.y = 4.5;
        g.add(miniDome);
      }
    }

    const porch = new THREE.Mesh(new THREE.BoxGeometry(5.4, 0.22, 1.4), woodMat);
    porch.position.set(0, 0.11, 2.5);
    g.add(porch);

    const door = new THREE.Mesh(
      new THREE.BoxGeometry(1.05, 1.85, 0.18),
      new THREE.MeshStandardMaterial({ color: 0x5c3a1e, roughness: 0.76 }),
    );
    door.position.set(styleId === 'modern' ? -1.1 : 0, 1.0, 2.02);
    g.add(door);

    if (styleId !== 'modern') {
      for (const wx of [-1.55, 1.55]) {
        const win = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.85, 0.16), glowWindowMat);
        win.position.set(wx, 1.65, 2.02);
        g.add(win);
      }
    }
  } else if (styleId === 'alhambra') {
    // ── STYLE 1: ISTANA AL-HAMRA (Andalusia Horseshoe Arches, Terracotta & Courtyard Pool) ──
    const isGrand = level >= 4;
    const isMid = level >= 2;
    const width = isGrand ? 13.0 : level >= 3 ? 11.2 : isMid ? 9.2 : 7.4;
    const h = isGrand ? 3.8 : isMid ? 3.4 : 3.0;

    // Main sunlit cream-terracotta gallery
    const mainBody = new THREE.Mesh(new THREE.BoxGeometry(width, h, 5.4), terraWallMat);
    mainBody.position.y = h / 2;
    g.add(mainBody);

    // Pitched red Andalusian roof
    const mainRoofGeo = new THREE.ConeGeometry(width * 0.62, 1.75, 4);
    mainRoofGeo.rotateY(Math.PI / 4);
    mainRoofGeo.scale(1.12, 1, 0.64);
    const mainRoof = new THREE.Mesh(mainRoofGeo, roofTerraMat);
    mainRoof.position.y = h + 0.85;
    g.add(mainRoof);

    // Iconic front horseshoe colonnade arcade
    addAlhambraArcade(width * 0.92, 3.65, isGrand ? 7 : isMid ? 5 : 4, h - 0.35);

    // Central Torre de Comares watchtower rising above courtyard
    if (isMid) {
      const towerW = isGrand ? 4.4 : 3.6;
      const towerH = isGrand ? 7.2 : level >= 3 ? 6.2 : 5.0;
      const tower = new THREE.Mesh(new THREE.BoxGeometry(towerW, towerH, 4.4), creamMat);
      tower.position.set(0, towerH / 2, -1.6);
      g.add(tower);
      const tBand = new THREE.Mesh(new THREE.BoxGeometry(towerW + 0.28, 0.34, 4.68), goldMat);
      tBand.position.set(0, towerH - 0.75, -1.6);
      g.add(tBand);
      const tRoofGeo = new THREE.ConeGeometry(towerW * 0.78, 1.55, 4);
      tRoofGeo.rotateY(Math.PI / 4);
      const tRoof = new THREE.Mesh(tRoofGeo, roofTerraMat);
      tRoof.position.set(0, towerH + 0.75, -1.6);
      g.add(tRoof);

      // Ornate battlements (merlons)
      for (let i = -2; i <= 2; i++) {
        const merlon = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.42, 0.32), creamMat);
        merlon.position.set(i * 0.78, towerH + 0.15, 0.6);
        g.add(merlon);
      }
      // Twin arched tower windows
      for (const wx of [-0.72, 0.72]) {
        const w = new THREE.Mesh(new THREE.BoxGeometry(0.65, 1.35, 0.2), glowWindowMat);
        w.position.set(wx, towerH - 1.85, 0.64);
        g.add(w);
      }
    }

    // Side corner towers at Stage 3+
    if (level >= 3) {
      for (const side of [-1, 1]) {
        const sw = new THREE.Mesh(new THREE.BoxGeometry(2.6, isGrand ? 5.9 : 4.8, 3.6), creamMat);
        sw.position.set(side * (width * 0.5 + 0.55), (isGrand ? 5.9 : 4.8) / 2, 0.5);
        g.add(sw);
        const sRoofGeo = new THREE.ConeGeometry(2.15, 1.3, 4);
        sRoofGeo.rotateY(Math.PI / 4);
        const sRoof = new THREE.Mesh(sRoofGeo, roofTerraMat);
        sRoof.position.set(side * (width * 0.5 + 0.55), (isGrand ? 5.9 : 4.8) + 0.64, 0.5);
        g.add(sRoof);
        const win = new THREE.Mesh(new THREE.BoxGeometry(0.65, 1.05, 0.18), glowWindowMat);
        win.position.set(side * (width * 0.5 + 0.55), isGrand ? 4.4 : 3.6, 2.34);
        g.add(win);
      }
    }

    // Reflecting Court of the Myrtles pool in front
    const poolFrame = new THREE.Mesh(
      new THREE.BoxGeometry(width * 0.56, 0.16, 2.2),
      marbleMat,
    );
    poolFrame.position.set(0, 0.08, 4.95);
    g.add(poolFrame);
    const poolWater = new THREE.Mesh(
      new THREE.BoxGeometry(width * 0.5, 0.18, 1.65),
      poolWaterMat,
    );
    poolWater.position.set(0, 0.1, 4.95);
    g.add(poolWater);

    // Carved wooden entrance doors
    const door = new THREE.Mesh(new THREE.BoxGeometry(1.7, 2.25, 0.25), woodMat);
    door.position.set(0, 1.15, 2.75);
    g.add(door);
    for (const wx of [-width * 0.28, width * 0.28]) {
      const win = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.25, 0.18), glowWindowMat);
      win.position.set(wx, 1.75, 2.74);
      g.add(win);
    }
  } else if (styleId === 'modern') {
    // ── STYLE 2: ISTANA MODERN MASA KINI (Cantilevered Marble, Sky-Glass & Gold Louvers) ──
    const isGrand = level >= 4;
    const isMid = level >= 2;
    const width = isGrand ? 13.4 : level >= 3 ? 11.4 : isMid ? 9.4 : 7.4;

    // Ground floor sleek white marble & cedar pavilion
    const f1 = new THREE.Mesh(new THREE.BoxGeometry(width, 3.0, 5.6), marbleMat);
    f1.position.y = 1.5;
    g.add(f1);

    // Wide reflective blue glass curtain wall with crisp architectural mullions
    const glass1 = new THREE.Mesh(new THREE.BoxGeometry(width * 0.62, 2.45, 0.16), glassModernMat);
    glass1.position.set(isMid ? -width * 0.1 : 0, 1.45, 2.86);
    g.add(glass1);
    const m1Count = 5;
    for (let i = 0; i <= m1Count; i++) {
      const mx = (isMid ? -width * 0.1 : 0) - width * 0.31 + (i / m1Count) * width * 0.62;
      const mullion = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.52, 0.2), marbleMat);
      mullion.position.set(mx, 1.45, 2.88);
      g.add(mullion);
    }

    // Warm interior horizontal glow accent strips
    const ledStrip = new THREE.Mesh(new THREE.BoxGeometry(width * 0.98, 0.12, 0.14), glowWindowMat);
    ledStrip.position.set(0, 2.95, 2.88);
    g.add(ledStrip);

    // Vertical gold mashrabiya louvers
    for (let i = 0; i < 6; i++) {
      const lv = new THREE.Mesh(new THREE.BoxGeometry(0.11, 2.75, 0.24), goldMat);
      lv.position.set(width * 0.28 + i * 0.3, 1.5, 2.88);
      g.add(lv);
    }

    // Cantilevered upper marble deck & glowing glass box
    if (isMid) {
      const deckSlab = new THREE.Mesh(new THREE.BoxGeometry(width + 1.2, 0.36, 6.4), woodMat);
      deckSlab.position.set(0.4, 3.12, 0.45);
      g.add(deckSlab);

      const f2 = new THREE.Mesh(new THREE.BoxGeometry(width * 0.72, 2.75, 4.8), marbleMat);
      f2.position.set(0.9, 4.65, 0.2);
      g.add(f2);
      const glass2 = new THREE.Mesh(new THREE.BoxGeometry(width * 0.6, 2.05, 0.18), glassModernMat);
      glass2.position.set(0.9, 4.65, 2.66);
      g.add(glass2);
      for (let i = 0; i <= 4; i++) {
        const mx = 0.9 - width * 0.3 + (i / 4) * width * 0.6;
        const m = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.1, 0.22), marbleMat);
        m.position.set(mx, 4.65, 2.68);
        g.add(m);
      }
      const mHoriz2 = new THREE.Mesh(new THREE.BoxGeometry(width * 0.6, 0.08, 0.22), marbleMat);
      mHoriz2.position.set(0.9, 4.65, 2.68);
      g.add(mHoriz2);

      // Rooftop sky-garden hedges
      const hedgeMat = new THREE.MeshStandardMaterial({ color: 0x3b8a4e, roughness: 0.85 });
      for (const hx of [-width * 0.38, -width * 0.25, width * 0.44]) {
        const hedge = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.52, 0.9), hedgeMat);
        hedge.position.set(hx, 3.55, 3.1);
        g.add(hedge);
      }
    }

    if (level >= 3) {
      // Sculptural gold architectural arch frame + 3rd sky penthouse with mullions
      const f3 = new THREE.Mesh(new THREE.BoxGeometry(isGrand ? 6.4 : 4.8, 2.35, 4.0), marbleMat);
      f3.position.set(-1.1, 7.15, -0.2);
      g.add(f3);
      const glass3W = isGrand ? 5.2 : 3.8;
      const glass3 = new THREE.Mesh(new THREE.BoxGeometry(glass3W, 1.75, 0.18), glowWindowMat);
      glass3.position.set(-1.1, 7.15, 1.86);
      g.add(glass3);
      for (let i = 0; i <= 3; i++) {
        const mx = -1.1 - glass3W / 2 + (i / 3) * glass3W;
        const m = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.82, 0.22), woodMat);
        m.position.set(mx, 7.15, 1.88);
        g.add(m);
      }
      const roofOverhang = new THREE.Mesh(
        new THREE.BoxGeometry(isGrand ? 8.2 : 6.2, 0.28, 5.2),
        woodMat,
      );
      roofOverhang.position.set(-1.1, 8.42, -0.1);
      g.add(roofOverhang);

      if (isGrand) {
        // Futuristic golden crescent spire & rooftop palm planters
        const frameL = new THREE.Mesh(new THREE.BoxGeometry(0.32, 8.6, 0.55), goldMat);
        frameL.position.set(-5.8, 4.3, 2.8);
        const frameR = frameL.clone();
        frameR.position.x = 5.8;
        const frameTop = new THREE.Mesh(new THREE.BoxGeometry(11.9, 0.32, 0.55), goldMat);
        frameTop.position.set(0, 8.6, 2.8);
        g.add(frameL, frameR, frameTop);
        const fin = createCrescentFinial(0xffd56b, 1.0);
        fin.position.set(-1.1, 8.6, -0.1);
        g.add(fin);
      }
    }

    // Front infinity turquoise mirror pool
    const infPool = new THREE.Mesh(
      new THREE.BoxGeometry(width * 0.72, 0.16, 1.9),
      poolWaterMat,
    );
    infPool.position.set(0, 0.08, 4.65);
    g.add(infPool);

    const door = new THREE.Mesh(new THREE.BoxGeometry(1.5, 2.25, 0.22), woodMat);
    door.position.set(-width * 0.25, 1.15, 2.92);
    g.add(door);
  } else if (level === 1) {
    // ── STYLE 3: KLASIK Stage 1 ──
    const body = new THREE.Mesh(new THREE.BoxGeometry(7.2, 3.2, 5.2), creamMat);
    body.position.y = 1.6;
    g.add(body);

    const roofGeo = new THREE.ConeGeometry(5.65, 2.05, 4);
    roofGeo.rotateY(Math.PI / 4);
    roofGeo.scale(1.04, 1, 0.78);
    const roof = new THREE.Mesh(roofGeo, roofTerraMat);
    roof.position.y = 4.2;
    g.add(roof);

    const verandaFloor = new THREE.Mesh(
      new THREE.BoxGeometry(7.6, 0.26, 2.0),
      new THREE.MeshStandardMaterial({ map: textures.stone, roughness: 0.75 }),
    );
    verandaFloor.position.set(0, 0.13, 3.3);
    g.add(verandaFloor);
    const verandaRoof = new THREE.Mesh(new THREE.BoxGeometry(7.8, 0.24, 2.3), roofTerraMat);
    verandaRoof.position.set(0, 2.65, 3.4);
    verandaRoof.rotation.x = 0.12;
    g.add(verandaRoof);
    for (const px of [-3.3, -1.35, 1.35, 3.3]) {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 2.5, 10), creamMat);
      col.position.set(px, 1.35, 4.15);
      g.add(col);
    }
    const door = new THREE.Mesh(new THREE.BoxGeometry(1.3, 2.05, 0.2), woodMat);
    door.position.set(0, 1.15, 2.62);
    g.add(door);
    for (const wx of [-2.2, 2.2]) {
      const win = new THREE.Mesh(new THREE.BoxGeometry(1.0, 1.1, 0.18), glowWindowMat);
      win.position.set(wx, 1.75, 2.62);
      g.add(win);
    }
  } else if (level === 2) {
    // ── STYLE 3: KLASIK Stage 2 ──
    const floor1 = new THREE.Mesh(new THREE.BoxGeometry(9.2, 3.2, 6.2), marbleMat);
    floor1.position.y = 1.6;
    g.add(floor1);

    const trim = new THREE.Mesh(new THREE.BoxGeometry(9.5, 0.3, 6.5), domeMat);
    trim.position.y = 3.28;
    g.add(trim);

    const floor2 = new THREE.Mesh(new THREE.BoxGeometry(6.8, 2.6, 5.0), marbleMat);
    floor2.position.y = 4.65;
    g.add(floor2);

    const dome = new THREE.Mesh(
      new THREE.SphereGeometry(1.75, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.55),
      domeMat,
    );
    dome.position.y = 5.95;
    g.add(dome);
    const fin = createCrescentFinial(0xe9a320, 0.85);
    fin.position.y = 7.6;
    g.add(fin);

    const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(2.1, 2.5, 0.45), domeMat);
    doorFrame.position.set(0, 1.3, 3.12);
    g.add(doorFrame);
    const door = new THREE.Mesh(new THREE.BoxGeometry(1.5, 2.1, 0.5), woodMat);
    door.position.set(0, 1.1, 3.14);
    g.add(door);

    for (const wx of [-3.1, 3.1]) {
      const w1 = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.45, 0.18), glowWindowMat);
      w1.position.set(wx, 1.65, 3.12);
      g.add(w1);
    }
    for (const wx of [-2.0, 0, 2.0]) {
      const w2 = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.25, 0.18), glowWindowMat);
      w2.position.set(wx, 4.7, 2.52);
      g.add(w2);
    }
  } else {
    // ── STYLE 3: KLASIK Stage 3 & 4 (Grand Turquoise Dome & Golden Minarets) ──
    const isGrand = level >= 4;
    const width = isGrand ? 13.4 : 11.2;
    const mainH = isGrand ? 4.4 : 3.9;

    const mainHall = new THREE.Mesh(new THREE.BoxGeometry(width * 0.72, mainH, 6.8), marbleMat);
    mainHall.position.y = mainH / 2;
    g.add(mainHall);

    for (const side of [-1, 1]) {
      const wing = new THREE.Mesh(new THREE.BoxGeometry(3.2, mainH * 0.78, 5.2), marbleMat);
      wing.position.set(side * (width * 0.42), mainH * 0.39, 0.2);
      g.add(wing);

      const wingBand = new THREE.Mesh(
        new THREE.BoxGeometry(3.45, 0.26, 5.45),
        isGrand ? goldMat : domeMat,
      );
      wingBand.position.set(side * (width * 0.42), mainH * 0.79, 0.2);
      g.add(wingBand);

      const wingDome = new THREE.Mesh(
        new THREE.SphereGeometry(1.25, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.56),
        isGrand ? goldMat : domeMat,
      );
      wingDome.position.set(side * (width * 0.42), mainH * 0.8 + 0.12, 0.2);
      g.add(wingDome);

      const wf = createCrescentFinial(0xe9a320, 0.55);
      wf.position.set(side * (width * 0.42), mainH * 0.8 + 1.35, 0.2);
      g.add(wf);
    }

    const upperBand = new THREE.Mesh(
      new THREE.BoxGeometry(width * 0.76, 0.38, 7.1),
      isGrand ? goldMat : domeMat,
    );
    upperBand.position.y = mainH + 0.18;
    g.add(upperBand);

    const upperTier = new THREE.Mesh(new THREE.BoxGeometry(width * 0.52, 2.2, 4.8), marbleMat);
    upperTier.position.y = mainH + 1.4;
    g.add(upperTier);

    const drum = new THREE.Mesh(
      new THREE.CylinderGeometry(isGrand ? 2.55 : 2.15, isGrand ? 2.7 : 2.3, 0.85, 24),
      creamMat,
    );
    drum.position.y = mainH + 2.85;
    g.add(drum);

    const mainDome = new THREE.Mesh(
      new THREE.SphereGeometry(isGrand ? 2.6 : 2.2, 28, 18, 0, Math.PI * 2, 0, Math.PI * 0.58),
      domeMat,
    );
    mainDome.position.y = mainH + 3.2;
    g.add(mainDome);

    if (isGrand) {
      for (let i = 0; i < 6; i++) {
        const rib = new THREE.Mesh(new THREE.TorusGeometry(2.62, 0.08, 6, 22, Math.PI), goldMat);
        rib.position.y = mainH + 3.2;
        rib.rotation.y = (i / 6) * Math.PI;
        g.add(rib);
      }
    }

    const finial = createCrescentFinial(0xffcf52, isGrand ? 1.45 : 1.15);
    finial.position.y = mainH + (isGrand ? 5.8 : 5.4);
    g.add(finial);

    const minaretCoords: [number, number][] = isGrand
      ? [
          [-width * 0.52, 3.1],
          [width * 0.52, 3.1],
          [-width * 0.52, -3.1],
          [width * 0.52, -3.1],
        ]
      : [
          [-width * 0.48, 2.8],
          [width * 0.48, 2.8],
        ];
    for (const [mx, mz] of minaretCoords) {
      const shaft = new THREE.Mesh(
        new THREE.CylinderGeometry(0.46, 0.62, isGrand ? 7.8 : 6.4, 12),
        marbleMat,
      );
      shaft.position.set(mx, isGrand ? 3.9 : 3.2, mz);
      g.add(shaft);
      const balc = new THREE.Mesh(new THREE.CylinderGeometry(0.78, 0.6, 0.3, 12), goldMat);
      balc.position.set(mx, isGrand ? 6.9 : 5.8, mz);
      g.add(balc);
      const cap = new THREE.Mesh(
        new THREE.ConeGeometry(0.55, 1.5, 12),
        isGrand ? goldMat : domeMat,
      );
      cap.position.set(mx, isGrand ? 8.3 : 7.0, mz);
      g.add(cap);
      const mf = createCrescentFinial(0xffd56b, 0.62);
      mf.position.set(mx, isGrand ? 9.0 : 7.7, mz);
      g.add(mf);
    }

    const iwan = new THREE.Mesh(
      new THREE.BoxGeometry(3.2, 3.3, 0.85),
      isGrand ? goldMat : domeMat,
    );
    iwan.position.set(0, 1.65, 3.5);
    g.add(iwan);
    const door = new THREE.Mesh(new THREE.BoxGeometry(2.1, 2.55, 0.92), woodMat);
    door.position.set(0, 1.3, 3.55);
    g.add(door);

    for (const wx of [-2.8, 2.8]) {
      const win = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.65, 0.2), glowWindowMat);
      win.position.set(wx, 2.0, 3.44);
      g.add(win);
    }
    for (const side of [-1, 1]) {
      const winW = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.4, 0.2), glowWindowMat);
      winW.position.set(side * (width * 0.42), 1.65, 2.82);
      g.add(winW);
    }
  }

  // Front entrance stone steps
  const stepMat = new THREE.MeshStandardMaterial({ map: textures.stone, roughness: 0.72 });
  const s1 = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.16, 1.3), stepMat);
  s1.position.set(0, 0.02, styleId === 'alhambra' || styleId === 'modern' ? 6.2 : 4.9);
  g.add(s1);

  enableShadows(g, true, true);
  palaceRoot.add(g);
}

/** Rebuild owned decorative lamps, carpets, furniture, fountain, archway, and gazebo */
export function rebuildDecorGroup(
  decorRoot: THREE.Group,
  fountainDrops: THREE.Group,
  ownedDecorIds: string[],
  textures: WorldTextures,
) {
  while (decorRoot.children.length > 0) decorRoot.remove(decorRoot.children[0]);
  while (fountainDrops.children.length > 0) fountainDrops.remove(fountainDrops.children[0]);

  const goldMat = new THREE.MeshStandardMaterial({ color: 0xe9a320, roughness: 0.24, metalness: 0.75 });
  const glowMat = new THREE.MeshStandardMaterial({
    color: 0xffe9a8,
    emissive: 0xffa726,
    emissiveIntensity: 0.85,
    roughness: 0.18,
  });
  const darkMetal = new THREE.MeshStandardMaterial({ color: 0x263842, roughness: 0.36, metalness: 0.72 });
  const marbleMat = new THREE.MeshStandardMaterial({ color: 0xf7f3e9, roughness: 0.38 });
  const domeMat = new THREE.MeshStandardMaterial({ color: 0x0d7a67, roughness: 0.28, metalness: 0.24 });
  const woodMat = new THREE.MeshStandardMaterial({ map: textures.wood, roughness: 0.78 });

  const has = (id: string) => ownedDecorIds.includes(id);

  if (has('lentera_halaman')) {
    for (const lx of [-2.4, 2.4]) {
      const stand = new THREE.Group();
      stand.position.set(lx, 0.18, -5.1);
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.36, 0.3, 10), darkMetal);
      base.position.y = 0.15;
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 2.2, 8), goldMat);
      pole.position.y = 1.25;
      const globe = new THREE.Mesh(new THREE.OctahedronGeometry(0.32, 1), glowMat);
      globe.position.y = 2.5;
      const cap = new THREE.Mesh(new THREE.ConeGeometry(0.34, 0.32, 8), goldMat);
      cap.position.y = 2.84;
      stand.add(base, pole, globe, cap);
      decorRoot.add(stand);
    }
  }

  if (has('lampu_jalan')) {
    const spots: [number, number][] = [
      [-3.1, -1.2],
      [3.1, -1.2],
      [-3.1, 10.6],
      [3.1, 10.6],
    ];
    for (const [lx, lz] of spots) {
      const lp = new THREE.Group();
      lp.position.set(lx, 0, lz);
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.11, 3.1, 8), darkMetal);
      post.position.y = 1.55;
      const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 10), glowMat);
      lamp.position.y = 3.25;
      const hood = new THREE.Mesh(new THREE.ConeGeometry(0.4, 0.25, 8), goldMat);
      hood.position.y = 3.55;
      lp.add(post, lamp, hood);
      decorRoot.add(lp);
    }
  }

  if (has('karpet_istana')) {
    const carpet = new THREE.Mesh(
      new THREE.BoxGeometry(2.8, 0.04, 15.8),
      new THREE.MeshStandardMaterial({ map: textures.carpet, roughness: 0.9 }),
    );
    carpet.position.set(0, 0.085, 2.4);
    carpet.receiveShadow = true;
    decorRoot.add(carpet);
  }

  if (has('meja_kursi')) {
    const set = new THREE.Group();
    set.position.set(5.6, 0.18, -5.8);
    const top = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 0.1, 16), woodMat);
    top.position.y = 0.78;
    const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.32, 0.76, 10), woodMat);
    ped.position.y = 0.38;
    const teapot = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8), goldMat);
    teapot.position.y = 0.96;
    set.add(top, ped, teapot);

    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2;
      const ch = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.48, 0.5), new THREE.MeshStandardMaterial({ color: 0x0d7a67, roughness: 0.8 }));
      ch.position.set(Math.cos(a) * 1.45, 0.26, Math.sin(a) * 1.45);
      set.add(ch);
    }
    decorRoot.add(set);
  }

  if (has('lampu_bintang')) {
    const cableMat = new THREE.MeshBasicMaterial({ color: 0x5c4322 });
    const leftPost = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 4.1, 8), darkMetal);
    leftPost.position.set(-4.8, 2.05, -2.5);
    const rightPost = leftPost.clone();
    rightPost.position.x = 4.8;
    decorRoot.add(leftPost, rightPost);

    const bar = new THREE.Mesh(new THREE.BoxGeometry(9.6, 0.04, 0.04), cableMat);
    bar.position.set(0, 3.85, -2.5);
    decorRoot.add(bar);

    for (let i = -3; i <= 3; i++) {
      const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 0), glowMat);
      star.position.set(i * 1.25, 3.45 - Math.abs(i) * 0.08, -2.5);
      decorRoot.add(star);
    }
  }

  if (has('air_mancur')) {
    const f = new THREE.Group();
    f.position.set(0, 0.07, 4.5);
    const basin = new THREE.Mesh(new THREE.CylinderGeometry(2.15, 2.35, 0.52, 8), marbleMat);
    basin.position.y = 0.26;
    const water = new THREE.Mesh(
      new THREE.CylinderGeometry(1.9, 1.9, 0.42, 8),
      new THREE.MeshStandardMaterial({ color: 0x2cb5d1, roughness: 0.12, metalness: 0.28 }),
    );
    water.position.y = 0.3;
    const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.46, 1.45, 10), marbleMat);
    spire.position.y = 0.85;
    const topCup = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.32, 0.24, 10), marbleMat);
    topCup.position.y = 1.56;
    f.add(basin, water, spire, topCup);
    decorRoot.add(f);

    // Animated sparkling droplets
    const dropMat = new THREE.MeshBasicMaterial({ color: 0xcff7ff, transparent: true, opacity: 0.88 });
    for (let i = 0; i < 12; i++) {
      const drop = new THREE.Mesh(new THREE.SphereGeometry(0.08, 6, 6), dropMat);
      drop.userData = { angle: (i / 12) * Math.PI * 2, phase: i / 12 };
      fountainDrops.add(drop);
    }
    fountainDrops.position.set(0, 1.65, 4.5);
  }

  if (has('gerbang_kubah')) {
    const gate = new THREE.Group();
    gate.position.set(0, 0, 10.6);
    for (const gx of [-2.85, 2.85]) {
      const p = new THREE.Mesh(new THREE.BoxGeometry(0.85, 4.1, 0.85), marbleMat);
      p.position.set(gx, 2.05, 0);
      const cap = new THREE.Mesh(new THREE.SphereGeometry(0.5, 12, 10), domeMat);
      cap.position.set(gx, 4.35, 0);
      gate.add(p, cap);
    }
    const arch = new THREE.Mesh(new THREE.TorusGeometry(2.85, 0.36, 10, 24, Math.PI), domeMat);
    arch.position.set(0, 3.05, 0);
    gate.add(arch);
    const fin = createCrescentFinial(0xe9a320, 0.72);
    fin.position.set(0, 6.1, 0);
    gate.add(fin);
    decorRoot.add(gate);
  }

  if (has('gazebo_santai')) {
    const gz = new THREE.Group();
    gz.position.set(9.8, 0, -0.5);
    const floor = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.8, 0.25, 8), marbleMat);
    floor.position.y = 0.125;
    gz.add(floor);
    const rug = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 1.75, 0.05, 8), new THREE.MeshStandardMaterial({ map: textures.carpet, roughness: 0.9 }));
    rug.position.y = 0.27;
    gz.add(rug);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 2.6, 8), marbleMat);
      col.position.set(Math.cos(a) * 2.2, 1.5, Math.sin(a) * 2.2);
      gz.add(col);
    }
    const roof = new THREE.Mesh(new THREE.SphereGeometry(2.4, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.52), domeMat);
    roof.position.y = 2.68;
    gz.add(roof);
    const fin = createCrescentFinial(0xe9a320, 0.7);
    fin.position.y = 5.05;
    gz.add(fin);
    decorRoot.add(gz);
  }

  enableShadows(decorRoot, true, true);
}

/** Rebuild Market Complex, Pool, Restaurant, Playground, Clock Tower, Fortress, Soldiers & Vehicles */
export function rebuildCityFacilitiesGroup(
  cityRoot: THREE.Group,
  cityDynamic: CityDynamicRefs,
  ownedCityIds: string[],
  textures: WorldTextures,
) {
  while (cityRoot.children.length > 0) cityRoot.remove(cityRoot.children[0]);
  cityDynamic.cars = [];
  cityDynamic.guards = [];
  cityDynamic.helicopter = null;
  cityDynamic.helicopterRotor = null;
  cityDynamic.helicopterTailRotor = null;
  cityDynamic.airplane = null;

  const has = (id: string) => ownedCityIds.includes(id);

  const stoneMat = new THREE.MeshStandardMaterial({ map: textures.stone, roughness: 0.78 });
  const woodMat = new THREE.MeshStandardMaterial({ map: textures.wood, roughness: 0.8 });
  const creamMat = new THREE.MeshStandardMaterial({ color: 0xf7efe0, roughness: 0.68 });
  const marbleMat = new THREE.MeshStandardMaterial({ color: 0xfaf7f0, roughness: 0.38 });
  const emeraldMat = new THREE.MeshStandardMaterial({ color: 0x0d7a67, roughness: 0.45 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xe9a320, roughness: 0.25, metalness: 0.72 });
  const glowMat = new THREE.MeshStandardMaterial({
    color: 0xffe49e,
    emissive: 0xf2a522,
    emissiveIntensity: 0.55,
    roughness: 0.2,
  });
  const poolMat = new THREE.MeshStandardMaterial({
    color: 0x20b2cc,
    roughness: 0.12,
    metalness: 0.3,
    emissive: 0x0b4b5c,
    emissiveIntensity: 0.2,
  });
  const darkSlateMat = new THREE.MeshStandardMaterial({ color: 0x3b4852, roughness: 0.78 });

  // 1. Kompleks Pasar & Pertokoan (SW open lawn: -15.6, 17.6)
  if (has('kompleks_pasar')) {
    const market = new THREE.Group();
    market.position.set(-15.6, 0, 17.6);
    const pad = new THREE.Mesh(new THREE.BoxGeometry(9.6, 0.14, 9.2), stoneMat);
    pad.position.y = 0.07;
    market.add(pad);

    const shopDefs: { x: number; z: number; ry: number; awning: number; wall: number }[] = [
      { x: -2.6, z: -2.2, ry: 0, awning: 0xc84b31, wall: 0xf7e7d0 },
      { x: 2.0, z: -2.2, ry: 0, awning: 0x0d7a67, wall: 0xedf6f3 },
      { x: -2.6, z: 2.4, ry: Math.PI, awning: 0xc98216, wall: 0xfbf1dc },
      { x: 2.0, z: 2.4, ry: Math.PI, awning: 0x1a6fa8, wall: 0xebf3fa },
    ];
    for (const sd of shopDefs) {
      const sh = new THREE.Group();
      sh.position.set(sd.x, 0.14, sd.z);
      sh.rotation.y = sd.ry;

      const body = new THREE.Mesh(
        new THREE.BoxGeometry(3.4, 2.75, 2.8),
        new THREE.MeshStandardMaterial({ color: sd.wall, roughness: 0.72 }),
      );
      body.position.y = 1.38;
      sh.add(body);

      const roofTrim = new THREE.Mesh(
        new THREE.BoxGeometry(3.7, 0.35, 3.1),
        new THREE.MeshStandardMaterial({ color: sd.awning, roughness: 0.6 }),
      );
      roofTrim.position.y = 2.85;
      sh.add(roofTrim);

      // Striped front canopy awning
      for (let i = 0; i < 4; i++) {
        const st = new THREE.Mesh(
          new THREE.BoxGeometry(0.84, 0.12, 1.35),
          new THREE.MeshStandardMaterial({
            color: i % 2 === 0 ? sd.awning : 0xfbf8f1,
            roughness: 0.65,
          }),
        );
        st.position.set(-1.26 + i * 0.84, 2.08, 1.9);
        st.rotation.x = 0.28;
        sh.add(st);
      }
      const win = new THREE.Mesh(new THREE.BoxGeometry(1.75, 1.05, 0.14), glowMat);
      win.position.set(-0.45, 1.35, 1.44);
      const door = new THREE.Mesh(new THREE.BoxGeometry(0.88, 1.65, 0.14), woodMat);
      door.position.set(1.05, 0.85, 1.44);
      sh.add(win, door);

      // Market fruit crate in front
      const crate = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.42, 0.55), woodMat);
      crate.position.set(-0.5, 0.21, 1.9);
      sh.add(crate);
      market.add(sh);
    }

    // Small sign post welcoming shoppers
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 2.8, 8), woodMat);
    post.position.set(4.2, 1.4, -3.5);
    const board = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.65, 0.14), emeraldMat);
    board.position.set(4.2, 2.6, -3.5);
    market.add(post, board);

    enableShadows(market, true, true);
    cityRoot.add(market);
  }

  // 2. Kolam Renang Modern (SE open lawn: 16.5, 17.2)
  if (has('kolam_renang')) {
    const pool = new THREE.Group();
    pool.position.set(16.5, 0, 17.2);

    const deck = new THREE.Mesh(new THREE.BoxGeometry(10.0, 0.18, 7.6), marbleMat);
    deck.position.y = 0.09;
    pool.add(deck);

    const basinEdge = new THREE.Mesh(
      new THREE.BoxGeometry(7.2, 0.22, 4.8),
      new THREE.MeshStandardMaterial({ color: 0xe6f2f5, roughness: 0.35 }),
    );
    basinEdge.position.set(-0.4, 0.14, 0);
    pool.add(basinEdge);

    const water = new THREE.Mesh(new THREE.BoxGeometry(6.6, 0.25, 4.2), poolMat);
    water.position.set(-0.4, 0.15, 0);
    pool.add(water);

    // Swimming lane lines
    const laneMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    for (const lz of [-0.95, 0.95]) {
      const lane = new THREE.Mesh(new THREE.BoxGeometry(6.1, 0.02, 0.08), laneMat);
      lane.position.set(-0.4, 0.29, lz);
      pool.add(lane);
    }

    // Diving board
    const divBase = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.55, 0.7), darkSlateMat);
    divBase.position.set(3.2, 0.42, 0);
    const divPlank = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.1, 0.58), marbleMat);
    divPlank.position.set(2.6, 0.74, 0);
    pool.add(divBase, divPlank);

    // Two colorful parasols & lounge chairs
    const umbColors = [0xc84b31, 0xe9a320];
    [-2.4, 1.5].forEach((ux, i) => {
      const uPole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 2.2, 8), woodMat);
      uPole.position.set(ux, 1.2, -3.0);
      const uTop = new THREE.Mesh(
        new THREE.ConeGeometry(1.25, 0.55, 8),
        new THREE.MeshStandardMaterial({ color: umbColors[i], roughness: 0.6 }),
      );
      uTop.position.set(ux, 2.35, -3.0);
      const lounger = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.28, 1.7), woodMat);
      lounger.position.set(ux + 0.85, 0.3, -3.0);
      pool.add(uPole, uTop, lounger);
    });

    enableShadows(pool, true, true);
    cityRoot.add(pool);
  }

  // 3. Restoran Halal & Kafe (East boulevard: 17.5, 2.0)
  if (has('restoran_halal')) {
    const rest = new THREE.Group();
    rest.position.set(17.5, 0, 2.0);
    rest.rotation.y = -Math.PI / 2;

    const pad = new THREE.Mesh(new THREE.BoxGeometry(8.6, 0.18, 8.2), stoneMat);
    pad.position.y = 0.09;
    rest.add(pad);

    const f1 = new THREE.Mesh(new THREE.BoxGeometry(6.8, 3.1, 4.6), creamMat);
    f1.position.set(0, 1.7, -1.1);
    const f2 = new THREE.Mesh(new THREE.BoxGeometry(5.6, 2.35, 3.8), woodMat);
    f2.position.set(0, 4.4, -1.2);
    const roof = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.32, 4.6), emeraldMat);
    roof.position.set(0, 5.7, -1.2);
    const sign = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.72, 0.22), goldMat);
    sign.position.set(0, 3.45, 1.35);
    const win1 = new THREE.Mesh(new THREE.BoxGeometry(4.4, 1.6, 0.18), glowMat);
    win1.position.set(0, 1.7, 1.24);
    const win2 = new THREE.Mesh(new THREE.BoxGeometry(3.6, 1.2, 0.18), glowMat);
    win2.position.set(0, 4.4, 0.74);
    rest.add(f1, f2, roof, sign, win1, win2);

    // Outdoor terrace tables & parasols
    for (const tx of [-2.1, 0, 2.1]) {
      const tbl = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.6, 0.1, 12), woodMat);
      tbl.position.set(tx, 0.85, 2.65);
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.16, 0.7, 8), darkSlateMat);
      leg.position.set(tx, 0.5, 2.65);
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.9, 6), woodMat);
      pole.position.set(tx, 1.6, 2.65);
      const umb = new THREE.Mesh(
        new THREE.ConeGeometry(0.95, 0.4, 8),
        new THREE.MeshStandardMaterial({ color: tx === 0 ? 0x0d7a67 : 0xc84b31, roughness: 0.6 }),
      );
      umb.position.set(tx, 2.55, 2.65);
      rest.add(tbl, leg, pole, umb);
    }

    enableShadows(rest, true, true);
    cityRoot.add(rest);
  }

  // 4. Alun-Alun & Taman Bermain (NE open lawn: 16.5, -12.0)
  if (has('taman_bunga_raya')) {
    const park = new THREE.Group();
    park.position.set(16.5, 0, -12.0);
    const pad = new THREE.Mesh(
      new THREE.CylinderGeometry(4.8, 5.0, 0.14, 18),
      new THREE.MeshStandardMaterial({ color: 0x8bc267, roughness: 0.92 }),
    );
    pad.position.y = 0.07;
    park.add(pad);

    // Colorful slide
    const slideMat = new THREE.MeshStandardMaterial({ color: 0xe9a320, roughness: 0.35 });
    const tower = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.9, 1.1), emeraldMat);
    tower.position.set(-1.6, 1.05, -0.8);
    const ramp = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.14, 2.8), slideMat);
    ramp.position.set(-1.6, 1.05, 0.85);
    ramp.rotation.x = 0.6;
    park.add(tower, ramp);

    // Swing frame
    const frameMat = new THREE.MeshStandardMaterial({ color: 0x1a6fa8, roughness: 0.45 });
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 3.2, 8), frameMat);
    bar.rotation.z = Math.PI / 2;
    bar.position.set(1.8, 2.4, -0.6);
    park.add(bar);
    for (const sx of [0.35, 3.25]) {
      const l1 = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 2.55, 8), frameMat);
      l1.position.set(sx, 1.25, -1.0);
      l1.rotation.x = 0.25;
      const l2 = l1.clone();
      l2.position.z = -0.2;
      l2.rotation.x = -0.25;
      park.add(l1, l2);
    }
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.08, 0.36), woodMat);
    seat.position.set(1.8, 0.68, -0.6);
    park.add(seat);

    // Flower beds ringing the playground
    const flColors = [0xf28ba8, 0xffd166, 0xffffff, 0xff8a5c];
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const fl = new THREE.Mesh(
        new THREE.SphereGeometry(0.32, 8, 6),
        new THREE.MeshStandardMaterial({ color: flColors[i % flColors.length], roughness: 0.6 }),
      );
      fl.position.set(Math.cos(a) * 4.15, 0.28, Math.sin(a) * 4.15);
      park.add(fl);
    }

    enableShadows(park, true, true);
    cityRoot.add(park);
  }

  // 5. Menara Jam & Perpustakaan Ilmuwan (NW-central back: -9.5, -19.2)
  if (has('menara_jam')) {
    const tower = new THREE.Group();
    tower.position.set(9.8, 0, -19.0);
    const base = new THREE.Mesh(new THREE.BoxGeometry(4.4, 2.8, 4.4), marbleMat);
    base.position.y = 1.4;
    const shaft = new THREE.Mesh(new THREE.BoxGeometry(2.6, 8.2, 2.6), creamMat);
    shaft.position.y = 6.9;
    const cornice = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.42, 3.2), emeraldMat);
    cornice.position.y = 11.0;
    const cap = new THREE.Mesh(
      new THREE.SphereGeometry(1.35, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.56),
      emeraldMat,
    );
    cap.position.y = 11.15;
    const fin = createCrescentFinial(0xffd56b, 0.85);
    fin.position.y = 12.5;
    tower.add(base, shaft, cornice, cap, fin);

    // 4-sided golden clock faces
    const dialMat = new THREE.MeshStandardMaterial({
      color: 0xfff8e6,
      emissive: 0xffd166,
      emissiveIntensity: 0.35,
      roughness: 0.25,
    });
    const rimMat = goldMat;
    const faces: [number, number, number][] = [
      [0, 1.32, 0],
      [0, -1.32, Math.PI],
      [1.32, 0, Math.PI / 2],
      [-1.32, 0, -Math.PI / 2],
    ];
    for (const [fx, fz, ry] of faces) {
      const f = new THREE.Group();
      f.position.set(fx, 9.2, fz);
      f.rotation.y = ry;
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.76, 0.08, 8, 20), rimMat);
      const dial = new THREE.Mesh(new THREE.CircleGeometry(0.74, 20), dialMat);
      const hand1 = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.48, 0.05), darkSlateMat);
      hand1.position.set(0, 0.16, 0.04);
      const hand2 = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.07, 0.05), darkSlateMat);
      hand2.position.set(0.14, 0, 0.04);
      f.add(rim, dial, hand1, hand2);
      tower.add(f);
    }

    enableShadows(tower, true, true);
    cityRoot.add(tower);
  }

  // Paved circular city road track whenever fortress or cars are built
  if (has('benteng_kota') || has('mobil_kota')) {
    const road = new THREE.Mesh(
      new THREE.RingGeometry(24.0, 27.6, 48),
      new THREE.MeshStandardMaterial({ color: 0x5c646c, roughness: 0.9 }),
    );
    road.rotation.x = -Math.PI / 2;
    road.position.y = 0.048;
    road.receiveShadow = true;
    cityRoot.add(road);

    // Subtle white dashed center lane marks
    const dashMat = new THREE.MeshBasicMaterial({ color: 0xf4efe4 });
    for (let i = 0; i < 36; i++) {
      const a = (i / 36) * Math.PI * 2;
      const dash = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 1.35), dashMat);
      dash.rotation.x = -Math.PI / 2;
      dash.rotation.z = -a;
      dash.position.set(Math.cos(a) * 25.8, 0.06, Math.sin(a) * 25.8);
      cityRoot.add(dash);
    }
  }

  // 6. Benteng Pertahanan Kota (Octagonal fortress wall ring + watchtowers at r=29.2)
  if (has('benteng_kota')) {
    const fort = new THREE.Group();
    const wallR = 29.2;
    const sides = 8;
    const wallMat = new THREE.MeshStandardMaterial({ color: 0xc8b493, roughness: 0.85 });

    for (let i = 0; i < sides; i++) {
      const a1 = (i / sides) * Math.PI * 2 + Math.PI / 8;
      const a2 = ((i + 1) / sides) * Math.PI * 2 + Math.PI / 8;
      const x1 = Math.cos(a1) * wallR;
      const z1 = Math.sin(a1) * wallR;
      const x2 = Math.cos(a2) * wallR;
      const z2 = Math.sin(a2) * wallR;

      // Corner watchtower
      const wt = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 2.0, 5.8, 10), wallMat);
      wt.position.set(x1, 2.9, z1);
      const wtCap = new THREE.Mesh(new THREE.ConeGeometry(1.9, 1.35, 10), emeraldMat);
      wtCap.position.set(x1, 6.45, z1);
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 2.2, 6), goldMat);
      pole.position.set(x1, 7.9, z1);
      const flag = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.65, 0.06), emeraldMat);
      flag.position.set(x1 + 0.62, 8.65, z1);
      fort.add(wt, wtCap, pole, flag);

      // Connecting wall segment (keep graceful grand south gate arch at i === 1)
      const len = Math.hypot(x2 - x1, z2 - z1);
      const wallSeg = new THREE.Group();
      wallSeg.position.set((x1 + x2) / 2, 0, (z1 + z2) / 2);
      wallSeg.rotation.y = -Math.atan2(z2 - z1, x2 - x1);

      const wallBody = new THREE.Mesh(new THREE.BoxGeometry(len - 2.2, 3.6, 1.15), wallMat);
      wallBody.position.y = 1.8;
      wallSeg.add(wallBody);

      // Battlement merlons
      const mCount = Math.floor(len / 2.2);
      for (let m = 0; m < mCount; m++) {
        const mx = -len / 2 + 1.8 + (m / Math.max(1, mCount - 1)) * (len - 3.6);
        const merlon = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.72, 1.2), wallMat);
        merlon.position.set(mx, 3.95, 0);
        wallSeg.add(merlon);
      }
      fort.add(wallSeg);
    }

    enableShadows(fort, true, true);
    cityRoot.add(fort);
  }

  // 7. Prajurit & Tentara Penjaga (4 friendly patrolling royal guards)
  if (has('prajurit_jaga')) {
    const guardSpots: { x: number; z: number; axis: 'x' | 'z'; amp: number; phase: number }[] = [
      { x: -4.2, z: -4.2, axis: 'x', amp: 1.4, phase: 0 },
      { x: 4.2, z: -4.2, axis: 'x', amp: 1.4, phase: Math.PI },
      { x: -4.0, z: 11.4, axis: 'x', amp: 1.3, phase: 1.2 },
      { x: 4.0, z: 11.4, axis: 'x', amp: 1.3, phase: 4.2 },
    ];
    const skinMat = new THREE.MeshStandardMaterial({ color: 0xe3b48c, roughness: 0.7 });
    const armorMat = new THREE.MeshStandardMaterial({ color: 0x0d7a67, roughness: 0.45, metalness: 0.25 });

    for (const gs of guardSpots) {
      const gg = new THREE.Group();
      gg.position.set(gs.x, 0, gs.z);
      const body = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.3, 1.05, 10), armorMat);
      body.position.y = 0.78;
      const sash = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.29, 0.14, 10), goldMat);
      sash.position.y = 0.72;
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), skinMat);
      head.position.y = 1.48;
      const helmet = new THREE.Mesh(new THREE.ConeGeometry(0.25, 0.34, 10), goldMat);
      helmet.position.y = 1.78;
      // Ceremonial round shield & banner spear
      const shield = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.08, 12), goldMat);
      shield.rotation.z = Math.PI / 2;
      shield.position.set(-0.34, 0.9, 0.16);
      const spear = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.035, 2.45, 6), woodMat);
      spear.position.set(0.34, 1.22, 0.1);
      const pennant = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.28, 0.03), emeraldMat);
      pennant.position.set(0.56, 2.15, 0.1);
      gg.add(body, sash, head, helmet, shield, spear, pennant);
      addShadowDisc(gg, textures.shadowDisc, 0.65);
      enableShadows(gg, true, true);
      cityRoot.add(gg);
      cityDynamic.guards.push({
        group: gg,
        baseX: gs.x,
        baseZ: gs.z,
        axis: gs.axis,
        amp: gs.amp,
        phase: gs.phase,
      });
    }
  }

  // 8. Mobil Keluarga & Kota (3 animated colorful cars on outer ring road)
  if (has('mobil_kota')) {
    const carColors = [0xc84b31, 0x0d7a67, 0xe9a320];
    const tireMat = new THREE.MeshStandardMaterial({ color: 0x1d252c, roughness: 0.85 });
    const glassMat = new THREE.MeshStandardMaterial({ color: 0xbde6f7, roughness: 0.12, metalness: 0.35 });

    carColors.forEach((hex, idx) => {
      const car = new THREE.Group();
      const bodyMat = new THREE.MeshStandardMaterial({ color: hex, roughness: 0.32, metalness: 0.2 });
      const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.62, 3.1), bodyMat);
      chassis.position.y = 0.52;
      const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.58, 1.75), bodyMat);
      cabin.position.set(0, 1.06, -0.15);
      const wind = new THREE.Mesh(new THREE.BoxGeometry(1.46, 0.42, 1.5), glassMat);
      wind.position.set(0, 1.06, -0.15);
      const headL = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.18, 0.1), glowMat);
      headL.position.set(-0.52, 0.56, 1.56);
      const headR = headL.clone();
      headR.position.x = 0.52;
      car.add(chassis, cabin, wind, headL, headR);

      for (const [wx, wz] of [
        [-0.86, 0.92],
        [0.86, 0.92],
        [-0.86, -0.92],
        [0.86, -0.92],
      ]) {
        const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.22, 12), tireMat);
        wheel.rotation.z = Math.PI / 2;
        wheel.position.set(wx, 0.32, wz);
        car.add(wheel);
      }

      enableShadows(car, true, true);
      cityRoot.add(car);
      cityDynamic.cars.push({
        group: car,
        angle: (idx / carColors.length) * Math.PI * 2,
        speed: 0.2 + idx * 0.025,
        radius: 25.8,
      });
    });
  }

  // 9. Helikopter Penyelamat (animated hovering & rotor spinning above city)
  if (has('helikopter_kota')) {
    const heli = new THREE.Group();
    const fuselageMat = new THREE.MeshStandardMaterial({ color: 0x0d7a67, roughness: 0.32, metalness: 0.28 });
    const canopyMat = new THREE.MeshStandardMaterial({ color: 0xa6e1f7, roughness: 0.12, metalness: 0.4 });
    const body = new THREE.Mesh(new THREE.BoxGeometry(1.75, 1.35, 3.2), fuselageMat);
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.86, 14, 12), canopyMat);
    nose.position.set(0, 0.05, 1.45);
    nose.scale.set(0.95, 0.78, 1.1);
    const tail = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.36, 3.2), fuselageMat);
    tail.position.set(0, 0.18, -2.9);
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.1, 0.68), goldMat);
    fin.position.set(0, 0.65, -4.3);

    // Skids
    for (const sx of [-0.72, 0.72]) {
      const skid = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.8, 8), darkSlateMat);
      skid.rotation.x = Math.PI / 2;
      skid.position.set(sx, -0.95, 0.1);
      const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.65, 6), darkSlateMat);
      strut.position.set(sx, -0.68, 0.4);
      heli.add(skid, strut);
    }

    // Spinning top main rotor
    const rotorHub = new THREE.Group();
    rotorHub.position.set(0, 0.96, 0);
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.1, 0.35, 8), darkSlateMat);
    const b1 = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.05, 0.24), darkSlateMat);
    const b2 = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.05, 5.6), darkSlateMat);
    rotorHub.add(mast, b1, b2);

    // Spinning tail rotor
    const tailRotor = new THREE.Group();
    tailRotor.position.set(0.26, 0.65, -4.3);
    const tb = new THREE.Mesh(new THREE.BoxGeometry(0.04, 1.15, 0.12), goldMat);
    tailRotor.add(tb);

    heli.add(body, nose, tail, fin, rotorHub, tailRotor);
    heli.position.set(16, 13.5, 0);
    enableShadows(heli, false, false);
    cityRoot.add(heli);
    cityDynamic.helicopter = heli;
    cityDynamic.helicopterRotor = rotorHub;
    cityDynamic.helicopterTailRotor = tailRotor;
  }

  // 10. Pesawat Terbang Kota (graceful high-altitude cruising airplane)
  if (has('pesawat_kota')) {
    const plane = new THREE.Group();
    const whiteMat = new THREE.MeshStandardMaterial({ color: 0xfafaf8, roughness: 0.28, metalness: 0.18 });
    const fuse = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.48, 6.2, 14), whiteMat);
    fuse.rotation.x = Math.PI / 2;
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.62, 12, 10), whiteMat);
    nose.position.z = 3.1;
    nose.scale.set(1, 0.92, 1.6);
    const wing = new THREE.Mesh(new THREE.BoxGeometry(7.8, 0.14, 1.45), emeraldMat);
    wing.position.set(0, -0.05, 0.3);
    const tailWing = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.12, 0.85), emeraldMat);
    tailWing.position.set(0, 0.1, -2.55);
    const tailFin = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.55, 1.1), goldMat);
    tailFin.position.set(0, 0.82, -2.6);
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(1.28, 0.18, 5.4), emeraldMat);
    stripe.position.set(0, 0.05, 0);

    plane.add(fuse, nose, wing, tailWing, tailFin, stripe);
    plane.position.set(-22, 19.5, -10);
    enableShadows(plane, false, false);
    cityRoot.add(plane);
    cityDynamic.airplane = plane;
  }
}

/** Populate garden plant container for a given seed ID */
export function buildPlantMesh(seedId: string): THREE.Group {
  const g = new THREE.Group();
  const seed = SEED_CATALOG.find((s) => s.id === seedId);
  const accent = seed ? new THREE.Color(seed.colorHex) : new THREE.Color(0xe07a8c);

  if (seedId === 'melati') {
    const bushMat = new THREE.MeshStandardMaterial({ color: 0x3b844f, roughness: 0.8 });
    const petalMat = new THREE.MeshStandardMaterial({ color: accent, roughness: 0.55 });
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.26, 8, 6), bushMat);
      leaf.position.set(Math.cos(a) * 0.36, 0.2, Math.sin(a) * 0.3);
      g.add(leaf);
      const fl = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 6), i % 2 === 0 ? petalMat : new THREE.MeshStandardMaterial({ color: 0xfffaf0, roughness: 0.5 }));
      fl.position.set(Math.cos(a) * 0.36, 0.44, Math.sin(a) * 0.3);
      g.add(fl);
    }
  } else {
    const trunkH = seedId === 'kurma' ? 1.85 : 1.15;
    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.1, 0.16, trunkH, 8),
      new THREE.MeshStandardMaterial({ color: 0x7c5332, roughness: 0.9 }),
    );
    trunk.position.y = trunkH / 2;
    g.add(trunk);

    const canopyColor =
      seedId === 'zaitun'
        ? 0x6b9468
        : seedId === 'emas'
          ? 0x19996d
          : 0x3c8a4f;
    const canopy = new THREE.Mesh(
      seedId === 'kurma' ? new THREE.ConeGeometry(0.95, 0.85, 7) : new THREE.IcosahedronGeometry(0.75, 1),
      new THREE.MeshStandardMaterial({ color: canopyColor, roughness: 0.72 }),
    );
    canopy.position.y = trunkH + 0.35;
    g.add(canopy);

    const fruitMat = new THREE.MeshStandardMaterial({
      color: accent,
      roughness: seedId === 'emas' ? 0.18 : 0.45,
      metalness: seedId === 'emas' ? 0.7 : 0.05,
      emissive: seedId === 'emas' ? accent : 0x000000,
      emissiveIntensity: seedId === 'emas' ? 0.45 : 0,
    });
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + 0.3;
      const fruit = new THREE.Mesh(new THREE.SphereGeometry(0.13, 8, 8), fruitMat);
      fruit.position.set(Math.cos(a) * 0.48, trunkH + 0.25 + (i % 2) * 0.2, Math.sin(a) * 0.48);
      g.add(fruit);
    }
  }
  enableShadows(g, true, true);
  return g;
}

/** Distinct composite character mesh for NPCs */
export function createNpcMesh(
  npcId: NpcRoleId,
  accentHex: string,
  shadowTex: THREE.Texture,
): THREE.Group {
  const g = new THREE.Group();
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xe3b48c, roughness: 0.72 });
  const robeMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(accentHex), roughness: 0.68 });
  const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf7f2e7, roughness: 0.75 });
  const brownMat = new THREE.MeshStandardMaterial({ color: 0x6e4a2e, roughness: 0.85 });

  if (npcId === 'pengemis') {
    // Seated modestly on mat asking gently for help
    const body = new THREE.Mesh(new THREE.ConeGeometry(0.46, 0.95, 10), brownMat);
    body.position.y = 0.48;
    const shawl = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.44, 0.36, 10), robeMat);
    shawl.position.y = 0.72;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.26, 12, 10), skinMat);
    head.position.y = 1.18;
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.26, 0.14, 12), whiteMat);
    cap.position.y = 1.38;
    const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.14, 0.12, 10), new THREE.MeshStandardMaterial({ color: 0x9e6a3a, roughness: 0.7 }));
    bowl.position.set(0, 0.08, 0.62);
    g.add(body, shawl, head, cap, bowl);
    addShadowDisc(g, shadowTex, 0.85);
  } else if (npcId === 'terjatuh') {
    // Kneeling / leaning Elder beside spilled groceries
    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.32, 0.85, 10), robeMat);
    torso.position.set(0, 0.65, 0.1);
    torso.rotation.x = 0.48;
    const legs = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.28, 0.65), whiteMat);
    legs.position.set(0, 0.18, -0.18);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.25, 12, 10), skinMat);
    head.position.set(0, 1.12, 0.34);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.25, 0.13, 12), whiteMat);
    cap.position.set(0, 1.32, 0.36);
    g.add(torso, legs, head, cap);
    addShadowDisc(g, shadowTex, 0.9);
  } else {
    // Standing NPCs (Ustaz Bilal, Nadia, Pak Umar, Bu Aisyah)
    const body = new THREE.Mesh(
      new THREE.CylinderGeometry(0.25, npcId === 'teman' || npcId === 'toko' ? 0.46 : 0.38, 1.18, 12),
      npcId === 'ustaz' ? whiteMat : robeMat,
    );
    body.position.y = 0.68;
    const sash = new THREE.Mesh(new THREE.CylinderGeometry(0.29, 0.3, 0.16, 12), npcId === 'ustaz' ? robeMat : whiteMat);
    sash.position.y = 0.82;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.25, 14, 12), skinMat);
    head.position.y = 1.5;
    g.add(body, sash, head);

    if (npcId === 'teman' || npcId === 'toko') {
      // Modest hijab veil
      const hijab = new THREE.Mesh(new THREE.SphereGeometry(0.285, 12, 10), npcId === 'teman' ? whiteMat : new THREE.MeshStandardMaterial({ color: 0xf4e3be, roughness: 0.72 }));
      hijab.position.set(0, 1.53, -0.05);
      const drape = new THREE.Mesh(new THREE.ConeGeometry(0.36, 0.52, 10), hijab.material);
      drape.position.set(0, 1.24, -0.06);
      g.add(hijab, drape);
    } else if (npcId === 'pekebun') {
      // Wide brimmed farmer sun hat
      const hatBrim = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.58, 0.08, 14), new THREE.MeshStandardMaterial({ color: 0xd9b36c, roughness: 0.88 }));
      hatBrim.position.y = 1.72;
      const hatTop = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.25, 12), hatBrim.material);
      hatTop.position.y = 1.88;
      g.add(hatBrim, hatTop);
    } else {
      // Ustaz peci / kopiah
      const peci = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.25, 0.18, 12), new THREE.MeshStandardMaterial({ color: 0x172a3a, roughness: 0.78 }));
      peci.position.y = 1.72;
      g.add(peci);
    }
    addShadowDisc(g, shadowTex, 0.75);
  }

  enableShadows(g, true, true);
  return g;
}

export interface PlayerAvatarRefs {
  root: THREE.Group;
  body: THREE.Group;
  legL: THREE.Mesh;
  legR: THREE.Mesh;
  armL: THREE.Mesh;
  armR: THREE.Mesh;
  crown: THREE.Group;
}

/** Playable Muslim child hero avatar with animated limbs, cape & unlockable City Leader crown */
export function createPlayerAvatar(shadowTex: THREE.Texture): PlayerAvatarRefs {
  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);

  const skinMat = new THREE.MeshStandardMaterial({ color: 0xe6b992, roughness: 0.68 });
  const tunicMat = new THREE.MeshStandardMaterial({ color: 0x0d7a67, roughness: 0.6 });
  const pantMat = new THREE.MeshStandardMaterial({ color: 0xf4ede0, roughness: 0.78 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xe9a320, roughness: 0.25, metalness: 0.72 });
  const capeMat = new THREE.MeshStandardMaterial({ color: 0xc98216, roughness: 0.62, side: THREE.DoubleSide });

  const legL = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.1, 0.56, 8), pantMat);
  legL.position.set(-0.15, 0.28, 0);
  const legR = legL.clone();
  legR.position.x = 0.15;

  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.3, 0.72, 12), tunicMat);
  torso.position.y = 0.86;
  const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.29, 0.1, 12), goldMat);
  belt.position.y = 0.66;

  // Little superhero cape trailing slightly behind
  const cape = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.62, 0.05), capeMat);
  cape.position.set(0, 0.82, -0.27);
  cape.rotation.x = 0.18;

  const armL = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.075, 0.5, 8), tunicMat);
  armL.position.set(-0.34, 0.9, 0);
  const armR = armL.clone();
  armR.position.x = 0.34;

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.25, 16, 14), skinMat);
  head.position.y = 1.46;

  // Friendly dark eyes facing +Z
  const eyeMat = new THREE.MeshBasicMaterial({ color: 0x172a3a });
  const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.032, 6, 6), eyeMat);
  eyeL.position.set(-0.085, 1.48, 0.22);
  const eyeR = eyeL.clone();
  eyeR.position.x = 0.085;

  const peci = new THREE.Mesh(
    new THREE.CylinderGeometry(0.22, 0.24, 0.17, 12),
    new THREE.MeshStandardMaterial({ color: 0x172a3a, roughness: 0.75 }),
  );
  peci.position.y = 1.68;

  // Gleaming golden City Leader Crown (shown when isCityLeader === true)
  const crown = new THREE.Group();
  crown.position.y = 1.82;
  const band = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.21, 0.14, 12), goldMat);
  crown.add(band);
  const gemMat = new THREE.MeshStandardMaterial({
    color: 0x0ea88d,
    emissive: 0x066b59,
    emissiveIntensity: 0.5,
    roughness: 0.15,
  });
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const spike = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.18, 6), goldMat);
    spike.position.set(Math.cos(a) * 0.18, 0.14, Math.sin(a) * 0.18);
    crown.add(spike);
    const gem = new THREE.Mesh(new THREE.SphereGeometry(0.036, 6, 6), gemMat);
    gem.position.set(Math.cos(a) * 0.21, 0.02, Math.sin(a) * 0.21);
    crown.add(gem);
  }
  crown.visible = false;

  body.add(legL, legR, torso, belt, cape, armL, armR, head, eyeL, eyeR, peci, crown);
  addShadowDisc(root, shadowTex, 0.68);
  enableShadows(root, true, true);

  return { root, body, legL, legR, armL, armR, crown };
}
