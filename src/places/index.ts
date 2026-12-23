import { beach } from './beach';
import { canyon } from './canyon';
import { classroom } from './classroom';
import { court } from './court';
import { farm } from './farm';
import { funfair } from './funfair';
import { market } from './market';
import { museum } from './museum';
import { office } from './office';
import type { Place } from './place';
import { snow } from './snow';
import { space } from './space';

/** In the order they are unlocked, after the first four in game/data.ts. */
export const PLACES: Place[] = [classroom, beach, court, farm, office, snow, market, canyon, museum, funfair, space];
