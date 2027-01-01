// The opening is a flock. Its wakes and the messages passed between
// neighbors are the particles that gather into the first three agents.
function createSwarm(scene, renderer) {
  const surface = scene.plot;
  let ctx;
  const tau = Math.PI * 2;
  const clamp = (v) => Math.min(1, Math.max(0, v));
  function ease(v) {
    const t = clamp(v);
    return t * t * (3 - 2 * t);
  }
  const colors = ["#a88bff", "#48edcf", "#5ea6ff", "#ffab76"];
  const inks = colors.map((color) =>
    color
      .slice(1)
      .match(/../g)
      .map((v) => parseInt(v, 16) / 255),
  );

  // Paint a whole family of glass agents just once, at double resolution.
  // The front visor and the three strokes on the lid stay legible at a distance.
  function body(color) {
    const image = document.createElement("canvas");
    image.width = image.height = 384;
    const c = image.getContext("2d");
    c.setTransform(2, 0, 0, 2, 192, 192);
    const glass = (x, y, dx, dy, stops) => {
      const g = c.createLinearGradient(x, y, dx, dy);
      stops.forEach(([u, ink]) => g.addColorStop(u, ink));
      return g;
    };
    function fill(d, ink, edge, width = 1) {
      const path = new Path2D(d);
      c.fillStyle = ink;
      c.fill(path);
      if (edge) {
        c.strokeStyle = edge;
        c.lineWidth = width;
        c.stroke(path);
      }
    }
    const plate =
      "M-48 -9Q-49 -16 -41 -20L-17 -32Q-11 -35 -2 -33L38 -25Q48 -23 48 -14L48 9Q48 16 41 18L17 28Q11 31 2 29L-39 20Q-48 18 -48 9Z";
    const edge = glass(-48, 0, 48, 0, [
      [0, color + "66"],
      [0.19, color],
      [0.7, "#f7fdff"],
      [1, color + "aa"],
    ]);
    for (let i = 2; i >= 0; i--) {
      c.save();
      c.translate(0, 6.5 * i + 2);
      fill(plate, "#060a18", edge, 1.1);
      fill(
        plate,
        glass(-48, 0, 48, 0, [
          [0, color + "39"],
          [0.16, color + "06"],
          [0.67, color + "47"],
          [0.84, color + "0a"],
          [1, color + "56"],
        ]),
      );
      c.restore();
    }
    fill(
      plate,
      glass(-50, 0, 45, 0, [
        [0, color + "6b"],
        [0.14, "#0e142b"],
        [0.57, color + "70"],
        [0.67, "#f6ffff"],
        [0.76, color + "95"],
        [1, "#121429"],
      ]),
      edge,
    );
    fill(
      "M-48 -11Q-49 -16 -41 -20L-17 -32Q-11 -35 -2 -33L38 -25Q51 -22 47 -15L20 -1Q14 2 4 0L-39 -8Q-45 -9 -48 -11Z",
      glass(-4, -34, -11, -1, [
        [0, "#f2fcff"],
        [0.12, color],
        [0.6, color + "ab"],
        [1, "#f9fdff"],
      ]),
      "#ffffffce",
      1.3,
    );
    fill(
      "M-43 -13L-14 -28Q-10 -30 -4 -29L41 -20L16 -6Q10 -3 6 -4Z",
      "#0d132e82",
      color + "c0",
      0.9,
    );
    c.save();
    c.transform(-0.89, -0.178, 0.34, 0.43, 1, -17);
    fill("M-17 7L-12 -9H-5L-10 7ZM-7 11L1 -13H8L0 11ZM4 11L9 -3H16L11 11Z", "#ffffffed");
    c.restore();
    fill(
      "M-41 -5 L4 4Q12 5 12 12L12 19Q12 26 5 25L-39 16Q-44 15 -44 9L-44 1Q-44 -4 -41 -5Z",
      glass(0, 0, 0, 23, [
        [0, "#10132d"],
        [1, "#030611"],
      ]),
      color,
      1.35,
    );
    for (let i = 0; i < 4; i++) {
      const x = 21 + i * 5.5,
        y = 10 - i * 2.4;
      fill("M" + x + " " + y + "v7l2 -1v-7Z", color + "bb");
    }
    return image;
  }
  // All four color variants and their lights share one texture. Reuse that artwork
  // on a 2D canvas if the device cannot run the WebGL version.
  const sheet = document.createElement("canvas");
  sheet.width = sheet.height = 1024;
  const ink = sheet.getContext("2d");
  colors.forEach((color, i) => {
    const x = 256 + (i % 2) * 512,
      y = 256 + (i >> 1) * 512;
    const glow = ink.createRadialGradient(x, y, 0, x, y, 171);
    glow.addColorStop(0, color + "74");
    glow.addColorStop(0.49, color + "26");
    glow.addColorStop(1, color + "00");
    ink.fillStyle = glow;
    ink.fillRect(x - 256, y - 256, 512, 512);
    ink.drawImage(body(color), x - 192, y - 192);
  });
  ink.fillStyle = "#f4ffff";
  ink.beginPath();
  ink.roundRect(4, 4, 16, 34, 8);
  ink.fill();
  renderer.loadAtlas(sheet);

  let mesh,
    cursor,
    ready = false;
  // Share one packed vertex format with the particle field. Duplicate end
  // vertices let disconnected strips share a draw call without a visible join.
  function vertex(x, y, edge, r, g, b, alpha) {
    mesh[cursor++] = x;
    mesh[cursor++] = y;
    mesh[cursor++] = edge;
    mesh[cursor++] = r;
    mesh[cursor++] = g;
    mesh[cursor++] = b;
    mesh[cursor++] = alpha;
  }
  function duplicate() {
    mesh.copyWithin(cursor, cursor - 7, cursor);
    cursor += 7;
  }
  function ribbon(path, offset, actor, strength) {
    const signal = offset === null;
    if (ctx) {
      const gradient = ctx.createLinearGradient(path[0], path[1], path[60], path[61]);
      gradient.addColorStop(0, actor.hue);
      gradient.addColorStop(1, signal ? actor.hue : actor.hue + "00");
      ctx.globalAlpha = strength;
      ctx.strokeStyle = gradient;
      ctx.lineWidth = signal ? 1 : 0.77;
      ctx.beginPath();
      for (let k = 0; k <= 60; k += 3)
        ctx.lineTo(path[k], path[k + 1] + offset * (0.055 + (0.14 * k) / 60));
      ctx.stroke();
      return;
    }
    const [r, g, b] = actor.ink;
    const width = Math.max(0.72, 1.12 / dpr);
    for (let j = 0; j <= 60; j += 3) {
      const t = j / 60;
      const x = path[j],
        y = path[j + 1] + offset * (0.055 + 0.14 * t);
      const next = Math.min(j + 3, 60),
        prev = Math.max(j - 3, 0);
      const dx = path[next] - path[prev],
        dy = path[next + 1] - path[prev + 1];
      const k = width / Math.max(0.1, Math.sqrt(dx * dx + dy * dy));
      const alpha = (strength * (signal ? 1 : (1 - t) ** 1.48)) / width;
      vertex(x + dy * k, y - dx * k, 1, r, g, b, alpha);
      if (!j) duplicate();
      vertex(x - dy * k, y + dx * k, -1, r, g, b, alpha);
    }
    duplicate();
  }
  // Coordinates on the sprite are local to a 96-unit body.
  function stamp(a, x, y, dx, dy, u, v, du, dv, alpha) {
    if (ctx) {
      ctx.globalAlpha = alpha;
      ctx.drawImage(sheet, u, v, du, dv, x, y, dx, dy);
      return;
    }
    const c = (a.span * Math.cos(a.roll)) / 96;
    const s = (a.span * Math.sin(a.roll)) / 96;
    const px = a.x - c * x - s * y,
      py = a.y - s * x + c * y;
    const x1 = px - c * dx,
      y1 = py - s * dx;
    vertex(px, py, 0, u / 1024, v / 1024, 0, alpha);
    duplicate();
    vertex(x1, y1, 0, (u + du) / 1024, v / 1024, 0, alpha);
    vertex(px - s * dy, py + c * dy, 0, u / 1024, (v + dv) / 1024, 0, alpha);
    vertex(x1 - s * dy, y1 + c * dy, 0, (u + du) / 1024, (v + dv) / 1024, 0, alpha);
    duplicate();
  }
  const arc = new Float32Array(63);
  function overlay(scroll, alpha) {
    ctx = renderer.context2D;
    if (ctx) {
      ctx.save();
      ctx.translate(0, -scroll);
      ctx.globalCompositeOperation = "lighter";
    }
    cursor = 0;
    for (const a of actors) {
      if (a.x < -base) continue;
      for (let i = -2; i <= 2; i++)
        ribbon(a.trail, i * 1.5 * a.size, a, 0.46 * a.bright * a.fade * alpha);
      if (!a.signal) continue;
      for (let i = 0; i <= 20; i++) {
        const t = i / 20,
          v = 1 - t;
        arc[i * 3] = a.x * v * v + 2 * a.midX * t * v + a.peer.x * t * t;
        arc[i * 3 + 1] = a.y * v * v + 2 * a.midY * t * v + a.peer.y * t * t;
      }
      ribbon(arc, null, a, 0.63 * a.signal * alpha);
    }
    if (ctx) ctx.globalCompositeOperation = "source-over";
    const split = cursor / 7;
    for (const a of [...actors].sort((a, b) => a.size - b.size)) {
      if (a.x < -base || a.x > w + base) continue;
      a.span = a.size * (0.4 + 0.6 * alpha);
      if (ctx) {
        ctx.save();
        ctx.translate(a.x, a.y);
        ctx.rotate(a.roll);
        ctx.scale(-a.span / 96, a.span / 96);
      }
      const opacity = alpha * Math.min(1, a.bright + a.energy * 0.17);
      stamp(
        a,
        -86,
        -86,
        172,
        172,
        84 + (a.group % 2) * 512,
        84 + (a.group >> 1) * 512,
        344,
        344,
        opacity,
      );
      const blink = 1 - ease((Math.cos(clock * 1.12 + a.seed) - 0.996) / 0.004);
      for (const start of [-21, -5]) {
        const x = start + a.gaze;
        const y = 9 + (x + 21) * 0.205;
        stamp(a, x - 3, y - 6 * blink, 6, 12 * blink, 2, 2, 20, 38, opacity);
      }
      if (ctx) ctx.restore();
    }
    if (ctx) ctx.restore();
    else renderer.drawOverlay(mesh.subarray(0, cursor), split, -scroll);
  }

  let w,
    h,
    dpr,
    base,
    compact,
    top,
    bottom,
    actors,
    titleRight,
    ceiling,
    clock = 0;
  let mouse;
  let wave;
  function locate(e) {
    const r = surface.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  }
  surface.addEventListener("pointermove", (event) => {
    if (event.pointerType !== "touch") mouse = locate(event);
  });
  surface.addEventListener("pointerleave", () => {
    mouse = null;
  });
  surface.addEventListener("click", (event) => {
    if (!document.documentElement.classList.contains("still"))
      wave = { ...locate(event), start: clock };
  });

  function layout() {
    ready = false;
    w = scene.width;
    h = scene.height;
    const copy = scene.el.querySelector(".hero-copy");
    const foot = scene.el.querySelector(".hero-foot");
    top = copy.offsetTop + copy.offsetHeight;
    bottom = foot.offsetTop;
    const range = document.createRange();
    range.selectNodeContents(copy.querySelector("h1"));
    titleRight = range.getBoundingClientRect().right;
    ceiling = document.querySelector(".mast").offsetHeight;
    dpr = Math.min(devicePixelRatio || 1, 2, 2880 / w);
    compact = h > w * 1.12 || (w < 760 && h > w);
    base = compact
      ? Math.min(112, w * 0.179, (bottom - top) * 0.148)
      : Math.min(144, h * 0.126, w * 0.098);
    const n = compact
      ? Math.round(Math.min(47, 23 + w * 0.022))
      : Math.round(Math.min(92, 33 + w * 0.016));
    if (actors?.length === n) return;
    let seed = 8731;
    const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
    // Five wake lines and a message arc, each with 21 pairs and two
    // degenerate vertices. Three textured quads draw the body and eyes.
    mesh = new Float32Array(n * (6 * 44 + 3 * 6) * 7);
    actors = Array.from({ length: n }, (_, i) => {
      const group = [0, 1, 2, 0, 1, 0, 3, 2, 1, 0, 3][i % 11];
      return {
        u: (i + random() * 0.85) / n,
        group,
        hue: colors[group],
        ink: inks[group],
        rad: random() * 0.7 + 0.3,
        seed: random() * tau,
        layer: random(),
        pace: 0.95 + 0.1 * random(),
        dx: 0,
        dy: 0,
        phase: group * 1.68 + (random() - 0.5) * 1.9,
        trail: new Float32Array(3 * 21),
      };
    });
  }

  // A common current guides the flock. Each agent has its own phase,
  // depth, cruising speed and wing of the formation.
  // Let the flock rise above the baseline once it has passed the name.
  function limit(x) {
    return compact ? top : top - (top - ceiling) * ease((x - titleRight) / (0.18 * w));
  }
  function place(agent, u, t, j) {
    const { seed, phase, rad, trail } = agent;
    const twist = 9.1 * u - t * 0.73 + phase;
    const y =
      (0.148 * Math.sin(twist) + 0.092 * Math.cos(twist * 0.54 + seed + t * 0.63)) * rad +
      0.017 * Math.sin(14 * u + seed + t * 0.77);
    const z = Math.cos(twist) * 0.5 + 0.5;
    const x = u + 0.018 * Math.sin(seed + t * 0.52 + u * 9);
    if (compact) {
      trail[j] = x * w;
      trail[j + 1] =
        top +
        (bottom - top) *
          (0.81 - 0.62 * x - 0.12 * Math.sin(6.9 * x - 0.98 + t * 0.36) + y * 1.22);
    } else {
      const middle =
        0.673 -
        0.29 * ease((x - 0.41) * 1.7) +
        0.089 * Math.sin(10 * x + 1.1 - t * 0.4) -
        0.039 * Math.sin(5.1 * x - 1);
      trail[j] = x * w;
      trail[j + 1] = h * (middle + y);
    }
    const low = limit(trail[j]) + base * 0.45;
    const high = bottom - base * 0.52;
    // Round each turn just inside the type, including the tail.
    const y1 = trail[j + 1];
    const margin = base * base * 0.27;
    const y2 = (y1 + low + Math.sqrt((y1 - low) ** 2 + margin)) * 0.5;
    trail[j + 1] = (y2 + high - Math.sqrt((y2 - high) ** 2 + margin)) * 0.5;
    trail[j + 2] = z;
  }
  function move(time) {
    const dt = Math.min(0.12, time - clock);
    const retain = Math.exp(-dt * 4.5);
    const intro = Math.exp(-time * 2.35);
    const current = 0.046 * time - intro * 0.27;
    if (wave && time - wave.start > 2.2) wave = null;
    for (const agent of actors) {
      const { seed, trail, layer, pace } = agent;
      const u = ((agent.u + (current * pace + 1.5) / 1.5) % 1) * 1.5 - 0.19;
      const distance = (compact ? 0.57 : 0.43) * (0.6 + layer * 0.6);
      for (let j = 0; j <= 20; j++) {
        const f = j / 20;
        place(agent, u - f * distance, time - f * 1.8, j * 3);
      }
      agent.x = trail[0];
      agent.y = trail[1];
      const depth = 0.58 * layer + 0.42 * trail[2];
      agent.size = base * (0.2 + 0.88 * depth ** 2.2) * (1 - 0.31 * intro);
      agent.bright = 0.48 + depth * 0.61;
      agent.roll = Math.atan2(trail[1] - trail[7], trail[0] - trail[6]) * 0.31;
      agent.energy = (0.5 + 0.5 * Math.cos(time * 2.3 - (agent.x / w) * 10 + seed * 0.23)) ** 6;
      agent.fade = 1 - ease((u - 1.08) / 0.19);
      agent.gaze = 0;
      let fx = 0,
        fy = 0;
      if (mouse) {
        const dx = agent.x - mouse.x,
          dy = agent.y - mouse.y;
        const proximity = ease(1 - Math.hypot(dx, dy) / (base * 2.6));
        fx = dx * proximity * 0.63;
        fy = dy * proximity * 0.63;
        agent.gaze = Math.tanh(dx / base) * proximity * 10;
        agent.energy += proximity;
      }
      if (wave) {
        const dx = agent.x - wave.x,
          dy = agent.y - wave.y;
        const d = Math.hypot(dx, dy);
        const lag = time - wave.start - (d / Math.max(w, h)) * 1.13;
        const hit = lag < 0 ? 0 : Math.sin(lag * 6.6) * Math.exp(-lag * 4.4);
        fx += (dx / (d + 2)) * hit * base * 2;
        fy += (dy / (d + 2)) * hit * base * 2;
        agent.energy += Math.max(0, hit * 3);
      }
      // Retain the previous steering correction as neighboring agents pass.
      agent.x += retain * agent.dx + (1 - retain) * fx;
      agent.y += retain * agent.dy + (1 - retain) * fy;
    }
    for (let pass = 0; pass < 4; pass++) {
      for (let i = 0; i < actors.length; i++) {
        const a = actors[i];
        for (let j = i + 1; j < actors.length; j++) {
          const b = actors[j];
          const dx = a.x - b.x,
            dy = a.y - b.y;
          const range = (a.size + b.size) * 0.64;
          if (Math.abs(dx) > range || Math.abs(dy) > range) continue;
          const d = Math.sqrt(dx * dx + dy * dy) + 0.001;
          if (d > range) continue;
          const push = ((range - d) * 0.46) / d;
          a.x += dx * push;
          a.y += dy * push;
          b.x -= dx * push;
          b.y -= dy * push;
        }
      }
      for (const a of actors) {
        const min = limit(a.x - 0.54 * a.size) + 0.71 * a.size;
        const max = bottom - 0.68 * a.size;
        a.y = Math.max(min, Math.min(max, a.y));
      }
    }
    // Ease any steering corrections back through the full wake.
    for (const a of actors) {
      const path = a.trail,
        dx = a.x - path[0],
        dy = a.y - path[1];
      a.dx = dx;
      a.dy = dy;
      for (let j = 0; j <= 20; j++) {
        const weight = (1 - j / 20) ** 3;
        path[3 * j] += dx * weight;
        path[3 * j + 1] += dy * weight;
      }
    }
  }
  // Each sender chooses a nearby agent, then keeps that destination for
  // the duration of the handoff even while both agents are moving.
  function handoffs(time) {
    for (const a of actors) {
      const cycle = time * 0.246 + a.seed / tau;
      const t = (cycle % 1) * 4;
      a.signal = 0;
      if (t >= 1) continue;
      if (a.sent !== Math.floor(cycle)) {
        a.sent = Math.floor(cycle);
        a.peer = null;
        let best = Infinity;
        for (const b of actors) {
          const dx = b.x - a.x,
            dy = b.y - a.y;
          if (dx <= 0) continue;
          const space = Math.hypot(dx, dy) - 0.5 * (a.size + b.size);
          const cost = Math.abs(space - base * 0.95) + 0.36 * Math.abs(dy);
          if (cost >= best) continue;
          best = cost;
          a.peer = b;
        }
      }
      const b = a.peer;
      if (!b) continue;
      const dx = b.x - a.x,
        dy = b.y - a.y;
      const d = Math.hypot(dx, dy);
      const range = ease((3.4 * base - d) / base) * ease(dx / (base * 0.4));
      const intensity = range * ease(t * 5) * ease((1 - t) * 5);
      a.signal = intensity;
      a.midX = a.x + dx * 0.5;
      a.midY = Math.max(
        limit(a.midX),
        Math.min(bottom - base * 0.15, a.y + dy * 0.5 - Math.sin(a.seed) * d * 0.54),
      );
      a.beat = t;
      a.energy += intensity * (1 - t);
      b.energy += intensity * t;
    }
  }

  scene.flow = (packets, put, time, scale) => {
    if (!ready || time !== clock) {
      move(time);
      handoffs(time);
      clock = time;
      ready = true;
    }
    const phase = 0.76 * Math.exp(-time * 1.7);
    const size = Math.min(1.28, Math.max(0.86, base / 80));
    for (const p of packets) {
      const a = actors[p.i % actors.length];
      if (p.b < 0.14 && a.signal) {
        const u = clamp(a.beat - (1 - p.c) ** 2 * 0.22);
        const v = 1 - u;
        const x = v * v * a.x + 2 * u * v * a.midX + u * u * a.peer.x;
        const y = v * v * a.y + 2 * u * v * a.midY + u * u * a.peer.y;
        put(
          p,
          x + p.nx * 1.05,
          y + p.ny * 1.05,
          ((0.8 + 2.6 * p.c) * size) / scale,
          a.ink,
          a.signal * (0.27 + 0.73 * p.c),
        );
        continue;
      }
      const trail = a.trail;
      const u = (p.a + time * (0.27 + p.b * 0.07) - phase + 1) % 1;
      const j = Math.floor(u * 20);
      const k = j * 3;
      const f = u * 20 - j;
      const x = trail[k] + f * (trail[k + 3] - trail[k]);
      const y = trail[k + 1] + f * (trail[k + 4] - trail[k + 1]);
      const pulse = (0.5 + 0.5 * Math.sin(time * 4.1 - u * 8 + a.seed)) ** 10;
      const radius = size * (0.41 + p.size * 0.65 + 0.55 * pulse);
      const spread = a.size * (0.06 + 0.23 * u);
      const energy = (0.6 + 0.8 * pulse + 0.16 * a.energy) * (1 - u * u) * a.bright;
      put(
        p,
        x,
        y + spread * p.ny,
        radius / scale,
        a.ink,
        p.b < 0.14 ? 0 : energy * (0.32 + 0.68 * p.b) * a.fade,
      );
    }
  };
  return { layout, overlay };
}
