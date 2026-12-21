// The wordmark rewritten by hand: hovering it, or a click that holds it, writes "Khmeroman" in Latin script over the
// lettering, each stroke in the order of the hand, while the lettering, one outline, is wiped away ahead of the pen. The hand is a drawing of nine letters after
// EMS Allure (Sheldon B. Michaels, after Allura by Rob Leuschke; SIL Open Font License, fonts/OFL-ems-allure.txt),
// with its letters joined and its line smoothed.
(function () {
  "use strict";
  const button = document.getElementById("wordmark");
  const fade = document.getElementById("kmFade");
  if (!button || !fade || !button.querySelector(".km-hand")) return;
  const HAND = { width: 4959.2, shift: 55.2, strokes: [[0,"M132 532C152 542 221 564 255 592C289 620 321 681 334 699C313 642 238 441 208 359C178 277 170 246 154 208C138 170 129 161 110 132C91 103 64 62 41 32C18 1 -14 -37 -25 -50"],[0,"M756 699C724 680 626 627 564 583C502 539 436 483 381 435C326 387 275 336 236 293C197 250 160 199 145 180"],[0,"M296 403C305 367 327 249 350 189C373 129 405 74 435 41C465 8 500 -8 529 -9C558 -11 588 10 612 30C636 50 657 82 676 108C695 134 719 170 728 183"],[1,"M728 183C752 205 810 265 872 315C934 365 1046 434 1102 482C1158 530 1185 568 1206 605C1227 642 1224 686 1228 702C1216 705 1177 725 1153 718C1129 711 1106 684 1083 662C1060 640 1038 620 1014 586C990 552 965 503 939 457C913 411 888 380 860 309C832 238 786 78 772 32C788 51 839 111 869 148C899 185 922 224 951 252C980 280 1023 301 1046 315C1069 329 1076 334 1087 334C1098 334 1107 324 1109 312C1111 300 1109 282 1099 261C1089 240 1062 214 1049 183C1036 152 1021 103 1020 76C1019 48 1028 28 1043 19C1058 9 1088 12 1109 19C1130 26 1150 45 1172 63C1194 81 1222 109 1241 129C1260 149 1280 174 1288 183"],[2,"M1288 183C1302 195 1349 232 1367 255C1385 278 1391 310 1396 321C1377 272 1304 77 1285 28C1297 41 1324 67 1358 104C1391 141 1454 218 1487 252C1520 286 1534 295 1553 309C1572 323 1588 332 1600 337C1612 342 1618 340 1622 340C1623 335 1630 323 1629 312C1628 301 1633 308 1616 274C1599 240 1543 135 1528 107C1546 122 1606 169 1638 195C1670 221 1694 245 1723 261C1752 277 1796 288 1811 293C1804 282 1782 263 1767 230C1752 197 1726 127 1720 94C1714 62 1721 50 1733 38C1745 25 1767 14 1792 19C1817 24 1850 42 1881 69C1912 97 1959 164 1975 183"],[3,"M1975 183C1991 182 2040 171 2070 176C2100 181 2129 199 2155 211C2181 223 2207 233 2224 249C2241 265 2255 289 2259 306C2263 323 2258 342 2246 350C2234 358 2216 366 2187 356C2158 346 2097 304 2070 287C2043 270 2039 268 2023 252C2007 236 1986 211 1972 192C1959 173 1947 156 1941 139C1935 122 1932 104 1935 88C1937 72 1939 57 1957 44C1974 31 2002 9 2038 9C2075 9 2147 32 2177 44C2207 56 2203 67 2221 82C2239 97 2267 118 2284 135C2301 152 2316 175 2322 183"],[4,"M2322 183C2333 200 2357 240 2388 287C2419 334 2487 434 2507 463C2489 451 2418 407 2400 391C2382 375 2398 371 2400 365C2402 359 2378 358 2413 356C2448 354 2578 354 2611 353C2592 330 2527 256 2498 214C2469 172 2443 133 2435 101C2427 69 2448 35 2451 22C2465 23 2506 10 2539 28C2572 47 2624 106 2649 132C2674 158 2683 174 2690 183"],[5,"M2917 337C2908 342 2885 369 2864 365C2843 361 2813 337 2788 315C2763 293 2734 259 2716 233C2698 207 2690 187 2681 161C2673 135 2656 101 2665 76C2674 50 2708 15 2735 9C2761 4 2795 24 2823 41C2851 58 2884 82 2905 110C2926 138 2943 185 2952 208C2961 231 2960 233 2961 246C2962 259 2961 278 2961 284C2958 284 2945 284 2942 284"],[5,"M2889 158C2892 148 2897 115 2905 101C2913 87 2924 77 2936 72C2948 68 2963 69 2977 76C2991 82 3001 92 3018 110C3035 128 3070 171 3081 183"],[6,"M3082 183C3095 195 3142 232 3160 255C3178 278 3184 310 3189 321C3170 272 3097 77 3078 28C3090 41 3117 67 3151 104C3184 141 3247 218 3280 252C3313 286 3327 295 3346 309C3365 323 3382 332 3393 337C3404 342 3411 340 3415 340C3416 335 3423 323 3422 312C3421 301 3426 308 3409 274C3392 240 3336 135 3321 107C3339 122 3398 169 3431 195C3464 221 3487 245 3516 261C3545 277 3589 288 3604 293C3597 282 3575 263 3560 230C3545 197 3519 127 3513 94C3507 62 3514 50 3526 38C3538 25 3560 14 3585 19C3610 24 3644 42 3674 69C3704 97 3752 164 3768 183"],[7,"M4124 343C4122 345 4128 354 4112 356C4096 358 4057 360 4030 356C4003 352 3981 347 3948 331C3915 315 3869 290 3835 261C3800 232 3760 186 3743 154C3727 122 3731 89 3737 66C3743 44 3774 27 3781 19C3796 25 3837 36 3869 57C3902 78 3941 114 3976 145C4011 176 4057 222 4077 243C4097 264 4093 269 4096 274C4089 252 4064 177 4055 142C4046 107 4040 84 4043 63C4046 42 4056 24 4071 19C4086 14 4108 22 4131 32C4154 41 4185 62 4206 79C4227 96 4242 115 4257 132C4272 149 4289 174 4295 183"],[8,"M4295 183C4310 196 4356 238 4386 262C4416 286 4459 317 4474 328C4456 278 4385 76 4367 25C4391 52 4471 144 4509 186C4547 228 4572 258 4597 280C4622 302 4642 308 4660 318C4678 328 4699 334 4707 337C4709 333 4728 336 4720 312C4712 288 4674 230 4657 195C4640 160 4622 126 4616 101C4610 76 4613 61 4619 47C4625 33 4638 19 4654 16C4670 12 4693 16 4713 25C4733 34 4755 52 4776 69C4797 87 4823 113 4839 132C4855 151 4868 174 4874 183"]] };   // [letter, pen path]
  const WIDTH = 8302, LINE = 118;               // the lettering's width and the pen's line, in its units (2.6 px at 34 px)
  const LASTS = 2700, LEAD = 0.07;                           // the whole word in ms, and the share of it before the pen starts
  const AHEAD = 950, SOFT = 700;                             // the wipe runs about a letter ahead of the pen, with a soft edge
  const svg = button.querySelector("svg"), g = svg.querySelector(".km-hand");
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  // The hand ends where the lettering ends, and stands on its baseline.
  const k = (WIDTH - LINE / 2) / (HAND.width - 30);
  g.setAttribute("transform", `scale(${k} ${-k})`);
  const strokes = HAND.strokes.map(([i, d]) => {
    const p = document.createElementNS("http://www.w3.org/2000/svg", "path");
    p.setAttribute("d", d); p.setAttribute("transform", `translate(${HAND.shift} 0)`); p.setAttribute("stroke-width", LINE / k); g.append(p);
    const len = p.getTotalLength(); p.style.strokeDasharray = len + 1;
    return { p, len, i };
  });
  const total = strokes.reduce((a, s) => a + s.len, 0);
  // How far right the pen has been at each step of its way, in the lettering's units: the wipe never goes back.
  const STEPS = 240, reach = [];
  { let far = 0, k0 = 0, before = 0;
    for (let n = 0; n <= STEPS; n++) {
      const done = n / STEPS * total;
      while (k0 < strokes.length - 1 && done > before + strokes[k0].len) before += strokes[k0++].len;
      far = Math.max(far, (strokes[k0].p.getPointAtLength(Math.min(strokes[k0].len, done - before)).x + HAND.shift) * k);
      reach.push(far);
    } }
  let t0 = 0, at = 0, want = 0, frame = 0, held = false;      // at: how far the rewriting is, 0 to 1
  function draw(t) {
    const x = Math.max(0, (t - LEAD) / (1 - LEAD));           // the pen's way; before it starts, the first letter dissolves
    let done = x * total;
    for (const s of strokes) { const part = Math.max(0, Math.min(1, done / s.len)); s.p.style.strokeDashoffset = (s.len + 1) * (1 - part); s.p.style.visibility = part > 0 ? "visible" : "hidden"; done -= s.len; }
    // The lettering is hidden left of the wipe's edge: off to the left at rest, past the end when the word is written.
    const edge = t <= 0 ? -SOFT : t < LEAD ? -SOFT + (reach[0] + AHEAD + SOFT) * t / LEAD : x >= 1 ? WIDTH + SOFT + 400 : reach[Math.round(x * STEPS)] + AHEAD + (WIDTH + SOFT + 400 - reach[STEPS] - AHEAD) * x * x * x;
    fade.setAttribute("x1", edge - SOFT); fade.setAttribute("x2", edge);
  }
  function tick(now) {
    const step = Math.min(now - t0, 64) / LASTS; t0 = now;    // a tab that was hidden resumes where it was, with no jump
    at = want > at ? Math.min(want, at + step) : Math.max(want, at - step * 1.6);   // unwriting goes faster
    draw(at);
    frame = at === want ? 0 : requestAnimationFrame(tick);
  }
  function set(on) {
    want = on ? 1 : 0;
    if (calm.matches) { at = want; return draw(at); }
    if (!frame) { t0 = performance.now(); frame = requestAnimationFrame(tick); }
  }
  button.addEventListener("pointerenter", e => { if (e.pointerType === "mouse" && !held) set(true); });
  button.addEventListener("pointerleave", () => { if (!held) set(false); });
  button.addEventListener("click", () => { held = !held; button.setAttribute("aria-pressed", held); set(held); });
  draw(0);
})();
