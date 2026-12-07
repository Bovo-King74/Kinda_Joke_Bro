import { expect, it } from 'vitest';
import { fresh, flag, tick } from '../../src/domain/engine';
import { rooms } from '../../src/domain/content';
import { discovery, discoverExits, knownRoute } from '../../src/domain/discovery';
import { hearts, MAX_HEARTS,retry } from '../../src/domain/vitality';
it('hides undiscovered rooms and gated club, keeps unlocks across serialization', () => {
  const s = fresh(); discoverExits(s);
  expect(discovery(s, 'camera2')).toBe('blocked');
  expect(discovery(s, 'salotto')).toBe('unlocked');
  expect(knownRoute(s, 'camera2')).toEqual([]);
  s.visited.push('corridoio'); discoverExits(s);
  expect(discovery(s, 'piacere')).toBe('blocked');
  flag(s, 'goat-open'); discoverExits(s);
  const loaded = JSON.parse(JSON.stringify(s));
  expect(discovery(loaded, 'piacere')).toBe('unlocked');
  expect(knownRoute(loaded, 'piacere')).toEqual(['corridoio', 'piacere']);
});
it('explored requires inspecting room details, not simply entry', () => {
  const s = fresh();
  expect(discovery(s, 'ingresso')).toBe('visited');
  for (const p of rooms.ingresso.points) flag(s, `seen:ingresso:${p.id}`);
  expect(discovery(s, 'ingresso')).toBe('explored');
});
it('exposure damages health, checkpoint restores without losing key items', () => {
  const s = fresh(); s.keys.push('torcia'); s.inventory.push('pane');
  expect(hearts(s)).toBe(MAX_HEARTS);
  for(let i=0;i<MAX_HEARTS;i++) {
    s.room='bagno3'; s.x=rooms.bagno3.width/2; s.y=rooms.bagno3.height/2; s.exposure=99;
    s.daily.invincibleUntil=0;tick(s, 1, false);
  }
  expect(hearts(s)).toBe(0);retry(s);
  expect(s.room).toBe('ingresso'); expect(hearts(s)).toBe(MAX_HEARTS);
  expect(s.inventory).toEqual(['pane']); expect(s.keys).toEqual(['torcia']);
});
