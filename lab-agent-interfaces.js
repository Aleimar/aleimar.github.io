(() => {
  "use strict";

  const nodes = [
    {
      name: "Sales report",
      kind: "Report",
      glyph: "report",
      x: 13,
      y: 50,
      path: [0],
      file: "reports / regional-sales",
      excerpt: "Compare annual revenue across sales regions.",
      evidence: "The report links to its data model and its operating guide.",
    },
    {
      name: "Sales model",
      kind: "Model",
      glyph: "model",
      x: 37,
      y: 26,
      path: [0, 1],
      file: "catalog / regional_sales",
      excerpt: "Grain: one row per region per reporting year.",
      evidence:
        "The catalog links the report’s rows to the SQL transformation that produces them.",
    },
    {
      name: "Runbook",
      kind: "Document",
      glyph: "guide",
      x: 38,
      y: 76,
      path: [0, 2],
      file: "docs / revenue-refresh.md",
      excerpt:
        "After the daily refresh, verify the order count and regional totals.",
      evidence:
        "The runbook connects the report to its refresh procedure and support owner.",
    },
    {
      name: "Revenue SQL",
      kind: "Code",
      glyph: "code",
      x: 63,
      y: 25,
      path: [0, 1, 3],
      file: "models / regional_revenue.sql",
      excerpt: "SUM(order_revenue) GROUP BY region, order_year",
      evidence: "The transformation groups order revenue by region and year.",
    },
    {
      name: "Order rows",
      kind: "Source",
      glyph: "source",
      x: 87,
      y: 48,
      path: [0, 1, 3, 4],
      file: "warehouse / sales_orders",
      excerpt: "order_id  ·  region  ·  order_year  ·  order_revenue",
      evidence:
        "The source fields identify the orders, region, period, and revenue used in the calculation.",
    },
    {
      name: "Reporting ops",
      kind: "Owner",
      glyph: "owner",
      x: 72,
      y: 77,
      path: [0, 2, 5],
      file: "directory / reporting-operations",
      excerpt: "Regional sales refresh owner: Reporting Operations.",
      evidence:
        "The runbook assigns refresh verification to Reporting Operations.",
    },
  ];
  const edges = [
    [0, 1, "reads"],
    [0, 2, "documented in"],
    [1, 3, "built by"],
    [3, 4, "reads"],
    [2, 5, "owned by"],
  ];
  const questions = [
    [
      "Revenue definition",
      "How does the report calculate regional revenue?",
      3,
    ],
    ["Source records", "Which source records feed the sales report?", 4],
    ["Refresh owner", "Who verifies the sales report after a refresh?", 5],
  ];

  function graphrag(host) {
    host.innerHTML = `<div class="gx-lab">
      <div class="gx-queries" role="group" aria-label="Ask the sample knowledge graph"></div>
      <div class="gx-card">
        <header class="gx-heading"><span class="ix-eyebrow">Sample knowledge graph</span><strong class="gx-question"></strong></header>
        <div class="gx-map" role="group" aria-label="Inspect a graph source"><canvas aria-hidden="true"></canvas></div>
        <div class="gx-detail" aria-live="polite" aria-atomic="true">
          <div class="gx-detail-meta"><span class="ix-eyebrow">Retrieved evidence</span><span class="gx-hops"></span></div>
          <div class="gx-evidence"></div>
          <p class="gx-path"></p>
        </div>
        <div class="gx-tools"><button class="gx-retrace" type="button">Replay traversal</button></div>
      </div></div>`;
    const root = host.firstElementChild;
    const map = root.querySelector(".gx-map");
    const canvas = map.querySelector("canvas");
    const ctx = canvas.getContext("2d");
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const pathLabel = root.querySelector(".gx-path");
    const evidence = root.querySelector(".gx-evidence");
    const questionLabel = root.querySelector(".gx-question");
    let target = 3;
    let activeQuery = 0;
    let progress = nodes[target].path.length - 1;
    let animation = 0;
    let width = 0;
    let height = 0;
    const queryButtons = questions.map(([text, , to], i) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.textContent = text;
      btn.dataset.gxQuery = String(i);
      btn.addEventListener("click", () => select(to, i));
      root.querySelector(".gx-queries").append(btn);
      return btn;
    });
    const nodeButtons = nodes.map((node, i) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "gx-node";
      button.dataset.gxNode = String(i);
      button.style.left = node.x + "%";
      button.style.top = node.y + "%";
      button.setAttribute("aria-label", "Inspect " + node.name);
      button.innerHTML = `<span class="gx-emblem" data-glyph="${node.glyph}" aria-hidden="true"><i></i></span><span class="gx-name">${node.name}</span>`;
      button.addEventListener("click", () => select(i, null));
      map.append(button);
      return button;
    });

    function point(i) {
      return { x: (width * nodes[i].x) / 100, y: (height * nodes[i].y) / 100 };
    }
    function curve(a, b, t) {
      const mid = (a.x + b.x) / 2,
        u = 1 - t;
      return {
        x:
          u * u * u * a.x +
          3 * u * u * t * mid +
          3 * u * t * t * mid +
          t * t * t * b.x,
        y:
          u * u * u * a.y +
          3 * u * u * t * a.y +
          3 * u * t * t * b.y +
          t * t * t * b.y,
      };
    }
    function ink(a, b, t, color, weight) {
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      for (let i = 1; i <= 34; i++) {
        const p = curve(a, b, (i * t) / 34);
        ctx.lineTo(p.x, p.y);
      }
      ctx.strokeStyle = color;
      ctx.lineWidth = weight;
      ctx.stroke();
    }
    function draw() {
      const path = nodes[target].path;
      nodeButtons.forEach((b, i) => {
        const hop = path.indexOf(i);
        b.classList.toggle("gx-lit", hop >= 0 && hop <= progress);
      });
      if (!ctx || !width || !height) return;
      ctx.clearRect(0, 0, width, height);
      for (const [from, to] of edges)
        ink(point(from), point(to), 1, "#45445c", 1.4);
      for (let j = 1; j < path.length; j++) {
        const travelled = Math.max(0, Math.min(1, progress - j + 1));
        if (!travelled) continue;
        const a = point(path[j - 1]),
          b = point(path[j]);
        ctx.shadowColor = "#9f96ff";
        ctx.shadowBlur = 8;
        ink(a, b, travelled, "#b1a5ff", 2.3);
        ctx.shadowBlur = 0;
        if (travelled < 1) {
          const p = curve(a, b, travelled);
          ctx.fillStyle = "#e6fff9";
          ctx.beginPath();
          ctx.arc(p.x, p.y, 4, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
    function resize() {
      width = map.clientWidth;
      height = map.clientHeight;
      if (ctx) {
        const dpr = Math.min(devicePixelRatio || 1, 2);
        canvas.width = Math.round(width * dpr);
        canvas.height = Math.round(height * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
      draw();
    }
    function traverse(animate) {
      cancelAnimationFrame(animation);
      const hops = nodes[target].path.length - 1;
      if (!animate || motion.matches || !hops) {
        progress = hops;
        draw();
        return;
      }
      const start = performance.now();
      function advance(time) {
        progress = Math.min(hops, (time - start) / 350);
        draw();
        if (progress < hops) animation = requestAnimationFrame(advance);
      }
      progress = 0;
      draw();
      animation = requestAnimationFrame(advance);
    }
    function select(index, query, animate = true) {
      target = index;
      activeQuery = query;
      const node = nodes[index],
        hops = node.path.length - 1;
      questionLabel.textContent =
        query === null
          ? "Inspect " + node.name.toLowerCase()
          : questions[query][1];
      queryButtons.forEach((button, i) =>
        button.setAttribute("aria-pressed", String(i === activeQuery)),
      );
      nodeButtons.forEach((button, i) =>
        button.setAttribute("aria-pressed", String(i === index)),
      );
      root.querySelector(".gx-hops").textContent =
        hops + " " + (hops === 1 ? "hop" : "hops");
      evidence.innerHTML = `<strong>${node.file}</strong><code>${node.excerpt}</code><p>${node.evidence}</p>`;
      let path = nodes[0].name;
      for (let k = 1; k < node.path.length; k++) {
        const edge = edges.find(
          ([a, b]) => a === node.path[k - 1] && b === node.path[k],
        );
        path += " · " + edge[2] + " · " + nodes[node.path[k]].name;
      }
      pathLabel.textContent = path;
      root.querySelector(".gx-retrace").disabled = !hops;
      traverse(animate);
    }
    const observer = new ResizeObserver(resize);
    observer.observe(map);
    root
      .querySelector(".gx-retrace")
      .addEventListener("click", () => traverse(true));
    const motionChange = () => {
      if (motion.matches) traverse(false);
    };
    motion.addEventListener("change", motionChange);
    resize();
    select(3, 0);
    return () => {
      cancelAnimationFrame(animation);
      observer.disconnect();
      motion.removeEventListener("change", motionChange);
    };
  }

  const sales = [
    { region: "West", revenue: 335317.7, color: "#ac99ff" },
    { region: "East", revenue: 296942.25, color: "#75e1d6" },
    { region: "North", revenue: 185133.55, color: "#ffb884" },
    { region: "South", revenue: 143662.7, color: "#79adff" },
  ];
  const total = sales.reduce((sum, s) => sum + s.revenue, 0);
  const money = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  });
  const compact = (n) => "$" + (n / 1000).toFixed(1) + "k";
  const percent = (n) => (n * 100).toFixed(1) + "%";
  const presets = [
    ["Rank regions", "Compare revenue by region"],
    ["Revenue share", "Show revenue share"],
    ["Focus West", "Focus West"],
    ["Exact values", "Show exact values"],
  ];
  function readInstruction(value) {
    const text = value.toLowerCase().trim();
    const scope = sales.filter((row) =>
      new RegExp("\\b" + row.region + "\\b", "i").test(text),
    );
    const limit = text.match(/\b(top|bottom)\s+(\d+)\b/);
    const leader = /\b(leading|leads|led|leader|highest|largest|most)\b/.test(
      text,
    );
    const smallest =
      /\b(lowest|smallest|least)\b/.test(text) && !text.includes("first");
    const exclude = /\b(exclude|excluding|except|without)\b/.test(text);
    if (
      !text ||
      (limit && (Number(limit[2]) < 1 || Number(limit[2]) > sales.length)) ||
      /\b(20\d\d)\b/.test(text.replace(/\b2025\b/g, "")) ||
      /\b(monthly|weekly|quarter|quarterly|profit|profits|forecast|daily|yearly|trend|units|cost|orders)\b/.test(
        text,
      )
    )
      return null;
    const table = /\b(table|rows|values|exact|ledger)\b/.test(text);
    const share =
      /\b(share|percent|percentage|split|donut|ring|mix|proportion)\b/.test(
        text,
      );
    const focus = /\b(focus|spotlight|inspect|detail)\b/.test(text);
    const bars = /\b(rank|compare|revenue|bar|bars|chart|regions|sales)\b/.test(
      text,
    );
    if (
      !(
        table ||
        share ||
        focus ||
        bars ||
        scope.length ||
        limit ||
        leader ||
        smallest
      ) ||
      (focus && scope.length !== 1)
    )
      return null;
    let rows = scope.length ? scope.slice() : sales.slice();
    if (exclude) {
      if (!scope.length) return null;
      rows = sales.filter((row) => !scope.includes(row));
      if (!rows.length) return null;
    }
    if (!limit && (leader || smallest))
      rows = [smallest ? rows[rows.length - 1] : rows[0]];
    if (limit) {
      if (limit[1] === "bottom") rows.reverse();
      rows = rows.slice(0, Number(limit[2]));
    }
    if (/\b(ascending|lowest first)\b/.test(text))
      rows.sort((a, b) => a.revenue - b.revenue);
    const view = table
      ? "table"
      : share
        ? "share"
        : rows.length === 1
          ? "focus"
          : "bars";
    return { rows, view };
  }

  function interactive(host) {
    host.innerHTML = `<div class="ix-lab">
      <div class="ix-presets" role="group" aria-label="Example dashboard instructions"></div>
      <form class="ix-prompt"><label class="ix-eyebrow">Dashboard instruction<input class="ix-instruction" maxlength="140" type="text" autocomplete="off" value="Compare revenue by region"></label><button class="ix-compose" type="submit">Build view</button></form>
      <p class="ix-feedback" role="status"></p>
      <div class="ix-view"></div>
      <details class="ix-trace"><summary>Inspect render trace</summary><ol></ol></details></div>`;
    const root = host.firstElementChild;
    const input = root.querySelector(".ix-instruction"),
      view = root.querySelector(".ix-view");
    const feedback = root.querySelector(".ix-feedback"),
      log = root.querySelector(".ix-trace ol");
    let activeInstruction = input.value;
    let previousInstruction = null;
    const presetButtons = presets.map(([title, command], i) => {
      const b = document.createElement("button");
      b.type = "button";
      b.textContent = title;
      b.dataset.ixPreset = String(i);
      b.addEventListener("click", () => {
        input.value = command;
        submit();
      });
      root.querySelector(".ix-presets").append(b);
      return b;
    });

    function focusView(row) {
      const rank = sales.indexOf(row) + 1,
        share = row.revenue / total;
      return `<div class="ix-focus" style="--region:${row.color}"><div><span class="ix-eyebrow">Regional revenue</span><h4>${row.region}</h4><strong class="ix-big">${money.format(row.revenue)}</strong></div><div class="ix-rank"><span>Rank</span><strong>${rank}<small> / 4</small></strong></div></div>
        <div class="ix-meter" style="--amount:${100 * share}%;--region:${row.color}"><i></i></div>
        <p class="ix-credit">${row.region} contributed <strong>${percent(share)}</strong> of annual revenue.</p>`;
    }
    function shareView(rows, sum) {
      let value = 0;
      const stops = rows.map((row) => {
        const from = value;
        value += (100 * row.revenue) / sum;
        return (
          row.color + " " + from.toFixed(3) + "% " + value.toFixed(3) + "%"
        );
      });
      return `<div class="ix-mix"><div class="ix-ring" style="--slices:${stops.join(",")}" aria-hidden="true"><div><span>${compact(sum)}</span><small>selected total</small></div></div><ul class="ix-share-key">${rows.map((row) => `<li><button type="button" data-ix-region="${row.region}" aria-label="Inspect ${row.region}, ${percent(row.revenue / sum)} of selected revenue"><i style="--region:${row.color}"></i><span>${row.region}</span><strong>${percent(row.revenue / sum)}</strong></button></li>`).join("")}</ul></div>`;
    }
    function barView(rows) {
      const max = Math.max(...rows.map((r) => r.revenue));
      return `<ul class="ix-columns" style="--count:${rows.length}" aria-label="2025 regional revenue">${rows.map((row, i) => `<li style="--region:${row.color};--order:${i}"><button type="button" data-ix-region="${row.region}" aria-label="Inspect ${row.region} revenue, ${money.format(row.revenue)}"><span class="ix-rod"><i style="--height:${(100 * row.revenue) / max}%"><span>${compact(row.revenue)}</span></i></span><strong>${row.region}</strong></button></li>`).join("")}</ul>`;
    }
    function tableView(rows, sum) {
      return `<table class="ix-table"><caption class="sr-only">Revenue for the selected regions in 2025</caption><thead><tr><th>Region</th><th>Revenue</th><th>Share</th></tr></thead><tbody>${rows.map((row) => `<tr><th scope="row"><button type="button" data-ix-region="${row.region}" aria-label="Inspect ${row.region} revenue"><i style="--region:${row.color}"></i>${row.region}</button></th><td>${money.format(row.revenue)}</td><td>${percent(row.revenue / sum)}</td></tr>`).join("")}</tbody></table>`;
    }
    function submit(initial = false, returnTo = null) {
      const command = readInstruction(input.value);
      if (!command) {
        feedback.textContent =
          "Try “Compare East and West”, “Show top 2”, “Focus North”, or “Show exact values” using 2025 revenue.";
        input.setAttribute("aria-invalid", "true");
        return;
      }
      input.removeAttribute("aria-invalid");
      activeInstruction = input.value.trim();
      previousInstruction = returnTo;
      const { rows, view: mode } = command,
        sum = rows.reduce((s, r) => s + r.revenue, 0);
      const titles = {
        bars: "Revenue comparison",
        share: "Revenue mix",
        table: "Regional ledger",
        focus: "Region spotlight",
      };
      const widgets = {
        bars: "ColumnChart",
        share: "DonutChart",
        table: "DataTable",
        focus: "RegionDetail",
      };
      const body =
        mode === "focus"
          ? focusView(rows[0])
          : mode === "share"
            ? shareView(rows, sum)
            : mode === "table"
              ? tableView(rows, sum)
              : barView(rows);
      view.dataset.view = mode;
      view.innerHTML = `<div class="ix-dashboard"><header><div><span class="ix-eyebrow">BrightCart · 2025 sample data</span><h3>${titles[mode]}</h3></div><span class="ix-viewtype">${rows.length} ${rows.length === 1 ? "region" : "regions"}</span></header>${body}</div>`;
      if (mode === "focus" && previousInstruction) {
        const back = document.createElement("button");
        back.type = "button";
        back.dataset.ixBack = rows[0].region;
        back.textContent = "Back to previous view";
        view.querySelector(".ix-dashboard").append(back);
        back.focus({ preventScroll: true });
      }
      presetButtons.forEach((b, i) =>
        b.setAttribute(
          "aria-pressed",
          String(
            input.value.trim().toLowerCase() === presets[i][1].toLowerCase(),
          ),
        ),
      );
      feedback.textContent = initial
        ? ""
        : titles[mode] +
          " ready for " +
          rows.map((r) => r.region).join(", ") +
          ".";
      log.innerHTML = `<li><strong>Read</strong><code>regional_revenue(2025)</code></li><li><strong>Select</strong><span>${rows.map((r) => r.region).join(" · ")}</span></li><li><strong>Render</strong><code>${widgets[mode]}</code></li>`;
    }
    view.addEventListener("click", (event) => {
      const regionButton = event.target.closest("[data-ix-region]");
      if (regionButton) {
        input.value = "Focus " + regionButton.dataset.ixRegion;
        submit(false, activeInstruction);
        return;
      }
      const back = event.target.closest("[data-ix-back]");
      if (back && previousInstruction) {
        input.value = previousInstruction;
        const region = back.dataset.ixBack;
        submit();
        const original = [...view.querySelectorAll("[data-ix-region]")].find(
          (b) => b.dataset.ixRegion === region,
        );
        original?.focus({ preventScroll: true });
      }
    });
    root.querySelector("form").addEventListener("submit", (e) => {
      e.preventDefault();
      submit();
    });
    submit(true);
  }

  Object.assign((window.labScenes ||= {}), { graphrag, interactive });
})();
