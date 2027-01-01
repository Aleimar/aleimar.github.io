(() => {
  "use strict";

  const style = document.createElement("style");
  style.textContent = `
    .systems-scene { --sys-line: #384154; --sys-faint: #aab5c5; --sys-a: var(--cyan, #80f6dc); --sys-b: var(--violet, #bba8ff); font-size: 1rem; min-width: 0; }
    .systems-scene * { box-sizing: border-box; }
    .systems-scene .sys-figure { margin: .85rem 0; padding: .95rem; border: 1px solid var(--sys-line); border-radius: .75rem; background: #0b101a; min-width: 0; }
    .systems-scene .sys-figure-title { display: flex; justify-content: space-between; align-items: baseline; flex-wrap: wrap; gap: .35rem 1rem; margin-bottom: .85rem; }
    .systems-scene .sys-figure-title strong { font-size: 1rem; color: #f0f4fe; }
    .systems-scene .sys-label, .systems-scene .sys-ticks, .systems-scene .sys-legend, .systems-scene .sys-figure-title small { font: .78rem/1.4 ui-monospace, SFMono-Regular, Consolas, monospace; color: var(--sys-faint); }
    .systems-scene .sys-buttons { display: flex; gap: .4rem; flex-wrap: wrap; margin: .5rem 0; }
    .systems-scene .sys-buttons button { min-height: 2.6rem; padding: .45rem .85rem; background: #161722; border: 1px solid #535266; border-radius: .5rem; }
    .systems-scene .sys-buttons button:hover { background: #232438; }
    .systems-scene .sys-buttons [aria-pressed="true"] { border-color: var(--sys-a); color: var(--sys-a); background: #142a2c; }
    .systems-scene :focus-visible { outline: 2px solid var(--sys-a); outline-offset: 3px; }
    .systems-scene .sys-readout { margin: .65rem 0 0; line-height: 1.5; color: #d3dce6; }
    .systems-scene .sys-source { display: inline-block; margin-top: .75rem; color: var(--sys-a); text-underline-offset: .2em; }
    .systems-scene .sys-plot { width: 100%; height: clamp(10rem, 22vw, 14rem); display: block; }
    .systems-scene .sys-chart-key { display: inline-flex; align-items: center; gap: .4rem; }
    .systems-scene .sys-chart-key::before { content: ''; width: .55rem; height: .55rem; border: 2px solid currentColor; }
    .systems-scene .sys-legend { display: flex; flex-wrap: wrap; gap: .45rem 1rem; }
    .systems-scene .sys-key-a { color: var(--sys-a); }
    .systems-scene .sys-key-b { color: var(--sys-b); }
    .systems-scene .sys-movie { display: block; width: 100%; height: clamp(11rem, 26vw, 17rem); background: #030408; border-radius: .35rem; object-fit: contain; }
    .systems-scene .sys-range { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: .3rem 1rem; align-items: baseline; }
    .systems-scene .sys-range label { color: #e1e9f0; }
    .systems-scene .sys-range input { grid-column: 1 / -1; width: 100%; margin: 0; min-height: 2rem; accent-color: var(--sys-a); cursor: pointer; }
    .systems-scene .sys-range output { font-variant-numeric: tabular-nums; color: var(--sys-a); }
    .systems-scene .sys-workers { display: grid; gap: .32rem; }
    .systems-scene .sys-worker { display: grid; grid-template-columns: 2.8rem minmax(0,1fr); align-items: center; gap: .5rem; }
    .systems-scene .sys-lane { display: flex; align-items: center; flex-wrap: wrap; gap: 2px; }
    .systems-scene .sys-task { height: .68rem; flex: 1 1 0; background: color-mix(in srgb, var(--sys-a) 68%, #111a29); border-radius: 1px; }
    .systems-scene .sys-task:nth-child(2n) { background: var(--sys-b); }
    .systems-scene .sys-task.empty { background: transparent; outline: 1px dashed var(--sys-line); outline-offset: -1px; }
    .systems-scene .sys-histogram { display: grid; grid-template-columns: repeat(5,minmax(0,1fr)); gap: clamp(.45rem,2vw,1.05rem); margin-top: .65rem; }
    .systems-scene .sys-column { min-width: 0; text-align: center; }
    .systems-scene .sys-pair { height: 6.15rem; display: flex; justify-content: center; gap: 3px; align-items: flex-end; border-bottom: 1px solid #667184; background: repeating-linear-gradient(to top, transparent 0 24%, #33405290 24% 25%); }
    .systems-scene .sys-bar { max-width: 1.4rem; width: 33%; height: var(--height); min-height: 1px; border-radius: 3px 3px 0 0; }
    .systems-scene .sys-reference { background: var(--sys-b); }
    .systems-scene .sys-current { background: var(--sys-a); }
    .systems-scene .sys-ticks { font-size: .7rem; }
    .systems-scene .sys-score { margin-top: .75rem; font: 600 clamp(1.55rem,4vw,2.15rem)/1.2 ui-monospace, SFMono-Regular, Consolas, monospace; color: var(--sys-a); }
    .systems-scene .sys-score small { font: .85rem/1.3 system-ui,sans-serif; color: var(--sys-faint); }
    @media (prefers-reduced-motion: no-preference) {
      .systems-scene .sys-current { transition: height .45s ease; }
      .systems-scene .sys-task:not(.empty) { transform-origin: left; animation: sys-allocate .35s ease-out backwards; animation-delay: var(--delay); }
      @keyframes sys-allocate { from { transform: scaleX(.05); opacity: .25; } }
    }
  `;
  document.head.append(style);

  function buttons(root, groupName, items, initial, onSelect) {
    const group = root.querySelector(".sys-buttons");
    group.setAttribute("role", "group");
    group.setAttribute("aria-label", groupName);
    const elements = items.map((item, index) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "scene-button";
      button.textContent = item;
      button.addEventListener("click", () => select(index));
      group.append(button);
      return button;
    });

    function select(index) {
      elements.forEach((button, i) =>
        button.setAttribute("aria-pressed", String(index === i)),
      );
      onSelect(index);
    }
    select(initial);
  }

  // Pixel coordinates of the words in the original scatter_200.png projection,
  // normalized to the plotting area and measured relative to its top-left.
  const wordPoints = [
    ["sakit", 0.16, 0.33],
    ["this", 0.23, 0.33],
    ["love", 0.37, 0.1],
    ["para", 0.59, 0.33],
    ["hindi", 0.68, 0.3],
    ["good", 0.09, 0.43],
    ["miss", 0.23, 0.44],
    ["kasi", 0.54, 0.45],
    ["pero", 0.8, 0.42],
    ["happy", 0.2, 0.62],
    ["ako", 0.24, 0.63],
    ["sana", 0.39, 0.57],
    ["gusto", 0.51, 0.6],
    ["talaga", 0.55, 0.59],
    ["wala", 0.67, 0.54],
    ["lang", 0.96, 0.51],
    ["akong", 0.38, 0.72],
    ["kaya", 0.5, 0.71],
    ["naman", 0.59, 0.66],
    ["kung", 0.6, 0.73],
    ["yung", 0.94, 0.63],
    ["thank", 0.12, 0.8],
    ["nalang", 0.37, 0.82],
  ];

  function nearestWords(point) {
    // Convert the plot’s normalized x/y positions back into chart units.
    const distance = ([, x, y]) =>
      Math.hypot((x - point[1]) * 0.27, (y - point[2]) * 0.07);
    return wordPoints
      .filter((other) => other !== point)
      .sort((a, b) => distance(a) - distance(b))
      .slice(0, 2);
  }

  const focusWords = ["sana", "kaya", "hindi"];
  function research(host, initial = 0) {
    host.innerHTML = `<div class="lab-tool systems-scene">
      <div class="sys-figure">
        <div class="sys-figure-title"><strong>Word embedding projection</strong><small>2D · Filipino tweets</small></div>
        <canvas class="sys-plot" role="img" aria-label="Word locations from the original Filipino tweet embedding plot"></canvas>
      </div>
      <span class="sys-label">Inspect a word</span>
      <div class="sys-buttons"></div>
      <p class="sys-readout" aria-live="polite"></p>
      <a class="sys-source" href="scatter_200.png">Open the original research figure</a>
    </div>`;
    const root = host.firstElementChild;
    const canvas = root.querySelector("canvas");
    const context = canvas.getContext("2d");
    const prefersStill = window.matchMedia("(prefers-reduced-motion: reduce)");
    let selected = 0;
    let neighbors = [];
    let frame = 0;

    function draw(progress = 1) {
      if (!context) return;
      const { width, height } = canvas.getBoundingClientRect();
      if (!width || !height) return;
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      if (
        canvas.width !== Math.round(width * ratio) ||
        canvas.height !== Math.round(height * ratio)
      ) {
        canvas.width = Math.round(width * ratio);
        canvas.height = Math.round(height * ratio);
      }
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      context.clearRect(0, 0, width, height);
      const left = 13;
      const top = 7;
      const plotWidth = width - 2 * left;
      const plotHeight = height - 2 * top;
      const position = (point) => [
        left + point[1] * plotWidth,
        top + point[2] * plotHeight,
      ];

      context.strokeStyle = "#283445";
      context.lineWidth = 1;
      context.beginPath();
      for (let i = 0; i <= 5; i++) {
        const x = left + (i * plotWidth) / 5;
        const y = top + (i * plotHeight) / 5;
        context.moveTo(x, top);
        context.lineTo(x, top + plotHeight);
        context.moveTo(left, y);
        context.lineTo(left + plotWidth, y);
      }
      context.stroke();
      const [sx, sy] = position(wordPoints[selected]);
      context.strokeStyle = "#9fead9";
      context.setLineDash([3, 4]);
      context.beginPath();
      for (const point of neighbors) {
        const [x, y] = position(point);
        context.moveTo(sx, sy);
        context.lineTo(sx + (x - sx) * progress, sy + (y - sy) * progress);
      }
      context.stroke();
      context.setLineDash([]);

      for (const [index, point] of wordPoints.entries()) {
        const [x, y] = position(point);
        context.fillStyle =
          index === selected
            ? "#91f9dc"
            : neighbors.includes(point)
              ? "#ccbaff"
              : "#788a9e";
        context.beginPath();
        context.arc(x, y, index === selected ? 5 : 3, 0, Math.PI * 2);
        context.fill();
      }
      context.beginPath();
      context.strokeStyle = "#91f9dc";
      context.arc(sx, sy, 9 + 4 * progress, 0, Math.PI * 2);
      context.stroke();
      // Label the focus and its two nearest displayed words. Alternate offsets
      // keep close labels clear of each other in the original projection.
      [wordPoints[selected], ...neighbors].forEach((point, index) => {
        const [x, y] = position(point);
        context.font = "600 12px ui-monospace, monospace";
        const labelWidth = context.measureText(point[0]).width;
        const tx = Math.min(
          width - labelWidth - 5,
          Math.max(4, x + (index === 2 ? -labelWidth - 6 : 8)),
        );
        const ty = Math.min(
          height - 3,
          Math.max(13, y + (index === 1 ? 15 : -8)),
        );
        context.fillStyle = "#0b101a";
        context.fillRect(tx - 2, ty - 12, labelWidth + 4, 15);
        context.fillStyle = index === 0 ? "#91f9dc" : "#ddceff";
        context.fillText(point[0], tx, ty);
      });
    }

    function update(index, animate) {
      selected = index;
      const point = wordPoints[selected];
      neighbors = nearestWords(point);
      root.querySelector(".sys-readout").textContent =
        "Near “" +
        point[0] +
        "” in this projection: “" +
        neighbors[0][0] +
        "” and “" +
        neighbors[1][0] +
        "”.";
      cancelAnimationFrame(frame);
      if (!animate || prefersStill.matches) return draw();
      const started = performance.now();
      function advance(time) {
        const progress = Math.min(1, (time - started) / 360);
        draw(progress);
        if (progress < 1) frame = requestAnimationFrame(advance);
      }
      frame = requestAnimationFrame(advance);
    }
    buttons(root, "Select a word", focusWords, initial, (i) => {
      update(
        wordPoints.findIndex((point) => point[0] === focusWords[i]),
        true,
      );
    });
    const observer = new ResizeObserver(() => draw());
    observer.observe(canvas);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }

  function bio(host) {
    host.innerHTML = `<div class="lab-tool systems-scene">
      <div class="sys-figure">
        <div class="sys-figure-title"><strong>Integrin simulation footage</strong><small>IMBUE · Philippine Genome Center</small></div>
        <video class="sys-movie" controls muted playsinline preload="metadata" aria-label="Molecular dynamics simulation"></video>
      </div>
      <span class="sys-label">Choose a recording</span>
      <div class="sys-buttons"></div>
      <p class="sys-readout" aria-live="polite"></p>
    </div>`;
    const root = host.firstElementChild;
    const video = root.querySelector("video");
    const recordings = [
      {
        name: "Molecular environment",
        src: "molecular.mp4",
        note: "A rotating view places the protein inside its surrounding molecular environment.",
      },
      {
        name: "Protein trajectory",
        src: "video.mp4",
        note: "Drag the playback position to compare protein conformations across the recorded trajectory.",
      },
    ];
    buttons(
      root,
      "Simulation recording",
      recordings.map((item) => item.name),
      0,
      (index) => {
        video.pause();
        video.src = recordings[index].src + "#t=0.04";
        video.setAttribute("aria-label", recordings[index].name + " recording");
        root.querySelector(".sys-readout").textContent = recordings[index].note;
      },
    );
    return () => {
      video.pause();
      video.removeAttribute("src");
      video.load();
    };
  }

  const slotCounts = [2, 4, 8];
  const samplePartitions = 24;
  function data(host, initial) {
    host.innerHTML = `<div class="lab-tool systems-scene">
      <div class="sys-range">
        <label>Input partitions <input type="range" min="4" max="32" step="1" value="16"></label>
        <output>16</output>
      </div>
      <span class="sys-label">Worker slots</span>
      <div class="sys-buttons"></div>
      <div class="sys-figure">
        <div class="sys-figure-title"><strong>Spark task schedule</strong><small>Equal-size sample partitions</small></div>
        <div class="sys-workers" aria-hidden="true"></div>
      </div>
      <p class="sys-readout" aria-live="polite"></p>
    </div>`;
    const root = host.firstElementChild;
    const range = root.querySelector("input");
    if (initial !== undefined) range.value = samplePartitions;
    let slots;

    function render() {
      const partitions = Number(range.value);
      const waves = Math.ceil(partitions / slots);
      root.querySelector("output").textContent = String(partitions);
      const rows = [];
      for (let worker = 0; worker < slots; worker++) {
        const tasks = [];
        for (let wave = 0; wave < waves; wave++) {
          const hasTask = wave * slots + worker < partitions;
          tasks.push(
            '<span class="sys-task' +
              (hasTask ? "" : " empty") +
              '" style="--delay:' +
              15 * wave +
              'ms"></span>',
          );
        }
        rows.push(
          '<div class="sys-worker"><span class="sys-label">W' +
            (worker + 1) +
            '</span><div class="sys-lane">' +
            tasks.join("") +
            "</div></div>",
        );
      }
      root.querySelector(".sys-workers").innerHTML = rows.join("");
      root.querySelector(".sys-readout").textContent =
        partitions +
        " partitions across " +
        slots +
        " slots take " +
        waves +
        (waves === 1 ? " wave." : " waves.") +
        " Each block represents one task.";
    }

    buttons(
      root,
      "Number of worker slots",
      slotCounts.map((count) => count + " slots"),
      initial ?? 1,
      (i) => {
        slots = slotCounts[i];
        render();
      },
    );
    range.addEventListener("input", render);
  }

  const baseline = [8, 23, 38, 23, 8];
  const scoreHistory = [
    { name: "Week 1", values: [9, 22, 37, 23, 9] },
    { name: "Week 2", values: [6, 18, 33, 27, 16] },
    { name: "Week 3", values: [3, 10, 21, 34, 32] },
  ];

  window.labSamples = {
    wordPoints, nearestWords, focusWords, baseline, scoreHistory, slotCounts, samplePartitions,
  };

  function mlops(host, initial = 0) {
    const bins = ["0–.2", ".2–.4", ".4–.6", ".6–.8", ".8–1"];
    host.innerHTML = `<div class="lab-tool systems-scene">
      <div class="sys-figure">
        <div class="sys-figure-title"><strong>Model score distribution</strong><small>Illustrative weekly samples</small></div>
        <div class="sys-legend"><span class="sys-chart-key sys-key-b">Reference</span><span class="sys-chart-key sys-key-a">Selected week</span></div>
        <div class="sys-histogram" role="img"></div>
        <div class="sys-score"></div>
      </div>
      <span class="sys-label">Compare a monitoring window</span>
      <div class="sys-buttons"></div>
      <p class="sys-readout" aria-live="polite"></p>
    </div>`;
    const root = host.firstElementChild;
    const histogram = root.querySelector(".sys-histogram");
    histogram.innerHTML = bins
      .map(
        (bin, i) =>
          '<div class="sys-column"><div class="sys-pair"><i class="sys-bar sys-reference" style="--height:' +
          2.5 * baseline[i] +
          '%"></i><i class="sys-bar sys-current"></i></div><span class="sys-ticks">' +
          bin +
          "</span></div>",
      )
      .join("");
    const bars = histogram.querySelectorAll(".sys-current");
    buttons(
      root,
      "Monitoring window",
      scoreHistory.map((item) => item.name),
      initial,
      (index) => {
        const selected = scoreHistory[index];
        selected.values.forEach((value, i) =>
          bars[i].style.setProperty("--height", value * 2.5 + "%"),
        );
        const distance =
          0.5 *
          selected.values.reduce(
            (sum, n, i) => sum + Math.abs(n - baseline[i]),
            0,
          );
        histogram.setAttribute(
          "aria-label",
          bins
            .map(
              (bin, i) =>
                "Score " +
                bin +
                ", reference " +
                baseline[i] +
                " percent, current " +
                selected.values[i] +
                " percent",
            )
            .join(". "),
        );
        root.querySelector(".sys-score").innerHTML =
          distance + "% <small>total variation distance</small>";
        root.querySelector(".sys-readout").textContent =
          selected.name +
          " places " +
          selected.values[4] +
          "% of scores in the highest band. The reference window placed " +
          baseline[4] +
          "% there.";
      },
    );
  }

  Object.assign((window.labScenes ||= {}), { research, bio, data, mlops });
})();
