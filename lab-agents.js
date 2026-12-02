(() => {
  "use strict";

  const style = document.createElement("style");
  style.textContent = `
    .agent-lab {
      --wire: #405463; --pulse: var(--cyan, #9af4de); --alt: var(--violet, #c3a7ff);
      --quiet: #b6c3ca; --foreground: #edf6f8;
      color: var(--foreground); width: 100%; min-width: 0;
    }
    .agent-lab * { box-sizing: border-box; }
    .agent-lab .scene-controls { display: flex; flex-wrap: wrap; gap: .45rem; }
    .agent-lab .scene-button {
      font-family: inherit; min-height: 40px; cursor: pointer; white-space: normal;
      padding: .4rem .75rem; border-radius: .45rem; color: var(--foreground);
      border: 1px solid var(--wire); background: #18222d;
    }
    .agent-lab .scene-button[aria-pressed="true"] { color: var(--pulse); border-color: var(--pulse); }
    .agent-lab .scene-button:hover { border-color: #ccdbe2; }
    .agent-lab :focus-visible { outline: 2px solid var(--pulse); outline-offset: 3px; }
    .agent-lab .scene-surface {
      background: #101923; color: var(--foreground); border-radius: .75rem;
      border: 1px solid #33434e; margin: .75rem 0; padding: clamp(.8rem, 3%, 1.25rem); min-width: 0;
    }
    .agent-lab .scene-kicker { font: 500 .74rem/1.45 ui-monospace, monospace; color: var(--quiet); letter-spacing: .055em; }
    .agent-lab .agent-question { margin: .3rem 0 .85rem; font-size: 1.04rem; line-height: 1.35; font-weight: 600; }
    .agent-lab .scene-readout { display: block; margin: .5rem 0 0; color: var(--foreground); font-size: .98rem; line-height: 1.5; overflow-wrap: anywhere; }
    .agent-lab .agent-evidence { margin: .4rem 0 0; color: var(--quiet); font-size: .86rem; }
    .agent-lab .agent-trace { position: relative; list-style: none; padding: .1rem 0; margin: 0; }
    .agent-lab .agent-trace li {
      position: relative; display: grid; grid-template-columns: minmax(3.8rem, .36fr) 1fr;
      column-gap: .5rem; padding: .39rem 0 .39rem 1.45rem; align-items: baseline; font-size: .88rem;
    }
    .agent-lab .agent-trace li::before {
      content: ''; position: absolute; left: .14rem; top: .72rem; width: .48rem; height: .48rem;
      background: var(--pulse); border-radius: 50%; box-shadow: 0 0 9px #91e7de77;
    }
    .agent-lab .agent-trace li:not(:last-child)::after {
      content: ''; position: absolute; left: .35rem; width: 1px; top: 1.22rem; bottom: -.59rem; background: var(--wire);
    }
    .agent-lab .agent-trace strong { font-weight: 600; }
    .agent-lab .agent-trace code { font: .83rem/1.45 ui-monospace, monospace; color: var(--alt); overflow-wrap: anywhere; }
    .agent-lab .agent-map {
      position: relative; height: 10.75rem; padding: 0; border-radius: .45rem;
      margin: .3rem 0; isolation: isolate; background-image: radial-gradient(#61728166 .75px, transparent .75px);
      background-size: 13px 13px;
    }
    .agent-lab .network-wire {
      position: absolute; height: 1.5px; background: #3c515b; left: 0; top: 0;
      transform-origin: left center; pointer-events: none; z-index: -1;
    }
    .agent-lab .network-wire[data-active] { background: var(--pulse); }
    .agent-lab .network-wire[data-active]::after {
      content: ''; position: absolute; right: 0; width: 5px; height: 5px; top: -2px;
      background: #e8fcf9; border-radius: 50%; box-shadow: 0 0 7px var(--pulse);
    }
    .agent-lab .network-node {
      position: absolute; transform: translate(-50%, -50%); display: grid; align-content: center;
      text-align: center; padding: .35rem .5rem; min-height: 2.25rem; width: max-content; max-width: 29%;
      font-family: inherit; font-weight: 600; font-size: .85rem; line-height: 1.1;
      background: #172631; border: 1px solid #546974; color: var(--quiet); border-radius: .45rem;
    }
    .agent-lab button.network-node { cursor: pointer; min-height: 44px; }
    .agent-lab .network-node[data-active] { border-color: var(--pulse); color: var(--foreground); background: #1b383b; }
    .agent-lab .network-node[aria-pressed="true"] { color: var(--alt); border-color: var(--alt); background: #282536; }
    .agent-lab .agent-result { border-top: 1px solid #394955; padding-top: .6rem; }
    .agent-lab .agent-result strong { color: var(--pulse); font-weight: 600; }
    .agent-lab .agent-widget-title { display: flex; gap: .3rem .9rem; align-items: baseline; justify-content: space-between; flex-wrap: wrap; }
    .agent-lab .agent-widget-title strong { font-size: 1rem; }
    .agent-lab .agent-bars { margin: .85rem 0 .2rem; padding: 0; list-style: none; }
    .agent-lab .agent-bars li { display: grid; grid-template-columns: 2.7rem minmax(1rem,1fr) 4.5rem; align-items: center; gap: .65rem; margin: .55rem 0; font-size: .85rem; }
    .agent-lab .agent-bars li small { text-align: right; font: .8rem/1.4 ui-monospace, monospace; white-space: nowrap; }
    .agent-lab .agent-bar-track { background: #253441; border-radius: 3px; overflow: hidden; }
    .agent-lab .agent-bar-fill { display: block; height: .72rem; transform-origin: left; background: var(--pulse); border-radius: 3px; }
    .agent-lab .agent-bars li:nth-child(even) .agent-bar-fill { background: var(--alt); }
    .agent-lab .agent-table { border-collapse: collapse; width: 100%; font-size: .85rem; margin: .6rem 0; }
    .agent-lab .agent-table th, .agent-lab .agent-table td { text-align: left; padding: .26rem .2rem; border-bottom: 1px solid #31424d; }
    .agent-lab .agent-table :is(th,td):last-child { text-align: right; }
    @media (prefers-reduced-motion: no-preference) {
      .agent-lab .agent-trace li { animation: agentTraceIn 380ms ease-out backwards; animation-delay: calc(var(--order) * 120ms); }
      .agent-lab .network-wire[data-active]::after { animation: agentPacket 750ms ease-in-out 2; animation-delay: calc(var(--order) * 170ms); }
      .agent-lab .agent-bar-fill { animation: agentBarIn 500ms cubic-bezier(.2,.7,.2,1) backwards; animation-delay: calc(var(--order) * 50ms); }
      @keyframes agentTraceIn { from { opacity: .2; transform: translateX(-.45rem); } }
      @keyframes agentPacket { from { right: 100%; } to { right: 0; } }
      @keyframes agentBarIn { from { transform: scaleX(0); } }
    }
  `;
  document.head.append(style);

  const sales = [
    { region: "West", revenue: 335317.7 },
    { region: "East", revenue: 296942.25 },
    { region: "North", revenue: 185133.55 },
    { region: "South", revenue: 143662.7 },
  ];
  const money = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  });
  const total = sales.reduce((sum, row) => sum + row.revenue, 0);
  const best = sales[0];
  const requests = [
    {
      label: "Find a guide",
      question: "How do I request the monthly report?",
      plan: "Find the reporting procedure.",
      call: 'search_guides("monthly report")',
      evidence: "Sample reporting guide · Request procedure",
      answer:
        "Submit the reporting period and the metrics you need with your request.",
      output: "Matching guide returned",
    },
    {
      label: "Rank regions",
      question: "Which region led revenue in 2025?",
      plan: "Measure and rank regional revenue.",
      call: "get_revenue_by_region(2025)",
      evidence: "BrightCart sample sales · 2025",
      answer: `${best.region} led with ${money.format(best.revenue)} in revenue.`,
      output: "Four regional totals returned",
    },
  ];

  function scene(container, markup) {
    const root = document.createElement("section");
    root.className = "lab-tool agent-lab";
    root.innerHTML = markup;
    container.replaceChildren(root);
    return root;
  }

  function choices(root, labels, render) {
    const controls = root.querySelector(".scene-controls");
    const buttons = labels.map((label, index) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "scene-button";
      button.textContent = label;
      button.addEventListener("click", () => select(index));
      controls.append(button);
      return button;
    });
    function select(index) {
      buttons.forEach((button, i) =>
        button.setAttribute("aria-pressed", String(i === index)),
      );
      render(index);
    }
    select(0);
  }

  function agentic(container) {
    const root = scene(
      container,
      `
      <div class="scene-controls" role="group" aria-label="Choose a sample request"></div>
      <div class="scene-surface" aria-live="polite" aria-atomic="true"></div>`,
    );
    const surface = root.querySelector(".scene-surface");
    choices(
      root,
      requests.map((request) => request.label),
      (index) => {
        const request = requests[index];
        surface.innerHTML = `
        <span class="scene-kicker">Sample request</span><p class="agent-question">${request.question}</p>
        <ol class="agent-trace">
          <li style="--order:0"><strong>Plan</strong><span>${request.plan}</span></li>
          <li style="--order:1"><strong>Act</strong><code>${request.call}</code></li>
          <li style="--order:2"><strong>Observe</strong><span>${request.output}</span></li>
        </ol>
        <p class="scene-readout agent-result">${request.answer}</p>
        <p class="agent-evidence">${request.evidence}</p>`;
      },
    );
  }

  // Position connections from node centers after layout so labels stay legible at narrow widths.
  function network(map, nodes, links, onSelect) {
    const wires = links.map(() => {
      const element = document.createElement("span");
      element.className = "network-wire";
      element.setAttribute("aria-hidden", "true");
      map.append(element);
      return element;
    });
    const items = nodes.map(([label, x, y], i) => {
      const element = document.createElement(onSelect ? "button" : "span");
      element.className = "network-node";
      element.textContent = label;
      element.style.left = x + "%";
      element.style.top = y + "%";
      if (onSelect) {
        element.type = "button";
        element.setAttribute("aria-label", "Inspect " + label);
        element.addEventListener("click", () => onSelect(i));
      }
      map.append(element);
      return element;
    });

    function layout() {
      links.forEach(([a, b], i) => {
        const [, x1, y1] = nodes[a];
        const [, x2, y2] = nodes[b];
        const dx = ((x2 - x1) * map.clientWidth) / 100;
        const dy = ((y2 - y1) * map.clientHeight) / 100;
        const wire = wires[i];
        wire.style.left = x1 + "%";
        wire.style.top = y1 + "%";
        wire.style.width = Math.hypot(dx, dy) + "px";
        wire.style.transform = `rotate(${Math.atan2(dy, dx)}rad)`;
      });
    }
    const observer = new ResizeObserver(layout);
    observer.observe(map);
    layout();

    function highlight(active, selected) {
      items.forEach((item, i) => {
        item.toggleAttribute("data-active", active.includes(i));
        if (onSelect) item.setAttribute("aria-pressed", String(i === selected));
      });
      wires.forEach((wire, i) => {
        const [a, b] = links[i];
        wire.toggleAttribute(
          "data-active",
          active.includes(a) && active.includes(b),
        );
        wire.style.setProperty(
          "--order",
          String(Math.max(0, active.indexOf(b) - 1)),
        );
      });
    }
    return { highlight, dispose: () => observer.disconnect() };
  }

  function multiagent(container) {
    const root = scene(
      container,
      `
      <div class="scene-controls" role="group" aria-label="Choose a sample reporting question"></div>
      <div class="scene-surface">
        <div class="scene-kicker">Sample routing trace</div>
        <p class="agent-question"></p>
        <div class="agent-map" aria-label="Coordinator routes work to specialist agents"></div>
        <div class="agent-result" role="status"><strong></strong><p class="scene-readout"></p></div>
      </div>`,
    );
    const graph = network(
      root.querySelector(".agent-map"),
      [
        ["Coordinator", 16, 50],
        ["Retrieval agent", 50, 22],
        ["SQL agent", 50, 78],
        ["Answer", 86, 50],
      ],
      [
        [0, 1],
        [0, 2],
        [1, 3],
        [2, 3],
      ],
    );
    const samples = [
      [requests[0].question, [0, 1, 3], "Retrieval agent", requests[0].answer],
      [requests[1].question, [0, 2, 3], "SQL agent", requests[1].answer],
      [
        "Where is the sales report, and which region led?",
        [0, 1, 2, 3],
        "Retrieval agent + SQL agent",
        `The sample guide points to the sales report. Its 2025 totals put ${best.region} first at ${money.format(best.revenue)}.`,
      ],
    ];
    choices(root, ["Procedure", "Analysis", "Combined"], (i) => {
      const [question, path, route, answer] = samples[i];
      graph.highlight(path);
      root.querySelector(".agent-question").textContent = question;
      root.querySelector(".agent-result strong").textContent = route;
      root.querySelector(".scene-readout").textContent = answer;
    });
    return graph.dispose;
  }

  function graphrag(container) {
    const root = scene(
      container,
      `
      <div class="scene-surface">
        <p class="scene-kicker">Illustrative knowledge graph</p>
        <p class="agent-question">Select a source to trace the report’s lineage.</p>
        <div class="agent-map" role="group" aria-label="Explore connected report sources"></div>
        <div class="agent-result" role="status"><strong></strong><p class="scene-readout"></p></div>
      </div>`,
    );
    const nodes = [
      ["Sales report", 15, 50],
      ["Sales table", 49, 22],
      ["Runbook", 50, 78],
      ["SQL model", 85, 24],
      ["Raw orders", 85, 78],
    ];
    const sources = [
      [
        "Sales report",
        "Regional revenue appears in a report backed by a sales table and documented in a runbook.",
        [0],
      ],
      [
        "Sales report · reads · Sales table",
        "The table holds regional sales totals used to produce the report.",
        [0, 1],
      ],
      [
        "Sales report · documented in · Runbook",
        "The runbook describes when to request the report and which metrics are available.",
        [0, 2],
      ],
      [
        "Sales table · built by · SQL model",
        "The transformation groups orders by region. Following two relationships connects the report to its calculation.",
        [0, 1, 3],
      ],
      [
        "SQL model · reads · Raw orders",
        "Following three relationships identifies the source records used by the report.",
        [0, 1, 3, 4],
      ],
    ];
    const graph = network(
      root.querySelector(".agent-map"),
      nodes,
      [
        [0, 1],
        [0, 2],
        [1, 3],
        [3, 4],
      ],
      select,
    );
    function select(index) {
      const [relationship, evidence, path] = sources[index];
      graph.highlight(path, index);
      root.querySelector(".agent-result strong").textContent = relationship;
      root.querySelector(".scene-readout").textContent = evidence;
    }
    select(3);
    return graph.dispose;
  }

  function interactive(container) {
    const root = scene(
      container,
      `
      <div class="scene-controls" role="group" aria-label="Choose a dashboard instruction"></div>
      <div class="scene-surface" aria-live="polite" aria-atomic="true"></div>`,
    );
    const surface = root.querySelector(".scene-surface");
    const modes = ["Compare revenue", "Show share", "Show exact values"];
    choices(root, modes, (mode) => {
      const heading = [
        "Revenue by region",
        "Share of revenue",
        "Regional totals",
      ][mode];
      const asPercent = mode === 1;
      const rows = sales
        .map(({ region, revenue }, i) => {
          if (mode === 2) {
            return `<tr><th scope="row">${region}</th><td>${money.format(revenue)}</td></tr>`;
          }
          const value = asPercent
            ? ((100 * revenue) / total).toFixed(1) + "%"
            : "$" + (revenue / 1000).toFixed(1) + "k";
          const width = (100 * revenue) / (asPercent ? total : best.revenue);
          return `<li><span>${region}</span><span class="agent-bar-track" aria-hidden="true"><i class="agent-bar-fill" style="--order:${i};width:${width}%"></i></span><small>${value}</small></li>`;
        })
        .join("");
      const content =
        mode === 2
          ? `<table class="agent-table" aria-label="${heading}"><thead><tr><th scope="col">Region</th><th scope="col">Revenue</th></tr></thead><tbody>${rows}</tbody></table>`
          : `<ul class="agent-bars" aria-label="${heading}">${rows}</ul>`;
      surface.innerHTML = `
        <div class="scene-kicker">BrightCart sample sales · 2025</div>
        <div class="agent-widget-title"><strong>${heading}</strong><span class="scene-kicker">${mode === 2 ? "Table" : "Bar chart"}</span></div>
        ${content}
        <div class="agent-result"><p class="agent-evidence">“${modes[mode]}” selects a ${mode === 2 ? "table" : "chart"} component and passes it the regional totals.</p></div>`;
    });
  }

  Object.assign((window.labScenes ||= {}), {
    agentic,
    multiagent,
    graphrag,
    interactive,
  });
})();
