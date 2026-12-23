// One way to move things: drag, or tap then tap (DESIGN.md 3.1). The machine is pure; bindPick wires it to pointer events.
export const TAP_MOVE = 10; export const TAP_MS = 400;

/**
 * hooks: targets(pieceId) -> [{ id, x, y }] valid targets with centres; radius -> snap radius in px;
 * onLift(id), onMove(id, dx, dy, nearestTargetId|null), onDrop(pieceId, targetId), onReturn(id),
 * onSelect(id|null, targets), (called with null to clear).
 */
export function createPick(hooks) {
  let pressed = null; let dragging = null; let selected = null; let pointer = null;
  const nearest = (id, x, y) => { let best = null; let bd = hooks.radius(); for (const t of hooks.targets(id)) { const d = Math.hypot(t.x - x, t.y - y); if (d <= bd) { bd = d; best = t.id; } } return best; };
  const select = (id) => { selected = id; hooks.onSelect(id, id === null ? [] : hooks.targets(id)); };
  return {
    get selected() { return selected; }, get dragging() { return dragging; },
    /** what: { piece } | { target } | {} (empty space) */
    down(what, x, y, t, pointerId = 0) {
      if (pointer !== null && pointer !== pointerId) return false;
      pointer = pointerId; pressed = { ...what, x0: x, y0: y, t0: t }; return true;
    },
    move(x, y, pointerId = 0) {
      if (!pressed || pointer !== pointerId) return;
      if (!dragging && pressed.piece && Math.hypot(x - pressed.x0, y - pressed.y0) >= TAP_MOVE) { dragging = pressed.piece; if (selected !== null) select(null); hooks.onLift(dragging); }
      if (dragging) hooks.onMove(dragging, x - pressed.x0, y - pressed.y0, nearest(dragging, x, y));
    },
    /** targetAt: the id of a target under the finger, if the DOM knows one. */
    up(x, y, t, targetAt = null, pointerId = 0) {
      if (!pressed || pointer !== pointerId) return;
      const p = pressed; pressed = null; pointer = null;
      if (dragging) {
        const id = dragging; dragging = null;
        const valid = hooks.targets(id).map((q) => q.id);
        const target = targetAt && valid.includes(targetAt) ? targetAt : nearest(id, x, y);
        if (target) hooks.onDrop(id, target); else hooks.onReturn(id);
        return;
      }
      if (p.piece) { if (selected === p.piece) select(null); else select(p.piece); return; }
      if (p.target) { if (selected !== null) { const id = selected; select(null); hooks.onDrop(id, p.target); } return; }
      if (selected !== null) select(null);
    },
    cancel(pointerId = 0) { if (pointer !== null && pointer !== pointerId) return; const id = dragging; pressed = null; dragging = null; pointer = null; if (id) hooks.onReturn(id); },
    deselect() { if (selected !== null) select(null); },
  };
}

/**
 * Wire a board element. Pieces are [data-piece], targets [data-target]. Elements with [data-locked] are not moved.
 * view: { targets(pieceId) -> [elements], drop(pieceId, targetId), pieceEl(id), isLocked?(id) }
 */
export function bindPick(board, view, { snap = () => Math.max(56, 0.08 * Math.min(board.clientWidth, board.clientHeight)) } = {}) {
  const centre = (el) => { const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; };
  let rings = [];
  const clearRings = () => { for (const r of rings) r.classList.remove('can', 'near', 'pulse'); rings = []; };
  const machine = createPick({
    radius: snap,
    targets: (id) => view.targets(id).map((el) => ({ id: el.dataset.target, ...centre(el), el })),
    onLift(id) { const el = view.pieceEl(id); el.classList.add('lifted'); view.onLift?.(id); for (const t of view.targets(id)) { t.classList.add('can'); rings.push(t); } },
    onMove(id, dx, dy, near) { const el = view.pieceEl(id); el.style.transform = `translate(${dx}px,${dy}px) scale(1.08)`; for (const t of rings) t.classList.toggle('near', t.dataset.target === near); },
    onDrop(id, target) { clearRings(); const el = view.pieceEl(id); if (el) { el.classList.remove('lifted'); el.style.transform = ''; } view.drop(id, target); },
    onReturn(id) { clearRings(); const el = view.pieceEl(id); if (el) { el.classList.remove('lifted'); el.classList.add('home'); el.style.transform = ''; setTimeout(() => el.classList.remove('home'), 260); } view.onReturn?.(id); },
    onSelect(id, targets) { clearRings(); for (const p of board.querySelectorAll('.selected')) p.classList.remove('selected'); if (id !== null) { view.pieceEl(id)?.classList.add('selected'); for (const t of view.targets(id)) { t.classList.add('can', 'pulse'); rings.push(t); } } view.onSelect?.(id); },
  });
  const find = (e, sel) => e.target.closest?.(sel);
  let turn = null;
  const down = (e) => {
    if (e.button > 0) return;
    const pe = find(e, '[data-piece]:not([data-locked])'); const te = find(e, '[data-target]');
    turn = pe && pe.hasAttribute('data-tapturn') ? { id: pe.dataset.piece, x: e.clientX, y: e.clientY } : null;
    if (!machine.down(pe ? { piece: pe.dataset.piece } : te ? { target: te.dataset.target } : {}, e.clientX, e.clientY, e.timeStamp, e.pointerId)) return;
    try { board.setPointerCapture(e.pointerId); } catch { /* mouse events may have nothing to capture */ }
  };
  const move = (e) => machine.move(e.clientX, e.clientY, e.pointerId);
  const up = (e) => {
    if (turn && !machine.dragging && Math.hypot(e.clientX - turn.x, e.clientY - turn.y) < TAP_MOVE) { const id = turn.id; turn = null; machine.cancel(e.pointerId); view.tap?.(id); return; }
    turn = null;
    let target = null;
    if (machine.dragging) { const els = document.elementsFromPoint(e.clientX, e.clientY); const t = els.find((x) => x.dataset?.target && view.targets(machine.dragging).includes(x)); if (t) target = t.dataset.target; }
    machine.up(e.clientX, e.clientY, e.timeStamp, target, e.pointerId);
  };
  const cancel = (e) => machine.cancel(e.pointerId);
  board.addEventListener('pointerdown', down); board.addEventListener('pointermove', move); board.addEventListener('pointerup', up); board.addEventListener('pointercancel', cancel);
  return { machine, destroy() { board.removeEventListener('pointerdown', down); board.removeEventListener('pointermove', move); board.removeEventListener('pointerup', up); board.removeEventListener('pointercancel', cancel); clearRings(); }, deselect() { machine.deselect(); } };
}
