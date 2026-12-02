# Portfolio redesign: strategy, copy, and implementation

This proposal accompanies `proposed-index.html`. It uses the current `index.html` and `career.md` as its evidence. Supported means stated in those materials, not independently verified. The existing `portfolio-strategy.md` has been preserved and was not used as a source of career facts.

## 1. Strategic analysis

### Strongest positioning

**Applied AI systems engineer who builds applications, establishes how they operate, and teaches others to work with them.**

This is an editorial positioning statement, not a replacement for an official employment title. It gives your different roles a coherent identity without implying people-management responsibility or an executive title.

Your most compelling narrative is an expanding view of the system: **customer interaction → data infrastructure → model operations → agentic applications and shared learning**. At EastWest, you built beyond the chatbot interface into integrations and adoption. At Accenture, you tackled processing and infrastructure decisions. At GCash, you established operating practices around models. At JPMorganChase, you combine retrieval and analysis while building a technical community.

That progression makes the career feel cumulative. The tools change; your interest in how the whole system works persists.

### Facts directly supported by the materials

| Evidence | Source | How the proposal uses it |
|---|---|---|
| Current agentic AI engineering work combines a RAG agent and SQL/analysis agent using Google ADK; TALA Operational Excellence recognition within the first year | `career.md`, JPMorganChase section | Lead project and a concise recognition statement |
| TigerGraph exploration and AG-UI/CopilotKit work are in development | `career.md`, JPMorganChase section | Explicitly labeled “In development,” separate from completed contributions |
| Lead ML Operations Engineer; 70+ actively monitored models; operating procedures and an LLM framework | `career.md`, GCash section | Prominent evidence of operational scope, without implying you trained all those models |
| Sole early full-stack ESTA developer, backend integrations, acquisition experiments, intent routing, cost-driven migration to Wit.ai, and image screening | `career.md`, EastWest section | Reframes chatbot work as application ownership and engineering judgment |
| AWS EMR workload sizing and orchestration, plus a separate Azure pipeline proof of concept through UAT | `career.md`, Accenture section | Two distinct projects; no invented production rollout or savings figure |
| Ignite launched with 200+ active members; Spark lectures and Google Cloud certification reviews delivered | `career.md`, JPMorganChase and Accenture sections | Teaching and community get their own section and a visible metric |
| Agentic AI lecture and AWS reviews are planned in the notes | `career.md`, final paragraphs | Remain planned; relative wording such as “this week” is removed |
| UP Mindanao BS Computer Science, 2019; academic and arts recognition; student leadership, debate, dance, tech literacy | `career.md`, student section | Education and a specific, human story |
| Filipino NLP research used CNNs and distant supervision; homepage adds word2vec | Both source files | Research foundation, with local award-photo link |
| Bioinformatics internship studied integrin molecular dynamics; homepage names NAMD, VMD, Python, and R | Both source files | Secondary research project and existing molecular visualization |

### Reasonable interpretations

- **You see dependencies beyond the assigned interface.** ESTA required integration and acquisition; ML required operating procedures; agentic reporting combines documentation and structured data. This supports a systems-oriented brand.
- **You demonstrate technical leadership through ownership and enablement.** Writing frameworks, coordinating vendor issues, teaching colleagues, and launching Ignite are leadership signals. They do not establish direct-report counts, budget authority, or formal organizational leadership.
- **You make pragmatic engineering decisions.** Switching intent services on cost grounds and sizing EMR workloads show attention to tradeoffs. The portfolio should explain those decisions instead of listing logos.
- **You translate between technical work and operational needs.** Credit-team upload problems, customer adoption, model oversight, and reporting workflows show stakeholder awareness. We should not invent stakeholder satisfaction scores.
- **You turn learning into shared capability.** Certification reviews, bootcamps, and Ignite make this a recurring behavior, rather than a generic claim that you enjoy learning.
- **Your curiosity is concrete and intrinsic.** Continuing the language project after the course ended is more memorable than “passionate about technology.” The operating-systems anecdote explains how that curiosity developed.

### What the current page undersells

