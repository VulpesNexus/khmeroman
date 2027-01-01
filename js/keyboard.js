/*
 * A Khmer keyboard on the screen, for a desktop without one: the NiDA layout, as "Khmer (NIDA)" in the keyboard data of
 * Unicode CLDR 42 (Unicode License). Keys insert at the cursor of the field last typed in, the text box or any other
 * field of the page. On request, the keys of the physical keyboard type the same letters while the panel is open.
 * Any button that names a field in data-khmer-keyboard opens it for that field. Folded, it is a round button in a
 * corner and goes on serving the keys of the physical keyboard. The hyphen, which readings need and the layout lacks,
 * has a key of its own beside the space bar.
 */
(function (root) {
  "use strict";
  // Each key: [code of the physical key, plain, with Shift, with AltGr].
  const ROWS = [
    [["Backquote", "\u00AB", "\u00BB", "\u200D"], ["Digit1", "១", "!", "\u200C"], ["Digit2", "២", "ៗ", "@"], ["Digit3", "៣", "\u0022", "៑"], ["Digit4", "៤", "៛", "$"], ["Digit5", "៥", "%", "\u20AC"], ["Digit6", "៦", "៍", "៙"], ["Digit7", "៧", "័", "៚"], ["Digit8", "៨", "៏", "*"], ["Digit9", "៩", "(", "{"], ["Digit0", "០", ")", "}"], ["Minus", "ឥ", "៌", "\u00D7"], ["Equal", "ឲ", "=", "៎"]],
    [["KeyQ", "ឆ", "ឈ", ""], ["KeyW", "ឹ", "ឺ", ""], ["KeyE", "េ", "ែ", "ឯ"], ["KeyR", "រ", "ឬ", "ឫ"], ["KeyT", "ត", "ទ", ""], ["KeyY", "យ", "ួ", ""], ["KeyU", "ុ", "ូ", ""], ["KeyI", "ិ", "ី", "ឦ"], ["KeyO", "ោ", "ៅ", "ឱ"], ["KeyP", "ផ", "ភ", "ឰ"], ["BracketLeft", "ៀ", "ឿ", "ឩ"], ["BracketRight", "ឪ", "ឧ", "ឳ"], ["Backslash", "ឮ", "ឭ", "\u005C"]],
    [["KeyA", "ា", "ាំ", ""], ["KeyS", "ស", "ៃ", ""], ["KeyD", "ដ", "ឌ", ""], ["KeyF", "ថ", "ធ", ""], ["KeyG", "ង", "អ", ""], ["KeyH", "ហ", "ះ", ""], ["KeyJ", "្", "ញ", ""], ["KeyK", "ក", "គ", ""], ["KeyL", "ល", "ឡ", ""], ["Semicolon", "ើ", "ោះ", "៖"], ["Quote", "់", "៉", "ៈ"]],
    [["KeyZ", "ឋ", "ឍ", ""], ["KeyX", "ខ", "ឃ", ""], ["KeyC", "ច", "ជ", ""], ["KeyV", "វ", "េះ", ""], ["KeyB", "ប", "ព", ""], ["KeyN", "ន", "ណ", ""], ["KeyM", "ម", "ំ", ""], ["Comma", "ុំ", "ុះ", ","], ["Period", "។", "៕", "."], ["Slash", "៊", "?", "/"]]
  ];
  const SPACE = ["Space", "\u200B", " ", "\u00A0"];
  const NAMES = { "\u200B": "invisible space", " ": "space", "\u00A0": "no-break space", "\u200C": "ZWNJ", "\u200D": "ZWJ" };
  // The abbreviations stay as they are in every language.
  const named = t => { const { T } = root.KhmerTexts, name = NAMES[t]; return !name || /^ZW/.test(name) ? name : name === "space" ? T.said(name, "Space") : T(name); };
  // A mark that sits on a consonant is shown on a dotted circle.
  const shown = t => named(t) || (/^\p{M}/u.test(t) ? "\u25CC" + t : t);

  function start({ input, load, save }) {
    const { T } = root.KhmerTexts;
    const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };
    let panel = null, fab = null, folded = false, layer = 0, sticky = 0, physical = load() === true;
    const keys = new Map();
    // What writes the words on the panel and its buttons, now and again in another language.
    const words = [], write = now => { words.push(now); now(); };
    // The field the keys type in: the last one that had the cursor, or the text box once that field is gone.
    const typable = n => (n instanceof HTMLTextAreaElement || n instanceof HTMLInputElement && /^(text|search)$/.test(n.type)) && !n.readOnly && !n.disabled;
    let field = input;
    // The page builds its editor anew when the text or a setting changes: the field of the same name takes over.
    const target = () => field.isConnected ? field : (field = field.id && document.getElementById(field.id) || input);
    // Open means in use, shown or folded; shown means its keys are on the screen.
    const shown0 = () => !!panel && !panel.hidden;
    const opened = () => shown0() || folded;
    // The button of the field the keyboard types in is the one held down, among those made after it opened too.
    const mark = () => { for (const b of document.querySelectorAll("[data-khmer-keyboard]")) b.setAttribute("aria-pressed", opened() && document.getElementById(b.dataset.khmerKeyboard) === target()); };
    document.addEventListener("focusin", e => { if (typable(e.target)) { field = e.target; mark(); } });
    document.addEventListener("focusout", () => setTimeout(mark));

    function insert(text) {
      const input = target();
      input.setRangeText(text, input.selectionStart, input.selectionEnd, "end");
      input.dispatchEvent(new Event("input", { bubbles: true }));
    }
    function erase() {
      const input = target();
      if (input.selectionStart === input.selectionEnd) {
        if (!input.selectionStart) return;
        // One code point at a time, as Khmer keyboards do: a wrong vowel goes without its consonant.
        const before = input.value.slice(0, input.selectionStart), last = [...before].at(-1);
        input.setSelectionRange(before.length - last.length, before.length);
      }
      insert("");
    }
    function show(n) {
      layer = n;
      for (const [code, b] of keys) {
        if (code === "Hyphen") continue;
        const key = code === "Space" ? SPACE : ROWS.flat().find(k => k[0] === code), t = key[1 + n] || "";
        b.textContent = shown(t);
        b.disabled = !t;
        b.dataset.t = t;
        b.setAttribute("aria-label", named(t) || t);
        b.classList.toggle("is-word", !!NAMES[t]);
      }
      panel.querySelector("[data-layer='1']").setAttribute("aria-pressed", n === 1);
      panel.querySelector("[data-layer='2']").setAttribute("aria-pressed", n === 2);
    }
    function build() {
      const close = el("button", { type: "button", className: "icon-btn", innerHTML: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>' });
      write(() => { close.title = T("Close"); close.setAttribute("aria-label", T("Close the keyboard")); });
      const fold = el("button", { type: "button", className: "icon-btn", innerHTML: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" aria-hidden="true"><line x1="6" y1="12" x2="18" y2="12"/></svg>' });
      write(() => { fold.title = T("Minimize"); fold.setAttribute("aria-label", T("Minimize the keyboard")); });
      const box = el("input", { type: "checkbox", checked: physical });
      const title = el("span", { className: "kb-title" }), own = document.createTextNode("");
      const bar = el("div", { className: "kb-bar" }, title,
        el("label", { className: "sys-check kb-physical" }, box, el("span", { className: "check-box", innerHTML: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>' }), own), fold, close);
      panel = el("div", { className: "kb-panel", id: "keyboardPanel" }, bar);
      panel.setAttribute("role", "group");
      write(() => { title.textContent = T("Khmer keyboard"); own.data = T("Type with my own keys"); panel.setAttribute("aria-label", title.textContent); });
      const key = (code, cls = "") => { const b = el("button", { type: "button", className: "kb-key " + cls, lang: "km" }); keys.set(code, b); return b; };
      for (const row of ROWS) panel.append(el("div", { className: "kb-row" }, ...row.map(k => key(k[0]))));
      const mod = (n, text) => { const b = el("button", { type: "button", className: "kb-key kb-mod", textContent: text }); b.dataset.layer = n; return b; };
      const back = el("button", { type: "button", className: "kb-key kb-mod", textContent: "\u232B" });
      write(() => back.setAttribute("aria-label", T("Delete the sign before the cursor")));
      back.dataset.back = "1";
      // Not a key of the layout: the same on every layer.
      const hyphen = key("Hyphen", "kb-hyphen");
      hyphen.lang = "en"; hyphen.textContent = "-"; hyphen.dataset.t = "-";
      write(() => hyphen.setAttribute("aria-label", T.said("hyphen", "Hyphen")));
      panel.append(el("div", { className: "kb-row" }, mod(1, "Shift"), mod(2, "AltGr"), key("Space", "kb-space"), hyphen, back));
      document.body.append(panel);
      show(0);

      // The field keeps the focus, and its cursor, while the mouse works the keys.
      panel.addEventListener("pointerdown", e => { if (e.target.closest(".kb-key")) e.preventDefault(); });
      panel.addEventListener("click", e => {
        const b = e.target.closest(".kb-key");
        if (!b) return;
        if (b.dataset.layer) { sticky = sticky === +b.dataset.layer ? 0 : +b.dataset.layer; return show(sticky); }
        if (b.dataset.back) return erase();
        insert(b.dataset.t);
        // Shift and AltGr hold for one key, as on a phone.
        if (sticky) show(sticky = 0);
      });
      close.addEventListener("click", () => toggle(false));
      fold.addEventListener("click", () => minimize(true));
      buildFab();
      box.addEventListener("change", () => { physical = box.checked; save(physical); target().focus(); });
      // Moved by its bar, and kept inside the window. Let go near an edge, a corner, or the middle, it snaps there
      // and stays there when the window changes size. Its place is set in pixels from the start: a place given by
      // a transform would jump at the first move.
      let grip = null;
      bar.addEventListener("pointerdown", e => {
        if (e.target.closest("button, label")) return;
        const r = panel.getBoundingClientRect();
        grip = { x: e.clientX - r.left, y: e.clientY - r.top };
        bar.setPointerCapture(e.pointerId);
        e.preventDefault();
      });
      bar.addEventListener("pointermove", e => { if (grip) { at = { x: e.clientX - grip.x, y: e.clientY - grip.y }; place(); } });
      const drop = () => {
        if (!grip) return;
        grip = null;
        const r = panel.getBoundingClientRect(), s = spots(r);
        for (const axis of ["x", "y"]) {
          const near = Object.entries(s[axis]).find(([, v]) => Math.abs(v - (axis === "x" ? r.left : r.top)) <= SNAP);
          at[axis] = near ? near[0] : axis === "x" ? r.left : r.top;
        }
        place();
      };
      bar.addEventListener("pointerup", drop);
      bar.addEventListener("pointercancel", drop);
      addEventListener("resize", () => { if (!panel.hidden) place(); if (!fab.hidden) placeFab(); });
    }
    // The folded keyboard: a round button that opens it again. Dragged, it goes to the nearest corner of the window,
    // whatever the place of the panel, and starts at the bottom right.
    let corner = { x: "end", y: "end" };
    function placeFab(x, y) {
      const w = document.documentElement.clientWidth, h = document.documentElement.clientHeight, s = fab.offsetWidth || 48;
      fab.style.left = Math.round(x ?? (corner.x === "end" ? w - s - EDGE : EDGE)) + "px";
      fab.style.top = Math.round(y ?? (corner.y === "end" ? h - s - EDGE : EDGE)) + "px";
    }
    function buildFab() {
      fab = el("button", { type: "button", className: "kb-fab", hidden: true, innerHTML: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="6" width="20" height="12" rx="2"/><line x1="6" y1="10" x2="6" y2="10"/><line x1="10" y1="10" x2="10" y2="10"/><line x1="14" y1="10" x2="14" y2="10"/><line x1="18" y1="10" x2="18" y2="10"/><line x1="8" y1="14" x2="16" y2="14"/></svg>' });
      write(() => { fab.title = T("Show the Khmer keyboard"); fab.setAttribute("aria-label", fab.title); });
      fab.setAttribute("aria-controls", "keyboardPanel");
      fab.setAttribute("aria-expanded", "false");
      document.body.append(fab);
      let from = null, moved = false;
      // The field keeps the cursor while the button is pressed or dragged.
      fab.addEventListener("pointerdown", e => { const r = fab.getBoundingClientRect(); from = { x: e.clientX, y: e.clientY, dx: e.clientX - r.left, dy: e.clientY - r.top }; moved = false; fab.setPointerCapture(e.pointerId); e.preventDefault(); });
      fab.addEventListener("pointermove", e => {
        if (!from || !moved && Math.hypot(e.clientX - from.x, e.clientY - from.y) < 6) return;
        moved = true; placeFab(e.clientX - from.dx, e.clientY - from.dy);
      });
      const drop = () => {
        if (!from) return;
        from = null;
        if (!moved) return;
        const r = fab.getBoundingClientRect();
        corner = { x: r.left + r.width / 2 > document.documentElement.clientWidth / 2 ? "end" : "start", y: r.top + r.height / 2 > document.documentElement.clientHeight / 2 ? "end" : "start" };
        placeFab();
      };
      fab.addEventListener("pointerup", drop);
      fab.addEventListener("pointercancel", drop);
      // A drag ends in a click too: only a press in place opens the keyboard.
      fab.addEventListener("click", () => { if (moved) { moved = false; return; } minimize(false); });
    }
    function minimize(on) {
      folded = on; panel.hidden = on; fab.hidden = !on;
      if (on) { show(sticky = 0); placeFab(); } else place();
      mark(); target().focus();
    }
    // Where the panel is: a number of pixels, or the name of a spot, for each direction.
    const EDGE = 16, SNAP = 36;
    let at = { x: "center", y: "end" };
    function spots(r) {
      const w = document.documentElement.clientWidth, h = document.documentElement.clientHeight;
      return { x: { start: EDGE, center: (w - r.width) / 2, end: w - r.width - EDGE }, y: { start: EDGE, center: (h - r.height) / 2, end: h - r.height - EDGE } };
    }
    function place() {
      const r = panel.getBoundingClientRect(), s = spots(r);
      const put = (axis, size) => Math.round(Math.max(4, Math.min(typeof at[axis] === "string" ? s[axis][at[axis]] : at[axis], size - 4)));
      panel.style.left = put("x", document.documentElement.clientWidth - r.width) + "px";
      panel.style.top = put("y", document.documentElement.clientHeight - r.height) + "px";
    }
    function toggle(open = !opened()) {
      if (!panel) build();
      folded = false; fab.hidden = true;
      panel.hidden = !open;
      mark();
      if (open) place();
      if (open) target().focus(); else show(sticky = 0);
    }
    // A button opens the keyboard for its field, moves an open keyboard to its field, and closes it when it is there already.
    document.addEventListener("click", e => {
      const b = e.target.closest?.("[data-khmer-keyboard]"), to = b && document.getElementById(b.dataset.khmerKeyboard);
      if (!b) return;
      const here = !to || to === target();
      if (to) field = to;
      // Folded, it opens again, on the field of the button.
      if (folded) return minimize(false);
      if (opened() && !here) { target().focus(); return mark(); }
      toggle();
    });

    const held = e => e.getModifierState("AltGraph") || e.ctrlKey && e.altKey ? 2 : e.shiftKey ? 1 : 0;
    // Heard before the page does, so that Esc closes the keyboard and leaves what lies under it open.
    document.addEventListener("keydown", e => {
      if (!opened()) return;
      // Esc closes the keyboard on the screen; folded, it is out of the way and Esc is the page's.
      if (e.key === "Escape") { if (folded) return; e.preventDefault(); e.stopPropagation(); return toggle(false); }
      if (!typable(e.target)) return;
      if (!physical || e.isComposing) return;
      if (!sticky) show(held(e));
      const n = sticky || held(e);
      // Shortcuts keep their meaning: Ctrl+C is not a letter.
      if (n !== 2 && (e.ctrlKey || e.metaKey || e.altKey)) return;
      const k = e.code === "Space" ? SPACE : ROWS.flat().find(x => x[0] === e.code);
      if (!k) return;
      e.preventDefault();
      if (!k[1 + n]) return;
      insert(k[1 + n]);
      const b = keys.get(k[0]);
      if (folded) return;
      b.classList.add("is-down");
      setTimeout(() => b.classList.remove("is-down"), 120);
      if (sticky) show(sticky = 0);
    }, true);
    document.addEventListener("keyup", e => { if (opened() && typable(e.target) && physical && !sticky) show(held(e)); }, true);
    root.KhmerTexts.onChange(() => {
      if (!panel) return;
      for (const again of words) again();
      show(layer);
      if (shown0()) place();
    });
    return { sync: mark };
  }

  root.KhmerKeyboard = { ROWS, SPACE, start };
})(typeof globalThis !== "undefined" ? globalThis : this);
