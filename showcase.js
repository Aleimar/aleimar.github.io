(() => {
  const showcase = document.querySelector(".showcase");
  const field = showcase.querySelector(".field");
  const pause = document.querySelector(".pause-field");
  const mast = document.querySelector(".mast");
  const menu = mast.querySelector(".nav-toggle");
  const links = [...mast.querySelectorAll("nav a")];
  const compact = matchMedia(
    "(max-width: 780px), (max-height: 560px), (max-aspect-ratio: 4/5)",
  );
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const {
    graph,
    wordPoints,
    nearestWords,
    focusWords,
    baseline,
    scoreHistory,
    teamTasks,
    phrases,
    slotCounts,
    samplePartitions,
  } = window.labSamples;
  const { sales, total, money } = window.brightCart;
  const stages = [...showcase.querySelectorAll(".feature")].map((el) => ({
    el,
    name: el.dataset.shape,
    plot: el.querySelector(".plot"),
    caption: el.querySelector(".result"),
    question: el.querySelector(".question"),
    choice: 0,
    yaw: 0,
    pitch: 0,
    blend: 0,
  }));
  const views = Object.fromEntries(stages.map((s) => [s.name, s]));
  const clamp = (x) => Math.max(0, Math.min(1, x));
  function ease(x) {
    const t = clamp(x);
    return t * t * (3 - 2 * t);
  }

  menu.hidden = false;
  function setMenu(open) {
    menu.setAttribute("aria-expanded", String(open));
    menu.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  }
  menu.addEventListener("click", () => setMenu(menu.getAttribute("aria-expanded") !== "true"));
  document.addEventListener("click", (e) => {
    if (!menu.contains(e.target)) setMenu(false);
  });
  document.addEventListener("focusin", (e) => {
    if (!mast.contains(e.target)) setMenu(false);
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && menu.getAttribute("aria-expanded") === "true") {
      setMenu(false);
      menu.focus();
    }
  });

  // These short, live examples use the underlying lab samples, so the
  // figures in a preview always agree with the corresponding full study.
  function choices(scene, initial, update, labels) {
    const group = scene.el.querySelector(".options");
    if (labels) {
      for (const label of labels) {
        const button = document.createElement("button");
        button.type = "button";
        button.textContent = label;
        group.append(button);
      }
    }
    const buttons = [...group.children];
    function select(index) {
      buttons.forEach((b, i) => b.setAttribute("aria-pressed", String(index === i)));
      scene.choice = index;
      scene.el.dataset.sample = index;
      update(index);
    }
    buttons.forEach((b, i) => {
      b.addEventListener("click", () => {
        if (scene.choice === i) return;
        change(scene);
        select(i);
        measure();
      });
    });
    select(initial);
  }

  const leader = sales[0];
  const revenue = leader.region + " led with " + money.format(leader.revenue) + ".";
  const request = "To request the report, include the reporting period and metrics.";
  choices(views.agents, 0, (i) => {
    const scene = views.agents;
    scene.question.textContent = teamTasks[i].prompt;
    scene.caption.textContent = [revenue + " " + request, revenue, request][i];
    scene.plot.querySelector(".retrieval").classList.toggle("idle", i === 1);
    scene.plot.querySelector(".sql").classList.toggle("idle", i === 2);
  });

  // The agent labels are shortcuts to the same three sample requests.
  const briefs = views.agents.el.querySelectorAll(".options button");
  for (const agent of views.agents.plot.querySelectorAll("[data-brief]")) {
    agent.addEventListener("click", () => briefs[agent.dataset.brief].click());
  }

  choices(views.chart, 0, (share) => {
    const center = views.chart.plot.querySelector(".total");
    center.hidden = !share;
    center.innerHTML = "$" + Math.round(total / 1000) + "k<small>Total revenue</small>";
    views.chart.caption.innerHTML = sales
      .map((row) => {
        const value = share
          ? ((row.revenue * 100) / total).toFixed(1) + "%"
          : "$" + (row.revenue / 1000).toFixed(1) + "k";
        return `<span style="--region:${row.color}">${row.region}<strong>${value}</strong></span>`;
      })
      .join("");
  });

  const sources = graph.nodes.map((node, i) => {
    const button = document.createElement("button");
    button.className = "vertex";
    button.type = "button";
    button.textContent = node.name;
    button.style.left = node.x + "%";
    button.style.top = node.y + 11 + "%";
    button.addEventListener("click", () => {
      chooseSource(i);
      measure();
    });
    views.graph.plot.append(button);
    return button;
  });
  function chooseSource(index) {
    views.graph.choice = index;
    views.graph.el.dataset.sample = index;
    sources.forEach((el, i) => el.setAttribute("aria-pressed", String(i === index)));
    views.graph.caption.textContent = graph.nodes[index].evidence;
  }
  chooseSource(3);

  choices(views.pipes, 1, (i) => {
    const slots = slotCounts[i];
    views.pipes.caption.innerHTML = `${samplePartitions} partitions &nbsp;·&nbsp; ${slots} slots &nbsp;·&nbsp; <b>${Math.ceil(samplePartitions / slots)} rounds</b>`;
  });

  choices(
    views.drift,
    2,
    (i) => {
      const sample = scoreHistory[i];
      views.drift.caption.innerHTML = `Scores in the highest band &nbsp; <span class="ref">Reference ${baseline[4]}%</span>
       &nbsp; <b>${sample.name} &nbsp;${sample.values[4]}%</b>`;
    },
    scoreHistory.map((sample) => sample.name),
  );

  const examples = [
    ["Get statement", "Credit card · June"],
    ["Dispute a charge", "Debit card"],
    ["Start application", "Credit card"],
  ];
  choices(views.language, 0, (i) => {
    const [intent, details] = examples[i];
    views.language.question.textContent = "“" + phrases[i] + "”";
    views.language.caption.innerHTML = `<b>${intent}</b> &nbsp; / &nbsp; ${details}`;
  });

  choices(
    views.words,
    0,
    (i) => {
      const focus = wordPoints.find(([word]) => word === focusWords[i]);
      const neighbors = nearestWords(focus);
      const scene = views.words;
      scene.words = [focus, ...neighbors];
      scene.caption.innerHTML = `Nearest to <b lang="fil">${focus[0]}</b> in this plot &nbsp; <span class="ref" lang="fil">${neighbors[0][0]} · ${neighbors[1][0]}</span>`;
      const label = document.createElement("span");
      label.className = "word-label";
      label.textContent = focus[0];
      label.style.left = focus[1] * 100 + "%";
      label.style.top = focus[2] * 100 - 15 + "%";
      scene.plot.replaceChildren(label);
    },
    focusWords,
  );

  let moving = !reduced.matches;
  let frame = 0,
    last = 0,
    time = 0,
    dirty = true;
  let height,
    width,
    end,
    navTops,
    activeLink = -1;
  const renderer = createPointRenderer(field.querySelector("canvas"), refresh);
  if (!renderer) {
    views.network.plot.style.backgroundImage = "var(--swarm-still)";
    return;
  }
  showcase.classList.add("ready");
  const count = renderer.context2D ? 5600 : compact.matches ? 8400 : 14500;
  const shapes = createShapes(count, window.labSamples);
  const a = new Float32Array(count * 7);
  const b = new Float32Array(count * 7);
  const output = new Float32Array(count * 7 * 3);
  const transition = new Float32Array(count * 7);
  let switching;
  function change(scene) {
    if (moving && time > 0 && scene !== views.chart) {
      shapes.render(scene, transition, time);
      switching = { scene, start: time };
    }
  }
  function render(scene, buffer) {
    shapes.render(scene, buffer, time);
    if (switching?.scene !== scene) return;
    const t = ease((time - switching.start) / 0.54);
    if (t === 1) switching = null;
    else
      for (let i = 0; i < buffer.length; i++)
        buffer[i] = transition[i] + (buffer[i] - transition[i]) * t;
  }

  function measure() {
    width = field.clientWidth;
    height = field.clientHeight;
    end = showcase.offsetTop + showcase.offsetHeight;
    const ratio = Math.min(devicePixelRatio || 1, 2, 2880 / width);
    renderer.resize(width, height, ratio);
    for (const stage of stages) {
      const bounds = stage.plot.getBoundingClientRect();
      const section = stage.el.getBoundingClientRect();
      stage.left = bounds.left;
      stage.top = bounds.top + scrollY;
      stage.width = bounds.width;
      stage.height = bounds.height;
      stage.center = section.top + scrollY + section.height / 2;
      if (compact.matches) {
        stage.after =
          stage === views.network
            ? stage.height * 0.81
            : stage.el.querySelector(".example").getBoundingClientRect().bottom + scrollY;
        stage.before = stage.el.querySelector(".wrap").getBoundingClientRect().top + scrollY;
      }
    }
    swarm.layout();
    navTops = links.map(
      (link) => document.querySelector(link.hash).getBoundingClientRect().top + scrollY,
    );
    refresh();
  }

  function rotate(stage) {
    let drag;
    const plot = stage.plot;
    plot.tabIndex = 0;
    plot.setAttribute(
      "aria-label",
      plot.getAttribute("aria-label") +
        " Drag or use the arrow keys to rotate, and Home to reset.",
    );
    function turn(dx, dy) {
      stage.yaw += dx;
      stage.pitch = Math.max(-1.55, Math.min(1.55, stage.pitch + dy));
      refresh();
    }
    plot.addEventListener("pointerdown", (e) => {
      if (e.button || !e.isPrimary) return;
      drag = [e.clientX, e.clientY];
      plot.setPointerCapture(e.pointerId);
    });
    plot.addEventListener("pointermove", (e) => {
      if (!drag || !e.isPrimary) return;
      turn((e.clientX - drag[0]) * 0.009, (e.clientY - drag[1]) * 0.009);
      drag = [e.clientX, e.clientY];
    });
    plot.addEventListener("lostpointercapture", () => {
      drag = null;
    });
    const keys = {
      ArrowRight: [0.2, 0],
      ArrowLeft: [-0.2, 0],
      ArrowUp: [0, -0.2],
      ArrowDown: [0, 0.2],
    };
    plot.addEventListener("keydown", (e) => {
      if (e.key === "Home") turn(-stage.yaw, -stage.pitch);
      else if (keys[e.key]) turn(...keys[e.key]);
      else return;
      e.preventDefault();
    });
    plot.addEventListener("dblclick", () => turn(-stage.yaw, -stage.pitch));
  }
  const swarm = createSwarm(views.network, renderer);
  rotate(views.fold);

  // With motion reduced, the field is a set of fixed, fully drawn figures.
  // On phones and short screens, keep each plot next to its own controls.
  function drawInline(top) {
    let length = 0;
    for (const stage of stages) {
      const y = stage.top - top;
      if (y > height + 12 || y + stage.height < -12 || length >= a.length * 2) continue;
      render(stage, a);
      output.set(a, length);
      // Assemble the entering plot from streaming particles on a phone.
      // Leave it fixed in its own box as soon as the controls are in reach.
      const entry =
        moving && stage !== views.network
          ? ease(
              (y + stage.height * 0.5 - innerHeight * 0.865) /
                (stage.height * 0.61 + 0.08 * innerHeight),
            )
          : 0;
      for (let i = length; i < length + a.length; i += 7) {
        output[i] += stage.left;
        output[i + 1] += y;
        if (entry > 0) {
          const packet = shapes.packets[(i - length) / 7];
          const dy = entry * stage.height;
          output[i] += dy * (packet.nx * 0.4 + 0.3 * Math.sin(packet.phase + entry * 4));
          output[i + 1] += dy * (packet.ny * 0.33 + packet.c * 0.6);
          output[i + 6] *= 1 - entry * 0.55;
        }
      }
      length += a.length;
    }
    if (moving && compact.matches) length = drawLinks(top, length);
    renderer.draw(output, length / 7);
    return output;
  }

  // On a phone the descriptions sit between plots. Run the next pattern
  // through this gap so none of the moving packets cover the words.
  function drawLinks(top, length) {
    for (let index = 1; index < stages.length; index++) {
      const to = stages[index];
      const low = stages[index - 1].after - top;
      const high = to.before - top;
      if (high < 0 || low > height) continue;
      const mid = (low + high) / 2;
      const gap = Math.min(high - low - 18, 230);
      if (gap < 40) continue;
      const intensity = ease((height - mid) / (height * 0.34)) * ease(mid / (height * 0.21));
      if (intensity === 0) continue;
      const amount = Math.min(Math.floor(count * 0.36), (output.length - length) / 7);
      render(to, b);
      for (let k = 0; k < amount; k++) {
        const packet = shapes.packets[k];
        const u = (packet.c + time * 0.089) % 1;
        const y = routeOffset(to, packet, u) + 0.075 * packet.ny;
        const envelope = Math.sin(Math.PI * u);
        const pulse = (Math.cos(u * 12 - time * 3) + 1) * 0.5;
        output[length++] = width * (index % 2 ? 1 - u : u);
        output[length++] = mid + gap * (0.25 * (u - 0.5) + y * 0.265 * envelope);
        output[length++] = 0.9 * packet.size + 0.32;
        output[length++] = b[k * 7 + 3];
        output[length++] = b[k * 7 + 4];
        output[length++] = b[k * 7 + 5];
        output[length++] = intensity * (0.24 + pulse ** 4 * 0.7);
      }
    }
    return length;
  }

  // Keep a keyboard user's chosen controls and their plot in view together.
  showcase.addEventListener("focusin", (event) => {
    if (
      event.target.matches(":focus-visible") &&
      event.target.closest("[data-away], [data-faded]")
    )
      event.target.closest(".feature").scrollIntoView({ block: "center", behavior: "instant" });
  });

  // Use the shape of the next task to route packets between the plots.
  // A task branches, regions split into four columns, and model scores
  // gather into a wave. Each flow meets the plot at both endpoints.
  function routeOffset(to, packet, u) {
    const angle = u * Math.PI;
    const side = packet.i % 2 === 0 ? -1 : 1;
    const lane = packet.i % 4;
    switch (to.name) {
      case "agents":
        return side * 0.74 * ease(u * 2.6) + 0.28 * Math.sin(angle * 2);
      case "chart":
        return (lane - 1.5) * 0.6 + 0.3 * Math.sin(3 * angle + lane * 0.58 - time * 0.56);
      case "graph":
        return Math.sin(angle * 2.5 + (lane * Math.PI) / 2 + time * 0.45);
      case "pipes": {
        const n = slotCounts[to.choice];
        return (((packet.i % n) + 0.5) / n - 0.5) * 2.2;
      }
      case "drift":
        return side * 0.63 * Math.cos(angle * 2) + 0.55 * Math.sin(angle * 4);
      case "language":
        return Math.sin(4.6 * angle + packet.strand * 0.35 - time * 1.6);
      case "words":
        return Math.cos(angle * 2.4 + packet.strand * 1.1 + time * 0.6);
      case "fold":
        return side * Math.sin(4 * angle - time * 1.5);
    }
  }

  // The two endpoint frames are exact, including locations of data marks.
  // Between them the points peel away on staggered, reversible arcs.
  function drawMorph(top) {
    const center = top + height / 2;
    const i = Math.max(
      0,
      stages.findLastIndex((s) => s.center <= center),
    );
    const from = stages[i],
      to = stages[i + 1];
    const p = to ? clamp((center - from.center) / (to.center - from.center)) : 0;
    const t = clamp((p - 0.18) / 0.64);
    if (t === 0 || t === 1) {
      const stage = t === 0 ? from : to;
      render(stage, a);
      for (let j = 0; j < a.length; j += 7) {
        a[j] += stage.left;
        a[j + 1] += stage.top - top;
      }
      renderer.draw(a, count);
      return a;
    }

    render(from, a);
    render(to, b);
    const flock = from === views.network;
    const delay = flock ? 0.075 : 0.12;
    const xStart = flock ? width * 0.23 : from.left + from.width / 2;
    const xEnd = to.left + to.width / 2;
    const radius = Math.min(122, height * 0.123);
    const direction = Math.sign(xEnd - xStart);
    // Braid the two forms into the same moving filaments at the midpoint.
    // The ends stay aligned to the real plots even if their sizes differ.
    for (let k = 0; k < count; k++) {
      const j = 7 * k,
        packet = shapes.packets[k];
      const amount = ease((t - delay * packet.b) / (1 - delay));
      const arc = ease(Math.sin(amount * Math.PI));
      const x0 = from.left + a[j],
        x1 = to.left + b[j];
      const y0 = from.top + a[j + 1],
        y1 = to.top + b[j + 1];
      // At takeoff preserve the order along each wake. The agents' trails
      // can then bend into two channels without scattering across the page.
      const follow = flock ? 1 - ease((amount - 0.21) / 0.29) : 0;
      const u = packet.c + (clamp(x0 / width) - packet.c) * follow * 0.83;
      const phase = u * Math.PI;
      const offset = routeOffset(to, packet, u);
      const spread = Math.sin(phase) * radius;
      const jitter = 0.043 + packet.width + 0.066 * (1 + Math.sin(phase * 5 + time));
      const bend = (offset + jitter * packet.ny) * spread;
      const midX =
        xStart +
        (xEnd - xStart) * ease(u) -
        direction * bend * 0.28 +
        packet.nx * spread * jitter * 0.4;
      const midY = height * (0.21 + 0.58 * u + 0.059 * Math.sin(2 * phase)) + bend;
      const travel = amount * (1 - follow);
      const x = x0 + (x1 - x0) * travel;
      const y = y0 + (y1 - y0) * travel - top;
      output[j] = x + (midX - x) * arc;
      output[j + 1] = y + (midY - y) * arc;
      for (let c = j + 2; c < j + 7; c++) output[c] = a[c] + (b[c] - a[c]) * amount;
      const pulse = Math.cos(phase * 4 - time * 2.9);
      output[j + 6] *= 1 + arc * (pulse * 0.44 - 0.15);
      if (flock) output[j + 6] *= 1 + 0.56 * Math.sin(2 * Math.PI * Math.min(0.5, amount));
    }
    renderer.draw(output, count);
    return output;
  }

  function scrollState() {
    const atBottom = scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
    const index = atBottom
      ? links.length - 1
      : navTops.findLastIndex((top) => top < scrollY + height * 0.46);
    if (index !== activeLink) {
      links[activeLink]?.removeAttribute("aria-current");
      links[index]?.setAttribute("aria-current", "location");
      activeLink = index;
    }
    mast.classList.toggle("compact", scrollY > height * 0.15);
    const hint = moving ? 1 - ease((scrollY / height - 0.04) / 0.24) : 1;
    views.network.el.style.setProperty("--hint", hint);
    views.network.el.toggleAttribute("data-faded", hint < 0.05);
    const inline = !moving || compact.matches;
    for (const stage of stages) {
      const delta = Math.abs(scrollY + height / 2 - stage.center) / height;
      const labels =
        inline || (stage === views.fold && scrollY + height / 2 > stage.center)
          ? 1
          : 1 - ease((delta - 0.205) / 0.156);
      stage.opacity = labels;
      stage.el.style.setProperty("--labels", labels);
      stage.el.toggleAttribute("data-away", labels < 0.08);
    }
    pause.hidden = scrollY + height * 0.9 >= end;
  }

  function tick(now) {
    frame = 0;
    if (dirty) scrollState();
    if (document.hidden || scrollY >= end || document.querySelector("dialog[open]")) {
      last = 0;
      return;
    }
    const elapsed = Math.min(0.06, (now - last) / 1000);
    if (dirty || elapsed >= (renderer.context2D ? 0.032 : 0.016)) {
      if (moving && last) time += elapsed;
      last = now;
      dirty = false;
      const chart = views.chart;
      chart.blend = moving ? mixChart(chart, elapsed) : chart.choice;
      const top = Math.min(scrollY, end - height);
      const points = !moving || compact.matches ? drawInline(top) : drawMorph(top);
      if (top < views.network.height && views.network.opacity > 0)
        swarm.overlay(points, top, views.network.opacity);
    }
    if (moving) frame = requestAnimationFrame(tick);
  }
  function mixChart(chart, delta) {
    const gap = chart.choice - chart.blend;
    return Math.abs(gap) < 0.001
      ? chart.choice
      : chart.blend + gap * (1 - Math.exp(-delta * 7.5));
  }
  function refresh() {
    dirty = true;
    if (!frame) frame = requestAnimationFrame(tick);
  }
  function setMotion(enabled) {
    moving = enabled;
    if (!moving) {
      switching = null;
      if (!time) time = 3.45;
    }
    last = 0;
    pause.toggleAttribute("data-paused", !moving);
    pause.setAttribute("aria-label", moving ? "Pause animation" : "Play animation");
    document.documentElement.classList.toggle("still", !moving);
    refresh();
  }
  pause.addEventListener("click", () => setMotion(!moving));
  reduced.addEventListener("change", () => setMotion(!reduced.matches));
  const sizes = new ResizeObserver(measure);
  for (const stage of stages) {
    sizes.observe(stage.plot);
    sizes.observe(stage.el);
  }
  for (const target of document.querySelectorAll("#lab, #about, #contact"))
    sizes.observe(target);
  document.addEventListener("visibilitychange", refresh);
  document.addEventListener("close", refresh, true);
  window.addEventListener("scroll", refresh, { passive: true });
  window.addEventListener("resize", measure);
  window.addEventListener("pageshow", measure);
  document.fonts?.ready.then(measure);
  measure();
  setMotion(moving);
})();
