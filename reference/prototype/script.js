const P = [
  ["work", "Ta-da! Websites", "#5C8BD7"],
  ["stack", "How it’s done", "#D1757D"],
  ["lab", "AI that sees", "#C087EA"],
  ["study", "My next trick", "#79DC75"],
  ["about", "Meet the dealer", "#E5C442"],
];
const $ = (s) => document.querySelector(s),
  deck = $("#deck"),
  sheet = $("#sheet"),
  tabs = $("#tabs"),
  calm = matchMedia("(prefers-reduced-motion: reduce)");
const INK = {
  "#5C8BD7": "#fff",
  "#D1757D": "#fff",
  "#C087EA": "#000",
  "#79DC75": "#000",
  "#E5C442": "#000",
  "#000": "#fff",
};
const face = {
  work: [["Ta-da!", "Websites"], "4 projects, 3 live"],
  stack: [["How", "it’s done"], "Next.js to MongoDB"],
  lab: [["AI that", "sees"], "Reads eye photos"],
  study: [["My next", "trick"], "Python in 12 weeks"],
  about: [["Meet", "the dealer"], "Open for work"],
};
deck.innerHTML = P.map(
  ([k, n, c], i) =>
    `<a class="card" href="#${k}" aria-label="${n}. ${face[k][1]}"><span class="face" style="background:${c};color:${INK[c]}"><span class="ttl">${face[k][0].join("<br>")}</span><span class="num"><span>0${i + 1}</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 18L18 6M8 6H18V16"/></svg></span><span class="fact">${face[k][1]}</span></span></a>`,
).join("");
tabs.innerHTML =
  [["home", "Home", "#000"], ...P, ["contact", "Contact", "#000"]]
    .map(([k, n, c], i) => {
      const w = i === 1 ? "Websites" : n;
      return `<a href="#${k}" data-t="${w}" style="--c:${c}"><span class="peek" aria-hidden="true"><i></i><i></i></span><b>${w}</b><span class="dots" aria-hidden="true">${"<i></i>".repeat([1, 4, 1, 1, 6, 1, 1][i])}</span></a>`;
    })
    .join("") +
  '<a class="dw" href="Achref-Mehri-resume.pdf" download data-t="My resume"><b>My resume</b><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4V15M7 10.5L12 15.5L17 10.5M5 20H19"/></svg></a>';
deck.insertAdjacentHTML(
  "beforeend",
  '<div class="blank" aria-hidden="true"></div><div class="blank" aria-hidden="true"></div>',
);
const cards = [...deck.querySelectorAll(".card")],
  blanks = [...deck.querySelectorAll(".blank")],
  PG = [...P, ["contact", "Deal me in", "#000"]],
  pages = PG.map((p) => $("#p-" + p[0]));

// where the deck sits
let mid = innerWidth < 900 ? 0 : 2; // phones show one card in the middle, swipe for the others
function geo() {
  const w = innerWidth,
    h = innerHeight,
    slim = w < 900,
    hr = $("#hero"),
    side = slim && h <= 500 && w > h;
  // phones: the front card fills what is left between the words and the black bar
  const a = side ? 70 : hr.offsetTop + hr.offsetHeight + Math.max(16, h * 0.03),
    z = side ? h - 24 : h - 76 - Math.max(14, h * 0.022),
    s = slim
      ? Math.max(0.4, Math.min(0.8, (side ? w * 0.3 : w * 0.63) / 380, (z - a) / 480))
      : Math.min(w / 1920, h / 1000);
  return {
    w,
    h,
    slim,
    side,
    s,
    x: side ? w * 0.76 : w / 2,
    gap: side ? 150 : slim ? 322 : 344,
    y: slim
      ? a + Math.max(0, z - a - 480 * s) / 2
      : Math.max(hr.offsetTop + hr.offsetHeight + Math.max(34, Math.min(76, h * 0.064)), h - 250 * s - 112),
  };
}
const shut = (g) => (g.h - 480 * g.s) / 2;
// who lies on whom: Lab on top, Work over Stack, Study over About, blank cards at the back
const over = [4, 2, 9, 5, 3];
function pose(el, x, y, r, s) {
  el.style.transform = `translate(${x}px,${y + 240 * s}px) rotate(${r}deg) scale(${s}) translate(-190px,-240px)`;
}
function lay(closed = -1, c = mid) {
  const g = geo(),
    s = g.s,
    open = closed < 0;
  if (!g.slim) c = 2;
  const at = (o) => {
    const a = Math.abs(o),
      far = !g.slim && a > 2;
    return open
      ? [
          g.x + (far ? Math.sign(o) * 930 : o * g.gap) * s,
          g.y + (g.slim ? a * a * 58 : far ? 215 : a * a * 15) * s,
          g.slim ? o * 16 : far ? Math.sign(o) * 27 : o * 6,
        ]
      : [g.w / 2, shut(g), 0];
  };
  cards.forEach((el, i) => {
    el.classList.toggle("mid", !g.slim || !open || Math.abs(i - c) < 0.5);
    el.style.opacity = g.side && open && Math.abs(i - c) > 1.4 ? 0 : "";
    el.style.zIndex = open
      ? g.slim
        ? 90 - Math.round(Math.abs(i - c) * 10)
        : over[i]
      : i === closed
        ? 9
        : 5 - Math.abs(i - closed);
    pose(el, ...at(i - c), s);
  });
  blanks.forEach((el, i) => {
    el.style.opacity = g.side && open && Math.abs((i ? 5 : -1) - c) > 1.4 ? 0 : "";
    el.style.zIndex = open ? 1 : 0;
    pose(el, ...at((i ? 5 : -1) - c), s);
  });
  return g;
}
let nudged = false,
  pace = 1,
  rush = false,
  wake = () => {};
