// The opening is a murmuration. Every particle on the page begins here as an
// agent with a heading of its own. Squads leave the flock to work on a job. A red
// team then strikes at the result, and a panel of three judges scores it before
// the squad can rejoin. On scroll, the same particles gather into the first three
// agents.
function createSwarm(scene, renderer) {
  const surface = scene.plot;
  const tau = Math.PI * 2;
  const clamp = (v) => Math.min(1, Math.max(0, v));
  function ease(v) {
    const t = clamp(v);
    return t * t * (3 - 2 * t);
  }
  const violet = [0.62, 0.47, 1];
  const blue = [0.3, 0.6, 1];
  const mint = [0.28, 0.95, 0.76];
  const amber = [1, 0.66, 0.4];
  const red = [1, 0.17, 0.24];
  const gold = [1, 0.84, 0.52];
  const orange = [1, 0.45, 0.16];

  // Each job comes from a chapter further down the page. The spots are
  // fractions of the open space around the flock, on wide and tall screens.
  const jobs = [
    ["Search the docs", mint, [0.76, 0.22], [0.77, 0.12]],
    ["Run the SQL", blue, [0.41, 0.84], [0.2, 0.83]],
    ["Check for drift", violet, [0.78, 0.82], [0.79, 0.86]],
    ["Trace a source", amber, [0.64, 0.25], [0.2, 0.47]],
    ["Size the cluster", mint, [0.57, 0.85], [0.5, 0.86]],
    ["Route a request", blue, [0.92, 0.32], [0.79, 0.45]],
  ];
  const interval = 3.9;

  // The life of a job, in seconds from its start. Some results fail their first
  // review, so the squad revises them and the judges vote again.
  const worked = 3.2,
    raid = 3,
    repelled = 5.4,
    review = 5.1,
    revised = 8.7;
  const ballots = [6.3, 6.7, 7.1];
  const appeals = [9.2, 9.5];
  const swing = 0.95;
  const SQUAD = 0,
    RAIDER = 1,
    JUDGE = 2;

  let w, h, top, bottom, compact, titleRight, ceiling, origin, spout, radius;
  let middle, room, margin;
  let clock = 0,
    ready = false;
  let n = 0;
  let agents, mesh, costs;
  let active = [];
  let scheduled = -1,
    requests = 0;
  let mouse, wave;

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
    if (!n || document.documentElement.classList.contains("still")) return;
    const point = locate(event);
    wave = { ...point, start: clock };
    // Leave room for the judges above the squad and for the label below it.
    const edge = radius * 2.3;
    const x = Math.max(edge, Math.min(w - edge, point.x));
    const y = Math.max(limit(x - edge) + edge, Math.min(h - radius * 1.62 - 50, point.y));
    const near = active.some((job) => Math.hypot(job.x - x, job.y - y) < radius * 3.3);
    if (near || active.length > 6) return;
    while (active.some((job) => job.name === jobs[requests % jobs.length][0]) && active.length < 6)
      requests++;
    assign(clock, x, y, requests++);
  });

  let measured;
  function layout() {
    w = scene.width;
    h = scene.height;
    const copy = scene.el.querySelector(".hero-copy");
    const title = copy.querySelector("h1");
    const plot = surface.getBoundingClientRect();
    top = copy.offsetTop + copy.offsetHeight;
    bottom = scene.el.querySelector(".hero-foot").offsetTop;
    ceiling = document.querySelector(".mast").offsetHeight;
    compact = h > w * 1.12 || (w < 760 && h > w);
    radius = Math.max(24, Math.min(46, Math.min(w, h) * 0.052));
    // The flock hatches from the full stop at the end of the name.
    const line = title.getBoundingClientRect();
    const stop = title.querySelector("span").getBoundingClientRect();
    titleRight = stop.right - plot.left;
    origin = [
      (stop.left + stop.right) / 2 - plot.left,
      line.top - plot.top + line.height * 0.765,
    ];
    // A phone resizes the window while its toolbar hides. Leave the squads alone
    // unless the opening itself has changed.
    const shape = [w, h, top, bottom, ...origin].map(Math.round).join();
    if (shape === measured) return;
    measured = shape;
    ready = false;
    agents?.job.fill(null);
    middle = compact ? [w * 0.5, (top + bottom) * 0.5] : [w * 0.56, h * 0.585];
    room = Math.min(w, h * 1.3) * 1.45;
    margin = h * h * (compact ? 0.0025 : 0.006);
    spout = compact ? [w * 0.9, top + h * 0.1] : [titleRight + w * 0.05, top + h * 0.12];
    for (const job of active) job.label.remove();
    active = [];
    scheduled = -1;
  }

  function populate(packets) {
    n = packets.length;
    const column = () => new Float32Array(n);
    agents = Object.fromEntries(
      "x y vx vy size light r g b dx dy lag ax ay az bx by bz rate shell home sin cos"
        .split(" ")
        .map((key) => [key, column()]),
    );
    agents.job = new Array(n).fill(null);
    agents.role = new Uint8Array(n);
    costs = column();
    // Four vertices for each agent, with some room for the rings.
    mesh = new Float32Array((n + 640) * 28);
    for (const { i, a, b, c, phase, nx, ny, nz } of packets) {
      // A pair of perpendicular axes gives every agent its own orbit.
      const k = Math.hypot(nx, ny, nz) + 0.001;
      const ux = nx / k,
        uy = ny / k,
        uz = nz / k;
      let px = Math.cos(phase),
        py = Math.sin(phase),
        pz = b - 0.5;
      const dot = px * ux + py * uy + pz * uz;
      px -= dot * ux;
      py -= dot * uy;
      pz -= dot * uz;
      const m = Math.hypot(px, py, pz) + 0.001;
      agents.ax[i] = ux;
      agents.ay[i] = uy;
      agents.az[i] = uz;
      agents.bx[i] = px / m;
      agents.by[i] = py / m;
      agents.bz[i] = pz / m;
      agents.home[i] = tau * a + 0.55 * Math.sin(tau * a);
      agents.sin[i] = Math.sin(phase);
      agents.cos[i] = Math.cos(phase);
      agents.lag[i] = (c * 7.31 + a * 3.17) % 1;
      agents.rate[i] = 1.5 + 0.9 * b;
      agents.shell[i] = c < 0.16 ? 0.25 + 0.7 * b : 0.93 + 0.1 * b;
    }
  }

  // The flock follows one closed, slowly changing curve. Its cross section is
  // a wide, thin sheet that twists along the way, so it reads as a veil when it
  // faces the page and as a bright crease where it turns edge-on.
  const steps = 256;
  const path = new Float32Array((steps + 1) * 12);
  const point = new Float32Array(3);
  function curve(s, t) {
    if (compact) {
      point[0] = 0.47 * w * Math.sin(2 * s + 0.6 + 0.5 * Math.sin(t * 0.13));
      point[1] = (bottom - top) * (0.26 * Math.sin(s) + 0.05 * Math.sin(3 * s + t * 0.2));
    } else {
      // Keep the turn below the name shallow and the one beside it tall.
      const side = Math.sin(s);
      point[0] = w * (0.52 * side + 0.035 * Math.sin(3 * s - t * 0.17));
      point[1] =
        h *
        ((0.115 + 0.065 * side) * Math.sin(2 * s + 0.5 + 0.55 * Math.sin(t * 0.12)) -
          0.085 * side +
          0.03 * Math.sin(3 * s + t * 0.23));
    }
    point[2] = Math.cos(s + 0.35 + 0.3 * Math.sin(t * 0.1)) * 0.5 * Math.min(w, h * 1.3);
  }
  const sway = new Float64Array(6);
  function trace(t) {
    // Agents drift at three tempos, each with a phase of its own. Expand those
    // waves here to spare every agent the trigonometry.
    [0.5, 0.62, 0.9].forEach((rate, i) => {
      sway[i * 2] = Math.sin(t * rate);
      sway[i * 2 + 1] = Math.cos(t * rate);
    });
    const broad = compact ? Math.min(w * 0.2, h * 0.095) : Math.min(h * 0.155, w * 0.12);
    for (let k = 0; k <= steps; k++) {
      const s = (k / steps) * tau,
        j = k * 12;
      curve(s + 0.01, t);
      const x1 = point[0],
        y1 = point[1],
        z1 = point[2];
      curve(s, t);
      let tx = x1 - point[0],
        ty = y1 - point[1],
        tz = z1 - point[2];
      const m = Math.hypot(tx, ty, tz) + 0.0001;
      tx /= m;
      ty /= m;
      tz /= m;
      // Frame the sheet around the direction of flight.
      let nx = ty * 0.86 - tz * 0.4,
        ny = tz * 0.3 - tx * 0.86,
        nz = tx * 0.4 - ty * 0.3;
      const f = 1 / Math.max(0.34, Math.hypot(nx, ny, nz));
      nx *= f;
      ny *= f;
      nz *= f;
      const bx = ty * nz - tz * ny,
        by = tz * nx - tx * nz,
        bz = tx * ny - ty * nx;
      const twist = s + 0.9 * Math.sin(2 * s - t * 0.31) + t * 0.22;
      const c = Math.cos(twist),
        d = Math.sin(twist);
      const wide = broad * (0.6 + 0.4 * Math.sin(2 * s + 1.1 + t * 0.19));
      path[j] = point[0];
      path[j + 1] = point[1];
      path[j + 2] = point[2];
      path[j + 3] = (nx * c + bx * d) * wide;
      path[j + 4] = (ny * c + by * d) * wide;
      path[j + 5] = (nz * c + bz * d) * wide;
      path[j + 6] = (bx * c - nx * d) * wide;
      path[j + 7] = (by * c - ny * d) * wide;
      // Hues drift around the circuit, from violet through blue to mint.
      const hue = 1.5 + 1.5 * Math.sin(s + 0.9 - t * 0.16);
      const from = hue < 1.5 ? violet : blue,
        to = hue < 1.5 ? blue : mint;
      const u = ease((hue % 1.5) / 1.5);
      for (let i = 0; i < 3; i++) path[j + 8 + i] = from[i] + (to[i] - from[i]) * u;
      // Messages pass through the flock as waves of light.
      path[j + 11] = (0.5 + 0.5 * Math.sin(3 * s - t * 2.1)) ** 7;
    }
  }

  // Let the flock rise above the baseline once it has passed the name.
  function limit(x) {
    return compact ? top : top - (top - ceiling) * ease((x - titleRight) / (0.16 * w));
  }
  const frame = new Float64Array(12);
  const place = { x: 0, y: 0, depth: 0 };
  function fly(p, t) {
    const sin = agents.sin[p.i],
      cos = agents.cos[p.i];
    let s = agents.home[p.i] + t * 0.34 + 0.05 * (sway[0] * cos + sway[1] * sin);
    s += 0.3 * Math.sin(2 * s - t * 0.55);
    const u = (((s / tau) % 1) + 1) % 1;
    const k = u * steps;
    const j = Math.floor(k) * 12,
      f = k - Math.floor(k);
    for (let i = 0; i < 12; i++) frame[i] = path[j + i] + (path[j + 12 + i] - path[j + i]) * f;
    const across =
      (p.b * 2 - 1) * 0.86 + 0.2 * (sway[2] * cos + sway[3] * sin) + p.nx * p.width;
    const off = p.ny * (0.035 + p.width * 0.9) + 0.05 * (sway[4] * (1 - 2 * sin * sin) + sway[5] * 2 * sin * cos);
    const z = frame[2] + frame[5] * across;
    const depth = 1 / (1 - z / room);
    place.x = middle[0] + (frame[0] + frame[3] * across + frame[6] * off) * depth;
    let y = middle[1] + (frame[1] + frame[4] * across + frame[7] * off) * depth;
    // Round each turn just inside the type.
    const low = limit(place.x) + h * 0.045,
      high = bottom - h * 0.01;
    y = (y + low + Math.sqrt((y - low) * (y - low) + margin)) * 0.5;
    place.y = (y + high - Math.sqrt((y - high) * (y - high) + margin)) * 0.5;
    place.depth = depth;
  }

  // Recruit from the nearest part of the flock, with a few volunteers from
  // further away so that each group arrives as a stream.
  let crew;
  function recruit(job, role, share, start) {
    trace(start);
    for (const p of crew) {
      fly(p, start);
      const d = Math.hypot(place.x - job.x, place.y - job.y);
      costs[p.i] = agents.job[p.i] ? Infinity : d * (0.5 + 1.3 * agents.lag[p.i]);
    }
    const cutoff = costs.slice().sort()[Math.round(n * share)];
    for (let i = 0; i < n; i++) {
      if (costs[i] >= cutoff) continue;
      agents.job[i] = job;
      agents.role[i] = role === JUDGE ? JUDGE + (i % 3) : role;
    }
  }
  function assign(start, x, y, index) {
    const [name, ink] = jobs[index % jobs.length];
    const retry = index % 3 === 1;
    const job = { start, x, y, ink, name, retry, span: retry ? 9.9 : 7.5 };
    job.votes = [0, 0, 0];
    job.strikes = [0, 1, 2].map(() => ({ x: 0, y: 0, power: 0 }));
    job.label = document.createElement("span");
    job.label.className = "job";
    job.label.textContent = name;
    job.note = document.createElement("small");
    job.label.append(job.note);
    job.label.style.left = x + "px";
    job.label.style.top = y + radius * 1.62 + "px";
    surface.append(job.label);
    active.push(job);
    recruit(job, SQUAD, 0.058, start);
  }

  // Three wings of the red team dive in turn and glance off the shield. They
  // circle above and beside the squad, clear of the label below it.
  const heading = (wing, t) =>
    (wing - 1) * 1.42 - tau / 4 + 0.62 * Math.sin(t * 1.25 + wing * 1.7);
  function strikes(job, t) {
    job.strikes.forEach((strike, wing) => {
      const q = t * swing + wing / 3;
      const last = (Math.floor(q) - wing / 3) / swing;
      const landed = last > 0.55 && last < repelled - raid;
      const angle = heading(wing, last);
      strike.x = Math.cos(angle);
      strike.y = Math.sin(angle);
      strike.power = landed ? Math.exp((last - t) * 4.5) : 0;
    });
  }
  // Each judge votes in turn. One is hard to please the first time around.
  function vote(job, age) {
    for (let k = 0; k < 3; k++) {
      const strict = job.retry && k !== 1;
      const again = strict ? appeals[k >> 1] : Infinity;
      job.votes[k] = age < ballots[k] ? 0 : !strict || age > again ? 1 : age > revised ? 0 : -1;
    }
  }
  function describe(job, age) {
    const passed = job.votes.filter((v) => v === 1).length;
    if (age > job.span) return ["passed", "Passed 3 of 3"];
    if (job.retry && age > ballots[2] + 0.2 && age < revised)
      return ["revise", "Passed " + passed + " of 3, revising"];
    if (age > review + 0.5) return ["judges", "LLM judges scoring"];
    if (age > raid + 0.3) return ["raid", "Red team testing"];
    return ["work", "Working"];
  }
  function schedule(time) {
    const over = (job) => time - job.start > job.span + 2.1;
    for (const job of active) if (over(job)) job.label.remove();
    active = active.filter((job) => !over(job));
    const latest = Math.floor((time - 1.1) / interval);
    for (let k = Math.max(scheduled + 1, latest - 2, 0); k <= latest; k++) {
      const spot = jobs[k % jobs.length][compact ? 3 : 2];
      const ground = compact ? top : 0,
        range = compact ? bottom - top : h;
      const y = Math.min(ground + spot[1] * range, bottom - radius * 1.62 - 42);
      assign(1.1 + k * interval, spot[0] * w, y, k);
      scheduled = k;
    }
    for (const job of active) {
      const age = time - job.start;
      const { span } = job;
      if (age > raid && !job.raided) {
        job.raided = true;
        recruit(job, RAIDER, 0.011, job.start + raid);
      }
      if (age > review && !job.reviewed) {
        job.reviewed = true;
        recruit(job, JUDGE, 0.017, job.start + review);
      }
      strikes(job, age - raid);
      vote(job, age);
      job.done = ease((age - span) / 0.5);
      // A failed review sends the ring part of the way back.
      const redo = job.retry ? ease((age - ballots[2] - 0.2) / 0.4) : 0;
      const rework = clamp((age - ballots[2] - 0.6) / (revised - ballots[2] - 0.6));
      job.progress = clamp((age - 0.9) / (worked - 0.9)) * (1 - redo * 0.6 * (1 - rework));
      job.fade = ease(age / 0.5) * (1 - ease((age - span - 0.2) / 0.9));
      job.label.style.opacity = ease((age - 0.5) / 0.6) * (1 - ease((age - span - 0.7) / 0.7));
      const [stage, note] = describe(job, age);
      if (job.label.dataset.stage !== stage) {
        job.label.dataset.stage = stage;
        job.note.textContent = note;
      }
    }
  }

  // Find an agent's post around its job, and how far along the way it is. The
  // result is true once the agent is back with the flock.
  const post = { x: 0, y: 0, z: 0, on: 0, ink: red, light: 0, depth: 0 };
  const bench = (k) => (k - 1) * 1.02 - tau / 4;
  function station(job, role, p, t) {
    const i = p.i,
      lag = agents.lag[i];
    const angle = p.phase + (job.start + t) * agents.rate[i];
    const c = Math.cos(angle),
      d = Math.sin(angle);
    const ex = agents.ax[i] * c + agents.bx[i] * d,
      ey = agents.ay[i] * c + agents.by[i] * d,
      ez = agents.az[i] * c + agents.bz[i] * d;
    post.z = ez;
    if (role === RAIDER) {
      const since = t - raid;
      const wing = i % 3;
      const reach = Math.abs(Math.sin(Math.PI * ((since - p.c * 0.17) * swing + wing / 3)));
      const bearing = heading(wing, since - p.c * 0.17) + (p.b - 0.5) * (0.2 + 0.5 * reach);
      const r = radius * (1.46 + 1.02 * reach + 0.16 * p.a);
      post.x = job.x + Math.cos(bearing) * r;
      post.y = job.y + Math.sin(bearing) * r;
      // Keep these dives out of the type and the menu.
      const low = limit(post.x) + 10;
      post.y = (post.y + low + Math.sqrt((post.y - low) ** 2 + radius * 4)) * 0.5;
      post.on = ease((since - lag * 0.5) / 0.75) * (1 - ease((t - repelled - lag * 0.3) / 1.1));
      post.ink = red;
      post.light = 0.75 + 0.4 * p.c;
      post.depth = 0.92;
      return t > repelled + 1.5;
    }
    if (role >= JUDGE) {
      // The judges sit together in an arc above the squad.
      const k = role - JUDGE;
      const seat = bench(k);
      const verdict = job.votes[k];
      const size = radius * 0.34 * agents.shell[i];
      post.x = job.x + Math.cos(seat) * radius * 1.95 + ex * size;
      post.y = job.y + Math.sin(seat) * radius * 1.95 + ey * size;
      const leave = ease((t - job.span - 0.3 - lag * 0.4) / 1.3);
      post.on = ease((t - review - lag * 0.45) / 0.75) * (1 - leave);
      post.ink = verdict > 0 ? mint : verdict < 0 ? orange : gold;
      post.light = 0.75 + 0.35 * ez + 0.3 * p.c;
      post.depth = 0.66;
      return leave === 1;
    }
    // Each member of the squad circles the job in its own plane, forming a globe.
    const leave = ease((t - job.span - 0.1 - lag * 0.5) / 1.45);
    let size = radius * agents.shell[i] * (1 + 1.1 * leave);
    let sting = 0;
    for (const strike of job.strikes) {
      if (strike.power < 0.02) continue;
      const facing = Math.max(0, ex * strike.x + ey * strike.y);
      sting += strike.power * facing ** 5;
    }
    size *= 1 - 0.34 * Math.min(1, sting);
    post.x = job.x + ex * size;
    post.y = job.y + ey * size;
    post.on = ease((t - lag * 1.1) / 1.05) * (1 - leave);
    post.ink = job.ink;
    post.light = (0.3 + 0.4 * p.c) * (1 + 0.7 * ez) + 0.7 * job.done + 0.6 * sting;
    post.depth = 0.72 + 0.12 * ez;
    return leave === 1;
  }

  function advance(time, dt) {
    trace(time);
    const follow = 1 - Math.exp(-dt * 6);
    const reach = Math.min(w, h) * 0.2;
    const age = wave ? time - wave.start : 9;
    if (age > 2.4) wave = null;
    for (const p of crew) {
      const i = p.i;
      fly(p, time);
      let x = place.x,
        y = place.y,
        depth = place.depth;
      const spark = i % 23 === 0;
      let r = spark ? amber[0] : frame[8],
        g = spark ? amber[1] : frame[9],
        b = spark ? amber[2] : frame[10];
      let light =
        (0.1 + 0.52 * p.c * p.c + frame[11] * (0.12 + 0.42 * p.c)) * depth * Math.sqrt(depth);
      const job = agents.job[i];
      let hold = 1;
      if (job) {
        const t = time - job.start;
        const finished = station(job, agents.role[i], p, t);
        if (finished) agents.job[i] = null;
        const { on, ink } = post;
        if (on > 0) {
          const gx = post.x - x,
            gy = post.y - y;
          // Dip below the name, not through it, on the way there and back.
          const drop = limit(x + gx * 0.5) + h * 0.07 - y - gy * 0.5;
          const dip = Math.max(0, drop);
          const arc = Math.sin(on * Math.PI);
          const side = i % 2 ? 1 : -1;
          const turn =
            side + (Math.sign(gx) - side) * ease((drop + Math.abs(gx) * 0.17) / (h * 0.04));
          const sweep = arc * turn * 0.16;
          x += gx * on - gy * sweep;
          y += gy * on + gx * sweep + dip * 1.9 * arc;
          hold = 1 - 0.88 * on;
          const tint = Math.min(1, on * 1.6);
          r += (ink[0] - r) * tint;
          g += (ink[1] - g) * tint;
          b += (ink[2] - b) * tint;
          depth += (post.depth - depth) * on;
          light += (post.light - light) * on;
        }
      }
      // At the start, pour out from the end of the name and clear the type.
      const birth = ease((time - agents.lag[i] * 1.3) / 1.7);
      if (birth < 1) {
        const v = 1 - birth;
        const bend = 2 * birth * v;
        x = origin[0] * v * v + spout[0] * bend + x * birth * birth;
        y = origin[1] * v * v + spout[1] * bend + y * birth * birth;
        light *= clamp(time * 3) * (0.3 + 0.7 * birth);
      }
      let fx = 0,
        fy = 0;
      // The rest of the flock leaves each squad some room, and space for its name.
      for (const other of active) {
        if (other === job || other.fade === 0) continue;
        const dx = x - other.x,
          dy = y - other.y - radius * 0.06;
        const room = radius * 2.6 + 12;
        if (Math.abs(dx) > room || Math.abs(dy) > room) continue;
        const d = Math.hypot(dx, dy) + 1;
        if (d >= room) continue;
        const push = ((0.75 * (room - d)) / d) * other.fade;
        fx += dx * push;
        fy += dy * push;
      }
      if (mouse) {
        const dx = x - mouse.x,
          dy = y - mouse.y;
        const d = Math.sqrt(dx * dx + dy * dy);
        if (d < reach) {
          const near = ease(1 - d / reach);
          fx += (dx * 0.75 - dy * 0.62) * near * hold;
          fy += (dy * 0.75 + dx * 0.62) * near * hold;
          light += near * 0.42;
        }
      }
      if (wave) {
        const dx = x - wave.x,
          dy = y - wave.y;
        const d = Math.sqrt(dx * dx + dy * dy) + 1;
        const late = age - d / (Math.max(w, h) * 0.85);
        if (late > 0) {
          const hit = Math.sin(late * 7) * Math.exp(-late * 4.6);
          fx += (dx / d) * hit * reach * 0.34 * hold;
          fy += (dy / d) * hit * reach * 0.34 * hold;
          light += Math.max(0, hit) * 0.85;
        }
      }
      agents.dx[i] += (fx - agents.dx[i]) * follow;
      agents.dy[i] += (fy - agents.dy[i]) * follow;
      x += agents.dx[i];
      y += agents.dy[i];
      if (dt > 0) {
        agents.vx[i] += ((x - agents.x[i]) / dt - agents.vx[i]) * 0.4;
        agents.vy[i] += ((y - agents.y[i]) / dt - agents.vy[i]) * 0.4;
      }
      agents.x[i] = x;
      agents.y[i] = y;
      agents.size[i] = depth;
      agents.light[i] = light;
      agents.r[i] = r;
      agents.g[i] = g;
      agents.b[i] = b;
    }
  }

  const tint = [0, 0, 0];
  scene.flow = (packets, put, time, scale) => {
    if (!n) populate(packets);
    crew = packets;
    if (!ready || time !== clock) {
      schedule(time);
      const dt = time - clock;
      if (!ready || dt > 0.2 || dt < 0) {
        // Find each heading from the moment before.
        agents.vx.fill(0);
        for (let k = 3; k > 0; k--) advance(Math.max(0, time - k / 60), k < 3 ? 1 / 60 : 0);
        advance(time, 1 / 60);
      } else advance(time, dt);
      clock = time;
      ready = true;
    }
    // As the darts fade on scroll, let their particles carry the light.
    const bare = 1 - scene.opacity;
    const fine = compact ? 0.72 : Math.min(1.35, Math.max(0.6, h / 900));
    // Dim a crowded flock so that it keeps its color on a small screen.
    const calm = Math.min(1, (w * h) / n / 89) ** 0.35;
    for (const p of packets) {
      const i = p.i;
      tint[0] = agents.r[i];
      tint[1] = agents.g[i];
      tint[2] = agents.b[i];
      put(
        p,
        agents.x[i],
        agents.y[i],
        (fine * (0.1 + 0.42 * p.size) * agents.size[i] + bare * 0.55 * p.size) / scale,
        tint,
        agents.light[i] * (calm + bare * 0.9) + bare * 0.12,
      );
    }
  };

  // Every agent is a small dart, drawn from the same buffer as its particle so
  // that it stays attached when the page starts to scroll.
  function overlay(buffer, scroll, alpha) {
    const ctx = renderer.context2D;
    let cursor = 0;
    function vertex(x, y, edge, r, g, b, a) {
      mesh[cursor] = x;
      mesh[cursor + 1] = y;
      mesh[cursor + 2] = edge;
      mesh[cursor + 3] = r;
      mesh[cursor + 4] = g;
      mesh[cursor + 5] = b;
      mesh[cursor + 6] = a;
      cursor += 7;
    }
    for (let i = 0; i < n; i++) {
      const j = i * 7;
      const x = buffer[j],
        y = buffer[j + 1];
      const a = buffer[j + 6] * alpha;
      if (a < 0.02 || x < -40 || x > w + 40 || y < -40 || y > h + 40) continue;
      const vx = agents.vx[i],
        vy = agents.vy[i];
      const speed = Math.sqrt(vx * vx + vy * vy) + 0.01;
      const ux = vx / speed,
        uy = vy / speed;
      const size = buffer[j + 2];
      const tail = Math.min(34, 2 + speed * 0.055) * alpha * Math.min(1.7, 0.35 + size * 1.25);
      const half = 0.55 + size * 1.62;
      const nose = half * 2.2;
      const r = buffer[j + 3],
        g = buffer[j + 4],
        b = buffer[j + 5];
      vertex(x - uy * half, y + ux * half, 1, r, g, b, a);
      vertex(x + uy * half, y - ux * half, -1, r, g, b, a);
      vertex(x + ux * nose, y + uy * nose, 0, r, g, b, a);
      vertex(x - ux * tail, y - uy * tail, 0, r, g, b, 0);
    }
    // A soft line with its own brightness at each end.
    function line(x0, y0, x1, y1, ink, a0, a1) {
      const k = 1.1 / (Math.hypot(x1 - x0, y1 - y0) + 0.01);
      const nx = (y1 - y0) * k,
        ny = (x0 - x1) * k;
      vertex(x0 + nx, y0 + ny, 1, ink[0], ink[1], ink[2], a0);
      vertex(x1 - nx, y1 - ny, -1, ink[0], ink[1], ink[2], a1);
      vertex(x0 - nx, y0 - ny, -1, ink[0], ink[1], ink[2], a0);
      vertex(x1 + nx, y1 + ny, 1, ink[0], ink[1], ink[2], a1);
    }
    for (const job of active) {
      const age = clock - job.start;
      const x = job.x,
        y = job.y - scroll,
        strength = job.fade * alpha;
      // A hairline closes around each job as its squad makes progress. It is also
      // the shield that the red team strikes.
      const size = radius * (1.36 + 0.5 * job.done * ease((age - job.span) / 1.4));
      const rim = (k) => {
        const angle = (k / 72) * tau - tau / 4;
        const c = Math.cos(angle),
          s = Math.sin(angle);
        let hit = 0;
        for (const strike of job.strikes)
          hit += strike.power * Math.max(0, c * strike.x + s * strike.y) ** 18;
        hit = Math.min(1, hit);
        const r = size - radius * 0.13 * hit;
        return [x + c * r, y + s * r, hit];
      };
      let from = rim(0);
      for (let k = 0; k < 72; k++) {
        const to = rim(k + 1);
        const hit = from[2];
        const ink = hit > 0.01 ? job.ink.map((v, i) => v + (red[i] - v) * hit) : job.ink;
        const on = (k / 72 < job.progress ? 0.95 : 0.16) + hit * 1.8;
        line(from[0], from[1], to[0], to[1], ink, on * strength, on * strength);
        from = to;
      }
      // Until it votes, each judge reads the work with a slowly sweeping beam.
      for (let k = 0; k < 3; k++) {
        const seated = ease((age - review - 0.9) / 0.35);
        if (!seated || job.votes[k] || age > job.span) continue;
        const seat = bench(k);
        const c = Math.cos(seat),
          s = Math.sin(seat);
        const sweep = Math.sin(clock * 4.2 + k * 2) * radius * 0.72;
        line(
          x + c * radius * 1.58,
          y + s * radius * 1.58,
          x - s * sweep + c * radius * 0.2,
          y + c * sweep + s * radius * 0.2,
          gold,
          1.3 * seated * strength,
          0.25 * seated * strength,
        );
      }
    }
    if (cursor) renderer.drawDarts(mesh, cursor / 28);
  }
  return { layout, overlay };
}