The homepage introduces you as “Chatbot Developer · NLP Enthusiast,” then organizes your work into Conversational AI, Bioinformatics, Sentiment Analysis, and Technologies tabs. That frames you around early projects and interests. A reader cannot see the subsequent cloud data work, operating responsibility, agentic systems, or teaching trajectory.

The existing portrait, simple contact paths, and tangible research assets are worth retaining. But project evidence is hidden behind tabs, and the technology presentation gives old and current tools similar weight. The source includes duplicate logo tracks and remote icon dependencies; those occupy attention without explaining your contribution.

### Remove, reduce, or rewrite

- Replace the “NLP Enthusiast” headline with an identity that reflects demonstrated scope.
- Move research below recent applied work. Preserve it as evidence of technical foundations and range.
- Replace broad “impact” language with actions, scope, status, and documented recognition. Do not equate a framework with proven compliance or reduced incidents.
- Correct the homepage’s “Presented at international biochemistry conferences” to a poster invitation. The notes establish an invitation, not attendance. They explicitly say you could not attend ICE 2019.
- Omit the remembered “12 hours to 12 minutes” figure. Even a broad speedup deserves benchmark context before becoming a headline.
- Omit the homepage’s “thousands of customers” from the new page until you can tie it to a period and source. Omit 74.7% research accuracy from the homepage until you can supply evaluation context; raw accuracy alone does not explain research quality.
- Describe Custom Vision as screening unsuitable images. Do not upgrade classification into verified fraud detection or identity authentication.
- Reduce the certification inventory to a disclosure below applied capabilities. Use “earned,” since the materials do not establish current validity. The exact new AWS credential label and badge URL should be checked before adding it to a credentials list.
- Leave burnout, private family circumstances, peer comparisons, and consulting frustrations out of recruitment copy. Their useful editorial lesson is the value of curiosity, ownership, and learning—not a need to publish every raw detail.
- Remove decorative motion, tool marquees, unused chat styling, and legacy tracking from the proposed file. The old viewport disables zoom; the proposal allows normal zoom.

### Audience priority

Optimize first for **hiring managers and technical leaders seeking senior applied-AI engineering with operational depth**, especially in financial services. The opening should communicate scope in seconds; projects should establish judgment in a few minutes.

Recruiters get role vocabulary, employers, progression, and visible evidence. Technical peers get decisions, technologies, and optional implementation detail. Executives get the problem and contribution without a wall of infrastructure names. Collaborators get real contact links and an authentic sense of how you learn and share.

### Suggestions for content to add later

These are future inputs, not claims included in the implementation:

1. Employment month/year ranges and the exact official title for the current role. Until then, the page uses the role stated in your notes and a sequence rather than a dated timeline.
2. A sanitized project case study with architecture, your contribution, alternatives considered, and a measured result. For agents, useful evidence could include evaluation method, retrieval quality, SQL safeguards, failure handling, latency, and user adoption. Do not claim these features until documented.
3. Evidence for the 70+ model scope and Ignite member count, with an as-of date; an approved TALA citation or public award reference.
4. ESTA outcomes: application completion, processing time, rejected uploads, or service adoption, each with baseline, time period, and attribution.
5. A current resume covering GCash and JPMorganChase, plus credential badge links. The existing PDF is preserved; the new page does not promote it as current without reviewing its contents.
6. Teaching materials, recordings, or participant feedback. The planned sessions can move to “delivered” once confirmed.
7. Public repositories or demos for personal experiments, with an explicit boundary between personal and employer work. No project-specific public code links were supplied for the enterprise projects.
8. Writing, only when an article exists. Strong potential topics: “What changes when a chatbot becomes a banking channel,” “What monitoring models taught me about building agents,” and “Turning certification study into a learning community.” These are proposed topics, not fabricated published work. An empty writing section would weaken the page.

## 2. Recommended website structure