const D = (ms) => (calm.matches || rush ? 1 : ms * pace),
  wait = (ms) =>
    new Promise((r) => {
      const id = setTimeout(r, D(ms) - 1);
      wake = () => {
        clearTimeout(id);
        r();
      };
    });
const anim = (el, k, d, e = "cubic-bezier(.77,0,.175,1)") =>
  el.animate(k, { duration: D(d), easing: e, fill: "both" }).finished;
let cur = -1,
  busy = false;
function mark(n) {
  [...tabs.children].forEach((a, i) =>
    i === n + 1 ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"),
  );
}
function fill(n, wait) {
  pages.forEach((p, i) => {
    p.hidden = i !== n;
    p.classList.toggle("wait", wait && i === n);
  });
  document.body.classList.toggle("talk", n === 5);
  pages[n].scrollTop = 0;
  document.body.classList.remove("down");
  if (n === 0) {
    rewind();
    if (!wide() && !nudged && !calm.matches) {
      nudged = true;
      setTimeout(
        () =>
          cur === 0 &&
          reel.scrollLeft < 4 &&
          projs
            .slice(0, 2)
            .forEach((p) =>
              p.animate(
                [
                  { transform: "none" },
                  { transform: "translateX(-46px)", offset: 0.45 },
                  { transform: "none" },
                ],
                { duration: 900, easing: "cubic-bezier(.65,0,.15,1)" },
              ),
            ),
        2100,
      );
    }
  }
  if (n === 3) step(0);
  tabs.querySelectorAll(".dots").forEach((d, i) => i !== 1 && i !== 4 && d.firstChild.classList.add("on"));
  if (n === 2) look(50);
}
// projects: the wheel, the arrows or the mouse move the row sideways; the dots follow
const reel = $("#reel"),
  projs = [...reel.children],
  dots = [...tabs.children[1].querySelectorAll(".dots i")],
  pager = [...document.querySelectorAll(".pager i")];
let want = 0,
  pos = 0,
  gliding = 0;
const far = () => reel.scrollWidth - reel.clientWidth,
  wide = () => innerWidth >= 900,
  starts = () => projs.map((p, i) => (i ? p.offsetLeft - projs[0].offsetLeft : 0));
const here = (x) => {
    let k = 0;
    starts().forEach((s, i) => {
      if (x >= s - innerWidth * 0.45) k = i;
    });
    return k;
  },
  tell = () => {
    const k = here(reel.scrollLeft);
    [dots, pager].forEach((a) => a.forEach((d, i) => d.classList.toggle("on", i === k)));
  };
function glide(x) {
  want = Math.max(0, Math.min(far(), x));
  if (calm.matches) {
    reel.scrollLeft = pos = want;
    return;
  }
  if (gliding) return;
  pos = reel.scrollLeft;
  gliding = 1;
  const step = () => {
    if (!gliding) return;
    pos += (want - pos) * 0.14;
    if (Math.abs(want - pos) < 0.6) {
      pos = want;
      gliding = 0;
    }
    reel.scrollLeft = pos;
    if (gliding) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}
const rewind = () => {
  gliding = 0;
  reel.scrollLeft = pos = want = 0;
  projs.forEach((p) => (p.scrollTop = 0));
  tell();
};
reel.addEventListener("scroll", tell, { passive: true });
addEventListener(
  "wheel",
  (e) => {
    if (cur !== 0 || busy || !wide() || Math.abs(e.deltaX) > Math.abs(e.deltaY) || e.ctrlKey) return;
    e.preventDefault();
    glide((gliding ? want : reel.scrollLeft) + e.deltaY * (e.deltaMode ? 32 : 1) * 1.25);
  },
  { passive: false },
);
addEventListener("keydown", (e) => {
  if (cur !== 0 || busy || !wide() || e.altKey || e.ctrlKey || e.metaKey) return;
  const d = /^(ArrowRight|ArrowDown|PageDown)$/.test(e.key)
    ? 1
    : /^(ArrowLeft|ArrowUp|PageUp)$/.test(e.key)
      ? -1
      : 0;
  if (!d) return;
  e.preventDefault();
  const s = starts(),
    x = gliding ? want : reel.scrollLeft;
  glide(d > 0 ? (s.find((v) => v > x + 8) ?? far()) : ([...s].reverse().find((v) => v < x - 8) ?? 0));
});
let grab = null;
reel.addEventListener("pointerdown", (e) => {
  if (e.pointerType === "mouse" && e.button === 0 && wide()) {
    grab = { x: e.clientX, s: reel.scrollLeft };
    gliding = 0;
  }
});
addEventListener("pointermove", (e) => {
  if (!grab) return;
  const d = e.clientX - grab.x;
  if (Math.abs(d) > 6) reel.classList.add("drag");
  if (reel.classList.contains("drag")) reel.scrollLeft = grab.s - d;
});
addEventListener("pointerup", () => {
  if (grab) {
    grab = null;
    setTimeout(() => reel.classList.remove("drag"));
  }
});
reel.addEventListener("focusin", (e) => {
  const p = e.target.closest(".proj");
  if (p && wide() && e.target.matches(":focus-visible") && !busy) glide(starts()[projs.indexOf(p)]);
});
tabs.children[1].addEventListener("click", () => cur === 0 && glide(0));
// the six steps: click one, or scroll; the stair and the dots follow
const way = [...$("#way").children],
  stair = [...$("#steps").children],
  ways = [...tabs.children[4].querySelectorAll(".dots i")];
let at = 0,
  roll = 0,
  rest = 0;
function step(k) {
  at = Math.max(0, Math.min(5, k));
  way.forEach((l, i) =>
    i === at ? l.setAttribute("aria-current", "step") : l.removeAttribute("aria-current"),
  );
  stair.forEach((s, i) => s.classList.toggle("now", i === at));
  ways.forEach((d, i) => d.classList.toggle("on", i === at));
}
way.forEach((l, i) => l.firstChild.addEventListener("click", () => step(i)));
addEventListener(
  "wheel",
  (e) => {
    if (cur !== 3 || busy || !wide()) return;
    const now = performance.now();
    if (now < rest) return;
    roll += e.deltaY * (e.deltaMode ? 32 : 1);
    if (Math.abs(roll) < 50) return;
    const k = at + Math.sign(roll);
    roll = 0;
    if (k < 0 || k > 5) return;
    rest = now + 320;
    step(k);
  },
  { passive: true },
);
addEventListener("keydown", (e) => {
  if (cur !== 3 || busy || !wide() || e.altKey || e.ctrlKey || e.metaKey) return;
  const d = /^(ArrowRight|ArrowDown)$/.test(e.key) ? 1 : /^(ArrowLeft|ArrowUp)$/.test(e.key) ? -1 : 0;
  if (d) {
    e.preventDefault();
    step(at + d);
  }
});
// hello in the three languages I speak
const hey = $("#hey"),
  hi = ["Aslema!", "Hello!", "Bonjour!"];
let hk = 0;
setInterval(() => {
  if (cur !== 4 || calm.matches || document.hidden) return;
  hey.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 160, fill: "forwards" }).finished.then((a) => {
    hey.textContent = hi[(hk = (hk + 1) % 3)];
    hey.animate(
      [
        { opacity: 0, transform: "translateY(6px)" },
        { opacity: 1, transform: "none" },
      ],
      { duration: 220, easing: "ease-out" },
    );
    a.cancel();
  });
}, 2400);
// the eye: drag anywhere on it, or use the slider
const eye = $("#eye"),
  wipe = $("#wipe"),
  look = (v) => {
    wipe.value = v;
    eye.style.setProperty("--x", v + "%");
  };
