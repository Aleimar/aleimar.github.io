(() => {
  "use strict";

  const { money } = window.brightCart;
  const sales = window.brightCart.sales.map(({ region, revenue }) => [
    region,
    revenue,
  ]);
  const [leader, runnerUp] = sales;
  const guide = { period: "reporting period", metric: "requested metrics" };
  const tasks = [
    {
      name: "Revenue leader",
      prompt: "Which region led 2025 revenue?",
      tool: "sql",
      call: "rank_regions(year = 2025)",
      evidence: sales
        .map(([region, amount]) => region + " " + money.format(amount))
        .join(" · "),
      answer:
        leader[0] +
        " leads the four regions with " +
        money.format(leader[1]) +
        ".",
    },
    {
      name: "Revenue gap",
      prompt: "How far apart are the top two regions?",
      tool: "sql",
      call: "compare_regions(year = 2025, top = 2)",
      evidence:
        leader[0] +
        " " +
        money.format(leader[1]) +
        " · " +
        runnerUp[0] +
        " " +
        money.format(runnerUp[1]),
      answer:
        leader[0] +
        " leads " +
        runnerUp[0] +
        " by " +
        money.format(leader[1] - runnerUp[1]) +
        ".",
    },
    {
      name: "Report procedure",
      prompt: "What belongs in a monthly report request?",
      tool: "guide",
      call: 'search_guide("monthly report request")',
      evidence: "Sample reporting guide · Request procedure",
      answer:
        "Include the " +
        guide.period +
        " and " +
        guide.metric +
        " in the request.",
    },
  ];
  const PALETTE = {
    sql: "#92f4d6",
    guide: "#cbb0ff",
    warm: "#ffc487",
    light: "#eae8ff",
  };

  function mount(host, name, content) {
    const root = document.createElement("section");
    root.className = "ar-scene ar-" + name;
    root.innerHTML = content;
    host.replaceChildren(root);
    return root;
  }

  function choices(group, labels, change, initial = 0) {
    const buttons = labels.map((label, index) => {
      const b = document.createElement("button");
      b.type = "button";
      b.textContent = label;
      b.setAttribute("aria-pressed", String(index === initial));
      group.append(b);
      return b;
    });
    buttons.forEach((b, index) =>
      b.addEventListener("click", () => {
        buttons.forEach((item, i) =>
          item.setAttribute("aria-pressed", String(index === i)),
        );
        change(index);
      }),
    );
  }

  const playbackMarkup = `
    <div class="ar-transport">
      <button type="button" data-action="play"><span class="ar-play-icon" aria-hidden="true"></span><span class="ar-play-label">Run trace</span></button>
      <button type="button" data-action="step">Step</button>
      <output class="ar-index" aria-label="Trace progress"></output>
    </div>`;

  // User-paced inspection and timed playback share the same state transitions.
  function playback(root, getCount, render) {
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const play = root.querySelector('[data-action="play"]');
    const step = root.querySelector('[data-action="step"]');
    const label = root.querySelector(".ar-play-label");
    const index = root.querySelector(".ar-index");
    let current = 0,
      timer = 0,
      playing = false;
    function stop() {
      clearTimeout(timer);
      timer = 0;
      playing = false;
    }
    function update() {
      const end = current === getCount() - 1;
      if (end) stop();
      root.dataset.step = String(current);
      root.dataset.playing = String(playing);
      label.textContent = playing
        ? "Pause"
        : end
          ? "Replay"
          : current
            ? "Continue"
            : "Run trace";
      step.disabled = end;
      index.textContent = "Step " + (current + 1) + " / " + getCount();
      render(current);
    }
    function startNext() {
      timer = window.setTimeout(() => {
        current += 1;
        update();
        if (playing) startNext();
      }, 1600);
    }
    function seek(to) {
      stop();
      current = Math.max(0, Math.min(to, getCount() - 1));
      update();
    }
    function toggle() {
      if (playing) {
        seek(current);
        return;
      }
      if (motion.matches) {
        seek(getCount() - 1);
        return;
      }
      current = current === getCount() - 1 ? 0 : current;
      playing = true;
      update();
      startNext();
    }
    function preferenceChanged() {
      if (motion.matches && playing) seek(getCount() - 1);
    }
    function visibilityChanged() {
      if (document.hidden && playing) seek(current);
    }
    play.addEventListener("click", toggle);
    step.addEventListener("click", () => seek(current + 1));
    document.addEventListener("visibilitychange", visibilityChanged);
    motion.addEventListener("change", preferenceChanged);
    update();
    return {
      seek,
      dispose() {
        stop();
        motion.removeEventListener("change", preferenceChanged);
        document.removeEventListener("visibilitychange", visibilityChanged);
      },
    };
  }

  // The control surface is drawn in screen coordinates to remain crisp over
  // the full responsive range. The labels and controls are native HTML.
  function toolInstrument(surface) {
    const canvas = surface.querySelector("canvas");
    const ctx = canvas.getContext("2d");
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let selected = "sql",
      stage = 0,
      available = true,
      frame = 0,
      epoch = 0;
    let width = 1,
      height = 1;
    function pointOnBus(a, b, t) {
      const eased = t * t * (3 - 2 * t);
      return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * eased];
    }
    function path(points, stroke, lineWidth) {
      ctx.beginPath();
      points.forEach(([x, y], i) => {
        if (i) ctx.lineTo(x, y);
        else ctx.moveTo(x, y);
      });
      ctx.strokeStyle = stroke;
      ctx.lineWidth = lineWidth;
      ctx.stroke();
    }
    function ring(x, y, radius, fill, outline) {
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, 2 * Math.PI);
      if (fill) {
        ctx.fillStyle = fill;
        ctx.fill();
      }
      if (outline) {
        ctx.lineWidth = 1;
        ctx.strokeStyle = outline;
        ctx.stroke();
      }
    }
    function draw(now = epoch + 1600) {
      if (!ctx) return;
      ctx.clearRect(0, 0, width, height);
      const t = Math.min(1, Math.max(0, (now - epoch) / 1300));
      const center = [width * 0.39, height * 0.5];
      const r = Math.min(width * 0.115, height * 0.28);
      const ports = {
        sql: [width * 0.79, height * 0.27],
        guide: [width * 0.79, height * 0.74],
      };
      const inlet = [width * 0.115, height * 0.5];
      const outlet = selected === "sql" ? ports.sql : ports.guide;
      const color = available ? PALETTE[selected] : PALETTE.warm;

      const haze = ctx.createRadialGradient(...center, 0, ...center, r * 2.2);
      haze.addColorStop(0, "#8654cc3c");
      haze.addColorStop(1, "#8654cc00");
      ctx.fillStyle = haze;
      ctx.fillRect(0, 0, width, height);

      function cable(a, b, hue, layer, lit) {
        const steps = 48,
          wave = [];
        for (let i = 0; i <= steps; i++) {
          const k = i / steps,
            p = pointOnBus(a, b, k);
          p[1] +=
            Math.sin(k * Math.PI) * (layer * 3.5) +
            Math.sin(k * 2 * Math.PI) * layer;
          wave.push(p);
        }
        path(
          wave,
          hue + (lit ? (layer === 0 ? "d8" : "55") : "32"),
          layer === 0 ? 1.6 : 0.9,
        );
        if (lit && layer === 0) {
          const packet = pointOnBus(a, b, stage === 3 ? 1 - t : t);
          if (t < 1) {
            ring(...packet, 6, hue + "28");
            ring(...packet, 2.4, "#f6f5ff");
          }
        }
      }
      [-1, 0, 1].forEach((j) =>
        cable(inlet, center, "#c3acfc", j, stage <= 1 || stage === 3),
      );
      for (const [tool, port] of Object.entries(ports)) {
        const active = tool === selected && stage >= 1;
        const hue =
          tool === selected && !available ? PALETTE.warm : PALETTE[tool];
        [-1, 0, 1].forEach((j) => cable(center, port, hue, j, active));
      }

      // A pleated decision iris pinches and opens as the tool call travels.
      const twist =
        0.36 + stage * 0.14 + (t < 1 ? Math.sin(t * Math.PI) * 0.2 : 0);
      ctx.fillStyle = "#181321";
      ctx.beginPath();
      ctx.arc(...center, r * 0.92, 0, 2 * Math.PI);
      ctx.fill();
      for (let k = 0; k < 74; k++) {
        const a = (k / 74) * Math.PI * 2;
        const b = a + twist + 0.22 * Math.sin(a * 3 + stage * 0.4);
        const inner = r * (0.32 + 0.07 * Math.cos(a * 3 - stage * 0.25));
        const outer = r * (0.91 + 0.09 * Math.sin(a * 5 + 0.2));
        const p1 = [
          center[0] + Math.cos(a) * outer,
          center[1] + Math.sin(a) * outer * 0.86,
        ];
        const p2 = [
          center[0] + Math.cos(b) * inner,
          center[1] + Math.sin(b) * inner * 0.91,
        ];
        const mid = [
          center[0] + Math.cos(a + twist * 1.2) * r * 0.67,
          center[1] + Math.sin(a + twist * 1.2) * r * 0.64,
        ];
        const chroma = Math.cos(a - 0.4) > 0.28 ? PALETTE.sql : PALETTE.guide;
        path(
          [p1, mid, p2],
          chroma + (k % 3 === 0 ? "ff" : "9e"),
          k % 3 === 0 ? 1.5 : 1,
        );
      }
      ring(...center, r * 0.16, "#f1eaff");
      ring(...center, r * 0.22, null, "#bea2f5a0");
      ring(...inlet, 8, "#1e192b", "#bea2f5");
      ring(...inlet, 3, "#d4b9fb");
      for (const [tool, p] of Object.entries(ports)) {
        const active = tool === selected && stage > 0;
        const hue = active ? color : PALETTE[tool];
        ring(...p, active ? 13 : 10, "#171b27", hue);
        if (tool === "sql") {
          for (let j = -1; j <= 1; j++)
            path(
              [
                [p[0] - 4, p[1] + j * 3],
                [p[0] + 4, p[1] + j * 3],
              ],
              hue,
              1.15,
            );
        } else {
          path(
            [
              [p[0] - 3, p[1] - 4],
              [p[0] + 3, p[1] - 4],
              [p[0] + 3, p[1] + 4],
              [p[0] - 3, p[1] + 4],
              [p[0] - 3, p[1] - 4],
            ],
            hue,
            1.1,
          );
        }
      }
      if (stage === 3) ring(...outlet, 16, null, color + "63");
      if (t < 1) frame = requestAnimationFrame(draw);
    }
    function redraw() {
      cancelAnimationFrame(frame);
      epoch = performance.now();
      if (motion.matches || document.hidden) draw(epoch + 1600);
      else draw(epoch);
    }
    function resize() {
      const bounds = canvas.getBoundingClientRect();
      width = bounds.width;
      height = bounds.height;
      const ratio = Math.min(devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      if (ctx) ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      cancelAnimationFrame(frame);
      draw(epoch + 1600);
    }
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    motion.addEventListener("change", redraw);
    resize();
    return {
      show(tool, step, enabled) {
        selected = tool;
        stage = step;
        available = enabled;
        redraw();
      },
      dispose() {
        cancelAnimationFrame(frame);
        observer.disconnect();
        motion.removeEventListener("change", redraw);
      },
    };
  }

  function agentic(host) {
    const root = mount(
      host,
      "tool",
      `
      <div class="ar-head"><span class="ar-eyebrow">Tool-use console</span><span class="ar-tag">Local simulation</span></div>
      <div class="ar-choices" role="group" aria-label="Choose a reporting question"></div>
      <p class="ar-prompt"></p>
      <div class="ar-instrument" aria-hidden="true">
        <canvas></canvas><span class="ar-node-caption ar-inlet">Request</span><span class="ar-node-caption ar-core">Agent</span>
        <span class="ar-node-caption ar-sql">Sales SQL</span><span class="ar-node-caption ar-guide">Guide search</span>
      </div>
      <div class="ar-options"><label class="ar-switch"><input type="checkbox" checked><i aria-hidden="true"></i><span>Selected tool online</span></label></div>
      <div class="ar-readout" role="status" aria-atomic="true"><span class="ar-phase"></span><p class="ar-output"></p><code class="ar-evidence"></code></div>
      ${playbackMarkup}
    `,
    );
    const sensor = toolInstrument(root.querySelector(".ar-instrument"));
    const online = root.querySelector("input");
    const phases = [
      "Read request",
      "Select tool",
      "Inspect response",
      "Return answer",
    ];
    let task = tasks[0];
    const player = playback(
      root,
      () => 4,
      (step) => {
        const enabled = online.checked;
        const destination = task.tool === "sql" ? "Sales SQL" : "Guide search";
        const values = [
          [
            "The agent receives the reporting question.",
            "Input · " + task.name,
          ],
          [
            task.tool === "sql"
              ? "The question needs a calculation over sales records."
              : "The question needs the reporting procedure.",
            "Selected · " + destination,
          ],
          enabled
            ? [task.evidence, task.call]
            : [
                "The selected tool is offline. The agent has no supporting result.",
                task.call + " · unavailable",
              ],
          enabled
            ? [
                task.answer,
                task.tool === "sql"
                  ? "Source · BrightCart sample sales, 2025"
                  : "Source · Sample reporting guide",
              ]
            : [
                "I need access to " +
                  destination +
                  " to verify this answer. Reconnect the tool and run again.",
                "Outcome · additional evidence required",
              ],
        ];
        root.querySelector(".ar-phase").textContent = phases[step];
        root.querySelector(".ar-prompt").textContent = task.prompt;
        root.querySelector(".ar-output").textContent = values[step][0];
        root.querySelector(".ar-evidence").textContent = values[step][1];
        root.dataset.availability = enabled ? "online" : "offline";
        sensor.show(task.tool, step, enabled);
      },
    );
    choices(
      root.querySelector(".ar-choices"),
      tasks.map((item) => item.name),
      (index) => {
        task = tasks[index];
        player.seek(0);
      },
    );
    online.addEventListener("change", () => player.seek(0));
    return () => {
      player.dispose();
      sensor.dispose();
    };
  }

  const team = [
    { id: "coord", name: "Orchestrator Agent", short: "Route", color: "#c3a6ff" },
    { id: "guide", name: "Retrieval Agent", short: "Read", color: "#88e8cc" },
    { id: "sql", name: "SQL Agent", short: "Query", color: "#91bfff" },
    { id: "answer", name: "Synthesis", short: "Write", color: "#f4bd89" },
  ];
  const teamTasks = [
    {
      name: "Combined brief",
      prompt: "Which region led sales, and how do I request the report?",
      roles: ["guide", "sql"],
    },
    { name: "Revenue", prompt: tasks[0].prompt, roles: ["sql"] },
    { name: "Procedure", prompt: tasks[2].prompt, roles: ["guide"] },
  ];
  window.labSamples.teamTasks = teamTasks;
  const handoff = {
    guide:
      "The retrieval agent finds the fields required by the sample reporting guide.",
    sql: "The SQL agent ranks four regional totals from the BrightCart sample.",
  };

  function scoreWires(score) {
    const canvas = score.querySelector("canvas");
    const context = canvas.getContext("2d");
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    let step = 0;
    let frame = 0;

    function paint(animate = false) {
      cancelAnimationFrame(frame);
      if (!context) return;
      const bounds = canvas.getBoundingClientRect();
      if (!bounds.width || !bounds.height) return;
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(bounds.width * ratio);
      canvas.height = Math.round(bounds.height * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);

      const events = [...score.querySelectorAll("[data-event]")].map((cell) => {
        const block = cell.querySelector("span").getBoundingClientRect();
        return {
          role: cell.dataset.event,
          beat: Number(cell.dataset.column),
          x: block.left - bounds.left + block.width / 2,
          y: block.top - bounds.top + block.height / 2,
          color: team.find((member) => member.id === cell.dataset.event).color,
        };
      });
      const orchestrators = events.filter((event) => event.role === "coord");
      const specialists = events.filter(
        (event) => event.role === "sql" || event.role === "guide",
      );
      const answer = events.find((event) => event.role === "answer");
      if (!answer || orchestrators.length !== 2) return;
      const [dispatcher, collector] = orchestrators;
      const paths = specialists.flatMap((specialist) => [
        { from: dispatcher, to: specialist, color: specialist.color },
        { from: specialist, to: collector, color: specialist.color },
      ]);
      paths.push({ from: collector, to: answer, color: answer.color });

      const start = performance.now();
      function draw(now) {
        const t =
          animate && !preference.matches ? Math.min(1, (now - start) / 800) : 1;
        context.clearRect(0, 0, bounds.width, bounds.height);
        for (const { from, to, color } of paths) {
          const arrived = to.beat <= step;
          const active = to.beat === step;
          context.beginPath();
          context.moveTo(from.x, from.y);
          const middle = (from.x + to.x) / 2;
          context.bezierCurveTo(middle, from.y, middle, to.y, to.x, to.y);
          context.lineWidth = active ? 2 : 1;
          context.strokeStyle = color + (active ? "f0" : arrived ? "97" : "55");
          context.stroke();
          if (active && t < 1) {
            const u = 1 - t;
            const x =
              u * u * u * from.x + 3 * u * t * middle + t * t * t * to.x;
            const y = u * u * (1 + 2 * t) * from.y + t * t * (3 - 2 * t) * to.y;
            context.fillStyle = color + "50";
            context.beginPath();
            context.arc(x, y, 5, 0, Math.PI * 2);
            context.fill();
            context.fillStyle = "#fff5ff";
            context.beginPath();
            context.arc(x, y, 2, 0, Math.PI * 2);
            context.fill();
          }
        }
        if (t < 1) frame = requestAnimationFrame(draw);
      }
      draw(start);
    }
    const observer = new ResizeObserver(() => paint());
    observer.observe(canvas);
    return {
      setStep(selected) {
        step = selected;
        paint(true);
      },
      dispose() {
        observer.disconnect();
        cancelAnimationFrame(frame);
      },
    };
  }

  function multiagent(host, initial = 0) {
    const root = mount(
      host,
      "team",
      `
      <div class="ar-head"><span class="ar-eyebrow">Handoff score</span><span class="ar-tag">Local simulation</span></div>
      <div class="ar-choices" role="group" aria-label="Choose a team brief"></div>
      <p class="ar-prompt"></p>
      <div class="ar-scheduler"><span>Specialist schedule</span><div class="ar-modes" role="group" aria-label="Specialist schedule"></div></div>
      <div class="ar-score"><canvas aria-hidden="true"></canvas><div class="ar-grid"></div><div class="ar-cursor" aria-hidden="true"></div></div>
      <div class="ar-readout" role="status" aria-atomic="true"><span class="ar-phase"></span><p class="ar-output"></p><span class="ar-evidence"></span></div>
      ${playbackMarkup}
    `,
    );
    let selected = initial,
      parallel = true,
      beats = [];
    const grid = root.querySelector(".ar-grid");
    const wires = scoreWires(root.querySelector(".ar-score"));

    function score() {
      const task = teamTasks[selected];
      const guide = task.roles.includes("guide");
      const sql = task.roles.includes("sql");
      beats = [
        {
          title: "Route the request",
          roles: ["coord"],
          note:
            guide && sql
              ? "The orchestrator agent splits the brief into a procedure lookup and a calculation."
              : "The orchestrator agent assigns the request to the " +
                (sql ? "SQL" : "retrieval") +
                " agent.",
        },
      ];
      if (guide && sql && parallel) {
        beats.push({
          title: "Work in parallel",
          roles: task.roles,
          note: "The guide search and the regional query run independently in the same beat.",
        });
      } else {
        task.roles.forEach((role) =>
          beats.push({
            title:
              role === "guide" ? "Retrieve procedure" : "Query regional sales",
            roles: [role],
            note: handoff[role],
          }),
        );
      }
      beats.push({
        title: "Collect evidence",
        roles: ["coord"],
        note:
          guide && sql
            ? "The orchestrator agent receives a reporting procedure and a regional ranking."
            : "The orchestrator agent receives the other agent’s source and finding.",
      });
      beats.push({
        title: "Write the answer",
        roles: ["answer"],
        note: [guide ? tasks[2].answer : "", sql ? tasks[0].answer : ""]
          .filter(Boolean)
          .join(" "),
      });

      root.querySelector(".ar-prompt").textContent = task.prompt;
      root
        .querySelector(".ar-modes")
        .querySelectorAll("button")
        .forEach((b) => (b.disabled = task.roles.length === 1));
      grid.style.setProperty("--beats", beats.length);
      grid.replaceChildren();
      const heading = document.createElement("div");
      heading.className = "ar-track-label ar-ruler-label";
      heading.textContent = "Beat";
      grid.append(heading);
      beats.forEach((beat, i) => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "ar-beat";
        button.textContent = String(i + 1).padStart(2, "0");
        button.setAttribute(
          "aria-label",
          "Inspect beat " + button.textContent + ", " + beat.title,
        );
        button.dataset.beat = String(i);
        grid.append(button);
      });
      for (const member of team) {
        const label = document.createElement("div");
        label.className = "ar-track-label";
        label.textContent = member.name;
        label.style.setProperty("--track", member.color);
        grid.append(label);
        beats.forEach((beat, i) => {
          const cell = document.createElement("div");
          cell.className = "ar-cell";
          cell.style.setProperty("--track", member.color);
          cell.dataset.column = String(i);
          if (beat.roles.includes(member.id)) {
            cell.dataset.event = member.id;
            const block = document.createElement("span");
            block.textContent =
              member.id === "coord" && i > 0 ? "Join" : member.short;
            cell.append(block);
          }
          grid.append(cell);
        });
      }
    }
    function update(step) {
      const beat = beats[step];
      grid
        .querySelectorAll("[data-column]")
        .forEach((cell) =>
          cell.toggleAttribute(
            "data-current",
            Number(cell.dataset.column) === step,
          ),
        );
      grid
        .querySelectorAll("[data-beat]")
        .forEach((b) =>
          b.setAttribute(
            "aria-pressed",
            String(Number(b.dataset.beat) === step),
          ),
        );
      root.querySelector(".ar-phase").textContent = beat.title;
      root.querySelector(".ar-output").textContent = beat.note;
      const people = beat.roles.map(
        (role) => team.find((member) => member.id === role).name,
      );
      root.querySelector(".ar-evidence").textContent =
        "Active · " + people.join(" + ");
      const cursor = root.querySelector(".ar-cursor");
      cursor.style.setProperty("--count", beats.length);
      cursor.style.setProperty("--position", step + 0.5);
      wires.setStep(step);
    }

    score();
    const player = playback(root, () => beats.length, update);
    choices(
      root.querySelector(".ar-choices"),
      teamTasks.map((task) => task.name),
      (i) => {
        selected = i;
        score();
        player.seek(0);
      },
      initial,
    );
    choices(root.querySelector(".ar-modes"), ["Parallel", "Serial"], (i) => {
      parallel = i === 0;
      score();
      player.seek(0);
    });
    grid.addEventListener("click", (event) => {
      const beat = event.target.closest("[data-beat]");
      if (beat) player.seek(Number(beat.dataset.beat));
    });
    return () => {
      player.dispose();
      wires.dispose();
    };
  }

  Object.assign((window.labScenes ||= {}), { agentic, multiagent });
})();