| Section | Purpose and content |
|---|---|
| Hero | Establish applied AI systems positioning, identify you by name, show the existing portrait, and offer Work and Contact actions. |
| Evidence strip | Surface model-monitoring scope, community size, and award recognition without turning estimates into exaggerated metrics. |
| Selected work | Lead with agentic reporting, then GCash and ESTA; follow with two distinct Accenture projects. Each has a problem, contribution, outcome or delivery scope, tools, and real expandable detail. |
| Research foundations | Keep Filipino NLP and bioinformatics visible without letting student work define the entire career. Reuse existing media. |
| In development | Clearly separate GraphRAG and interactive reporting exploration from delivered results. |
| Career | Explain the cumulative progression across employers; omit unsupported dates. |
| Teaching and community | Show Ignite, delivered Spark bootcamps, and certification reviews; label future sessions as planned. |
| Technical practice | Group tools under applications, data, and operations. Keep credentials secondary. |
| About | Tell the Samal/university/curiosity story, then connect debate, dance, and student leadership to your wider identity. |
| Contact | Offer email, LinkedIn, and GitHub with explicit link labels. No unsupported availability or job-search claim. |

## 3. Design and UX recommendations implemented

The proposal uses warm paper, dark evergreen, and a restrained lime accent. Large serif headings bring personality; system sans-serif text keeps technical details readable without downloading fonts. The existing portrait makes the page personal immediately.

The hero is followed by evidence and recent work, not a skills inventory. A wide lead project gives current work priority; a simple conceptual diagram explains the two agent roles without pretending to show confidential architecture. Two-column project cards provide rhythm on desktop and collapse into a single readable column on mobile.

Every project summary is visible without interaction. Native expandable details add depth for technical readers and work without JavaScript. CTAs accurately describe their destinations: details open inline, research links open existing media, and social links point to the profiles in the original page. There are no fake “View code” buttons for internal systems.

Navigation is compact and wraps on small screens. A skip link, visible focus styles, semantic headings, responsive type, normal zoom, and reduced-motion support improve access. Links use text instead of remote logos. CSS is contained in the new HTML so the shared stylesheet and original page are unaffected.

Writing is intentionally omitted until there is a real article. A resume CTA is intentionally deferred until the PDF reflects the newly visible career. A local-only comparison does not need an invented public URL or newly generated social image; add canonical and social-preview metadata when choosing the final public page.

## 4. Suggested project card content

| Project title | Short description | Impact / contribution statement | Technologies used | Suggested CTA text |
|---|---|---|---|---|
| Agents for reporting and data analysis | Multi-agent reporting assistant combining documentation retrieval with SQL-based analysis. | Initiative earned a TALA Award for Operational Excellence within the first year at JPMorganChase. | Google ADK, RAG, SQL, multi-agent orchestration | Read the system approach |
| The practices behind 70+ monitored models | ML workflows, monitoring, platform administration, and operating procedures at GCash. | Actively monitored 70+ models and created an LLM Operational Framework. | Airflow, DataRobot, Alibaba Cloud, Looker, Metabase | Read the operational scope |
| ESTA: a chatbot with real banking work behind it | Banking conversations connected to applications, servicing, and backend processes. | Owned early full-stack development; extended workflows and addressed intent-routing cost and unsuitable image submissions. | Azure Bot Framework, Cosmos DB, SQL, Logic Apps, LUIS, Wit.ai, Custom Vision | Read the engineering decisions |
| Matching compute to the workload | Data-volume-based EMR cluster sizing and orchestration for a banking engagement. | Made workload sizing and transformation execution repeatable; no unsupported savings percentage. | AWS EMR, AWS Lambda, Apache Spark | Read the workload approach |
| A cloud foundation for enterprise data | Modernization of an on-premises communications-data pipeline. | Developed a proof of concept through development and UAT. | Kafka, Azure Data Lake, Databricks, Apache Spark, Power BI | Read the pipeline approach |
| Learning from Filipino tweets | CNN sentiment classification using word2vec and distant supervision. | Best Undergraduate Special Problem recognition; ICE 2019 poster invitation. | Python, CNN, word2vec, distant supervision | View the research award photo |
| Exploring protein dynamics | Modeling and molecular dynamics simulation of integrin heterodimers during IMBUE. | IUBMB Education Conference 2019 poster invitation. | NAMD, VMD, Python, R (listed in the existing homepage) | View the molecular visualization |