wipe.oninput = () => look(wipe.value);
const peek = (e) => {
  const b = eye.getBoundingClientRect();
  look(Math.max(0, Math.min(100, 100 - ((e.clientX - b.left) / b.width) * 100)));
};
eye.addEventListener("pointerdown", (e) => {
  eye.setPointerCapture(e.pointerId);
  peek(e);
});
eye.addEventListener("pointermove", (e) => {
  if (e.pointerType === "mouse" || e.buttons) peek(e);
});
// put the path of your photo here and it replaces the logo on your card
const PHOTO = "";
if (PHOTO) {
  $("#me").classList.add("photo");
  $("#me").style.backgroundImage = `url(${PHOTO})`;
}
const reveal = (n) => {
  pages[n].offsetWidth;
  pages[n].classList.remove("wait");
  pages[n].querySelector("h2").focus({ preventScroll: true });
};
const bar = $("#bar"),
  veil = $("#veil"),
  tint = $("#veil>i"),
  vc = $("#vc"),
  vi = $("#vi"),
  head = $("header");
// one card leaves the deck, the room takes its colour, the card tilts, the page opens
const gather = (n, dy = 0) => {
  const g = geo();
  cards.forEach((el, i) => {
    el.classList.toggle("mid", i === n);
    el.style.opacity = "";
    el.style.zIndex = i === n ? 9 : 5 - Math.abs(i - n);
    pose(el, g.w / 2, g.y + dy, 0, g.s);
  });
  blanks.forEach((el) => {
    el.style.zIndex = 0;
    pose(el, g.w / 2, g.y + dy, 0, g.s);
  });
  return g;
};
const SMOOTH = "cubic-bezier(.65,0,.15,1)",
  BACK = "cubic-bezier(.3,1.5,.5,1)";
const put = (r = 0, k = 1, dx = 0, dy = 0) => {
  const s = geo().s;
  return `translate(${innerWidth / 2 - 190 * s + dx}px,${innerHeight / 2 - 240 * s + dy}px) rotate(${r}deg) scale(${k})`;
};
function ready(n) {
  const s = geo().s;
  veil.style.setProperty("--c", PG[n][2]);
  veil.style.setProperty("--f", n === 5 ? "#fff" : "#000");
  vi.innerHTML =
    n < 5
      ? cards[n].querySelector(".face").innerHTML
      : `<span class="ttl">Deal<br>me in</span><span class="fact">Your turn</span>`;
  vi.style.transform = `scale(${s})`;
  vc.style.cssText = `width:${380 * s}px;height:${480 * s}px;border-radius:${34 * s}px;transform:${put()}`;
}
// swap the page while the veil hides it
function stage(n) {
  document.body.classList.add("open");
  document.body.classList.remove("gather");
  deck.classList.add("gone");
  fill(n, true);
  mark(n);
  sheet.classList.add("show");
  tabs.classList.add("show");
}
// where the white card lands on each page, and what it becomes
const goal = (n) =>
  pages[n].querySelector([wide() ? ".big" : ".s1", ".mini>i", "#eye", ".steps li", "#me", ".panel"][n]);
