/* Each point retains its identity as it travels between visualizations.
   Positions are local to a plot. The controller moves the whole plot through
   the viewport and interpolates the two active buffers as the reader scrolls. */
function createShapes(count, samples) {
  const { sales, total } = window.brightCart;
  const { graph, wordPoints, baseline, scoreHistory } = samples;
  const tau = 2 * Math.PI;
  const white = [0.93, 0.97, 1];
  const violet = [0.66, 0.51, 1];
  const mint = [0.38, 0.96, 0.78];
  const blue = [0.36, 0.68, 1];

  const rgb = (color) =>
    color
      .slice(1)
      .match(/../g)
      .map((hex) => parseInt(hex, 16) / 255);
  const regions = sales.map(({ color }) => rgb(color));
  // EastWest Bank Philippines. Let the lime signal run between the
  // purple and magenta voices for every banking request.
  const eastwest = ["#542785", "#d5e04d", "#b2006f"].map(rgb);
  // The three blues of the GCash logo, from deep to light.
  const gcash = ["#002cb8", "#007cff", "#6fbaf7"].map(rgb);
  const fractions = sales.map(
    (_, i) => sales.slice(0, i).reduce((sum, row) => sum + row.revenue, 0) / total,
  );
  const mix = (a, b, t) => a + (b - a) * t;
  const wave = (t) => 0.5 + 0.5 * Math.sin(t);
  let seed = 42;
  const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const normal = () => Math.sqrt(-2 * Math.log(1 - random())) * Math.cos(tau * random());

  const packets = Array.from({ length: count }, (_, i) => {
    const phase = random() * tau;
    const cloud = random();
    const width = cloud < 0.015 ? 0.46 : cloud < 0.09 ? 0.18 : cloud < 0.28 ? 0.042 : 0.009;
    const peak = random();
    const a = random();
    const b = random();
    const c = random();
    return {
      i,
      a,
      b,
      c,
      phase,
      strand: i % 6,
      t: a * tau,
      nx: normal(),
      ny: normal(),
      nz: normal(),
      width,
      size: 0.47 + random() * 0.73 + (peak > 0.96 ? 1.2 : 0),
    };
  });

  let buffer, w, h, time, state, scale, density;
  function put(p, x, y, size, color, intensity) {
    const j = p.i * 7;
    buffer[j] = x;
    buffer[j + 1] = y;
    buffer[j + 2] = size * scale;
    buffer[j + 3] = color[0];
    buffer[j + 4] = color[1];
    buffer[j + 5] = color[2];
    buffer[j + 6] = Math.max(0, intensity * density);
  }

  // Build a camera rotation once per frame, then project each strand.
  function camera(yaw, pitch, roll) {
    const a = Math.sin(yaw),
      b = Math.cos(yaw);
    const c = Math.sin(pitch),
      d = Math.cos(pitch);
    const e = Math.cos(roll),
      f = Math.sin(roll);
    return (p, x, y, z, radius, tint, brightness, size) => {
      const vx = x * b + z * a;
      const vz = z * b - x * a;
      const vy = y * d + vz * c;
      const depth = vz * d - y * c;
      const perspective = 4.5 / Math.max(2.2, 4.5 - depth);
      const unit = radius * perspective;
      put(
        p,
        w / 2 + unit * (vx * e - vy * f),
        h / 2 + unit * (vx * f + vy * e),
        size * perspective,
        tint,
        brightness * (0.85 + 0.39 * depth),
      );
    };
  }

  function network() {
    state.flow(packets, put, time, scale);
  }

  // After the swarm converges, its trails form the layers of each agent.
  function chip(p, x, y, radius, tint, brightness, spin) {
    const edge = p.i % 7 < 4;
    const u = p.a - 0.5;
    const v = edge ? Math.sign(p.nx) * 0.5 : p.phase / tau - 0.5;
    const layer = Math.floor(p.c * 5);
    const d = (layer - 2) * (0.17 + 0.025 * Math.sin(spin * 1.3));
    const dx = p.nz < 0 ? u - v : v - u;
    const dy = 0.47 * (u + v) + d;
    const band = wave(spin * 2.5 + layer + dx * 3);
    put(
      p,
      x + radius * dx,
      y + radius * dy,
      p.size * 0.54 + 0.57,
      tint,
      brightness * (edge ? 0.67 : 0.38) * (0.61 + 0.69 * band),
    );
  }

  function connection(p, x0, y0, x1, y1, bend, tint, strength) {
    const t = (p.a + time * (0.13 + 0.054 * p.b)) % 1;
    const mid = Math.sin(t * Math.PI);
    const x = mix(x0, x1, t);
    const y = mix(y0, y1, t) + mid * bend;
    const pulse = wave(t * 12 - 2.9 * time) ** 6;
    const thickness = 1.5 + mid * 4.6;
    put(
      p,
      x + p.nx * thickness,
      y + p.ny * thickness,
      0.56 + 0.38 * p.size,
      p.b < 0.09 ? white : tint,
      strength * (0.21 + pulse * 0.65),
    );
  }

  function agents() {
    for (const p of packets) {
      const sql = p.i % 2;
      const tint = sql ? blue : mint;
      const branch = state.choice === 0 || state.choice === (sql ? 1 : 2);
      const x = w * (sql ? 0.81 : 0.19);
      const part = p.i % 100;
      if (part < 34) chip(p, w * 0.5, h * 0.235, h * 0.205, violet, 1, time);
      else if (part < 78) chip(p, x, h * 0.69, h * 0.164, tint, branch ? 1 : 0.16, -time);
      else connection(p, w * 0.5, h * 0.235, x, h * 0.69, -h * 0.11, tint, branch ? 1 : 0.09);
    }
  }

  function chart() {
    const share = state.blend;
    const max = sales[0].revenue;
    for (const p of packets) {
      const i = p.i % sales.length;
      const row = sales[i];
      const pct = row.revenue / total;
      const phase = p.phase + time * 0.12;
      const x = w * ((i + 0.5) / 4 + Math.sin(phase) * 0.072);
      const y = h * (0.93 - (0.81 * p.a * row.revenue) / max + 0.027 * Math.cos(phase));
      const angle = (fractions[i] + 0.004 + p.a * (pct - 0.008)) * tau;
      const r = Math.min(h * 0.445, w * 0.43) * (0.825 + Math.sin(phase) * 0.175);
      const ringX = w / 2 + r * Math.sin(angle),
        ringY = h / 2 - r * Math.cos(angle);
      const glint = wave(p.a * 4 - time * 1.23 + i) ** 4;
      put(
        p,
        mix(x, ringX, share) + p.nx * 0.65,
        mix(y, ringY, share) + p.ny * 0.65,
        0.68 + p.size * 0.55,
        regions[i],
        (0.4 + 0.22 * glint + p.c * 0.35) * (1 - share * 0.42),
      );
    }
  }

  function graphView() {
    const path = graph.nodes[state.choice].path;
    const centers = graph.nodes.map((node) => [(node.x * w) / 100, ((node.y - 4) * h) / 100]);
    for (const p of packets) {
      if (p.b < 0.62) {
        const i = p.i % centers.length;
        const target = i === state.choice;
        const on = path.includes(i);
        chip(
          p,
          centers[i][0],
          centers[i][1],
          h * (target ? 0.121 : 0.088),
          target ? mint : on ? violet : white,
          on ? 0.92 : 0.23,
          time + i,
        );
      } else {
        const [i, j] = graph.edges[p.i % graph.edges.length];
        connection(
          p,
          centers[i][0],
          centers[i][1],
          centers[j][0],
          centers[j][1],
          -0.035 * h,
          path.includes(j) ? mint : white,
          path.includes(j) ? 0.96 : 0.09,
        );
      }
    }
  }

  function pipes() {
    const lanes = samples.slotCounts[state.choice];
    for (const p of packets) {
      const i = p.i % lanes;
      const side = (i + 0.5) / lanes - 0.5;
      const t = (p.a + time * (0.08 + p.b * 0.025)) % 1;
      const span = 1 - Math.exp(-((t - 0.5) ** 2) * 0.1);
      const split = Math.sin(Math.PI * t) ** 1.7;
      const pulse = wave(t * 6 * tau - time * 3.5 + i * 0.65) ** 9;
      const d = Math.sin(p.phase + t * 13 + time);
      const y =
        0.5 +
        split * side * 0.93 +
        span * p.ny * 1.3 +
        (0.03 * d + 0.013 * p.ny) / Math.sqrt(lanes * 0.4);
      put(
        p,
        w * (0.025 + t * 0.95),
        h * y,
        p.size * 0.63 + 0.47,
        i < lanes / 2 ? blue : mint,
        (0.3 + pulse * 0.69) * (0.58 + 0.42 * p.c),
      );
    }
  }

  // Interpolate the five sample bins for a continuous silhouette. The
  // exact bins and the total variation metric are available in the lab.
  function ridge(values, t) {
    const pos = t * 5 - 0.5;
    const i = Math.floor(pos);
    const local = pos - i;
    const x = local * local * (3 - 2 * local);
    return mix(values[i] || 0, values[i + 1] || 0, x) / 40;
  }
  function drift() {
    const [deep, bright, light] = gcash;
    const scores = scoreHistory[state.choice].values;
    for (const p of packets) {
      const reference = p.i % 2;
      const height = ridge(reference ? baseline : scores, p.a);
      const z = Math.round(p.b * 22) / 22;
      const x = 0.05 + p.a * 0.86 + 0.065 * z;
      const y = 0.76 + 0.1 * z - 0.65 * height * (1 - z * 0.28) + p.ny * 0.003;
      const shine = wave(p.a * 12 - time * 1.3 + z * 2);
      put(
        p,
        w * x,
        h * y,
        0.61 + 0.52 * p.size,
        // The reference stays deep. Light runs along the selected week.
        reference ? deep : p.c < 0.36 ? bright : light,
        (0.69 + 0.4 * shine) * (1.05 - z * 0.85) * (reference ? 1.75 : 1),
      );
    }
  }

  function language() {
    const [purple, lime, magenta] = eastwest;
    for (const p of packets) {
      const t = p.a;
      const band = (p.i % 80) / 80;
      const accent = Math.abs(band - 0.5) < 0.106;
      const signal = wave(12 * t - time * 3 + state.choice) ** 4;
      const amp = Math.sin(Math.PI * t) ** 0.8;
      const pulse = Math.sin(10 * t - time * 1.4 + state.choice);
      const y =
        0.5 +
        0.34 *
          amp *
          Math.sin((13 + state.choice * 3) * t + time + band * 4) *
          (0.48 + 0.45 * pulse) +
        0.24 * (band - 0.5) +
        p.ny * 0.007;
      put(
        p,
        w * (0.02 + t * 0.96),
        h * y,
        0.55 + p.size * 0.52,
        accent ? lime : band > 0.5 ? purple : magenta,
        (0.49 + p.b * 0.53 + signal * 0.28) * (accent ? 0.99 : band > 0.5 ? 1.49 : 0.98),
      );
    }
  }

  function words() {
    const focus = state.words;
    for (const p of packets) {
      const word = wordPoints[p.i % wordPoints.length];
      const on = focus.includes(word);
      const a = p.phase + time * 0.26;
      const r = (0.4 + p.c) * (on ? 0.052 : 0.026) * h;
      if (p.b < 0.09) {
        const other = focus[1 + (p.i % 2)];
        connection(
          p,
          w * focus[0][1],
          h * focus[0][2],
          w * other[1],
          h * other[2],
          0,
          mint,
          0.65,
        );
      } else {
        put(
          p,
          w * word[1] + Math.cos(a) * r + p.nx * 0.28 * r,
          h * word[2] + Math.sin(a) * r + p.ny * 0.28 * r,
          0.44 + 0.57 * p.size,
          word === focus[0] ? mint : on ? violet : blue,
          on ? 0.87 : 0.18 + 0.16 * wave(time + p.t),
        );
      }
    }
  }

  function fold() {
    const project = camera(state.yaw + 0.49 + time * 0.12, state.pitch - 0.34, 0.2);
    const radius = Math.min(w * 0.35, h * 0.385);
    for (const p of packets) {
      const t = p.t;
      const angle = t * 2 + 0.3 * Math.sin(t * 7);
      const width = (p.b - 0.5) * 0.38;
      const r = 0.79 + 0.24 * Math.cos(t * 5) + width * Math.cos(t * 8);
      const ripple = 0.038 * Math.sin(t * 28 + time) + p.ny * 0.009;
      const x = r * Math.cos(angle) + ripple;
      const y = r * Math.sin(angle) + width * Math.sin(t * 8);
      const z = 0.55 * Math.sin(t * 5) - ripple + 0.26 * Math.sin(t * 3);
      project(
        p,
        x,
        y,
        z,
        radius,
        Math.cos(t) > 0 ? violet : mint,
        0.5 + 0.47 * wave(t * 13 + time),
        0.59 + p.size * 0.7,
      );
    }
  }

  const forms = {
    network,
    agents,
    chart,
    graph: graphView,
    pipes,
    drift,
    language,
    words,
    fold,
  };
  return {
    packets,
    render(scene, target, clock) {
      buffer = target;
      state = scene;
      time = clock;
      w = scene.width;
      h = scene.height;
      scale =
        Math.max(0.6, Math.min(1.23, Math.sqrt(w / 560))) *
        (state.name === "network" ? 1 : 1.3);
      density = Math.min(1.65, (15200 / count) ** 0.6) * Math.min(1.25, scale);
      forms[scene.name]();
    },
  };
}