The first five CTAs open working inline disclosures. The research links point to `sp2.jpg` and `molecular.mp4`. Experimental TigerGraph/AG-UI/CopilotKit work appears in an “In development” aside, not as a completed project with invented impact.

## 5. Suggested tagline options

1. **Build the AI. Think through the system.** — implemented; connects application building with operational depth.
2. From useful models to useful systems.
3. Building AI—and the practices around it.
4. Data foundations. Thoughtful agents. Shared learning.
5. I build, operate, and teach applied AI.
6. Curious about the model. Responsible for the system.
7. From banking conversations to agentic systems.
8. Connecting data, AI, and the people who use them.
9. Build it. Understand it. Share what you learn.
10. Applied AI, with the whole system in mind.

## 6. Suggested short bio options

**Formal**

Aleimar P. Villabrille is an applied AI systems engineer with experience in conversational AI, cloud data engineering, and ML operations. His work spans EastWest Bank, Accenture, GCash, and agentic AI engineering at JPMorganChase Philippines. He has developed operational frameworks, delivered technical training, and launched a community of practice for data science, machine learning, and AI.

**Balanced**

I’m Aleimar, an engineer working across AI applications, data infrastructure, and model operations. I’ve built banking chatbots, established ML operating practices, and now build agentic reporting systems at JPMorganChase Philippines. I also teach, run learning sessions, and bring practitioners together—because understanding a system and helping others understand it are both part of the work.

**Personal / creative**

I entered university barely knowing how to program. By the time I built a small programming language for class, I was still working on it after the semester ended. That curiosity now takes me through banking chatbots, data pipelines, model operations, and AI agents. I’m Aleimar: an engineer from Samal who likes building things, asking how they work, and sharing the answer.

## 7. Implementation and local comparison

`proposed-index.html` is the complete implementation-ready HTML, including its CSS and major-section comments. It needs no build step, package installation, or JavaScript. It reuses `updated_pic.png`, `favicon.png`, `sp2.jpg`, and `molecular.mp4` from the repository. Keep the HTML beside those assets.

Open `index.html` and `proposed-index.html` in separate browser tabs, or run this command from the repository directory:

```sh
python3 -m http.server 4173 --bind 127.0.0.1
```

Then compare:

- Current: `http://127.0.0.1:4173/index.html`
- Proposed: `http://127.0.0.1:4173/proposed-index.html`

Use another port if 4173 is already occupied. The proposal's footer also links back to the original. The original homepage references a hosted stylesheet, so its appearance may depend on network access; the proposal's CSS is local and embedded.

The proposal is not published and does not replace `index.html`. Its `noindex, nofollow` metadata is for the comparison draft; remove it and the comparison footer link if you later adopt the page. No hosting configuration, dependencies, source assets, or existing documents are changed.

Validation completed: HTML nesting and closing tags, unique IDs, fragment destinations, local asset existence, and HTTP 200 responses for both homepages and all four reused assets. A SHA-256 comparison confirmed `index.html` is unchanged from the start of this task. Desktop/mobile browser visual testing and external social-link verification were not performed. The local preview started for this task uses port **4187**; the port 4173 command above is for starting your own preview later.

## 8. Suggested homepage content

The exact implemented copy follows, extracted from the new HTML so it stays consistent with the comparison page. Navigation and conceptual-diagram labels are included. Project-card tool lists and expanded detail text are part of the full copy.


Applied AI systems engineer · Philippines 

### Build the AI.  Think through  the system. 

I’m Aleimar. I build AI applications and the data pipelines, operating practices, and interfaces that make them useful. My work spans banking chatbots, ML operations, and now agentic reporting at JPMorganChase Philippines. 
Explore my work ↗ Let’s connect 
Aleimar P. Villabrille Building systems. Sharing what I learn. 
70+ models Actively monitored at GCash 200+ members In the Ignite community I launched TALA Award Operational Excellence · JPMorganChase 
01 / Selected work 

### From an interface  to an operating system. 

The most interesting work often sits around the model: connecting data, handling messy inputs, managing cost, and giving people a useful way to interact with it. 