function spot(n, el) {
  const pg = pages[n],
    cs = getComputedStyle(el),
    r = cs.rotate,
    c = cs.backgroundColor,
    q = cs.borderRadius;
  pg.style.cssText += ";transform:none;transition:none";
  el.style.rotate = "0deg";
  const b = el.getBoundingClientRect();
  el.style.rotate = "";
  pg.style.transform = pg.style.transition = "";
  return { b, r: r === "none" ? "0deg" : r, c, q };
}
async function land(n, hold) {
  const el = goal(n),
    unit = el.closest(".d") || el,
    s = geo().s;
  await anim(vc, [{ transform: put() }, { transform: put(11) }], 230, BACK);
  await wait(hold);
  unit.classList.add("goal");
  const { b, r, c, q } = spot(n, el);
  el.style.visibility = "hidden";
  document.body.style.setProperty("--late", D(300) + "ms");
  reveal(n);
  anim(vi, [{ opacity: 1 }, { opacity: 0 }], 170, "ease-out");
  anim(tint, [{ opacity: 1 }, { opacity: 0 }], 380, "ease");
  await anim(
    vc,
    [
      {
        width: 380 * s + "px",
        height: 480 * s + "px",
        borderRadius: 34 * s + "px",
        backgroundColor: "#fff",
        transform: put(11),
      },
      {
        width: b.width + "px",
        height: b.height + "px",
        borderRadius: q,
        backgroundColor: c,
        transform: `translate(${b.left}px,${b.top}px) rotate(${r}) scale(1)`,
      },
    ],
    440,
    SMOOTH,
  );
  el.style.visibility = "";
  [...el.children].forEach((x) => x.animate([{ opacity: 0 }, {}], { duration: D(240), easing: "ease-out" }));
  veil.classList.remove("on");
  unit.classList.remove("goal");
  [vc, vi, tint, ...vi.children].forEach((e) => e.getAnimations().forEach((a) => a.cancel()));
  await wait(160);
  document.body.style.removeProperty("--late");
}
async function open(n) {
  if (n === 5) {
    say();
    return swap(n);
  }
  pace = wide() ? (told ? 0.65 : 1) : told ? 0.55 : 0.68;
  told = true;
  document.body.style.setProperty("--pace", pace);
  ready(n);
  clearTimeout(later);
  document.body.classList.add("gather");
  cards.forEach((c) => c.classList.remove("on"));
  const g = gather(n);
  await wait(270);
  // a small dip, then the page flies past and the card stops in the middle
  const d = g.h / 2 - (g.y + 240 * g.s),
    fly = (el, a, b, c) =>
      el.animate(
        [
          { transform: a, easing: "cubic-bezier(.3,0,.6,1)" },
          { transform: b, offset: 0.2, easing: SMOOTH },
          { transform: c },
        ],
        { duration: D(380), fill: "both" },
      ),
    go = [
      fly(deck, "none", "translateY(14px)", `translateY(${d}px)`),
      fly(hero, "none", "translateY(16px)", `translateY(${-g.h * 0.8}px) scale(1.25)`),
      fly(head, "none", "translateY(5px)", "translateY(-170px) scale(1.35)"),
      fly(bar, "translate(-50%,0)", "translate(-50%,-10px)", "translate(-50%,150px)"),
    ];
  await Promise.all(go.map((a) => a.finished));
  veil.classList.add("on");
  const c = PG[n][2];
  anim(
    vc,
    [
      { backgroundColor: c, color: INK[c] },
      { backgroundColor: "#fff", color: "#000" },
    ],
    260,
    "ease-in-out",
  );
  await anim(tint, [{ opacity: 0 }, { opacity: 1 }], 260, "ease-in-out");
  stage(n);
  say();
  go.forEach((a) => a.cancel());
  await land(n, 60);
  pace = 1;
}
// from the menu: the next room comes from the side you are heading to
async function swap(n) {
  const way = cur < 0 || n > cur ? 1 : -1,
    old = cur < 0 ? hero : pages[cur],
    w = innerWidth;
  ready(n);
  veil.classList.add("on");
  const push = old.animate([{ transform: "none" }, { transform: `translateX(${-way * w * 0.12}px)` }], {
    duration: D(340),
    easing: SMOOTH,
    fill: "both",
  });
  anim(
    vc,
    [{ transform: put(way * 16, 1, way * w * 0.8) }, { transform: put() }],
    380,
    "cubic-bezier(.3,.9,.3,1)",
  );
  await anim(tint, [{ transform: `translateX(${way * 100}%)` }, { transform: "none" }], 340, SMOOTH);
  stage(n);
  push.cancel();
  await wait(40);
  await land(n, 0);
}
// a click or Escape skips to the end
function hurry() {
  if (!busy || rush) return;
  rush = true;
  wake();
  document.getAnimations().forEach((a) => {
    try {
      a.finish();
    } catch {}
  });
}
addEventListener("pointerdown", hurry, true);
addEventListener(
  "keydown",
  (e) => {
    if (e.key === "Escape" || e.key === "Enter" || e.key === " ") hurry();
  },
  true,
);
async function home() {
  const n = cur;
  mark(-1);
  if (n < 5) mid = n;
  pages[n].classList.add("wait");
  tabs.classList.remove("show");
  await wait(40);
  deck.classList.add("inst");
  gather(n === 5 ? 2 : n, innerHeight * 0.5);
  deck.classList.remove("gone");
  deck.offsetWidth;
  deck.classList.remove("inst");
  sheet.classList.remove("show");
  document.body.classList.remove("open", "talk");
  lay();
  pages[n].hidden = true;
  await wait(440);
}
let first = true,
  told = false;
