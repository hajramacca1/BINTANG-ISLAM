import type { PlayerProgress, WorldState } from './types';
import { WORLD_STORIES_100, type NpcRoleId, type WorldStory } from './stories100Data';
import {
  CITY_FACILITIES,
  DECOR_ITEMS,
  GARDEN_TIERS,
  PALACE_STAGES,
  SEED_CATALOG,
} from './worldShopData';

export const LEADER_STORY_REQUIREMENT = 5;

export function createInitialWorldState(): WorldState {
  return {
    spendablePahala: 120, // Hadiah awal agar anak langsung bisa mencoba beli lampu/tanam pohon!
    completedStoryIds: [],
    sedekahCount: 0,
    ibadahCount: 0,
    palaceLevel: 0,
    palaceStyleId: 'klasik',
    ownedDecorIds: [],
    ownedCityIds: [],
    isCityLeader: false,
    gardenTier: 0,
    plantedPlots: {},
    selectedSeedId: 'melati',
    orbsCollected: 0,
  };
}

/** Multiplier grows as the child consistently gives sedekah and performs ibadah */
export function getBerkahMultiplier(sedekahCount: number, ibadahCount: number): number {
  const deeds = sedekahCount + ibadahCount;
  if (deeds >= 16) return 2.0;
  if (deeds >= 10) return 1.6;
  if (deeds >= 5) return 1.35;
  if (deeds >= 2) return 1.15;
  return 1.0;
}

export function getUnlockedPlotCount(gardenTier: number): number {
  const def = GARDEN_TIERS.find((g) => g.tier === gardenTier);
  return def ? def.plots : 6;
}

export function computeWorldStoryReward(
  basePoints: number,
  sedekahCount: number,
  ibadahCount: number,
): number {
  if (basePoints <= 0) return 0;
  const mult = getBerkahMultiplier(sedekahCount, ibadahCount);
  return Math.round(basePoints * mult);
}

export function getNextStoryForNpc(
  npcId: Exclude<NpcRoleId, 'toko'>,
  completedStoryIds: string[],
): WorldStory {
  const npcStories = WORLD_STORIES_100.filter((s) => s.npcId === npcId);
  const uncompleted = npcStories.find((s) => !completedStoryIds.includes(s.id));
  if (uncompleted) return uncompleted;
  // If all stories for this NPC are done, cycle back deterministically
  return npcStories[completedStoryIds.length % npcStories.length] ?? WORLD_STORIES_100[0];
}

export function applyWorldStoryChoice(
  progress: PlayerProgress,
  params: {
    storyId: string;
    basePoints: number;
    tier: 'utama' | 'biasa' | 'keliru';
    isSedekah?: boolean;
    isIbadah?: boolean;
  },
): { nextProgress: PlayerProgress; earnedPoints: number; newMultiplier: number } {
  const w = progress.world;
  const gainedSedekah = params.tier !== 'keliru' && params.isSedekah ? 1 : 0;
  const gainedIbadah = params.tier !== 'keliru' && params.isIbadah ? 1 : 0;

  const nextSedekah = w.sedekahCount + gainedSedekah;
  const nextIbadah = w.ibadahCount + gainedIbadah;
  const earnedPoints = computeWorldStoryReward(
    params.basePoints,
    w.sedekahCount,
    w.ibadahCount,
  );

  const completedStoryIds = w.completedStoryIds.includes(params.storyId)
    ? w.completedStoryIds
    : params.tier !== 'keliru'
      ? [...w.completedStoryIds, params.storyId]
      : w.completedStoryIds;

  const nextWorld: WorldState = {
    ...w,
    spendablePahala: w.spendablePahala + earnedPoints,
    completedStoryIds,
    sedekahCount: nextSedekah,
    ibadahCount: nextIbadah,
  };

  return {
    nextProgress: {
      ...progress,
      totalPahala: progress.totalPahala + earnedPoints,
      world: nextWorld,
    },
    earnedPoints,
    newMultiplier: getBerkahMultiplier(nextSedekah, nextIbadah),
  };
}