JPMorganChase Philippines / Internal initiative 

#### Agents for reporting  and data analysis 

I built a multi-agent system that brings together retrieval over reporting guidance and SQL-based analysis. It connects questions about how to request a report with questions about the data itself. 

Recognition: This initiative earned me a TALA Award for Operational Excellence within my first year at the firm. 

- Google ADK 

- RAG 

- SQL 

- Multi-agent orchestration 

Read the system approach 

A coordinating system routes work to an agent for documentation retrieval or an agent for SQL and analysis. My contribution was building this agentic capability within the data analytics and reporting team. This is an overview of internal work; no public code or demo is available here. 

Conceptual system / simplified 
A question about reporting Multi-agent orchestration Documentation  Retrieve guidance Structured data  Query & analyze 
Two kinds of questions. One reporting experience. 

GCash / ML operations 

#### The practices behind  70+ monitored models 

As Lead ML Operations Engineer, I wrote ML operations policies and procedures, built prediction and monitoring workflows, and managed DataRobot users and model operations. 

Contribution: Actively monitored 70+ models and created an LLM Operational Framework covering deployment, testing, monitoring, usage, and ethics. 

- Airflow 

- DataRobot 

- Alibaba Cloud 

- Looker 

- Metabase 

Read the operational scope 

The work included data and score drift, access and infrastructure monitoring, Airflow DAGs for prediction and monitoring, and dashboards for model oversight. I was a point of contact for DataRobot issues and coordinated with its team. The model count describes my monitoring scope, not models I personally trained. 

EastWest Bank / Conversational AI 

#### ESTA: a chatbot with  real banking work behind it 

I was the sole full-stack developer behind ESTA’s early development, building credit-card application workflows and the integrations behind them. I also ran acquisition experiments to help customers discover the channel. 

Evolution: Expanded from applications into servicing and other lending workflows, with intent routing and image screening to address real user and credit-team needs. 

- Azure Bot Framework 

- Cosmos DB 

- SQL 

- Logic Apps 

- LUIS → Wit.ai 

- Custom Vision 

Read the engineering decisions 

I trained intent routing on actual user prompts, then moved from LUIS to Wit.ai to manage cost. I added image classification to screen unsuitable ID submissions. This was input screening, not a claim of identity verification or fraud detection. Backend automations connected the conversation to existing banking processes. 

Accenture / Cloud data engineering 

#### Matching compute  to the workload 

For a banking engagement, I studied AWS EMR cost and processing time, then built workload-based cluster sizing and orchestration using data-volume metadata. 

Contribution: Turned a recurring infrastructure decision into a repeatable process for selecting compute and running transformations. 

- AWS EMR 

- AWS Lambda 

- Apache Spark 

Read the workload approach 

I evaluated cluster size against workload volume, cost, and expected processing time. Lambda handled orchestration, with Spark used in the data workflow. No measured savings percentage is claimed here. 

Accenture / Proof of concept through UAT 

#### A cloud foundation  for enterprise data 

I worked on modernizing an on-premises communications-data pipeline using streaming ingestion, cloud storage, and Spark processing organized around a medallion architecture. 

Delivery: Developed the proof of concept through development and user acceptance testing, connecting ingestion and transformation to reporting. 

- Kafka 

- Azure Data Lake 

- Databricks 

- Apache Spark 

- Power BI 

Read the pipeline approach 

Kafka supported streaming ingestion, Azure Data Lake stored the data, and Databricks and Spark handled processing and cleaning before Power BI reporting. My work reached UAT before I left; I do not present it here as a production rollout. 

Research foundation / Filipino NLP 

#### Learning from Filipino tweets 

My undergraduate research combined a convolutional neural network, word2vec, and distant supervision for Filipino tweet sentiment analysis. It won Best Undergraduate Special Problem at UP Mindanao and received an ICE 2019 poster invitation. 
View the research award photo ↗ 
Research foundation / Bioinformatics 

#### Exploring protein dynamics 

As an IMBUE intern with DOST and the Philippine Genome Center, I worked on modeling and molecular dynamics simulations of integrin heterodimers. The research received an IUBMB Education Conference 2019 poster invitation. 
View the molecular visualization ↗ 
In development 

