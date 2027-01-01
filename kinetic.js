/* Three generative studies share a camera. Geometry stays local to the browser. */
document.querySelector(".gallery-open").addEventListener("click", () => {
  const stage = document.querySelector(".visual-stage");
  const canvas = stage.querySelector("canvas");
  const ctx = canvas.getContext("2d", { alpha: true });
  if (!ctx) return;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const buttons = [...document.querySelectorAll("[data-form]")];
  const pause = document.querySelector(".motion-toggle");
  const label = document.querySelector(".figure-label");
  const TAU = 2 * Math.PI;
  const routePicker = stage.querySelector(".route-picker");
  const routeSelect = routePicker.querySelector("select");
  const stageTitle = stage.querySelector(".stage-title");
  const renderAgents = window.createAgentEngine(ctx);
  const relatedStudies = [
    ["multiagent", "Trace a handoff"],
    ["bio", "Explore bioinformatics"],
    ["sentiment", "Explore neural sentiment analysis"],
  ];
  let mode = 0,
    angle = 0,
    pitch = 0,
    spin = !reduced.matches && !document.documentElement.classList.contains("still");
  let size = 1,
    width = 1,
    height = 1,
    inView = true;
  let elapsed = 0;
  let pointer = null,
    frame = 0,
    last = 0;
  let sinY, cosY, sinX, cosX;

  function normal([x, y, z]) {
    const len = Math.hypot(x, y, z) || 1;
    return [x / len, y / len, z / len];
  }
  function cross(a, b) {
    return [
      a[1] * b[2] - a[2] * b[1],
      a[2] * b[0] - a[0] * b[2],
      a[0] * b[1] - a[1] * b[0],
    ];
  }
  function knot(t) {
    const r = 1.14 + 0.55 * Math.cos(3 * t);
    return [r * Math.cos(2 * t), r * Math.sin(2 * t), 0.78 * Math.sin(3 * t)];
  }

  const loops = 224,
    sides = 24,
    vertices = [],
    faces = [];
  for (let i = 0; i < loops; i++) {
    const t = (TAU * i) / loops,
      center = knot(t),
      next = knot(t + 0.001);
    const tangent = normal(next.map((v, k) => v - center[k]));
    const axis = normal(cross(tangent, [0, 0, 1]));
    const binormal = cross(tangent, axis);
    for (let j = 0; j < sides; j++) {
      const v = (TAU * j) / sides + 0.7 * Math.sin(3 * t);
      const wide = 0.42 + 0.12 * Math.sin(2 * t + 0.7);
      const thin = 0.115;
      const n = normal(
        axis.map(
          (a, k) =>
            (a * Math.cos(v)) / wide + (binormal[k] * Math.sin(v)) / thin,
        ),
      );
      const position = center.map(
        (p, k) =>
          p + wide * axis[k] * Math.cos(v) + thin * binormal[k] * Math.sin(v),
      );
      vertices.push({
        position,
        n,
        tint: (1 + Math.sin(t + 0.45)) / 2,
        ridge: 0.035 * Math.cos(t * 56),
        t,
        v,
      });
      const k = i * sides + j,
        b = i * sides + ((j + 1) % sides);
      const c = ((i + 1) % loops) * sides + ((j + 1) % sides),
        d = ((i + 1) % loops) * sides + j;
      faces.push({ k, b, c, d, depth: 0 });
    }
  }
  function rotate(p) {
    const x = cosY * p[0] + sinY * p[2],
      z = -sinY * p[0] + cosY * p[2];
    return [x, cosX * p[1] - sinX * z, sinX * p[1] + cosX * z];
  }
  function project(p) {
    const [x, y, z] = rotate(p),
      s = (size * 7.7) / (7.7 - z);
    return { x: width * 0.5 + x * s, y: height * 0.5 - y * s, z };
  }
  function line(a, b, color, w = 1) {
    ctx.strokeStyle = color;
    ctx.lineWidth = w;
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.stroke();
  }
  function dot(p, r, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, r, 0, TAU);
    ctx.fill();
  }

  // Use smooth per-pixel lighting for the ribbon when a GPU context is available.
  // The same mesh also renders through the 2D path on canvas-only devices.
  function makeRibbonRenderer() {
    const surface = document.createElement("canvas");
    const gl = surface.getContext("webgl", {
      alpha: true,
      antialias: true,
      premultipliedAlpha: true,
    });
    if (!gl) return null;
    const program = gl.createProgram();
    const shaders = [
      [
        gl.VERTEX_SHADER,
        `
        attribute vec3 position, normal, material;
        uniform vec4 rotation;
        uniform vec2 scale;
        varying vec3 viewNormal;
        varying float tint;
        varying vec2 thread;
        vec3 rotate(vec3 p) {
          float x = rotation.y*p.x + rotation.x*p.z;
          float z = -rotation.x*p.x + rotation.y*p.z;
          return vec3(x, rotation.w*p.y-rotation.z*z, rotation.z*p.y+rotation.w*z);
        }
        void main() {
          vec3 p = rotate(position);
          viewNormal = rotate(normal);
          tint = material.x;
          thread = material.yz;
          float perspective = 1.0 - p.z/7.7;
          gl_Position = vec4(p.xy*scale, -p.z*0.08, perspective);
        }`,
      ],
      [
        gl.FRAGMENT_SHADER,
        `
        precision mediump float;
        varying vec3 viewNormal;
        varying float tint;
        varying vec2 thread;
        void main() {
          vec3 n = normalize(viewNormal);
          vec3 lightDir = normalize(vec3(-0.35,0.6,0.8));
          float diffuse = max(0.0,dot(n,lightDir));
          float edge = pow(1.0-abs(n.z),2.2);
          float glint = pow(max(0.0,dot(n,normalize(vec3(-0.22,0.32,0.95)))),19.0);
          float mint = smoothstep(0.46,1.0,tint+0.14*n.x);
          vec3 metal = mix(vec3(.53,.32,.92),vec3(.17,.74,.74),mint);
          float groove = 0.5 + 0.5*cos(thread.x*118.0 + 1.3*sin(thread.y));
          float fiber = 0.5 + 0.5*cos(thread.y*47.0);
          vec3 color = metal*(.2+.71*diffuse+.31*edge)*(.76+.24*groove);
          color += vec3(.80,.86,1.)*(glint*(.39+.27*groove)+.13*edge*fiber);
          color += metal*pow(groove,7.0)*(.1+.12*diffuse);
          gl_FragColor = vec4(color,1.);
        }`,
      ],
    ];
    for (const [type, source] of shaders) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return null;
      gl.attachShader(program, shader);
      gl.deleteShader(shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
    gl.useProgram(program);
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array(
        vertices.flatMap((v) => [...v.position, ...v.n, v.tint, v.t, v.v]),
      ),
      gl.STATIC_DRAW,
    );
    ["position", "normal", "material"].forEach((name, index) => {
      const attr = gl.getAttribLocation(program, name);
      gl.enableVertexAttribArray(attr);
      gl.vertexAttribPointer(attr, 3, gl.FLOAT, false, 36, index * 12);
    });
    const indices = new Uint16Array(
      faces.flatMap((f) => [f.k, f.b, f.c, f.k, f.c, f.d]),
    );
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW);
    const rotation = gl.getUniformLocation(program, "rotation");
    const scale = gl.getUniformLocation(program, "scale");
    gl.enable(gl.DEPTH_TEST);
    gl.clearColor(0, 0, 0, 0);
    return () => {
      if (gl.isContextLost()) return false;
      if (surface.width !== canvas.width || surface.height !== canvas.height) {
        surface.width = canvas.width;
        surface.height = canvas.height;
        gl.viewport(0, 0, surface.width, surface.height);
      }
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.uniform4f(rotation, sinY, cosY, sinX, cosX);
      gl.uniform2f(scale, (2 * size) / width, (2 * size) / height);
      gl.drawElements(gl.TRIANGLES, indices.length, gl.UNSIGNED_SHORT, 0);
      ctx.drawImage(surface, 0, 0, width, height);
      return true;
    };
  }
  let renderRibbon;
  function drawKnot() {
    if (renderRibbon === undefined) renderRibbon = makeRibbonRenderer();
    if (renderRibbon?.()) return;
    const screen = vertices.map((v) => project(v.position));
    for (const f of faces) f.depth = screen[f.k].z + screen[f.c].z;
    faces.sort((a, b) => a.depth - b.depth);
    for (const f of faces) {
      const v = vertices[f.k],
        n = rotate(v.n);
      // Back-facing facets lie inside the closed tube.
      if (n[2] < -0.14) continue;
      const key = Math.max(0, n[0] * -0.42 + n[1] * 0.46 + n[2] * 0.73);
      const rim = Math.pow(1 - Math.abs(n[2]), 2.5);
      const gleam = Math.pow(
        Math.max(0, -0.26 * n[0] + 0.45 * n[1] + 0.855 * n[2]),
        16,
      );
      const light = 0.18 + 0.64 * key + 0.36 * rim + v.ridge * 1.7;
      const teal = Math.pow(v.tint, 3);
      const r = (144 - 101 * teal) * light + 98 * gleam + 14;
      const g = (91 + 138 * teal) * light + 109 * gleam + 7;
      const b = (242 - 15 * teal) * light + 72 * gleam + 14;
      const a = screen[f.k],
        b1 = screen[f.b],
        c = screen[f.c],
        d = screen[f.d];
      ctx.fillStyle =
        "rgb(" +
        Math.round(r) +
        "," +
        Math.round(g) +
        "," +
        Math.round(b) +
        ")";
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b1.x, b1.y);
      ctx.lineTo(c.x, c.y);
      ctx.lineTo(d.x, d.y);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = ctx.fillStyle;
      ctx.lineWidth = 0.65;
      ctx.stroke();
      if ((f.k % sides) % 3 === 0) line(a, d, "rgba(216,225,255,.23)", 0.55);
      if (Math.floor(f.k / sides) % 4 === 0)
        line(a, b1, "rgba(20,10,48,.34)", 0.68);
      if (f.k % 3 === 0 && key > 0.6) dot(a, 0.56, "rgba(235,241,255,.49)");
    }
  }

  const neurons = [],
    neuralEdges = [];
  for (let layer = 0; layer < 5; layer++) {
    const count = [7, 13, 17, 13, 7][layer],
      start = neurons.length;
    for (let j = 0; j < count; j++) {
      const a = (j * TAU) / count + 0.4 * layer,
        radius = 0.17 + 0.85 * Math.sqrt((j + 0.5) / count);
      neurons.push([
        (layer - 2) * 0.8,
        Math.sin(a) * radius,
        Math.cos(a) * radius,
      ]);
      if (layer) {
        const previous = [7, 13, 17, 13][layer - 1];
        for (let k = 0; k < 3; k++)
          neuralEdges.push([
            start - previous + ((j * 3 + k * 4) % previous),
            start + j,
          ]);
      }
    }
  }
  function drawNetwork() {
    const pts = neurons.map(project);
    for (const [i, j] of neuralEdges) {
      const a = pts[i],
        b = pts[j];
      const active = Math.sin(i * 0.45 + j * 0.17 + angle * 7) > 0.73;
      line(
        a,
        b,
        active ? "rgba(133,243,229,.57)" : "rgba(159,141,255,.25)",
        active ? 1.5 : 0.85,
      );
      if (active) {
        const t = (angle * 0.6 + i * 0.061) % 1;
        dot(
          { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t },
          1.6,
          "#b6ffef",
        );
      }
    }
    pts.forEach((p, i) => {
      const r = 3 + (p.z + 1.4) * 1.05;
      dot(p, r * 2.5, "rgba(165,141,255,.1)");
      dot(p, r, i % 5 === 0 ? "#adf5dc" : "#b199ff");
      dot(p, r * 0.32, "#f0ecff");
    });
  }
  function draw() {
    ctx.clearRect(0, 0, width, height);
    if (mode === 0) {
      renderAgents({
        width,
        height,
        time: elapsed,
        yaw: angle,
        pitch,
        task: routeSelect.value,
      });
      return;
    }
    const yaw = angle + (mode === 1 ? 0.45 : 0.27);
    const tilt = pitch + (mode === 1 ? -0.72 : -0.16);
    sinY = Math.sin(yaw);
    cosY = Math.cos(yaw);
    sinX = Math.sin(tilt);
    cosX = Math.cos(tilt);
    if (mode === 1) drawKnot();
    else drawNetwork();
  }
  function tick(now) {
    frame = 0;
    if (!inView || document.hidden || !spin) return;
    if (now - last >= 44) {
      const step = Math.min(now - last, 80);
      elapsed += step / 1000;
      if (mode !== 0) angle += step * 0.00016;
      draw();
      last = now;
    }
    frame = requestAnimationFrame(tick);
  }
  function sync() {
    cancelAnimationFrame(frame);
    frame = 0;
    last = performance.now();
    pause.textContent = spin ? "Pause motion" : "Play motion";
    pause.dataset.playing = String(spin);
    if (spin && inView && !document.hidden) frame = requestAnimationFrame(tick);
  }
  function resize() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    if (!width || !height) return;
    const dpr = Math.min(devicePixelRatio || 1, 1.6);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    size = Math.min(width * 0.221, height * 0.243);
    draw();
  }
  buttons.forEach((button, i) =>
    button.addEventListener("click", () => {
      mode = i;
      routePicker.hidden = i !== 0;
      stageTitle.textContent = i === 0 ? "Agent workflow" : "Generative study";
      canvas.setAttribute(
        "aria-label",
        i === 0
          ? routeDescription()
          : "Generative sculpture. Drag or use arrow keys to rotate.",
      );
      angle = 0;
      pitch = 0;
      buttons.forEach((b, j) =>
        b.setAttribute("aria-pressed", String(i === j)),
      );
      const [key, name] = relatedStudies[i];
      label.href = "#study-" + key;
      label.textContent = name;
      draw();
    }),
  );
  function routeDescription() {
    const workers = {
      both: "the retrieval and SQL agents",
      retrieve: "the retrieval agent",
      query: "the SQL agent",
    };
    return (
      "The orchestrator agent routes this request through " +
      workers[routeSelect.value] +
      " to compose the report. Drag or use arrow keys to change the view."
    );
  }
  routeSelect.addEventListener("change", () => {
    elapsed = 0;
    canvas.setAttribute("aria-label", routeDescription());
    draw();
  });
  pause.addEventListener("click", () => {
    spin = !spin;
    sync();
  });
  canvas.addEventListener("pointerdown", (e) => {
    if (!e.isPrimary || e.button !== 0) return;
    pointer = { x: e.clientX, y: e.clientY };
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener("pointermove", (e) => {
    if (!pointer || !e.isPrimary) return;
    angle += (e.clientX - pointer.x) * 0.009;
    pitch = Math.max(
      -1.48,
      Math.min(1.48, pitch + (e.clientY - pointer.y) * 0.008),
    );
    pointer = { x: e.clientX, y: e.clientY };
    draw();
  });
  canvas.addEventListener("lostpointercapture", () => {
    pointer = null;
  });
  canvas.addEventListener("keydown", (e) => {
    const turns = {
      ArrowLeft: [-0.19, 0],
      ArrowRight: [0.19, 0],
      ArrowUp: [0, -0.19],
      ArrowDown: [0, 0.19],
    };
    if (turns[e.key]) {
      e.preventDefault();
      angle += turns[e.key][0];
      pitch += turns[e.key][1];
      draw();
    }
  });
  reduced.addEventListener("change", () => {
    spin = !reduced.matches;
    sync();
  });
  new ResizeObserver(resize).observe(canvas);
  new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    sync();
  }).observe(stage);
  document.addEventListener("visibilitychange", sync);
  resize();
  stage.classList.add("art-ready");
  sync();
}, { once: true });
