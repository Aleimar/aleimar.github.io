/* A projected circuit board for an orchestrator, two tool-using agents and a report. */
window.createAgentEngine = function createAgentEngine(ctx) {
  const tau = Math.PI * 2;
  const palettes = {
    coordinator: [182, 141, 255],
    retrieve: [125, 232, 210],
    query: [127, 176, 255],
    result: [243, 173, 149],
    idle: [84, 84, 108],
  };
  const sockets = {
    coordinator: [0, -0.22],
    retrieve: [-1.18, 0.8],
    query: [1.18, -0.95],
    result: [1.06, 1.05],
  };
  const branches = {
    retrieve: [
      [-0.3, -0.22],
      [-0.67, -0.22],
      [-1.18, 0.29],
      [-1.18, 0.8],
    ],
    query: [
      [0.28, -0.22],
      [0.6, -0.22],
      [1.18, -0.8],
      [1.18, -0.95],
    ],
  };
  const returns = {
    retrieve: [
      [-1.18, 0.8],
      [-1.18, 1.24],
      [-0.94, 1.48],
      [0.63, 1.48],
      [1.06, 1.05],
    ],
    query: [
      [1.18, -0.95],
      [1.48, -0.65],
      [1.48, 0.63],
      [1.06, 1.05],
    ],
  };
  const pigment = (rgb, brightness = 1, alpha = 1) =>
    "rgba(" +
    rgb
      .map((value) => Math.min(255, Math.round(value * brightness)))
      .join(",") +
    "," +
    alpha +
    ")";
  const chamfer = [
    [-1, -0.8],
    [-0.8, -1],
    [0.8, -1],
    [1, -0.8],
    [1, 0.8],
    [0.8, 1],
    [-0.8, 1],
    [-1, 0.8],
  ];
  function outline(x, z, w, d, y) {
    return chamfer.map(([a, b]) => [x + w * a, y, z + d * b]);
  }
  function trace(points, color, weight, close = false) {
    ctx.beginPath();
    points.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
    if (close) ctx.closePath();
    ctx.strokeStyle = color;
    ctx.lineWidth = weight;
    ctx.stroke();
  }
  function fill(points, color) {
    ctx.beginPath();
    points.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
  }
  function glow(p, r, rgb, alpha) {
    const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, r);
    g.addColorStop(0, pigment(rgb, 1, alpha));
    g.addColorStop(0.34, pigment(rgb, 1, alpha * 0.5));
    g.addColorStop(1, pigment(rgb, 1, 0));
    ctx.fillStyle = g;
    ctx.fillRect(p.x - r, p.y - r, 2 * r, 2 * r);
  }
  function dot(p, r, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, r, 0, tau);
    ctx.fill();
  }

  // Facets from a subdivided icosahedron keep the floating coordinator crystalline at every scale.
  const phi = (1 + Math.sqrt(5)) / 2;
  function unit(p) {
    const length = Math.hypot(...p);
    return p.map((n) => n / length);
  }
  const points = [
    [-1, phi, 0],
    [1, phi, 0],
    [-1, -phi, 0],
    [1, -phi, 0],
    [0, -1, phi],
    [0, 1, phi],
    [0, -1, -phi],
    [0, 1, -phi],
    [phi, 0, -1],
    [phi, 0, 1],
    [-phi, 0, -1],
    [-phi, 0, 1],
  ].map(unit);
  const triangles = [
    [0, 11, 5],
    [0, 5, 1],
    [0, 1, 7],
    [0, 7, 10],
    [0, 10, 11],
    [1, 5, 9],
    [5, 11, 4],
    [11, 10, 2],
    [10, 7, 6],
    [7, 1, 8],
    [3, 9, 4],
    [3, 4, 2],
    [3, 2, 6],
    [3, 6, 8],
    [3, 8, 9],
    [4, 9, 5],
    [2, 4, 11],
    [6, 2, 10],
    [8, 6, 7],
    [9, 8, 1],
  ];
  const facets = [];
  for (const face of triangles) {
    const [a, b, c] = face.map((i) => points[i]);
    const mid = (u, v) => unit(u.map((n, i) => n + v[i]));
    const ab = mid(a, b),
      bc = mid(b, c),
      ca = mid(c, a);
    facets.push([a, ab, ca], [ab, b, bc], [ca, bc, c], [ab, bc, ca]);
  }

  return function draw({ width, height, time, yaw, pitch, task }) {
    if (!width || !height) return;
    const camera = 0.75 + 0.44 * Math.sin(yaw);
    const tilt = 0.54 + 0.21 * Math.sin(pitch);
    const C = Math.cos(camera),
      S = Math.sin(camera),
      ct = Math.cos(tilt),
      st = Math.sin(tilt);
    const scale = Math.min(width / 5.14, (height - 65) / 3.06);
    const originY = 43 + 1.62 * scale;
    const depth = (x, z) => x * S + z * C;
    function project([x, y, z]) {
      const d = depth(x, z);
      return {
        x: width * 0.5 + (x * C - z * S) * scale,
        y: originY + (d * st - y * ct) * scale,
        z: d * ct + y * st,
      };
    }
    function plate(
      x,
      z,
      w,
      d,
      y,
      h,
      rgb,
      { edge = 0.55, top = 0.3, side = 0.16 } = {},
    ) {
      const upper = outline(x, z, w, d, y + h).map(project),
        lower = outline(x, z, w, d, y).map(project);
      const walls = upper
        .map((p, i) => ({ i, d: p.z + upper[(i + 1) % 8].z }))
        .sort((a, b) => a.d - b.d);
      for (const { i } of walls) {
        const j = (i + 1) % 8;
        const wall = [lower[i], lower[j], upper[j], upper[i]];
        const light =
          0.65 + 0.65 * (1 + Math.cos((i * tau) / 8 + camera)) * 0.5;
        fill(wall, pigment(rgb, side * light));
        trace(wall, pigment(rgb, edge * 0.7, 0.65), 0.68, true);
      }
      const g = ctx.createLinearGradient(
        upper[0].x,
        upper[0].y,
        upper[4].x,
        upper[4].y,
      );
      g.addColorStop(0, pigment(rgb, top * 1.23));
      g.addColorStop(0.57, pigment(rgb, top * 0.62));
      g.addColorStop(1, pigment(rgb, top));
      fill(upper, g);
      trace(upper, pigment(rgb, edge), Math.max(0.7, scale * 0.009), true);
    }
    const board = [120, 117, 150];
    glow(project([0, 0.04, 0]), scale * 1.78, palettes.coordinator, 0.19);
    plate(0, 0, 1.74, 1.51, -0.22, 0.045, board, {
      top: 0.16,
      edge: 0.38,
      side: 0.2,
    });
    plate(0, 0, 1.71, 1.48, -0.14, 0.085, board, {
      top: 0.23,
      edge: 0.53,
      side: 0.2,
    });
    plate(0, 0, 1.68, 1.46, -0.055, 0.055, board, {
      top: 0.2,
      edge: 0.62,
      side: 0.31,
    });
    // Copper traces, registration pads and solder points on the board surface.
    for (let x = -1.56; x <= 1.56; x += 0.13)
      for (let z = -1.31; z < 1.32; z += 0.13) {
        dot(
          project([x, 0.009, z]),
          Math.max(0.42, scale * 0.0055),
          "rgba(189,182,223,.33)",
        );
      }
    for (let n = 0; n < 10; n++) {
      const a = n * 0.047;
      trace(
        [
          [-1.52 + a, -1.26],
          [-0.84 + a, -1.26],
          [-0.46 + a, -0.88],
          [-0.1 + a, -0.88],
        ].map(([x, z]) => project([x, 0.014, z])),
        pigment(board, 0.63, 0.53),
        0.75,
      );
      trace(
        [
          [1.61 - a, 0.2],
          [1.61 - a, 0.59],
          [1.29 - a, 0.91],
        ].map(([x, z]) => project([x, 0.014, z])),
        pigment(board, 0.58, 0.5),
        0.75,
      );
    }
    for (const [x, z] of [
      [-1.51, -1.26],
      [1.49, -1.26],
      [-1.48, 1.25],
      [1.47, 1.24],
    ]) {
      dot(project([x, 0.018, z]), scale * 0.034, "#8c879c");
      dot(project([x, 0.021, z]), scale * 0.015, "#201d2c");
    }

    // Each signal follows the actual path length; the return starts after the tool call.
    function bus(path, rgb, active, offset) {
      const screen = path.map(([x, z]) => project([x, 0.025, z]));
      trace(
        screen,
        pigment(rgb, 0.86, active ? 0.16 : 0.07),
        Math.max(4, scale * 0.065),
      );
      trace(
        screen,
        pigment(rgb, 1, active ? 0.74 : 0.2),
        Math.max(1, scale * 0.018),
      );
      if (!active) return;
      const segments = screen
        .slice(1)
        .map((p, i) => Math.hypot(p.x - screen[i].x, p.y - screen[i].y));
      const length = segments.reduce((sum, v) => sum + v, 0);
      const phase = (time * 0.23 + offset) % 1;
      if (phase > 0.63) return;
      let distance = (phase / 0.63) * length,
        i = 0;
      while (i < segments.length - 1 && distance > segments[i])
        distance -= segments[i++];
      const k = distance / (segments[i] || 1);
      const p = {
        x: screen[i].x + (screen[i + 1].x - screen[i].x) * k,
        y: screen[i].y + (screen[i + 1].y - screen[i].y) * k,
      };
      const tail = Math.max(0, k - (scale * 0.15) / (segments[i] || 1));
      const from = {
        x: screen[i].x + (screen[i + 1].x - screen[i].x) * tail,
        y: screen[i].y + (screen[i + 1].y - screen[i].y) * tail,
      };
      const trail = ctx.createLinearGradient(
        from.x,
        from.y,
        p.x + 0.01,
        p.y + 0.01,
      );
      trail.addColorStop(0, pigment(rgb, 1, 0));
      trail.addColorStop(1, pigment(rgb, 1.4, 0.9));
      trace([from, p], trail, Math.max(2, scale * 0.032));
      glow(p, scale * 0.13, rgb, 0.8);
      dot(p, Math.max(1.7, scale * 0.021), "#f2f6ff");
    }
    ["retrieve", "query"].forEach((key, i) => {
      const active = task === "both" || task === key;
      bus(branches[key], palettes[key], active, i * 0.13 + 0.16);
      bus(returns[key], palettes[key], active, i * 0.13 + 0.59);
    });

    function crystal() {
      const t = 0.44 + time * 0.18,
        cy = Math.cos(t),
        sy = Math.sin(t);
      const bob = 0.021 * Math.sin(time * 1.15);
      const transform = ([x, y, z]) => [
        0.51 * (x * cy - z * sy),
        0.95 + bob + 0.64 * y,
        -0.22 + 0.51 * (x * sy + z * cy),
      ];
      const faces = facets
        .map((face, index) => {
          const p = face.map(transform).map(project);
          return { p, index, depth: p[0].z + p[1].z + p[2].z };
        })
        .sort((a, b) => a.depth - b.depth);
      glow(project([0, 0.88, -0.22]), scale * 0.76, palettes.coordinator, 0.44);
      faces.forEach(({ p, index }) => {
        const [a, b, c] = p;
        const normal = (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);
        if (normal > 0) return;
        const light = Math.max(
          0.16,
          Math.min(1.2, 0.25 + (0.8 * -normal) / (scale * scale * 0.115)),
        );
        const t = 0.5 + 0.5 * Math.sin(index * 2.23);
        const rgb = [141 + 51 * t, 107 + 40 * t, 234 + 15 * t];
        const g = ctx.createLinearGradient(a.x, a.y, c.x, c.y);
        g.addColorStop(0, pigment(rgb, light));
        g.addColorStop(1, pigment(rgb, light * 0.52));
        fill(p, g);
        trace(
          p,
          pigment([225, 206, 255], 1, 0.31),
          Math.max(0.65, scale * 0.008),
          true,
        );
        if (index % 6 === 1) dot(a, scale * 0.014, "#eddbff");
      });
    }
    function site(key) {
      const [x, z] = sockets[key],
        main = key === "coordinator",
        output = key === "result";
      const active = main || output || task === "both" || task === key;
      const rgb = active ? palettes[key] : palettes.idle;
      const w = main ? 0.57 : output ? 0.29 : 0.32,
        d = main ? 0.51 : output ? 0.24 : 0.3;
      // Layered die, exposed traces and recessed luminous channels.
      for (let i = 0; i < 3; i++) {
        plate(
          x,
          z,
          w - i * 0.022,
          d - i * 0.022,
          0.035 + i * 0.074,
          0.045,
          rgb,
          { top: 0.33, edge: active ? 0.78 : 0.4, side: 0.2 },
        );
      }
      if (main) {
        for (let i = 0; i < 3; i++) {
          const rim = outline(
            x,
            z,
            0.42 - i * 0.069,
            0.37 - i * 0.061,
            0.242 + i * 0.013,
          ).map(project);
          trace(rim, pigment(rgb, 1, 0.69 - i * 0.1), 1, true);
        }
        for (let i = 0; i < 7; i++) {
          const a = (i * tau) / 7;
          trace(
            [
              project([x + 0.31 * Math.cos(a), 0.25, z + 0.31 * Math.sin(a)]),
              project([x + 0.13 * Math.cos(a), 0.55, z + 0.13 * Math.sin(a)]),
            ],
            pigment(rgb, 1, 0.24),
            0.85,
          );
        }
        crystal();
      } else if (key === "retrieve") {
        for (let n = 0; n < 3; n++) {
          plate(
            x + n * 0.026,
            z - n * 0.023,
            0.21,
            0.155,
            0.235 + n * 0.066,
            0.023,
            rgb,
            { top: 0.6, edge: 1, side: 0.46 },
          );
        }
        for (let i = 0; i < 3; i++)
          trace(
            [
              project([x - 0.07, 0.395, z - 0.09 + i * 0.047]),
              project([x + 0.13, 0.395, z - 0.09 + i * 0.047]),
            ],
            pigment(rgb, 1.3),
            1,
          );
      } else if (key === "query") {
        for (let n = 0; n < 3; n++) {
          const y = 0.23 + n * 0.082;
          const ring = Array.from({ length: 32 }, (_, i) => [
            x + 0.194 * Math.cos((i * tau) / 32),
            y,
            z + 0.194 * Math.sin((i * tau) / 32),
          ]);
          const top = ring.map(([a, b, c]) => project([a, b + 0.055, c]));
          const bottom = ring.map(project);
          for (let i = 0; i < 32; i++) {
            const j = (i + 1) % 32;
            fill([bottom[i], bottom[j], top[j], top[i]], pigment(rgb, 0.36));
          }
          fill(top, pigment(rgb, 0.58));
          trace(top, pigment(rgb, 1.05), 1, true);
        }
      } else {
        for (let i = 0; i < 4; i++)
          plate(
            x - 0.15 + i * 0.093,
            z,
            0.03,
            0.1,
            0.23,
            0.055 + i * 0.038,
            rgb,
            { top: 0.94, edge: 1, side: 0.6 },
          );
      }
    }
    Object.keys(sockets)
      .sort((a, b) => depth(...sockets[a]) - depth(...sockets[b]))
      .forEach(site);
    // Pin descriptions to the same projected positions as their physical sockets.
    const labels = [
      ["Orchestrator Agent", [0, 1.64, -0.22], palettes.coordinator, "center"],
      [
        "Retrieval Agent",
        [-1.3, 0.32, 1.04],
        task === "query" ? palettes.idle : palettes.retrieve,
        "right",
      ],
      [
        "SQL Agent",
        [1.37, 0.32, -1.0],
        task === "retrieve" ? palettes.idle : palettes.query,
        "left",
      ],
      ["Report", [1.33, 0.08, 1.25], palettes.result, "left"],
    ];
    ctx.font =
      "500 " +
      Math.max(10, Math.min(14, width * 0.022)) +
      "px Geist, system-ui, sans-serif";
    ctx.textBaseline = "middle";
    labels.forEach(([name, point, rgb, align]) => {
      const p = project(point),
        labelWidth = ctx.measureText(name).width;
      const x = Math.max(
        4,
        Math.min(
          width - labelWidth - 4,
          align === "center"
            ? p.x - labelWidth / 2
            : align === "right"
              ? p.x - labelWidth - 5
              : p.x + 5,
        ),
      );
      const y =
        p.y + (name === "Orchestrator Agent" ? -8 : name === "Report" ? 10 : 0);
      ctx.fillStyle = "rgba(13,12,20,.88)";
      ctx.fillRect(x - 3, y - 8, labelWidth + 6, 16);
      ctx.fillStyle = pigment(rgb, 1.13);
      ctx.fillText(name, x, y);
    });
  };
};