#### What I’m exploring now 

Agentic GraphRAG with TigerGraph to connect structured data, documentation, and code; and interactive reporting with AG-UI and CopilotKit. The question behind both: how can an agent work with a fuller picture of an information system? 

02 / Career trajectory 

### A wider view  of the system. 

Each role has added another layer to how I build: the customer interface, the data foundation, the operational discipline, and now the agents that connect them. 

- Now  Agentic AI Engineer 
#### JPMorganChase Philippines 

Building agentic reporting capabilities and developing a community of practice for data science, machine learning, and AI. 

- Operate  Lead ML Operations Engineer 
#### GCash 

Established operating procedures for ML, monitored models, and created a framework for LLM-enabled applications. 

- Connect  Senior Analyst · Application Development / Data Engineering 
#### Accenture 

Worked on cloud compute orchestration and data-pipeline modernization, then shared that learning through reviews and Spark bootcamps. 

- Build  Junior Officer → Assistant Manager 
#### EastWest Bank 

Built ESTA and its supporting automations, connecting customer conversations with banking workflows. 

03 / Teaching & community 

### Learn it deeply.  Make it teachable. 

Learning becomes more useful when other people can build on it. Alongside engineering, I create spaces to review, practice, and exchange ideas. 
200+ 
#### Members in Ignite 

I launched the Data Science, Machine Learning, and AI Community of Practice at JPMorganChase Philippines to connect practitioners and share knowledge. The community grew to more than 200 active members. 

#### Apache Spark bootcamps 

Delivered lectures as part of Accenture’s Databricks capability, helping colleagues build their understanding of Spark. 

#### Google Cloud certification reviews 

Conducted Cloud Digital Leader review sessions at Accenture, turning my own certification preparation into shared learning. 

#### Next topics 

Planned learning sessions include an introduction to agentic AI for Ignite and AWS AI certification reviews for my team. 

04 / Technical practice 

### Tools in context. 

My work crosses application development, data platforms, and model operations. These are the technologies behind the projects above. 

#### AI applications & agents 

Conversational workflows, retrieval, intent classification, image screening, and orchestration for reporting and analysis. 

Python · SQL · JavaScript · Google ADK · Azure Bot Framework · Custom Vision 

#### Data & orchestration 

Streaming ingestion, cloud storage, distributed processing, workload sizing, and scheduled prediction workflows. 

Apache Spark · Databricks · Kafka · Airflow · Azure Data Lake · AWS EMR · Lambda 

#### Operations & oversight 

Model monitoring, drift procedures, platform administration, operational dashboards, and LLM deployment guidance. 

DataRobot · Alibaba Cloud · Looker · Metabase · Power BI 

Selected credentials earned 

Microsoft Azure Data Engineer · Databricks Data Engineer Associate · Databricks Apache Spark Developer Associate · Databricks Generative AI Engineer Associate · Google Cloud Digital Leader. 

These credentials support the work; they are listed as earned qualifications rather than a claim of current certification status. 

05 / Beyond the job title 

### Curiosity came  before confidence. 

BS Computer Science · UP Mindanao, 2019  Honorific Awardee · College Dean’s Medal for Culture and Arts · Best Undergraduate Special Problem 

I grew up in Samal and entered university with little programming experience. Computer science became compelling when it began answering questions I could recognize: how can a phone play music and receive a message at the same time? Operating systems made those everyday experiences suddenly interesting. 

In a programming languages class, I built a small language. Then I kept working on it over the summer, after the grade was settled. I wanted to understand what else it could do. 

University also meant student council, debate, community tech literacy, and captaining a dance ensemble. Building, explaining, and bringing people together have been part of my life for longer than my job titles suggest. 

I still like the moment when a difficult idea becomes something you can build—or explain to someone else. 

06 / Get in touch 

### Have a system to build,  or an idea to think through? 

I’d enjoy a conversation about applied AI, agentic systems, model operations, or making technical ideas easier to learn. 
Email Aleimar ↗ LinkedIn ↗ GitHub ↗ 
