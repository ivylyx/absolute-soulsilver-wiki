/* Touch assistance for the atlas. All changes stay local to the map. */
(() => {
  'use strict';
  if (!navigator.maxTouchPoints) return;

  let sheet, tap, pinch;
  const fingers = new Map();
  const closeSheet = () => { if (sheet?.open) sheet.close(); };

  function choose(hits) {
    const box = document.createElement('dialog');
    sheet = box;
    box.className = 'atlas-picker';
    box.setAttribute('aria-labelledby', 'atlas-picker-title');
    box.innerHTML = `<div class="atlas-picker-head">
      <h2 id="atlas-picker-title">选择地点</h2>
      <button type="button" aria-label="关闭地点选择" autofocus>${ic('x',20)}</button>
    </div>` + hits.map(({el}) => {
      const {p,ids} = state.found[+el.dataset.pin];
      return `<button type="button" class="atlas-option" data-detail="${el.dataset.detail}">
        <i class="mark m${p.type}" aria-hidden="true"></i><strong>${esc(p.name)}</strong>
        <small>${ids.length ? ids.length + ' 种' : kinds[p.type]}</small>${ic('chevron-right',17)}
      </button>`;
    }).join('');
    box.addEventListener('click', e => {
      if (e.target.closest('button')) box.close(); // The site's data-detail handler opens the chosen place.
      else if (e.target === box) {
        const r = box.getBoundingClientRect();
        if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) box.close();
      }
    });
    box.addEventListener('keydown', e => { if (e.key === 'Escape') e.stopPropagation(); });
    box.addEventListener('close', () => { box.remove(); if (sheet === box) sheet = null; }, {once:true});
    document.body.append(box);
    box.showModal();
  }

  // Wait for a native click, so scrolling or dragging never selects a location.
  document.addEventListener('click', e => {
    const view = e.target.closest('#view');
    if (!view || !e.detail || e.target.closest('.zoom') ||
        !(e.pointerType === 'touch' || e.sourceCapabilities?.firesTouchEvents || (!e.pointerType && tap))) return;
    const point = tap;
    tap = null;
    if (point?.skip) { e.stopPropagation(); return; }
    if (state.zoom > 1 || state.query.trim() || e.target.closest('.portrait,.hit') ||
        !document.getElementById('layers')?.hidden) return;
    const x = point?.x ?? e.clientX, y = point?.y ?? e.clientY;
    const hits = [];
    for (const el of view.querySelectorAll('[data-pin]:not([hidden])')) {
      const r = el.getBoundingClientRect();
      const distance = Math.hypot(x - r.left - r.width/2, y - r.top - r.height/2);
      if (distance <= 22) hits.push({el,distance});
    }
    hits.sort((a,b) => a.distance - b.distance);
    if (!hits.length || hits[0].distance > 17) return;
    if (hits.length === 1 && e.target.closest('[data-pin]') === hits[0].el) return;
    e.stopPropagation();
    if (hits.length > 1) choose(hits);
    else openEntry(hits[0].el.dataset.detail);
  }, true);

  // Anchor the point between two fingers. Single-finger panning remains in mapGestures.
  function pair() {
    const [a,b] = fingers.values();
    return {x:(a.x+b.x)/2, y:(a.y+b.y)/2, span:Math.max(8,Math.hypot(a.x-b.x,a.y-b.y))};
  }
  document.addEventListener('pointerdown', e => {
    if (e.isPrimary) { tap = pinch = null; fingers.clear(); }
    if (e.pointerType !== 'touch' || !e.target.closest('#view') || e.target.closest('.zoom')) return;
    const pos = {x:e.clientX,y:e.clientY};
    fingers.set(e.pointerId,pos);
    if (fingers.size === 1) tap = pos;
    if (fingers.size === 2) {
      tap.skip = true;
      pinch = pair();
    }
  }, true);

  document.addEventListener('pointermove', e => {
    if (!fingers.has(e.pointerId)) return;
    if (Math.hypot(tap.x-e.clientX,tap.y-e.clientY) > 7) tap.skip = true;
    fingers.set(e.pointerId, {x:e.clientX,y:e.clientY});
    if (!pinch) return;
    e.stopPropagation();
    const view = document.getElementById('view');
    if (!view || fingers.size !== 2) return;
    const next = pair(), r = view.getBoundingClientRect();
    const z = Math.min(4,Math.max(1,state.zoom*next.span/pinch.span));
    const ratio = z/state.zoom;
    const cx = r.left+r.width/2, cy = r.top+r.height/2;
    state.x = next.x-cx - (pinch.x-cx-state.x)*ratio;
    state.y = next.y-cy - (pinch.y-cy-state.y)*ratio;
    state.zoom = z;
    pinch = next;
    applyTransform();
  }, true);
  const release = e => {
    fingers.delete(e.pointerId);
    if (!fingers.size) pinch = null;
  };
  document.addEventListener('pointerup',release,true);
  document.addEventListener('pointercancel',release,true);
  window.addEventListener('hashchange',closeSheet);
})();