async function route() {
  if (busy) return;
  busy = true;
  for (;;) {
    const n = PG.findIndex((p) => "#" + p[0] === location.hash);
    if (n === cur) break;
    hide();
    if (n < 0) await home();
    else if (first) {
      stage(n);
      reveal(n);
    } else if (cur < 0) await open(n);
    else await swap(n);
    cur = n;
    rush = false;
    document.title = n < 0 ? "Achref portfolio" : "Achref: " + PG[n][1];
  }
  busy = first = false;
}
addEventListener("hashchange", route);
addEventListener("resize", () => {
  if (document.body.classList.contains("load")) return;
  lay(cur === 5 ? -1 : cur);
  if (cur === 0) tell();
});
// the headline answers the card you point at
const lines = {
  work: ["Look,", "I made these"],
  stack: ["The secret", "is in the code"],
  lab: ["I taught a", "computer to see"],
  study: ["Still practising", "this one"],
  about: ["The hand", "behind the cards"],
};
const hero = $("#hero"),
  l1 = $("#l1"),
  l2 = $("#l2");
let now = "",
  later;
function say(i = -1) {
  if (document.body.classList.contains("gather")) return;
  const k = i < 0 ? "" : P[i][0];
  clearTimeout(later);
  later = setTimeout(
    () => {
      if (k === now) return;
      now = k;
      hero.classList.add("swap");
      setTimeout(
        () => {
          [l1.textContent, l2.textContent] = k ? lines[k] : ["Pick a card,", "any card"];
          l2.style.background = k ? P[i][2] : "";
          l2.style.color = k ? INK[P[i][2]] : "";
          bar.style.setProperty("--ava", k ? P[i][2] : "");
          hero.classList.remove("swap");
        },
        calm.matches ? 0 : 100,
      );
    },
    k ? 40 : 160,
  );
}
// pictures move on point or focus
cards.forEach((c) => {
  c.addEventListener("pointerover", (e) => {
    if (e.pointerType === "mouse" && cur < 0 && !busy) {
      c.classList.add("on");
      say(cards.indexOf(c));
    }
  });
  c.addEventListener("pointerleave", () => {
    c.classList.remove("on");
    geo().slim || say();
  });
  c.addEventListener("focus", () => {
    if (c.matches(":focus-visible")) {
      c.classList.add("on");
      say(cards.indexOf(c));
    }
  });
  c.addEventListener("blur", () => {
    c.classList.remove("on");
    say();
  });
});
// phones: swipe, or tap a side card to bring it to the middle
let held = null,
  moved = false;
const span = () => {
  const g = geo();
  return g.gap * g.s;
};
addEventListener(
  "touchstart",
  (e) => {
    const t = e.touches[0];
    held =
      cur < 0 && !busy && !document.body.classList.contains("menu") && e.touches.length === 1 && geo().slim
        ? { x: t.clientX, y: t.clientY, t: e.timeStamp, d: 0, on: false }
        : null;
  },
  { passive: true },
);
addEventListener(
  "touchmove",
  (e) => {
    if (!held) return;
    const t = e.touches[0],
      d = t.clientX - held.x;
    if (!held.on) {
      if (Math.abs(d) < 8 && Math.abs(t.clientY - held.y) < 8) return;
      if (Math.abs(t.clientY - held.y) > Math.abs(d)) {
        held = null;
        return;
      }
      held.on = moved = true;
      deck.classList.add("inst");
    }
    held.d = d;
    let c = mid - d / span();
    c = c < 0 ? c * 0.3 : c > 4 ? 4 + (c - 4) * 0.3 : c;
    lay(-1, c);
  },
  { passive: true },
);
const drop = (e) => {
  if (!held) return;
  const { d, t, on } = held;
  held = null;
  if (!on) return;
  deck.offsetWidth;
  deck.classList.remove("inst");
  const quick = Math.abs(d) / Math.max(1, e.timeStamp - t) > 0.25 && Math.abs(d) > 20;
  let k = Math.round(mid - d / span());
  if (k === mid && quick) k -= Math.sign(d);
  k = Math.max(0, Math.min(4, k));
  const was = mid;
  mid = k;
  lay();
  if (k !== was) say(k);
};
addEventListener("touchend", drop, { passive: true });
addEventListener("touchcancel", drop, { passive: true });
cards.forEach((c, i) => {
  c.addEventListener("click", (e) => {
    if (geo().slim && i !== mid) {
      e.preventDefault();
      mid = i;
      lay();
      say(i);
    }
  });
  c.addEventListener("focus", () => {
    if (geo().slim && c.matches(":focus-visible")) {
      mid = i;
      lay();
    }
  });
});
// resume and code menu. When the PDF is ready, put its path here and the first line becomes a real download
const RESUME = "Achref-Mehri-resume.pdf";
const get = $("#get"),
  getBtn = $("#getBtn"),
  cv = $("#cv");
if (RESUME) {
  cv.removeAttribute("aria-disabled");
  cv.href = RESUME;
  cv.download = "Achref-Mehri-resume.pdf";
  cv.querySelector("small").textContent = "PDF";
}
const nav = $("#nav"),
  drawer = (on) => {
    if (on) hide();
    document.body.classList.toggle("menu", on);
    nav.setAttribute("aria-expanded", on);
    nav.setAttribute("aria-label", on ? "Close menu" : "Open menu");
    [hero, deck, sheet, bar].forEach((e) => (e.inert = on));
  };
