(() => {
  "use strict";

  const style = document.createElement("style");
  style.textContent = `
    .language-lab { --lg-line: #ffffff25; --lg-soft: #bac5d1; --lg-a: var(--cyan, #7beada); --lg-b: var(--violet, #b49aff); color: #f2f5fa; min-width: 0; }
    .language-lab *, .language-lab *::before, .language-lab *::after { box-sizing: border-box; }
    .language-lab .lg-display { position: relative; isolation: isolate; padding: clamp(15px, 3vw, 26px); min-width: 0; border: 1px solid var(--lg-line); background: radial-gradient(ellipse at 78% 0%, #34395550, transparent 62%), #11151c; }
    .language-lab .lg-cap { margin: 0; color: var(--lg-soft); font: 500 .76rem/1.4 ui-monospace, monospace; letter-spacing: .055em; text-transform: uppercase; }
    .language-lab .lg-controls { display: flex; gap: .45rem; flex-wrap: wrap; margin: .8rem 0 0; }
    .language-lab .lg-choice { cursor: pointer; color: #e2e8ef; border: 1px solid #626c7a; background: transparent; padding: .52rem .82rem; min-height: 42px; border-radius: 999px; font: inherit; font-size: .9rem; line-height: 1.25; }
    .language-lab .lg-choice[aria-pressed="true"] { color: #10141a; border-color: var(--lg-a); background: var(--lg-a); }
    .language-lab :is(.lg-choice, .lg-action):hover { border-color: #fff; }
    .language-lab :is(button, input):focus-visible { outline: 2px solid #fff; outline-offset: 3px; }
    .language-lab .lg-quote { margin: .65rem 0 .25rem; color: #fff; font: inherit; font-size: clamp(1.35rem, 3.3vw, 2.15rem); font-weight: 500; line-height: 1.13; }
    .language-lab .lg-gloss { margin: 0; font-size: .93rem; color: var(--lg-soft); }
    .language-lab .lg-labels { display: flex; justify-content: space-between; align-items: baseline; gap: 1rem; flex-wrap: wrap; }
    .language-lab .lg-output { color: var(--lg-a); font-weight: 600; }
    .language-lab .lg-output[data-tone="negative"] { color: var(--lg-b); }
    .language-lab .lg-heat { display: grid; margin: 1.15rem 0 .85rem; grid-template-columns: repeat(var(--tokens), minmax(0, 1fr)); gap: 4px; }
    .language-lab .lg-word { min-width: 0; color: #dbe3ee; font: 400 .76rem/1.3 ui-monospace, monospace; text-align: center; overflow-wrap: anywhere; }
    .language-lab .lg-word i { display: block; height: .72rem; margin: 3px 0; border-radius: 1px; background: var(--lg-a); opacity: var(--activation); }
    .language-lab .lg-word[data-hit] i { background: var(--lg-b); }
    .language-lab .lg-word span { display: block; margin-top: .4rem; }
    .language-lab .lg-chat { display: grid; gap: .5rem; margin: .75rem 0; }
    .language-lab .lg-message { padding: .6rem .8rem; margin: 0; border: 1px solid var(--lg-line); border-radius: .9rem .9rem .9rem 0; background: #242b38; font-size: .95rem; max-width: 88%; justify-self: start; }
    .language-lab .lg-message.user { justify-self: end; border-radius: .9rem .9rem 0 .9rem; background: #38324e; color: #f0e8ff; }
    .language-lab .lg-route { color: var(--lg-a); margin: .3rem 0 0; font-size: .92rem; }
    .language-lab .lg-vision { display: grid; grid-template-columns: minmax(110px, .9fr) minmax(120px, 1fr); align-items: center; gap: clamp(.8rem, 2vw, 1.5rem); }
    .language-lab .lg-viewport { display: grid; place-items: center; position: relative; overflow: hidden; isolation: isolate; min-height: 145px; background: radial-gradient(#8994a54d 1px, transparent 1px) 0 0 / 9px 9px, #151b25; border: 1px solid #73839455; }
    .language-lab .lg-card { width: min(76%, 155px); aspect-ratio: 1.56; border-radius: 6px; padding: 8%; display: grid; grid-template-columns: 36% 1fr; gap: 10%; align-items: center; background: linear-gradient(128deg,#a7eedb,#7aa0cb 62%,#b5a3e8); transform: rotate(-7deg); box-shadow: 0 4px 24px #080b0f; }
    .language-lab .lg-card.blurry { filter: blur(3.8px); transform: rotate(7deg); }
    .language-lab .lg-avatar { aspect-ratio: .8; background: radial-gradient(circle at 50% 32%, #35465a 20%, transparent 22%), radial-gradient(ellipse at 50% 117%, #35465a 52%, transparent 54%), #ced9df; }
    .language-lab .lg-lines { height: 54%; background: repeating-linear-gradient(to bottom,#374860 0 9%,transparent 9% 31%); }
    .language-lab .lg-landscape { aspect-ratio: 1.6; width: 77%; border: 4px solid #e0d9dc; transform: rotate(-6deg); background: radial-gradient(circle at 29% 30%, #ffdda6 0 8%,transparent 9%), linear-gradient(146deg,transparent 49%,#668b94 50% 68%,transparent 69%), linear-gradient(226deg,transparent 55%,#305664 56%), #d1aca6; }
    .language-lab .lg-vision-title { margin: .35rem 0; font: inherit; color: var(--lg-a); font-size: clamp(1.1rem, 2.5vw, 1.45rem); font-weight: 600; line-height: 1.15; }
    .language-lab .lg-vision p:last-child { margin: 0; font-size: .94rem; color: var(--lg-soft); }
    .language-lab .lg-utterance { display: flex; flex-wrap: wrap; align-items: stretch; gap: .5rem; margin-top: .6rem; }
    .language-lab .lg-input { border: 1px solid #788491; background: #090e15; color: #f3f7fc; min-width: 0; flex: 1 1 14rem; padding: .7rem; font: inherit; font-size: 1rem; border-radius: 3px; }
    .language-lab .lg-action { cursor: pointer; border: 1px solid var(--lg-a); background: transparent; color: var(--lg-a); padding: .55rem .9rem; min-height: 42px; border-radius: 3px; font: inherit; font-weight: 600; }
    .language-lab .lg-result { margin-top: 1rem; }
    .language-lab .lg-parsed { overflow-wrap: anywhere; line-height: 1.8; margin: 0; }
    .language-lab .lg-parsed mark { color: #151720; background: var(--lg-b); padding: .08rem .28rem; border-radius: .18rem; }
    .language-lab .lg-parsed mark[data-kind="month"] { background: var(--lg-a); }
    .language-lab .lg-fields { display: flex; flex-wrap: wrap; gap: .6rem 1.25rem; margin: .85rem 0 0; }
    .language-lab .lg-fields div { display: grid; gap: .1rem; }
    .language-lab .lg-fields dt { color: var(--lg-soft); font-size: .8rem; }
    .language-lab .lg-fields dd { margin: 0; font-size: .97rem; }
    @media(max-width: 410px) {
      .language-lab .lg-vision { grid-template-columns: 1fr; }
      .language-lab .lg-viewport { min-height: 108px; }
      .language-lab .lg-card { width: 110px; padding: .6rem; }
      .language-lab .lg-landscape { width: 110px; }
    }
    @media(prefers-reduced-motion: no-preference) {
      .language-lab .lg-word i { animation: lg-activate .55s both; animation-delay: calc(var(--index) * 45ms); }
      .language-lab .lg-message { animation: lg-arrive .27s ease-out both; }
      .language-lab .lg-message + .lg-message { animation-delay: .14s; }
      .language-lab .lg-viewport::after { content: ''; pointer-events: none; position: absolute; inset: 0 0 auto; height: 2px; box-shadow: 0 -5px 18px var(--lg-a); background: var(--lg-a); animation: lg-scan .8s ease-out both; }
      .language-lab .lg-parsed mark { animation: lg-arrive .25s ease-out both; }
      @keyframes lg-activate { from { opacity: .08; transform: scaleY(.42); } }
      @keyframes lg-arrive { from { opacity: .15; transform: translateY(4px); } }
      @keyframes lg-scan { 0% { top: 0; opacity: 0; } 20% { opacity: .9; } 100% { top: 100%; opacity: 0; } }
    }
  `;
  document.head.append(style);

  function start(container, controlLabel) {
    const root = document.createElement("div");
    root.className = "language-lab lab-tool";
    root.innerHTML =
      '<div class="lg-display"></div><div class="lg-controls scene-controls" role="group"></div>';
    const display = root.firstElementChild;
    const controls = root.lastElementChild;
    controls.setAttribute("aria-label", controlLabel);
    container.replaceChildren(root);
    return { display, controls };
  }

  function presets(controls, choices, onSelect, initial = 0) {
    const buttons = choices.map((choice, index) => {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = choice;
      button.className = "lg-choice scene-button";
      button.addEventListener("click", () => select(index));
      controls.append(button);
      return button;
    });
    function select(index) {
      buttons.forEach((button, i) =>
        button.setAttribute("aria-pressed", String(i === index)),
      );
      onSelect(index);
    }
    select(initial);
  }

  function sentiment(container) {
    const { display, controls } = start(
      container,
      "Choose a sample Filipino sentence",
    );
    const examples = [
      {
        label: "Praise",
        words: ["Ang", "ganda", "ng", "pelikula!"],
        gloss: "The film is beautiful!",
        hits: [1],
        polarity: "Positive",
      },
      {
        label: "Negation",
        words: ["Hindi", "maganda", "ang", "pelikula."],
        gloss: "The film is not good.",
        hits: [0, 1],
        polarity: "Negative",
      },
      {
        label: "Frustration",
        words: ["Nakakainis", "ang", "tagal", "ng", "biyahe."],
        gloss: "This long trip is frustrating.",
        hits: [0, 2],
        polarity: "Negative",
      },
    ];
    display.setAttribute("aria-live", "polite");
    presets(
      controls,
      examples.map((item) => item.label),
      (index) => {
        const example = examples[index];
        display.innerHTML = `
        <p class="lg-cap">Sample Filipino text</p>
        <p class="lg-quote" lang="fil">${example.words.join(" ")}</p>
        <p class="lg-gloss">${example.gloss}</p>
        <div class="lg-heat" aria-hidden="true" style="--tokens:${example.words.length}"></div>
        <div class="lg-labels"><p class="lg-cap">Illustrative CNN response</p><span class="lg-output" data-tone="${example.polarity.toLowerCase()}">${example.polarity} sentiment</span></div>`;
        const heat = display.querySelector(".lg-heat");
        example.words.forEach((word, i) => {
          const column = document.createElement("div");
          column.className = "lg-word";
          column.style.setProperty("--index", i);
          const active = example.hits.includes(i);
          column.toggleAttribute("data-hit", active);
          for (let row = 0; row < 4; row++) {
            const cell = document.createElement("i");
            const offset = ((row * 3 + i + index) % 4) * 0.07;
            cell.style.setProperty(
              "--activation",
              (active ? 0.73 : 0.16) + offset,
            );
            column.append(cell);
          }
          const label = document.createElement("span");
          label.textContent = word.replace(/[!.]/g, "");
          column.append(label);
          heat.append(column);
        });
      },
    );
  }

  function conversation(container) {
    const { display, controls } = start(
      container,
      "Choose a sample banking request",
    );
    const journeys = [
      {
        label: "Statement",
        message: "Could I get my May statement?",
        reply: "I can help with a copy. Is May the statement period you need?",
        route: "Statement request",
        next: "Confirm May",
        response: "Yes, May.",
        handoff:
          "The request carries the selected period into the statement workflow.",
      },
      {
        label: "Dispute",
        message: "I don’t recognize a card charge.",
        reply: "I can start a dispute. Is the charge already posted?",
        route: "Card dispute",
        next: "Confirm posted",
        response: "Yes, it has posted.",
        handoff:
          "The dispute workflow collects the transaction details for review.",
      },
      {
        label: "Application",
        message: "I’d like to apply for a credit card.",
        reply: "I can guide you through the application. Ready to begin?",
        route: "Credit card application",
        next: "Begin application",
        response: "Yes, let’s begin.",
        handoff:
          "The application workflow starts collecting the required information.",
      },
    ];
    presets(
      controls,
      journeys.map((item) => item.label),
      (index) => {
        const journey = journeys[index];
        display.innerHTML = `
        <p class="lg-cap">Sample banking conversation</p>
        <div class="lg-chat" role="log" aria-label="Conversation" aria-live="polite">
          <p class="lg-message user">${journey.message}</p>
          <p class="lg-message">${journey.reply}</p>
        </div>
        <button type="button" class="lg-action">${journey.next}</button>
        <p class="lg-route">Workflow · ${journey.route}</p>`;
        const next = display.querySelector(".lg-action");
        next.addEventListener(
          "click",
          () => {
            const log = display.querySelector(".lg-chat");
            log.insertAdjacentHTML(
              "beforeend",
              `<p class="lg-message user">${journey.response}</p><p class="lg-message">${journey.handoff}</p>`,
            );
            next.hidden = true;
            const active = controls.querySelector('[aria-pressed="true"]');
            active.focus({ preventScroll: true });
          },
          { once: true },
        );
      },
    );
  }

  function vision(container) {
    const { display, controls } = start(container, "Choose an example upload");
    const examples = [
      {
        label: "Clear card",
        state: "Pass to review",
        detail: "The card layout and portrait are visible.",
        art: '<div class="lg-card"><span class="lg-avatar"></span><span class="lg-lines"></span></div>',
      },
      {
        label: "Blurred card",
        state: "Ask for a retake",
        detail: "Blur obscures the document details.",
        art: '<div class="lg-card blurry"><span class="lg-avatar"></span><span class="lg-lines"></span></div>',
      },
      {
        label: "Unrelated image",
        state: "Request a document",
        detail: "The upload shows a landscape.",
        art: '<div class="lg-landscape"></div>',
      },
    ];
    display.setAttribute("aria-live", "polite");
    presets(
      controls,
      examples.map((item) => item.label),
      (index) => {
        const example = examples[index];
        display.innerHTML = `
        <div class="lg-vision">
          <div class="lg-viewport" role="img" aria-label="${example.label} illustration">${example.art}</div>
          <div><p class="lg-cap">Sample screening decision</p><p class="lg-vision-title">${example.state}</p><p>${example.detail}</p></div>
        </div>`;
      },
    );
  }

  const phrases = [
    "Send my credit card statement for June.",
    "I want to dispute a debit card charge.",
    "Can I apply for a credit card?",
  ];
  window.labSamples.phrases = phrases;
  function entities(container, initial = 0) {
    const { display, controls } = start(container, "Load a sample request");
    display.innerHTML = `
      <form><label class="lg-cap">Try a banking request
          <span class="lg-utterance"><input class="lg-input" type="text" maxlength="140" autocomplete="off" spellcheck="false" placeholder="Ask for a statement, dispute, or application"></span>
        </label><button type="submit" class="lg-action" style="margin-top:.45rem">Parse request</button></form>
      <div class="lg-result" aria-live="polite" aria-atomic="true">
        <p class="lg-parsed"></p><dl class="lg-fields"></dl>
      </div>`;
    const input = display.querySelector("input");
    const parsed = display.querySelector(".lg-parsed");
    const fields = display.querySelector(".lg-fields");
    const months =
      "January|February|March|April|May|June|July|August|September|October|November|December";
    const entityPattern = new RegExp(
      "\\b(credit card|debit card)\\b|\\b(" + months + ")\\b",
      "gi",
    );
    function parse() {
      const phrase = input.value.trim();
      const matches = [...phrase.matchAll(entityPattern)];
      parsed.replaceChildren();
      let end = 0;
      for (const match of matches) {
        parsed.append(phrase.slice(end, match.index));
        const mark = document.createElement("mark");
        mark.dataset.kind = match[1] ? "product" : "month";
        mark.textContent = match[0];
        parsed.append(mark);
        end = match.index + match[0].length;
      }
      parsed.append(phrase.slice(end));
      const intents = [
        [/\b(dispute|unrecognized|unauthorized)\b/i, "Card dispute"],
        [/\b(statement|statements)\b/i, "Statement request"],
        [/\b(apply|application)\b/i, "Card application"],
      ];
      const result = intents.find(([pattern]) => pattern.test(phrase));
      const entries = [
        ["Example intent", result ? result[1] : "Ask for clarification"],
      ];
      for (const match of matches)
        entries.push([match[1] ? "Product" : "Month", match[0]]);
      fields.replaceChildren();
      for (const [label, value] of entries) {
        const item = document.createElement("div");
        const key = document.createElement("dt");
        const detail = document.createElement("dd");
        key.textContent = label;
        detail.textContent = value;
        item.append(key, detail);
        fields.append(item);
      }
    }
    presets(controls, ["Statement", "Dispute", "Application"], (index) => {
      input.value = phrases[index];
      parse();
    }, initial);
    input.addEventListener("input", () => {
      for (const button of controls.children)
        button.setAttribute("aria-pressed", "false");
      parsed.textContent = "";
      fields.replaceChildren();
    });
    display.querySelector("form").addEventListener("submit", (event) => {
      event.preventDefault();
      parse();
    });
  }

  Object.assign((window.labScenes ||= {}), {
    sentiment,
    conversation,
    vision,
    entities,
  });
})();
