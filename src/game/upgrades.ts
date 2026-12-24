/** What points can buy. Kept apart from the saved game, so it can be tested on its own. */
export type Upgrade = 'power' | 'speed' | 'focus';
export const UPGRADES: Upgrade[] = ['power', 'speed', 'focus'];
/** Points for level 1 to 5. Every level adds 5%. */
export const COSTS = [5000, 10000, 15000, 20000, 25000];
export const STEP = 0.05;

export interface Wallet {
  /** Everything ever earned. It decides the rank, so spending never lowers it. */
  points: number;
  spent: number;
  up: Record<Upgrade, number>;
}
export const balance = (w: Wallet) => w.points - w.spent;
/** 0.05 = 5% better. */
export const bonus = (w: Wallet, u: Upgrade) => w.up[u] * STEP;
export const nextCost = (w: Wallet, u: Upgrade): number | undefined => COSTS[w.up[u]];
export function buy(w: Wallet, u: Upgrade) {
  const cost = nextCost(w, u);
  if (cost === undefined || balance(w) < cost) return false;
  w.spent += cost;
  w.up[u]++;
  return true;
}