nav.onclick = () => drawer(!document.body.classList.contains("menu"));
tabs.addEventListener("click", (e) => e.target.closest("a") && drawer(false));
addEventListener("resize", () => wide() && drawer(false));
addEventListener("pointerdown", (e) => {
  if (document.body.classList.contains("menu") && !e.target.closest("#tabs,#nav")) drawer(false);
});
addEventListener("keydown", (e) => {
  if (e.key === "Escape" && document.body.classList.contains("menu")) {
    drawer(false);
    nav.focus();
  }
});
const menu = (on) => {
  get.classList.toggle("on", on);
  getBtn.setAttribute("aria-expanded", on);
};

getBtn.onclick = () => menu(!get.classList.contains("on"));
addEventListener("pointerdown", (e) => get.contains(e.target) || menu(false));
addEventListener("keydown", (e) => {
  if (e.key === "Escape" && get.classList.contains("on")) {
    menu(false);
    getBtn.focus();
  }
});
get.addEventListener("focusout", (e) => {
  if (e.relatedTarget && !get.contains(e.relatedTarget)) menu(false);
});
addEventListener("hashchange", () => menu(false));
// contact: copy the link, or write two lines and take them to Upwork
const UP = "https://www.upwork.com/freelancers/~01856887f78ee46418";
const copy = async (s) => {
  try {
    await navigator.clipboard.writeText(s);
    return true;
  } catch {
    return false;
  }
};
let did;
$("#copyLink").onclick = async () => {
  const ok = await copy(UP);
  $("#barMsg").textContent = ok ? "Link copied" : "Copy did not work";
  bar.classList.add("did");
  clearTimeout(did);
  did = setTimeout(() => bar.classList.remove("did"), 1800);
};
const needs = [
    ["A website", "#5C8BD7"],
    ["An online store", "#C087EA"],
    ["A landing page", "#79DC75"],
    ["A bug fixed", "#E5C442"],
  ],
  idea = $("#idea");
$("#opts").innerHTML = needs
  .map(
    ([n, c], i) =>
      `<label style="--c:${c};--ink:${INK[c]};--r:${[-7, -2.5, 2.5, 7][i]}deg;--y:${[8, 0, 0, 8][i]}px"><input type="radio" name="need" id="need${i}" value="${n}" form="brief"${i ? "" : " checked"}><span>${n}<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5L10 17.5L19 7"/></svg></span></label>`,
  )
  .join("");
// the note takes the colour of the card you pick
const brief = $("#brief"),
  choose = (move = true) => {
    const i = $("#opts input:checked"),
      c = needs.find((x) => x[0] === i.value)[1];
    brief.style.setProperty("--c", c);
    brief.style.setProperty("--ink", INK[c]);
    $("#need").textContent = i.value.toLowerCase();
    if (move && !calm.matches)
      brief.animate([{ transform: "translateY(14px) rotate(-2.4deg)" }, { transform: "none" }], {
        duration: 380,
        easing: BACK,
      });
  };
$("#opts").addEventListener("change", () => choose());
choose(false);
try {
  idea.value = sessionStorage.getItem("idea") || "";
} catch {}
idea.oninput = () => {
  try {
    sessionStorage.setItem("idea", idea.value);
  } catch {}
};
$("#brief").onsubmit = (e) => e.preventDefault();
$("#send").onclick = () => {
  const n = $("#opts input:checked").value.toLowerCase();
  copy(`Hi Achref, I need ${n}.${idea.value.trim() ? " " + idea.value.trim() : ""}`).then((ok) => {
    $("#send span").textContent = ok ? "Copied, now paste it" : "Open Upwork";
    $("#sent").textContent = ok
      ? "Copied. Now paste it on Upwork."
      : "Copy did not work here. Select your text and copy it by hand.";
  });
};
// two scrolls with nowhere to go: the little message
let ly = 0;
sheet.addEventListener(
  "scroll",
  (e) => {
    const p = e.target;
    if (wide() || p === reel || !p.matches(".page,.proj")) return;
    const y = p.scrollTop,
      d = y - ly;
    if (Math.abs(d) < 6) return;
    ly = y;
    document.body.classList.toggle("down", d > 0 && y > 24 && y + p.clientHeight < p.scrollHeight - 8);
  },
  { capture: true, passive: true },
);
reel.addEventListener("scroll", () => document.body.classList.remove("down"), { passive: true });
const end = $("#end");
let sum = 0,
  seen = 0,
  gap,
  bye;
const hide = () => {
  end.classList.remove("in");
  document.body.classList.remove("egg");
  seen = 0;
};
const low = () => {
  const p = cur < 0 ? null : pages[cur];
  if (cur === 3 && wide() && (at < 5 || performance.now() < rest)) return false;
  if (cur === 0 && wide()) return reel.scrollLeft >= far() - 4 && (!gliding || want >= far() - 1);
  const q = cur === 0 ? projs[here(reel.scrollLeft)] : p;
  if (q) return q.scrollTop + q.clientHeight >= q.scrollHeight - 2;
  return !p || p.scrollTop + p.clientHeight >= p.scrollHeight - 2;
};
function push() {
  if (busy || !low()) return;
  if (++seen >= 2) {
    end.textContent =
      cur < 0 ? "Nothing up my sleeve. The trick is in the cards." : "End of the page. Try another card.";
    end.classList.add("in");
    document.body.classList.add("egg");
    clearTimeout(bye);
    bye = setTimeout(hide, 2800);
  }
}
addEventListener(
  "wheel",
  (e) => {
    if (e.deltaY <= 0) return;
    if (end.classList.contains("in")) {
      clearTimeout(bye);
      bye = setTimeout(hide, 2800);
      return;
    }
    const was = sum;
    sum += e.deltaY;
    if (was < 40 && sum >= 40) push();
    clearTimeout(gap);
    gap = setTimeout(() => (sum = 0), 200);
  },
  { passive: true },
);
let y0 = 0,
  x0 = 0;
