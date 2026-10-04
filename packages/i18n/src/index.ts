export { en, type EnDict } from './en';
export { hi } from './hi';
export type Locale = 'en' | 'hi';

import type { EnDict } from './en';
import { en } from './en';
import { hi } from './hi';

export const messages: Record<Locale, EnDict> = { en, hi };
export type Dict = EnDict;
