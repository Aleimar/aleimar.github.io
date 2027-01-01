(() => {
  const collections = {
    agents: ["agentic", "multiagent", "graphrag", "interactive"],
    research: ["research", "bio"],
    language: ["sentiment", "conversation", "vision", "entities"],
    systems: ["data", "mlops"],
  };
  const studies = {
    research: {
      name: "Word embeddings",
      title: "A map of Filipino words",
      context: "Research · UP Mindanao",
      description:
        "My undergraduate research used word vectors to represent Filipino tweets. Explore words from the original scatter plot and see which ones land close together in two dimensions.",
      tools: "word2vec · Filipino NLP · Python",
    },
    bio: {
      name: "Bioinformatics",
      title: "Proteins in motion",
      context: "Bioinformatics · Philippine Genome Center",
      description:
        "During my IMBUE internship, I modeled integrin heterodimers and studied their molecular dynamics. These clips come from that work.",
      tools: "NAMD · VMD · Python · R",
    },
    sentiment: {
      name: "Neural sentiment analysis",
      title: "How a phrase changes the signal",
      context: "Neural networks · UP Mindanao",
      description:
        "I used convolutional neural networks and distant supervision to classify sentiment in Filipino tweets. Switch the sample sentence to see a simplified view of the patterns a filter can pick up.",
      tools: "CNN · word2vec · Distant supervision",
      link: ["Research award photo", "sp2.jpg"],
    },
    conversation: {
      name: "Conversational AI",
      title: "A conversation with a next step",
      context: "Conversational banking · EastWest Bank",
      description:
        "I built the early ESTA chatbot and the integrations behind its banking workflows. Try a sample request to see how a conversation can move from a customer’s words to a specific task.",
      tools: "Azure Bot Framework · Cosmos DB · Logic Apps",
    },
    vision: {
      name: "Image classification",
      title: "Which uploads are usable?",
      context: "Computer vision · EastWest Bank",
      description:
        "When unsuitable uploads reached the credit team, I trained an Azure Custom Vision classifier to screen images. Try the illustrated samples to see how a workflow can request a clearer document.",
      tools: "Azure Custom Vision · Image classification",
    },
    entities: {
      name: "Intents & entities",
      title: "From words to a banking task",
      context: "Language understanding · EastWest Bank",
      description:
        "I trained intent routing for ESTA with Azure LUIS, then moved it to Wit.ai. Try a request in this local example to see the intended action and the details an entity parser can extract.",
      tools: "Wit.ai · Azure LUIS · Intent classification",
    },
    data: {
      name: "Data engineering",
      title: "Size the Spark workload",
      context: "Data engineering · Accenture",
      description:
        "I used workload metadata to size EMR clusters and orchestrate Spark jobs. Change the workload in this scheduling example to explore how partitions and workers affect execution.",
      tools: "Apache Spark · AWS EMR · AWS Lambda",
    },
    mlops: {
      name: "ML operations",
      title: "Watch the scores shift",
      context: "Model operations · GCash",
      description:
        "I actively monitored more than 70 models, built prediction and monitoring workflows, and wrote ML operating procedures. Compare two sample score distributions to see what drift looks like.",
      tools: "Airflow · DataRobot · Looker · Metabase",
    },
    agentic: {
      name: "Agentic AI",
      title: "Let the question choose the tool",
      context: "Agentic AI · JPMorganChase",
      description:
        "My reporting agents use different tools for documents and data. Choose a question, step through the decision, then disconnect the tool to see how missing evidence changes the answer.",
      tools: "Google ADK · Tool calling · Retrieval",
    },
    multiagent: {
      name: "Multi-agent systems",
      title: "Meet the reporting team",
      context: "Multi-agent systems · JPMorganChase",
      description:
        "I built a reporting workflow with a retrieval agent and a SQL agent. Run the sample brief in parallel and in sequence to see when the orchestrator agent has enough evidence to write its answer.",
      tools: "Google ADK · RAG · SQL",
    },
    graphrag: {
      name: "GraphRAG",
      title: "Trace an answer to its sources",
      context: "Graph retrieval · In exploration",
      description:
        "I’m exploring how TigerGraph can connect documentation, tables, and code. Pick a question to watch the retrieval path unfold, or select a source to read the evidence yourself.",
      tools: "TigerGraph · GraphRAG · Data lineage",
    },
    interactive: {
      name: "Interactive agents",
      title: "A dashboard that takes direction",
      context: "Interactive agents · In development",
      description:
        "I’m building reporting interfaces with AG-UI and CopilotKit. In this local demo, try “Show revenue share for East and West,” then select a region to inspect the numbers behind it.",
      tools: "AG-UI · CopilotKit · Agent-generated UI",
      link: [
        "Agentic UI tutorial",
        "https://aleimar.github.io/AI402ZAgenticUI/",
      ],
    },
  };

  const shell = document.querySelector(".experiment");
  const menu = shell.querySelector(".experiment-menu");
  const groups = [...document.querySelectorAll("[data-group]")];
  const preview = document.querySelector("#quick-study");
  const gallery = document.querySelector("#gallery");
  let currentGroup, currentStudy, dispose;
  const lastSelected = {};

  function mountStudy(container, id, sample) {
    const info = studies[id];
    const story = container.querySelector(".experiment-story");
    const source = story.querySelector(".study-source");
    story.querySelector(".eyebrow").textContent = info.context;
    story.querySelector("h2, h3").textContent = info.title;
    story.querySelector(".study-description").textContent = info.description;
    story.querySelector(".study-tools").textContent = info.tools;
    source.hidden = !info.link;
    if (info.link) {
      source.textContent = info.link[0];
      source.href = info.link[1];
    }
    const host = container.querySelector(".scene-host");
    host.replaceChildren();
    return window.labScenes[id](host, sample);
  }

  function selectStudy(id) {
    if (id === currentStudy) return;
    if (dispose) dispose();
    const group = Object.keys(collections).find((key) =>
      collections[key].includes(id),
    );
    if (group !== currentGroup) {
      menu.replaceChildren(
        ...collections[group].map((key) => {
          const item = document.createElement("button");
          item.type = "button";
          item.dataset.study = key;
          item.textContent = studies[key].name;
          return item;
        }),
      );
      currentGroup = group;
    }
    currentStudy = id;
    lastSelected[group] = id;
    groups.forEach((button) =>
      button.setAttribute(
        "aria-pressed",
        String(button.dataset.group === group),
      ),
    );
    [...menu.children].forEach((button) =>
      button.setAttribute("aria-pressed", String(button.dataset.study === id)),
    );
    shell.hidden = false;
    dispose = mountStudy(shell, id);
  }
  function openStudy(key) {
    if (currentStudy === key) return;
    selectStudy(key);
    history.pushState(null, "", "#study-" + key);
  }
  function fromLocation() {
    const fragment = location.hash.slice(1);
    const key = fragment.startsWith("study-") ? fragment.slice(6) : "";
    if (Object.hasOwn(studies, key)) {
      selectStudy(key);
      shell.scrollIntoView({ block: "start", behavior: "instant" });
    } else if (!currentStudy || fragment === "lab" || !fragment)
      selectStudy("agentic");
  }
  groups.forEach((button) =>
    button.addEventListener("click", () => {
      const group = button.dataset.group;
      openStudy(lastSelected[group] || collections[group][0]);
      if (matchMedia("(max-width: 720px)").matches)
        shell.scrollIntoView({ block: "start" });
    }),
  );
  menu.addEventListener("click", (e) => {
    const button = e.target.closest("[data-study]");
    if (button) openStudy(button.dataset.study);
  });

  // Feature demos are independent of the full lab. Closing a demo leaves
  // both the reader's position and their chosen experiment intact.
  if (preview.showModal) {
    for (const link of document.querySelectorAll('.feature a[href^="#study-"]')) {
      link.setAttribute("aria-haspopup", "dialog");
      link.addEventListener("click", (event) => {
        if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey)
          return;
        event.preventDefault();
        const key = link.hash.slice("#study-".length);
        const sample = link.closest(".feature").dataset.sample;
        preview.showModal();
        const release = mountStudy(preview, key, sample === undefined ? undefined : Number(sample));
        preview.scrollTop = 0;
        preview.addEventListener("close", () => {
          release?.();
          preview.querySelector(".scene-host").replaceChildren();
        }, { once: true });
      });
    }
    const openGallery = document.querySelector(".gallery-open");
    openGallery.hidden = false;
    openGallery.addEventListener("click", () => gallery.showModal());
    for (const dialog of [preview, gallery]) {
      dialog.addEventListener("click", (event) => {
        if (event.target !== dialog) return;
        const r = dialog.getBoundingClientRect();
        if (event.clientX < r.left || event.clientX > r.right ||
            event.clientY < r.top || event.clientY > r.bottom)
          dialog.close();
      });
    }
  }
  document.querySelector(".figure-label").addEventListener("click", (event) => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey)
      return;
    event.preventDefault();
    gallery.close();
    const key = event.currentTarget.hash.slice("#study-".length);
    openStudy(key);
    shell.scrollIntoView({ block: "start" });
  });
  window.addEventListener("hashchange", fromLocation);
  fromLocation();
})();
