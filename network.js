// One question splits into two tool calls. Each physical lane carries its own
// packets along the same cubic curve as its fine, continuous conductor.
function createNetwork(scene, onRoute) {
  const plot = scene.plot;
  const wiring = plot.querySelector(".wiring");
  const units = plot.querySelector(".units");
  const status = scene.el.querySelector(".signal-text");
  const { sales, money } = window.brightCart;
  const nodes = [
    {
      title: "Coordinator",
      detail: "Sample request · Sales and procedure",
      brief: 0,
      tint: "#aa8bff",
      icon: '<path d="M-31 10 -23 -12 H-10 L-18 10Z M-14 19 0 -19 H13 L-1 19Z M6 16 13 -3 H26 L19 16Z" fill="currentColor" stroke="none"/>',
      message: "Coordinator splits the request.",
    },
    {
      title: "Retrieval",
      detail: "Request fields · Period and metrics",
      brief: 2,
      tint: "#52f2ce",
      icon: '<rect x="-17" y="-21" width="34" height="42" rx="4"/><path d="M-9 -9H8 M-9 0H8 M-9 9H1"/>',
      message: "Retrieval finds the procedure.",
    },
    {
      title: "SQL analyst",
      detail:
        "Sample sales · " + sales[0].region + " leads at " + money.format(sales[0].revenue),
      brief: 1,
      tint: "#69acff",
      icon: '<ellipse cy="-13" rx="20" ry="9"/><path d="M-20 -13V13 C-20 25 20 25 20 13V-13 M-20 0C-20 12 20 12 20 0"/>',
      message: "SQL compares regional sales.",
    },
    {
      title: "Report",
      detail: "Sample report · Ranking and procedure",
      brief: 0,
      tint: "#ffad77",
      icon: '<path d="M-22 -18 V19 H23 M-11 9 V-1 M1 9 V-11 M13 9 V-22"/>',
      message: "Report combines both answers.",
    },
  ];

  function chip(node, i) {
    const id = "chip" + i;
    const projection = "matrix(.86 .475 -.86 .475 0 0)";
    const box = '<rect x="-50" y="-50" width="100" height="100" rx="9"/>';
    const pins = Array.from({ length: 13 }, (_, k) => {
      const n = -36 + k * 6;
      return '<path d="M' + n + " 48v8 M48 " + n + 'h8"/>';
    }).join("");
    const plates = [32, 22, 12, 2]
      .map(
        (y, k) =>
          '<g class="plate" transform="translate(0 ' +
          y +
          ')">' +
          '<g transform="' +
          projection +
          '" fill="#070915" stroke="currentColor" stroke-width=".78" stroke-opacity=".55">' +
          box +
          "</g>" +
          '<g transform="translate(0 -5)"><g transform="' +
          projection +
          '" stroke="currentColor" stroke-width="1" stroke-opacity=".86" fill="url(#' +
          id +
          '-plane)">' +
          box +
          pins +
          "</g></g>" +
          "</g>",
      )
      .join("");
    return `<svg viewBox="-112 -112 224 224" aria-hidden="true" color="${node.tint}">
      <defs>
        <linearGradient id="${id}-plane" x1="0" y1="0" x2="1" y2=".8">
          <stop stop-color="#101523"/><stop offset=".54" stop-color="currentColor" stop-opacity=".36"/><stop offset="1" stop-color="#101421"/>
        </linearGradient>
        <radialGradient id="${id}-light">
          <stop stop-color="currentColor" stop-opacity=".75"/><stop offset=".4" stop-color="currentColor" stop-opacity=".21"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/>
        </radialGradient>
        <linearGradient id="${id}-glass" x1="0" y1="0" x2=".65" y2="1">
          <stop stop-color="#fff" stop-opacity=".64"/><stop offset=".19" stop-color="currentColor" stop-opacity=".55"/>
          <stop offset=".59" stop-color="currentColor" stop-opacity=".25"/><stop offset="1" stop-color="currentColor" stop-opacity=".62"/>
        </linearGradient>
      </defs>
      <g>
        <ellipse class="glow" cy="22" rx="170" ry="116" fill="url(#${id}-light)"/>
        <g transform="translate(0 37)"><g transform="${projection}" stroke="currentColor" fill="none" stroke-width=".62">
          <rect x="-63" y="-63" width="126" height="126" rx="10" opacity=".3"/>
          <rect x="-68" y="-68" width="136" height="136" rx="12" opacity=".42" stroke-dasharray="1 4"/>
        </g></g>
        <g class="base">${plates}</g>
        <g class="cap"><g class="core">
          <g transform="translate(0 -14)"><g transform="${projection}" fill="url(#${id}-glass)" stroke="currentColor" stroke-width="1">
            ${box}
          </g></g>
          <g transform="translate(0 -21)"><g transform="${projection}">
            <g fill="#111224" stroke="currentColor" stroke-width="2">${box}</g>
            <g fill="url(#${id}-glass)" stroke="white" stroke-opacity=".73" stroke-width="1.25">${box}</g>
            <rect x="-44" y="-44" width="88" height="88" rx="6.5" fill="none" stroke="currentColor" opacity=".84"/>
            <g color="white" stroke="currentColor" fill="none" stroke-width="4.5" stroke-linejoin="round" stroke-linecap="round">${node.icon}</g>
          </g></g>
        </g></g>
      </g>
    </svg><span class="unit-name">${node.title}</span>`;
  }
  let selected = -1,
    active = -1;
  function emphasis() {
    paths.forEach(([from, to], i) => {
      const on = selected < 0 || selected === from || selected === to;
      wiring.children[i].style.opacity = on ? 1 : 0.16;
    });
  }
  function focusUnit(i) {
    selected = selected === i ? -1 : i;
    active = -1;
    buttons.forEach((button, j) => button.setAttribute("aria-pressed", String(selected === j)));
    emphasis();
    onRoute(nodes[selected]?.brief ?? 0);
  }
  units.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && selected >= 0) focusUnit(-1);
  });
  const buttons = nodes.map((node, i) => {
    const button = document.createElement("button");
    button.className = "unit";
    button.type = "button";
    button.style.setProperty("--tint", node.tint);
    button.setAttribute("aria-pressed", "false");
    button.innerHTML = chip(node, i);
    button.setAttribute(
      "aria-description",
      node.message + " Select to highlight the connections and set the next example.",
    );
    button.addEventListener("click", () => focusUnit(i));
    units.append(button);
    node.glow = button.querySelector(".glow");
    node.cap = button.querySelector(".cap");
    node.plates = [...button.querySelectorAll(".plate")];
    return button;
  });

  const inks = nodes.map((n) =>
    n.tint
      .slice(1)
      .match(/../g)
      .map((v) => parseInt(v, 16) / 255),
  );
  const lanes = [];
  const paths = [
    [4, 0, 0, 0, 0.21],
    [0, 1, 1, 0.22, 0.24],
    [0, 2, 2, 0.22, 0.24],
    [1, 3, 1, 0.49, 0.24],
    [2, 3, 2, 0.49, 0.24],
    [3, 5, 3, 0.76, 0.24],
  ];
  let lastWidth, lastHeight;
  function layout() {
    const w = scene.width,
      h = scene.height;
    if (w === lastWidth && h === lastHeight) return;
    lastWidth = w;
    lastHeight = h;
    const vertical = (w < 760 && h > w) || h > w * 1.12;
    const centers = (
      vertical
        ? [
            [0.318, 0.404],
            [0.209, 0.612],
            [0.764, 0.518],
            [0.622, 0.737],
            [-0.16, 0.391],
            [1.22, 0.707],
          ]
        : [
            [0.219, 0.657],
            [0.516, 0.481],
            [0.6, 0.713],
            [0.82, 0.414],
            [-0.13, 0.788],
            [1.11, 0.257],
          ]
    ).map(([x, y]) => [x * w, y * h]);
    const size = vertical
      ? Math.min(w * 0.253, h * 0.13, 130)
      : Math.min(w * 0.118, h * 0.192, 205);
    buttons.forEach((el, i) => {
      el.style.width = size * (i === 0 ? 1.19 : i === 3 ? 0.93 : 0.91) + "px";
      el.style.left = centers[i][0] + "px";
      el.style.top = centers[i][1] + "px";
      el.dataset.label = vertical
        ? ["right", "below", "above", "left"][i]
        : i === 1 || i === 3
          ? "above"
          : "below";
    });
    wiring.setAttribute("viewBox", "0 0 " + w + " " + h);
    const lines = [];
    lanes.length = 0;
    let seed = 178;
    const rand = () => (seed = Math.imul(seed, 16807) >>> 0) / 4294967296;
    paths.forEach(([source, target, role, begin, duration], edge) => {
      const [x0, y0] = centers[source],
        [x3, y3] = centers[target];
      const dx = x3 - x0;
      const magnitude = vertical
        ? Math.min(w * 0.433, h * 0.19, 150)
        : Math.min(w * 0.24, h * 0.43);
      const color = inks[role];
      const outer = edge === 0 || edge === 5;
      const count = vertical ? 38 : 68;
      lines.push('<g stroke="' + nodes[role].tint + '" fill="none">');
      for (let i = 0; i < count; i++) {
        const r = i / (count - 1);
        const f = r - 0.5,
          jitter = rand() * 0.028;
        const wave = Math.sin(r * 1.3 * Math.PI + edge);
        const distance = magnitude * (outer ? (vertical ? 0.94 : 1.67) : 1);
        const x1 = x0 + dx * (0.31 + f * 0.18) + distance * 0.072 * wave;
        const x2 = x3 - dx * (0.365 - f * 0.35) + distance * 0.08 * Math.cos(edge + r * 4);
        const y1 = y0 + distance * (f * 0.72 + wave * 0.22 + jitter);
        const y2 = y3 + distance * (-f * 0.99 + Math.sin(r * 5.29 + edge) * 0.31 + jitter);
        const opacity = rand() * 0.45 + 0.17;
        lines.push(
          `<path d="M${x0} ${y0} C${x1} ${y1} ${x2} ${y2} ${x3} ${y3}" stroke-opacity="${opacity}" stroke-width="${i % 6 === 0 ? 1.18 : 0.64}"/>`,
        );
        lanes.push({
          x0,
          y0,
          x1,
          y1,
          x2,
          y2,
          x3,
          y3,
          role,
          source,
          target,
          color,
          begin,
          duration,
          offset: rand() * 0.075,
          speed: 0.07 + rand() * 0.12,
        });
      }
      lines.push("</g>");
    });
    wiring.innerHTML = lines.join("");
    emphasis();
  }
  function phase(time) {
    return time < 3.4 ? time / 3.55 + 0.042 : ((time - 3.4) % 7.4) / 7.4;
  }
  let formed = false;
  function animate(time) {
    const t = phase(time);
    const step = selected >= 0 ? selected : t < 0.275 ? 0 : t < 0.49 ? 1 : t < 0.73 ? 2 : 3;
    if (!formed) {
      const intro = Math.max(0, 1 - time / 2);
      wiring.style.opacity = 1 - intro ** 2 * 0.68;
      formed = intro === 0;
    }
    if (active !== step) {
      active = step;
      status.textContent = selected < 0 ? nodes[step].message : nodes[step].detail;
      status.style.setProperty("color", nodes[step].tint);
      status.parentElement.style.setProperty("--pulse", nodes[step].tint);
    }
    for (let i = 0; i < nodes.length; i++) {
      const node = nodes[i];
      const arrival = [0.2, 0.46, 0.46, 0.727][i];
      const pulse =
        selected >= 0 ? Number(i === selected) : Math.max(0, 1 - Math.abs(t - arrival) * 9);
      const intro = Math.max(0, 1 - Math.max(0, time - 0.13 * i) / 1.1);
      const lift = intro ** 3 * 24 + Math.sin(pulse * 1.6) * 5.4;
      if (node.lift === lift) continue;
      node.lift = lift;
      node.glow.style.opacity = 0.34 + 0.64 * pulse;
      node.cap.setAttribute("transform", "translate(0 " + -lift * 1.24 + ")");
      node.plates.forEach((el, k) => {
        el.setAttribute("transform", "translate(0 " + (32 - 10 * k - lift * 0.31 * k) + ")");
      });
    }
  }
  scene.flow = (packets, put, time, scale) => {
    const t = phase(time);
    const density = Math.min(1.55, Math.max(1.04, scene.width / 1030));
    const entry = Math.min(1, 0.22 + time * 0.84);
    for (const p of packets) {
      const path = lanes[p.i % lanes.length];
      const u = (p.a + time * path.speed) % 1;
      const v = 1 - u,
        c0 = v * v * v,
        c1 = 3 * v * v * u,
        c2 = 3 * v * u * u,
        c3 = u * u * u;
      const x = path.x0 * c0 + path.x1 * c1 + path.x2 * c2 + path.x3 * c3;
      const y = path.y0 * c0 + path.y1 * c1 + path.y2 * c2 + path.y3 * c3;
      const delta = t - path.begin - path.duration * u - path.offset + 0.04;
      const pulse = Math.max(0, 1 - 22 * Math.abs(delta));
      const on = selected < 0 || selected === path.source || selected === path.target;
      const intensity = ((0.135 + 0.63 * p.c ** 3) * entry + 1.25 * pulse) * (on ? 1 : 0.14);
      const radius = (0.59 + 1.38 * p.b ** 6 + pulse * 2.08) * density;
      put(p, x, y, radius / scale, path.color, intensity);
    }
  };
  return { layout, animate };
}