export function applyCollectOrb(progress: PlayerProgress, orbPoints = 15): PlayerProgress {
  const mult = getBerkahMultiplier(progress.world.sedekahCount, progress.world.ibadahCount);
  const gained = Math.round(orbPoints * mult);
  return {
    ...progress,
    totalPahala: progress.totalPahala + gained,
    world: {
      ...progress.world,
      spendablePahala: progress.world.spendablePahala + gained,
      orbsCollected: progress.world.orbsCollected + 1,
    },
  };
}

export function buyPalaceUpgrade(
  progress: PlayerProgress,
): { ok: boolean; nextProgress: PlayerProgress; reason?: string } {
  const w = progress.world;
  const nextLevel = w.palaceLevel + 1;
  const stage = PALACE_STAGES.find((s) => s.level === nextLevel);
  if (!stage) {
    return { ok: false, nextProgress: progress, reason: 'Istana sudah mencapai tingkat maksimal!' };
  }
  if (w.spendablePahala < stage.cost) {
    return {
      ok: false,
      nextProgress: progress,
      reason: `Butuh ${stage.cost - w.spendablePahala} pahala lagi.`,
    };
  }
  return {
    ok: true,
    nextProgress: {
      ...progress,
      world: {
        ...w,
        spendablePahala: w.spendablePahala - stage.cost,
        palaceLevel: nextLevel,
      },
    },
  };
}

export function buyDecorItem(
  progress: PlayerProgress,
  itemId: string,
): { ok: boolean; nextProgress: PlayerProgress; reason?: string } {
  const w = progress.world;
  if (w.ownedDecorIds.includes(itemId)) {
    return { ok: false, nextProgress: progress, reason: 'Sudah dimiliki!' };
  }
  const item = DECOR_ITEMS.find((d) => d.id === itemId);
  if (!item) return { ok: false, nextProgress: progress, reason: 'Barang tidak ditemukan.' };
  if (w.spendablePahala < item.cost) {
    return {
      ok: false,
      nextProgress: progress,
      reason: `Butuh ${item.cost - w.spendablePahala} pahala lagi.`,
    };
  }
  return {
    ok: true,
    nextProgress: {
      ...progress,
      world: {
        ...w,
        spendablePahala: w.spendablePahala - item.cost,
        ownedDecorIds: [...w.ownedDecorIds, itemId],
      },
    },
  };
}

export function buyGardenExpansion(
  progress: PlayerProgress,
): { ok: boolean; nextProgress: PlayerProgress; reason?: string } {
  const w = progress.world;
  const nextTier = w.gardenTier + 1;
  const tierDef = GARDEN_TIERS.find((g) => g.tier === nextTier);
  if (!tierDef) {
    return { ok: false, nextProgress: progress, reason: 'Kebun sudah seluas maksimal!' };
  }
  if (w.spendablePahala < tierDef.cost) {
    return {
      ok: false,
      nextProgress: progress,
      reason: `Butuh ${tierDef.cost - w.spendablePahala} pahala lagi.`,
    };
  }
  return {
    ok: true,
    nextProgress: {
      ...progress,
      world: {
        ...w,
        spendablePahala: w.spendablePahala - tierDef.cost,
        gardenTier: nextTier,
      },
    },
  };
}

export function plantSeedOnPlot(
  progress: PlayerProgress,
  plotIndex: number,
  seedId: string,
): { ok: boolean; nextProgress: PlayerProgress; reason?: string } {
  const w = progress.world;
  const maxPlots = getUnlockedPlotCount(w.gardenTier);
  if (plotIndex < 0 || plotIndex >= maxPlots) {
    return { ok: false, nextProgress: progress, reason: 'Petak tanah belum dibuka.' };
  }
  if (w.plantedPlots[plotIndex]) {
    return { ok: false, nextProgress: progress, reason: 'Sudah ada tanaman di petak ini!' };
  }
  const seed = SEED_CATALOG.find((s) => s.id === seedId);
  if (!seed) return { ok: false, nextProgress: progress, reason: 'Bibit tidak ditemukan.' };
  if (w.spendablePahala < seed.cost) {
    return {
      ok: false,
      nextProgress: progress,
      reason: `Butuh ${seed.cost - w.spendablePahala} pahala lagi.`,
    };
  }
  return {
    ok: true,
    nextProgress: {
      ...progress,
      world: {
        ...w,
        spendablePahala: w.spendablePahala - seed.cost,
        plantedPlots: { ...w.plantedPlots, [plotIndex]: seed.id },
      },
    },
  };
}

