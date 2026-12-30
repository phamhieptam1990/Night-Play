/* rb-voice-btn.js - nút tắt/bật giọng Rubi trên màn bài học (cạnh nút đóng), riêng với tiếng hiệu ứng. API: createVoiceButton() -> { show(on) }. */
const ON = '<path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M16.5 9a4 4 0 010 6M19 6.5a8 8 0 010 11"/>', OFF = '<path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M16.5 9.5l5 5M21.5 9.5l-5 5"/>';

export function createVoiceButton() {
  const RB = window.RB, b = document.createElement('button'); b.id = 'rb-voice'; b.type = 'button'; b.hidden = true; document.body.appendChild(b);
  function paint() {
    const on = RB.voice ? RB.voice.isOn() : true, en = RB.i18n && RB.i18n.lang === 'en';
    b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true">' + (on ? ON : OFF) + '</svg>'; b.setAttribute('aria-pressed', String(on));
    b.setAttribute('aria-label', en ? 'Rubi’s voice' : 'Giọng Rubi'); b.title = en ? (on ? 'Mute Rubi' : 'Unmute Rubi') : (on ? 'Tắt giọng Rubi' : 'Bật giọng Rubi');
  }
  b.addEventListener('click', () => { if (RB.voice) RB.voice.set(!RB.voice.isOn()); paint(); });
  addEventListener('rb:voice', paint); addEventListener('rb:lang', paint);
  return { show(v) { b.hidden = !v; if (v) paint(); } };
}
