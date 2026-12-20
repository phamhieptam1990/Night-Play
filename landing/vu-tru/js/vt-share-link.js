// Liên kết sâu: "Chia sẻ nơi này" -> URL /vu-tru/#<cảnh>-<id> (thiên thể #sao-hoa, nước #country-VNM, Mapillary #mly-lat,lon, đi bộ #walk-halong).
import { place, placeUrl } from './vt-share-ctx.js';
import { st } from './vt-share-text.js';
import { S } from './vt-ui-state.js';

export async function shareLink(say) {
  const p = place(), url = placeUrl(p), name = p.name[S.lang];
  if (navigator.share) { try { await navigator.share({ title: st('shareTitle'), text: st('shareText', { name }), url }); return; } catch (e) { if (e && e.name === 'AbortError') return; } }
  try { await navigator.clipboard.writeText(url); say(st('copied')); }
  catch (e) { const t = document.createElement('textarea'); t.value = url; document.body.append(t); t.select(); try { document.execCommand('copy'); say(st('copied')); } catch (e2) { say(url); } t.remove(); }
}
