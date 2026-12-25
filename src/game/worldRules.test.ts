import assert from 'node:assert/strict';
import test from 'node:test';
import { createInitialProgress } from './rules';
import { WORLD_STORIES_200 } from './stories100Data';
import {
  applyWorldStoryChoice,
  buyCityFacility,
  buyDecorItem,
  buyGardenExpansion,
  buyPalaceUpgrade,
  canClaimCityLeader,
  claimCityLeader,
  getBerkahMultiplier,
  getNextStoryForNpc,
  harvestGardenPlots,
  plantSeedOnPlot,
  setPalaceStyle,
} from './worldRules';

test('WORLD_STORIES_200 contains exactly 200 unique good-deed stories', () => {
  assert.equal(WORLD_STORIES_200.length, 200);
  const ids = new Set(WORLD_STORIES_200.map((s) => s.id));
  const titles = new Set(WORLD_STORIES_200.map((s) => s.title));
  assert.equal(ids.size, 200);
  assert.equal(titles.size, 200);
  for (const s of WORLD_STORIES_200) {
    assert.equal(s.choices.length, 3);
    assert.ok(s.choices.some((c) => c.tier === 'utama' && c.points > 0));
    assert.ok(s.choices.some((c) => c.tier === 'keliru' && c.points === 0));
  }
});

test('best answer position is shuffled evenly across A, B, and C (not dominated by A)', () => {
  const counts = [0, 0, 0];
  for (const s of WORLD_STORIES_200) {
    const idx = s.choices.findIndex((c) => c.tier === 'utama');
    assert.ok(idx >= 0 && idx <= 2);
    counts[idx]++;
  }
  // Each slot should hold a healthy share (roughly 1/3 of 200 ≈ 66)
  for (const c of counts) {
    assert.ok(c >= 45 && c <= 90, `Uneven distribution detected: ${counts.join(', ')}`);
  }
});

test('sedekah and ibadah increase Berkah multiplier and reward points', () => {
  let p = createInitialProgress();
  assert.equal(getBerkahMultiplier(0, 0), 1.0);

  for (let i = 0; i < 6; i++) {
    const st = WORLD_STORIES_200[i];
    const best = st.choices.find((c) => c.tier === 'utama')!;
    const out = applyWorldStoryChoice(p, {
      storyId: st.id,
      basePoints: best.points,
      tier: 'utama',
      isSedekah: true,
    });
    p = out.nextProgress;
  }
  assert.ok(getBerkahMultiplier(p.world.sedekahCount, p.world.ibadahCount) >= 1.35);
  assert.equal(p.world.completedStoryIds.length, 6);
});

test('getNextStoryForNpc returns uncompleted stories for each NPC role', () => {
  for (const npc of ['pengemis', 'terjatuh', 'ustaz', 'teman', 'pekebun'] as const) {
    const s = getNextStoryForNpc(npc, []);
    assert.equal(s.npcId, npc);
  }
});

test('buying palace upgrades, styles, decor, garden, and city facilities works safely', () => {
  let p = createInitialProgress();
  p.world.spendablePahala = 3000;

  // Palace styles (Al-Hamra, Modern, Klasik)
  p = setPalaceStyle(p, 'alhambra');
  assert.equal(p.world.palaceStyleId, 'alhambra');
  p = setPalaceStyle(p, 'modern');
  assert.equal(p.world.palaceStyleId, 'modern');

  // Palace upgrade & decor & garden
  const up = buyPalaceUpgrade(p);
  assert.equal(up.ok, true);
  p = up.nextProgress;

  const lamp = buyDecorItem(p, 'lentera_halaman');
  assert.equal(lamp.ok, true);
  p = lamp.nextProgress;

  const exp = buyGardenExpansion(p);
  assert.equal(exp.ok, true);
  p = exp.nextProgress;

  const planted = plantSeedOnPlot(p, 0, 'kurma');
  assert.equal(planted.ok, true);
  p = planted.nextProgress;

  const harvest = harvestGardenPlots(p);
  assert.equal(harvest.ok, true);
  assert.ok(harvest.harvestedPoints >= 30);
  p = harvest.nextProgress;

  // City facilities unlocked before leadership
  const market = buyCityFacility(p, 'kompleks_pasar');
  assert.equal(market.ok, true);
  p = market.nextProgress;

  // Fortress requires City Leader first
  const lockedFort = buyCityFacility(p, 'benteng_kota');
  assert.equal(lockedFort.ok, false);

  const pool = buyCityFacility(p, 'kolam_renang');
  assert.equal(pool.ok, true);
  p = pool.nextProgress;

  // Now eligible to become Pemimpin Kota (2 city facilities built!)
  assert.equal(canClaimCityLeader(p.world), true);
  const leader = claimCityLeader(p);
  assert.equal(leader.ok, true);
  p = leader.nextProgress;
  assert.equal(p.world.isCityLeader, true);

  // Fortress, soldiers, cars, helicopter, airplane now unlock!
  for (const id of ['benteng_kota', 'prajurit_jaga', 'mobil_kota', 'helikopter_kota', 'pesawat_kota']) {
    const res = buyCityFacility(p, id);
    assert.equal(res.ok, true, `Failed to buy ${id}: ${res.reason}`);
    p = res.nextProgress;
  }
  assert.ok(p.world.ownedCityIds.includes('benteng_kota'));
  assert.ok(p.world.ownedCityIds.includes('pesawat_kota'));
});