export function harvestGardenPlots(
  progress: PlayerProgress,
): { ok: boolean; nextProgress: PlayerProgress; harvestedPoints: number } {
  const entries = Object.entries(progress.world.plantedPlots);
  if (entries.length === 0) {
    return { ok: false, nextProgress: progress, harvestedPoints: 0 };
  }
  let base = 0;
  for (const [, seedId] of entries) {
    const seed = SEED_CATALOG.find((s) => s.id === seedId);
    if (seed) base += seed.harvestPoints;
  }
  const mult = getBerkahMultiplier(progress.world.sedekahCount, progress.world.ibadahCount);
  const total = Math.round(base * mult);
  return {
    ok: true,
    harvestedPoints: total,
    nextProgress: {
      ...progress,
      totalPahala: progress.totalPahala + total,
      world: {
        ...progress.world,
        spendablePahala: progress.world.spendablePahala + total,
      },
    },
  };
}

export function setPalaceStyle(
  progress: PlayerProgress,
  styleId: 'alhambra' | 'modern' | 'klasik',
): PlayerProgress {
  return {
    ...progress,
    world: {
      ...progress.world,
      palaceStyleId: styleId,
    },
  };
}

export function canClaimCityLeader(world: WorldState): boolean {
  return (
    world.completedStoryIds.length >= LEADER_STORY_REQUIREMENT ||
    world.palaceLevel >= 2 ||
    world.ownedCityIds.length >= 2
  );
}

export function claimCityLeader(
  progress: PlayerProgress,
): { ok: boolean; nextProgress: PlayerProgress; reason?: string } {
  if (progress.world.isCityLeader) {
    return { ok: false, nextProgress: progress, reason: 'Kamu sudah menjadi Pemimpin Kota!' };
  }
  if (!canClaimCityLeader(progress.world)) {
    return {
      ok: false,
      nextProgress: progress,
      reason: `Selesaikan minimal ${LEADER_STORY_REQUIREMENT} cerita kebaikan atau bangun Istana Tahap 3 terlebih dulu!`,
    };
  }
  return {
    ok: true,
    nextProgress: {
      ...progress,
      totalPahala: progress.totalPahala + 150,
      world: {
        ...progress.world,
        isCityLeader: true,
        spendablePahala: progress.world.spendablePahala + 150,
      },
    },
  };
}

export function buyCityFacility(
  progress: PlayerProgress,
  facilityId: string,
): { ok: boolean; nextProgress: PlayerProgress; reason?: string } {
  const w = progress.world;
  if (w.ownedCityIds.includes(facilityId)) {
    return { ok: false, nextProgress: progress, reason: 'Bangunan/kendaraan ini sudah ada di kotamu!' };
  }
  const fac = CITY_FACILITIES.find((f) => f.id === facilityId);
  if (!fac) return { ok: false, nextProgress: progress, reason: 'Fasilitas tidak ditemukan.' };
  if (fac.requiresLeader && !w.isCityLeader) {
    return {
      ok: false,
      nextProgress: progress,
      reason: 'Dilantik dulu menjadi Pemimpin Kota untuk membangun benteng & kendaraan ini!',
    };
  }
  if (w.spendablePahala < fac.cost) {
    return {
      ok: false,
      nextProgress: progress,
      reason: `Butuh ${fac.cost - w.spendablePahala} pahala lagi.`,
    };
  }
  return {
    ok: true,
    nextProgress: {
      ...progress,
      world: {
        ...w,
        spendablePahala: w.spendablePahala - fac.cost,
        ownedCityIds: [...w.ownedCityIds, facilityId],
      },
    },
  };
}