addEventListener(
  "touchstart",
  (e) => {
    y0 = e.touches[0].clientY;
    x0 = e.touches[0].clientX;
  },
  { passive: true },
);
addEventListener(
  "touchend",
  (e) => {
    const t = e.changedTouches[0],
      d = y0 - t.clientY;
    d > 48 && d > Math.abs(t.clientX - x0) * 1.5 && push();
  },
  { passive: true },
);
mark(-1);
lay();
route();
// phones: the cards lean over once or twice, until you move them yourself
const lean = () => {
  if (
    cur >= 0 ||
    busy ||
    document.body.classList.contains("load") ||
    moved ||
    held ||
    !geo().slim ||
    calm.matches ||
    document.body.classList.contains("menu")
  )
    return;
  lay(-1, mid + 0.34);
  setTimeout(() => cur < 0 && !busy && !held && lay(), 430);
};
// fonts can change the height of the words, and the cards sit under them
document.fonts.ready.then(() => cur < 0 && !busy && lay());

/* ---------- loading: the deck arrives first, then becomes the home page ---------- */
deck.insertAdjacentHTML(
  "beforeend",
  '<div id="ld" aria-hidden="true"><svg viewBox="299 294 253 157" aria-hidden="true"><path d="M313.87 388.35C318.01 379.75 330.27 379.75 334.41 388.35C334.41 388.35 345.45 411.30 345.45 411.30C348.67 418.00 358.02 418.51 361.95 412.20C361.95 412.20 349.99 437.04 349.99 437.04C341.68 454.32 317.08 454.32 308.77 437.04C308.77 437.04 300.64 420.17 300.64 420.17C299.98 418.80 299.98 417.20 300.64 415.83C300.64 415.83 313.87 388.35 313.87 388.35Z"/><path d="M357.90 333.90C354.68 327.20 345.33 326.69 341.40 333.00C341.40 333.00 353.30 308.28 353.30 308.28C361.69 290.84 386.53 290.84 394.92 308.28C394.92 308.28 444.50 411.30 444.50 411.30C447.72 418.00 457.07 418.51 461.00 412.20C461.00 412.20 449.10 436.92 449.10 436.92C440.71 454.36 415.87 454.36 407.48 436.92C407.48 436.92 357.90 333.90 357.90 333.90Z"/><path d="M447.90 333.90C444.68 327.20 435.33 326.69 431.40 333.00C431.40 333.00 443.30 308.28 443.30 308.28C451.69 290.84 476.53 290.84 484.92 308.28C484.92 308.28 534.50 411.30 534.50 411.30C537.72 418.00 547.07 418.51 551.00 412.20C551.00 412.20 539.10 436.92 539.10 436.92C530.71 454.36 505.87 454.36 497.48 436.92C497.48 436.92 447.90 333.90 447.90 333.90Z"/></svg></div>',
);
document.body.insertAdjacentHTML("beforeend", '<p id="ldt" role="status"></p>');
const ld = $("#ld"),
  ldt = $("#ldt"),
  logo = $(".logo"),
  OUT = "cubic-bezier(.23,1,.32,1)",
  INOUT = "cubic-bezier(.6,0,.2,1)",
  POP = "cubic-bezier(.3,1.35,.5,1)";
