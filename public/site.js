// Knot site: draws the thread down the page and runs the sample screens.
const start = () => {
  const t = window.knotLanguage?.t ?? ((text) => text);
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");

  /* The thread: leaves the knot, runs beside each section and crosses the
     page, with a loop, whenever the next section's text is on the other side. */
  const page = $("#page");
  const NS = "http://www.w3.org/2000/svg";
  const make = (name, attributes, parent) => {
    const node = document.createElementNS(NS, name);
    for (const key in attributes) node.setAttribute(key, attributes[key]);
    return parent.appendChild(node);
  };
  const svg = make("svg", { class: "thread", "aria-hidden": "true", focusable: "false" }, page);
  page.prepend(svg);
  const gradient = make(
    "linearGradient",
    { id: "ink", gradientUnits: "userSpaceOnUse", x1: 0, x2: 0 },
    make("defs", {}, svg),
  );
  make("stop", { offset: 0, "stop-color": "#7c5cff" }, gradient);
  make("stop", { offset: 1, "stop-color": "#2dd4bf" }, gradient);
  const ghost = make("path", { class: "ghost" }, svg);
  const ink = make("path", { class: "ink", stroke: "url(#ink)" }, svg);
  const ties = make("g", {}, svg);
  const LOOPS = [
    [0.56, 1],
    [0.4, 0.72],
    [0.62, 1.18],
    [0.36, 0.86],
    [0.5, 1.1],
    [0.64, 0.76],
    [0.42, 1.2],
    [0.58, 0.9],
  ];
  let overs = [];
  let total = 0;
  let drawn = 0;
  let goal = 0;
  let samples = [];
  let nodes = [];
  let frame = 0;
  let origin = 0;
  let opened = reduced.matches;

  const route = () => {
    const box = page.getBoundingClientRect();
    const width = box.width;
    const at = (element) => {
      const r = element.getBoundingClientRect();
      return { left: r.left - box.left, top: r.top - box.top, right: r.right - box.left, bottom: r.bottom - box.top, height: r.height };
    };
    const narrow = innerWidth <= 980;
    const gutter = parseFloat(getComputedStyle($(".opening")).paddingLeft) > 60 ? Math.max(16, Math.min(40, innerWidth * 0.026)) : 16;
    const lane = (side) => (side === "right" && !narrow ? width - gutter : gutter);
    const knot = $("#knot");
    const art = at(knot);
    const startY = art.top + (knot.dataset.exit / 680) * art.height;
    origin = startY;
    let x = gutter;
    let y = startY + 40;
    let d = `M${art.left + 1} ${startY}H${x + 40}Q${x} ${startY} ${x} ${y}`;
    nodes.forEach((node) => node.circle.remove());
    ties.replaceChildren();
    const weight = (6 * art.height) / 680;
    ink.style.strokeWidth = `${weight}px`;
    const spans = [];
    const measure = () => {
      ghost.setAttribute("d", d);
      return ghost.getTotalLength();
    };
    nodes = [];
    for (const stop of $$(".stop")) {
      const area = at(stop);
      const next = lane(stop.dataset.side);
      if (next !== x) {
        const gap = area.top - y;
        const way = Math.sign(next - x);
        const mid = y + gap * 0.66;
        const turn = Math.min(90, gap * 0.4);
        const [place, size] = LOOPS[spans.length % LOOPS.length];
        const loop = Math.min(110, gap * 0.48) * size;
        const cx = width * place;
        d += `V${mid - turn}Q${x} ${mid} ${x + way * turn} ${mid}H${cx - way * loop}`;
        const from = measure();
        d += `C${cx + way * loop * 0.95} ${mid} ${cx + way * loop * 0.9} ${mid - loop} ${cx} ${mid - loop}`;
        d += `S${cx - way * loop * 0.95} ${mid} ${cx + way * loop} ${mid}`;
        spans.push([from, measure()]);
        d += `H${next - way * turn}Q${next} ${mid} ${next} ${mid + turn}`;
        x = next;
      }
      const title = at($("h2", stop));
      const line = parseFloat(getComputedStyle($("h2", stop)).lineHeight);
      nodes.push({ y: title.top + line / 2, circle: make("circle", { cx: x, cy: title.top + line / 2, r: 7 }, svg) });
      y = area.bottom;
      d += `V${y}`;
    }
    const end = at($("#thread-end"));
    const endY = end.top + end.height / 2;
    d += `V${endY - 60}Q${x} ${endY} ${x + 60} ${endY}H${end.left + 6}`;
    ghost.setAttribute("d", d);
    ink.setAttribute("d", d);
    gradient.setAttribute("y1", startY);
    gradient.setAttribute("y2", endY);
    total = ink.getTotalLength();
    ink.style.strokeDasharray = `${total} ${total + 10}`;
    overs = spans.map(([from, to]) => {
      // Where the loop meets itself, the second pass goes over the first.
      const points = [];
      for (let l = from; l <= to; l += 3) points.push([l, ink.getPointAtLength(l)]);
      let best = Infinity;
      let over = to;
      for (let i = 0; i < points.length; i++) {
        for (let j = i + 20; j < points.length; j++) {
          const apart = Math.hypot(points[i][1].x - points[j][1].x, points[i][1].y - points[j][1].y);
          if (apart < best) [best, over] = [apart, points[j][0]];
        }
      }
      const start = over - 34;
      let piece = "";
      for (let l = start; l <= over + 34; l += 4) {
        const point = ink.getPointAtLength(l);
        piece += `${piece ? "L" : "M"}${point.x.toFixed(1)} ${point.y.toFixed(1)}`;
      }
      make("path", { class: "casing", d: piece, "stroke-width": weight + 16 }, ties);
      make("path", { class: "ghost", d: piece }, ties);
      const line = make("path", { class: "ink", d: piece, stroke: "url(#ink)" }, ties);
      line.style.strokeWidth = `${weight}px`;
      const length = line.getTotalLength();
      line.style.strokeDasharray = `${length} ${length + 10}`;
      return { line, start, length };
    });
    samples = [];
    let deepest = 0;
    for (let i = 0; i <= 900; i++) {
      const length = (total * i) / 900;
      deepest = Math.max(deepest, ink.getPointAtLength(length).y);
      samples.push([deepest, length]);
    }
    aim();
  };
  const aim = () => {
    if (!opened) return;
    if (reduced.matches) {
      goal = drawn = total;
      return paint();
    }
    const top = page.getBoundingClientRect().top;
    const bottomed = innerHeight + scrollY >= document.documentElement.scrollHeight - 4;
    const tip = bottomed ? Infinity : Math.max(innerHeight * 0.72 - top, origin + 90);
    let low = 0;
    let high = samples.length - 1;
    while (low < high) {
      const middle = (low + high + 1) >> 1;
      if (samples[middle][0] <= tip) low = middle;
      else high = middle - 1;
    }
    goal = samples[low]?.[1] ?? 0;
    if (!frame) frame = requestAnimationFrame(step);
  };
  const step = () => {
    drawn += (goal - drawn) * 0.11;
    if (Math.abs(goal - drawn) < 1) drawn = goal;
    paint();
    frame = drawn === goal ? 0 : requestAnimationFrame(step);
  };
  const paint = () => {
    ink.style.strokeDashoffset = total - drawn;
    ink.style.visibility = drawn > 0 ? "visible" : "hidden";
    for (const { line, start, length } of overs) {
      const part = Math.max(0, Math.min(length, drawn - start));
      line.style.strokeDashoffset = length - part;
      line.style.visibility = part > 0 ? "visible" : "hidden";
    }
    const reached = ink.getPointAtLength(drawn).y;
    for (const node of nodes) node.circle.classList.toggle("is-lit", reached >= node.y - 2);
  };
  route();
  addEventListener("scroll", aim, { passive: true });
  reduced.addEventListener("change", aim);
  new ResizeObserver(route).observe(page);
  if (!opened) {
    const begin = () => {
      if (opened) return;
      opened = true;
      aim();
    };
    // The line leaves only once the knot has finished tying itself.
    const tying = $$("#knot path").flatMap((path) => path.getAnimations().map((motion) => motion.finished));
    if (scrollY > 40) begin();
    else Promise.all(tying).then(begin, begin);
    addEventListener("scroll", begin, { once: true, passive: true });
  }

  /* Each scene plays once, the first time it is really in view. */
  if (!reduced.matches && "IntersectionObserver" in window) {
    const watch = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const scene = entry.target.closest("[data-scene]");
          scene.classList.replace("waits", "plays");
          watch.unobserve(entry.target);
          setTimeout(() => scene.classList.remove("plays"), 2600);
        }
      },
      { rootMargin: "0px 0px -18% 0px", threshold: 0.05 },
    );
    for (const scene of $$("[data-scene]")) {
      const demo = $(".hl-demo", scene);
      if (demo.getBoundingClientRect().top < innerHeight) continue;
      scene.classList.add("waits");
      watch.observe(demo);
    }
  }

  addEventListener("beforeprint", () => {
    $$(".waits").forEach((scene) => scene.classList.remove("waits"));
    drawn = goal = total;
    paint();
  });

  const press = (buttons, chosen) =>
    buttons.forEach((button) => button.setAttribute("aria-pressed", String(button === chosen)));

  // Everything below drives the homepage's sample screens; the policy page has none.
  if (!$("#smart-inbox")) return;

  /* Smart Inbox */
  {
    const root = $("#smart-inbox");
    const list = $(".hl-inbox-list", root);
    const chips = $$(".hl-inbox-chip", root);
    const show = (filter) => {
      list.dataset.filter = filter;
      press(chips, chips.find((chip) => chip.dataset.triage === filter));
      let position = 0;
      for (const row of $$(".hl-inbox-row", list)) {
        const cat = row.dataset.cat;
        const visible =
          filter === "all" ? cat === "people" : filter === "important" ? row.dataset.important === "1" : cat === filter;
        row.hidden = !visible;
        if (visible) row.style.setProperty("--hl-j", position++);
      }
      $(".hl-inbox-bundles", list).hidden = filter !== "all";
      $(".hl-inbox-band", list).hidden = filter !== "all" && filter !== "important";
      if (!reduced.matches && !root.classList.contains("waits")) {
        $$(".hl-inbox-row:not([hidden])", list).forEach((row, index) =>
          row.animate(
            [{ opacity: 0, transform: "translateY(22px)" }, { opacity: 1, transform: "none" }],
            { duration: 380, delay: index * 60, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "backwards" },
          ),
        );
      }
    };
    // Keep the panel as tall as its longest view, so filtering never moves the page.
    const reserve = () => {
      if (list.dataset.filter !== "all") return;
      list.style.minHeight = "";
      list.style.minHeight = `${Math.ceil(list.getBoundingClientRect().height)}px`;
    };
    reserve();
    addEventListener("resize", reserve);
    chips.forEach((chip) => chip.addEventListener("click", () => show(chip.dataset.triage)));
    $$(".hl-inbox-bundle", root).forEach((bundle) =>
      bundle.addEventListener("click", () => {
        show(bundle.dataset.triage);
        chips.find((chip) => chip.dataset.triage === bundle.dataset.triage).focus();
      }),
    );
  }

  /* Replies */
  {
    const root = $("#replies-in-your-voice");
    // The [placeholder] is highlighted wherever the sentence puts it.
    const drafts = [
      t("Hi Ana, sure. I’ll send the revised quote by [date] with the new delivery terms."),
      t("Hi Ana, happy to. Should I change only [items], or go over the whole quote again?"),
      t("Hi Ana, Friday is tight for me. Could I send you the revised quote on [day] instead?"),
    ];
    const write = (index) => {
      const text = document.createElement("span");
      text.className = "swap";
      const [before, placeholder, after] = drafts[index].split(/(\[[^\]]+\])/);
      const mark = document.createElement("mark");
      mark.className = "hl-placeholder";
      mark.textContent = placeholder;
      text.append(before, mark, after);
      $(".hl-draft-body", root).replaceChildren(text);
    };
    const cards = $$("[data-reply]", root);
    cards.forEach((card, index) =>
      card.addEventListener("click", () => {
        press(cards, card);
        cards.forEach((other) => other.classList.toggle("is-picked", other === card));
        write(index);
      }),
    );
    write(0);
  }

  /* Guided cleanup */
  {
    const root = $("#guided-cleanup");
    const mail = [
      { initials: "CD", ring: "#2dd4bf", from: t("Design Community"), address: "digest@example.com", subject: t("Weekly digest: 14 new posts"), brief: t("A list of new forum posts. Nothing in it asks anything of you."), pick: "archive", sure: 85 },
      { initials: "RS", ring: "#7c5cff", from: t("Rafael Souza"), address: "rafael@example.com", subject: t("Can we move Thursday to 3 pm?"), brief: t("Rafael wants to push the meeting back and is waiting for your answer."), pick: "reply", sure: 91 },
      { initials: "EO", ring: "#f59e0b", from: t("Exemplo Outlet"), address: "deals@example.com", subject: t("Last hours: everything must go"), brief: t("A promotion that ended yesterday."), pick: "delete", sure: 88 },
      { initials: "FN", ring: "#2dd4bf", from: t("Billing"), address: "billing@example.com", subject: t("Your December invoice is ready"), brief: t("A paid invoice, for your records. There is nothing to do."), pick: "archive", sure: 79 },
    ];
    const names = { reply: t("Reply"), archive: t("Archive"), delete: t("Delete"), move: t("Move"), skip: t("Skip") };
    const said = {
      reply: t("The reply opens, and the next email waits its turn."),
      archive: t("Archived."),
      delete: t("Moved to Trash."),
      move: t("Moved to a folder."),
      skip: t("Skipped. It comes back in a later round."),
    };
    const away = { reply: ["-40px", "-60px", "-2deg"], archive: ["70px", "-30px", "3deg"], delete: ["0", "70px", "-3deg"], move: ["80px", "20px", "2deg"], skip: ["30px", "0", "1deg"] };
    const card = $(".hl-cleanup-card", root);
    const status = $(".hl-cleanup-said", root);
    let index = 0;
    let busy = false;
    const fill = () => {
      const item = mail[index % mail.length];
      const avatar = $(".hl-avatar", card);
      avatar.textContent = item.initials;
      avatar.style.setProperty("--hl-ring", item.ring);
      $(".hl-message-from strong", card).textContent = item.from;
      $(".hl-message-from span", card).textContent = item.address;
      $(".hl-message-subject", card).textContent = item.subject;
      $(".hl-cleanup-brief p", card).textContent = item.brief;
      $(".hl-cleanup-jev-pick", card).replaceChildren(
        $(`[data-icon="${item.pick}"]`, root).content.cloneNode(true),
        names[item.pick],
      );
      $(".hl-cleanup-jev-confidence", card).textContent = t("{n}% confident").replace("{n}", item.sure);
      const position = 4 + (index % 17);
      $(".hl-cleanup-progress > span", root).textContent = t("{n} of 20").replace("{n}", position);
      $(".hl-cleanup-bar span", root).style.setProperty("--p", position / 20);
      $$("[data-act]", root).forEach((button) => {
        button.classList.toggle("hl-fake-lit", button.dataset.act === item.pick);
        button.classList.toggle("hl-fake-quiet", button.dataset.act !== item.pick);
      });
    };
    fill();
    $$("[data-act]", root).forEach((button) =>
      button.addEventListener("click", () => {
        if (busy) return;
        const act = button.dataset.act;
        index++;
        status.textContent = said[act];
        if (reduced.matches) return fill();
        busy = true;
        const [dx, dy, rot] = away[act];
        card.style.setProperty("--dx", dx);
        card.style.setProperty("--dy", dy);
        card.style.setProperty("--rot", rot);
        root.classList.remove("plays");
        card.classList.remove("arrives");
        card.classList.add("leaves");
        setTimeout(() => {
          fill();
          card.classList.remove("leaves");
          card.classList.add("arrives");
          busy = false;
        }, 330);
      }),
    );
  }

  /* Calendar */
  {
    const root = $("#calendar");
    const answers = $$("[data-answer]", $(".hl-calendar-rsvp", root));
    answers.forEach((button) =>
      button.addEventListener("click", () => {
        press(answers, button);
        answers.forEach((other) => {
          other.classList.toggle("hl-fake-lit", other === button);
          other.classList.toggle("hl-fake-outline", other !== button);
        });
        $(".hl-calendar-event.is-invite", root).dataset.answer = button.dataset.answer;
      }),
    );
  }

  /* Safe reading */
  {
    const root = $("#safe-reading");
    const confirm = $(".hl-safe-confirm", root);
    const link = $("[data-link]", root);
    const status = $(".hl-safe-status", root);
    $("[data-load]", root).addEventListener("click", (event) => {
      const on = $(".hl-safe-images", root).classList.toggle("is-loaded");
      status.textContent = on ? t("Images loaded for this email") : t("3 remote images blocked");
      event.currentTarget.textContent = on ? t("Block again") : t("Load images");
    });
    link.addEventListener("click", () => {
      confirm.hidden = false;
      confirm.classList.remove("pops");
      void confirm.offsetWidth;
      confirm.classList.add("pops");
      $("[data-close]", confirm).focus();
    });
    const close = (opened) => {
      confirm.hidden = true;
      if (opened) status.textContent = t("In Knot, the link opens in your browser");
      link.focus();
    };
    $$("[data-close]", confirm).forEach((button) =>
      button.addEventListener("click", () => close(button.dataset.close === "open")),
    );
    confirm.addEventListener("keydown", (event) => event.key === "Escape" && close(false));
    confirm.hidden = true;
  }
};
// The layout is measured, so wait for the page to be in its language.
if (window.knotLanguage) window.knotLanguage.ready.then(start);
else start();
