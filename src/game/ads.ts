import { Capacitor, registerPlugin } from '@capacitor/core';
import { resume, suspend } from './audio';
import { ALL_OPEN, persist, save } from './store';

/** An ad between hunts, or one the player chooses to watch for help. */
export type AdKind = 'break' | 'help';
/** One ad after this many finished hunts. */
export const HUNTS_PER_AD = 3;
/** What an ad gives when time or darts ran out, once per hunt. */
export const AD_TIME = 15;
export const AD_DARTS = 3;

/** From AdMob. They are not secret. Test builds show Google's own test ads instead. */
const REAL: Record<AdKind, string> = { break: 'ca-app-pub-9414876205792490/8632364448', help: 'ca-app-pub-9414876205792490/9450622095' };
const TEST: Record<AdKind, string> = { break: 'ca-app-pub-3940256099942544/1033173712', help: 'ca-app-pub-3940256099942544/5224354917' };
const testing = import.meta.env.DEV || ALL_OPEN;
const unit = (k: AdKind) => (testing ? TEST[k] : REAL[k]);

/** Loads and shows ads. Replaced by a pretend one in the checks. */
export interface AdSource {
  load(kind: AdKind): Promise<unknown>;
  /** Resolves when the ad is gone: true if it was watched to the end. */
  show(kind: AdKind): Promise<boolean>;
}

/** Google's ads, in android/app/src/main/java/com/wilywilds/game/AdsPlugin.java. It marks every request as for a child. */
interface AdsPlugin {
  load(o: { kind: AdKind; adId: string }): Promise<void>;
  show(o: { kind: AdKind; muted: boolean }): Promise<{ watched: boolean }>;
}
const plugin = registerPlugin<AdsPlugin>('Ads');
const google: AdSource = {
  load: (kind) => plugin.load({ kind, adId: unit(kind) }),
  show: async (kind) => (await plugin.show({ kind, muted: save.muted })).watched,
};

let source: AdSource | null = Capacitor.isPluginAvailable('Ads') ? google : null;
/** When each ad was loaded. Google's ads expire after an hour. */
const loaded: Partial<Record<AdKind, number>> = {};
const loading = new Set<AdKind>();
const FRESH = 55 * 60e3;
export const adReady = (kind: AdKind) => !!source && Date.now() - (loaded[kind] ?? -Infinity) < FRESH;

/** Gets ads ready in the background. Without internet this does nothing, and the game goes on without ads. */
export function stockAds() {
  for (const kind of ['break', 'help'] as const) {
    if (!source || adReady(kind) || loading.has(kind)) continue;
    loading.add(kind);
    source
      .load(kind)
      .then(() => void (loaded[kind] = Date.now()))
      .catch(() => {})
      .finally(() => loading.delete(kind));
  }
}
async function show(kind: AdKind) {
  if (!source || !adReady(kind)) return false;
  delete loaded[kind];
  suspend();
  try {
    return await source.show(kind);
  } catch {
    return false;
  } finally {
    resume();
    stockAds();
  }
}

/** Is it time for an ad? `helped`: the player already watched one in this hunt. */
export const breakDue = (hunts: number, placeDone: boolean, helped: boolean) => !helped && (placeDone || hunts >= HUNTS_PER_AD);

/** After every finished hunt, caught or not. Tells if an ad belongs here, and starts counting again if so, even if there is no internet. */
export function countHunt(placeDone: boolean, helped: boolean) {
  save.hunts++;
  const due = breakDue(save.hunts, placeDone, helped);
  if (due || helped) save.hunts = 0;
  persist();
  return due;
}
export const showBreak = () => show('break');
/** True when the ad was watched to the end, so the help is earned. */
export const watchForHelp = () => show('help');

/** For the checks in tools/play.mjs. */
export function pretendAds(s: AdSource | null) {
  source = s;
  delete loaded.break;
  delete loaded.help;
  stockAds();
}