const six = [...cards, ld]; // blue, rose, purple, green, yellow, logo
const REST = [-5, 4, -3, 6, -7, 0];
// the real thing it waits for: fonts and the page itself, never longer than 5 seconds
const loaded = Promise.race([
  Promise.all([
    document.fonts.ready,
    new Promise((r) => (document.readyState === "complete" ? r() : addEventListener("load", r))),
  ]),
  new Promise((r) => setTimeout(r, 5000)),
]);
let isReady = false;
loaded.then(() => (isReady = true));
const mini = () => Math.min(250, innerHeight * 0.32) / 480;
const T = (x, y, r, s) => `translate(${x}px,${y}px) rotate(${r}deg) scale(${s}) translate(-190px,-240px)`;
// a place around the middle of the screen, in card units
const near = (dx = 0, dy = 0, r = 0, k = 1) => {
  const s = mini();
  return T(innerWidth / 2 + dx * s, innerHeight / 2 - 14 + dy * s, r, s * k);
};
const go = (el, a, b, d, e, o = {}) => {
  const x = el.animate([{ transform: a }, { transform: b }], {
    duration: D(d),
    delay: rush || calm.matches ? 0 : o.delay || 0,
    easing: e,
    fill: "both",
  });
  el._t = b;
  return x.finished;
};
const deal = {
  say: "Dealing the cards",
  async run() {
    const h = innerHeight / mini();
    six.forEach((el, i) => {
      el.style.zIndex = 10 + i;
      el._t = near((i % 2 ? 1 : -1) * 260, -h * 0.75, (i % 2 ? 1 : -1) * 70);
      el.style.transform = el._t;
    });
    const all = six.map((el, i) =>
      go(el, el._t, near(0, 0, REST[i]), 460, OUT, { delay: 120 + i * (i === 5 ? 185 : 175) }),
    );
    await all[5];
  },
};
// the ending is the same for all: logo to the header, cards to the fan, words on the page
async function finale() {
  const body = document.body,
    s = mini(),
    from = six.map((e) => e._t),
    L = logo.querySelector("i").getBoundingClientRect();
  ldt.animate([{ opacity: 1 }, { opacity: 0 }], { duration: D(160), fill: "both" });
  body.classList.add("end");
  lay();
  const to = cards.map((c) => c.style.transform),
    bt = blanks.map((b) => b.style.transform),
    g = geo();
  ld.style.zIndex = 95;
  const A = [];
  cards.forEach((c, i) => {
    const o = Math.abs(i - (g.slim ? mid : 2));
    A.push(go(c, from[i], to[i], 760, INOUT, { delay: o * 34 }));
  });
  blanks.forEach((b, i) => {
    A.push(go(b, near(0, 0, 0), bt[i], 760, INOUT, { delay: 70 }));
    b.animate([{ opacity: 0 }, { opacity: 1 }], { duration: D(300), delay: D(200), fill: "both" });
  });
  if (!g.slim)
    cards.forEach((c) =>
      c
        .querySelector(".face")
        .animate([{ bottom: 0 }, { bottom: "-110px" }], { duration: D(700), easing: INOUT, fill: "both" }),
    );
  const m = near().match(/translate\(([-\d.]+)px,([-\d.]+)px\)/);
  const fly = ld.animate(
    [
      { width: "380px", height: "480px", borderRadius: "34px", transform: from[5] },
      {
        width: L.width + "px",
        height: L.height + "px",
        borderRadius: "14px",
        transform: `translate(${L.left}px,${L.top}px) rotate(0deg) scale(1) translate(0px,0px)`,
      },
    ],
    { duration: D(640), easing: INOUT, fill: "both" },
  );
  logo.classList.add("flat");
  fly.finished.then(() => {
    logo.style.opacity = 1;
    ld.style.visibility = "hidden";
    requestAnimationFrame(() => requestAnimationFrame(() => logo.classList.remove("flat")));
  });
  const late = g.slim ? 170 : 0,
    show = (el, d, k, ms = 420, e = OUT) =>
      el && A.push(el.animate(k, { duration: D(ms), delay: D(d + late), easing: e, fill: "both" }).finished);
  show(l1, 260, [
    { opacity: 0, transform: "translateY(.45em)" },
    { opacity: 1, transform: "none" },
  ]);
  show(
    l2,
    400,
    [
      { opacity: 0, transform: "rotate(7deg) scale(1.28)" },
      { opacity: 1, transform: "rotate(-2.5deg) scale(1)" },
    ],
    360,
    POP,
  );
  show($("#hero p"), 470, [
    { opacity: 0, transform: "translateY(12px)" },
    { opacity: 1, transform: "none" },
  ]);
  show($(".links"), 540, [
    { opacity: 0, transform: "translateY(12px)" },
    { opacity: 1, transform: "none" },
  ]);
  show($(".get"), 520, [{ opacity: 0 }, { opacity: 1 }]);
  show($("#nav"), 520, [{ opacity: 0 }, { opacity: 1 }]);
  bar.style.visibility = "visible";
  show(bar, 480, [{ transform: "translate(-50%,130px)" }, { transform: "translate(-50%,0)" }], 520);
  await Promise.all([...A, fly.finished]);
}
async function load() {
  if (busy) return;
  busy = true;
  const body = document.body;
  const ends = () => {
    deck
      .getAnimations({ subtree: true })
      .concat(
        hero.getAnimations({ subtree: true }),
        $("header").getAnimations({ subtree: true }),
        bar.getAnimations(),
        ldt.getAnimations(),
      )
      .forEach((a) => a.cancel());
  };
  now = "";
  l1.textContent = "Pick a card,";
  l2.textContent = "any card";
  l2.style.background = l2.style.color = "";
  bar.style.setProperty("--ava", "");
  body.classList.add("load");
  body.classList.add("dealing");
  lay();
  ld.style.visibility = "";
  logo.style.opacity = "";
  bar.style.visibility = "";
  blanks.forEach((b) => (b.style.opacity = 0));
  ldt.textContent = deal.say;
  ldt.style.top = innerHeight / 2 - 14 + mini() * 240 + 40 + "px";
  ldt.animate([{ opacity: 0 }, { opacity: 1 }], { duration: D(300), fill: "both" });
  await deal.run();
  // slow connection: the dealer taps the deck while the rest arrives
  while (!isReady) {
    await go(ld, near(), near(0, -34, 4), 260, OUT);
    await go(ld, near(0, -34, 4), near(), 200, "cubic-bezier(.5,0,.8,.4)");
    await wait(260);
  }
  await finale();
  deck.classList.add("inst");
  blanks.forEach((b) => (b.style.opacity = ""));
  body.classList.remove("load", "end", "dealing");
  lay();
  ends();
  logo.style.opacity = "";
  bar.style.visibility = "";
  deck.offsetWidth;
  deck.classList.remove("inst");
  rush = false;
  busy = false;
  route();
  setTimeout(lean, 900);
  setTimeout(lean, 6000);
}
if (document.body.classList.contains("load") && cur < 0) load();
else setTimeout(lean, 1300);
