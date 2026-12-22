// Bốn ống khói: cùng cảnh boong thuyền, điểm xuất phát dưới chân ống khói số 3, nhìn ngước lên thân ống màu be, đai đen và dây néo (places.json: ống thứ tư là ống giả, không nối nồi hơi).
import { build as deck } from './tt-int-boat-deck.js';

export const build = (THREE, ctx) => deck(THREE, ctx, { funnels: true });
