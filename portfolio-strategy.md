# Portfolio Strategy for AL Villabrille

This document is the strategic rationale and content inventory behind `proposed-index.html`. It treats `career.md` and the current `index.html` as the source material. “Supported” below means stated in those materials; it does not mean independently verified.

## Executive recommendation

Position AL as an **applied AI systems engineer and technical leader who makes emerging AI usable in regulated enterprises**.

The distinctive story is not “data professional with many tools.” It is:

> **I build the systems around AI: the data, orchestration, interfaces, monitoring, governance, and communities that turn promising models into useful capabilities.**

The career arc repeatedly expands the system boundary:

1. Conversational interface and backend automation at EastWest Bank
2. Cloud-scale data and orchestration at Accenture
3. Model operations and LLM governance at GCash
4. Agentic systems and technical community building at JPMorganChase Philippines

The recurring behavior is equally important: **enter an emerging area, learn it deeply, build its operational layer, then teach others**.

## Priority audience

Optimize primarily for senior applied-AI, data-platform, and analytics leaders in regulated organizations. They need to see ownership, technical judgment, risk awareness, adoption, and organizational leverage.

The page should also serve:

- Recruiters, who need a fast role, trajectory, metric, and resume scan
- Technical peers, who need architecture, tooling, and implementation context
- Collaborators and executives, who need clear problems, decisions, and outcomes without internal detail

## Strategic analysis

### Facts directly supported by the materials

- AL currently describes his work as Agentic AI Engineering at JPMorganChase Philippines; the existing homepage also uses the formal title Quant Analytics Associate.
- He built a multi-agent reporting system that combines retrieval over report guidance and internal documentation with SQL-based data analysis, using Google ADK and internal technology.
- The initiative was associated with a TALA Award for Operational Excellence within his first year.
- He is exploring TigerGraph-based GraphRAG and developing AG-UI/CopilotKit reporting experiences. These are current exploration or development, not presented as finished production outcomes.
- At GCash, he served as Lead ML Operations Engineer, wrote ML operations policies and procedures, built Airflow workflows and monitoring dashboards, supported DataRobot operations, actively monitored at least 70 models, and created an LLM Operational Framework.
- At Accenture, he designed workload-based EMR sizing/orchestration and later helped modernize a data pipeline with Kafka, Azure Data Lake, Databricks, Spark, medallion architecture, and Power BI. The notes support “hours to minutes,” not the uncertain exact ratio.
- At EastWest Bank, he was the sole full-stack developer in the early ESTA chapter, also handled acquisition experiments, and expanded the system from credit-card applications into servicing and other workflows.
- He moved intent routing from LUIS to Wit.ai because of cost and built Custom Vision screening for unusable ID uploads.
- He estimates more than 20 EastWest automation initiatives and progressed from Junior Officer to Assistant Manager.
- He launched the Ignite Data Science, Machine Learning, and AI Community of Practice with more than 200 active members.
- He led Google Cloud certification reviews and Apache Spark bootcamp lectures.
- He graduated from UP Mindanao in 2019 with a BS Computer Science, an Honorific Award, the College Dean’s Medal for Culture and Arts, and Best Undergraduate Special Problem recognition.
- His Filipino tweet sentiment research and later DOST/Philippine Genome Center bioinformatics work both received conference poster invitations.
- He came from public schools in Samal, entered university with little prior programming exposure, and continued a programming-language project after the class ended because he wanted to learn more.

### Reasonable interpretations

These are brand conclusions drawn from repeated evidence, not literal job titles or employer claims.

- **Zero-to-one builder:** AL repeatedly establishes capabilities that did not previously exist: a banking chatbot, ML operating procedures, an LLM framework, an agentic reporting system, and a technical community.
- **Production-minded systems thinker:** His work covers interfaces, integrations, orchestration, monitoring, governance, cost, and adoption rather than isolated modeling.
- **Product-aware engineer:** He has used real user language for routing, responded directly to credit-team upload problems, monitored acquisition experiments, and designed agents around reporting workflows.
- **Cost-conscious pragmatist:** The LUIS-to-Wit.ai decision and EMR sizing work show attention to operating economics.
- **Cross-functional translator:** He has worked across engineering, marketing, customer service, credit operations, data platforms, model governance, analytics, and internal learning.
- **Learning multiplier:** Certifications and project learning repeatedly become reviews, bootcamps, lectures, and communities.
- **Resilient, intrinsically curious learner:** The path from minimal programming exposure to award-winning CS research, plus learning beyond course requirements, supports this reading.
- **Credible in regulated financial AI:** EastWest, BBVA, GCash, and JPMorganChase create a consistent financial-services context.

### Suggestions to add later

- Exact role dates and a verified public chronology
- Public links for awards, conference invitations, and credential badges
- Approved, sanitized architecture diagrams or case studies
- Adoption, latency, quality, reliability, cost, or cycle-time metrics
- Team size and collaboration scope for projects described as pioneering or sole-developer work
- Clear production, UAT, proof-of-concept, and exploration labels for every case study
- Workshop dates, attendance, slides, recordings, and learner outcomes
- Open-source examples, technical writing, or reproducible demos
- One or two current interests outside work if AL wants more personality on the page
- A dedicated 1200 x 630 social-sharing image and optimized responsive portrait assets

## Gaps in the current homepage

### Under-emphasized

- The current page communicates production discipline but not the broader **build, operate, govern, teach** pattern.
- EastWest is the clearest end-to-end ownership story and is missing.
- Accenture demonstrates cost-aware data-platform engineering and is missing.
- The JPMorganChase case is too abstract; the supported multi-agent pattern, award, Google ADK, and current GraphRAG/generative-UI direction are more distinctive.
- Teaching and the 200+ member community are absent even though they materially change the leadership signal.
- The personal origin and research-to-production continuity are compressed into a generic research card.
- Stakeholder judgment and cost decisions are more memorable than a generic toolkit list and should appear inside the work stories.

### Reduce, remove, or rewrite

- Keep “AI systems with production instincts” as an optional tagline, but make AL’s name and current identity the H1.
- Replace the non-numeric “AI Ops” proof item with the supported 200+ community metric.
- Tie 20+ specifically to the EastWest automation chapter instead of implying a portfolio-wide count.
- Correct “Best Research” to the supported award wording.
- Do not lead with certifications. Keep a selective, collapsible list below the work.
- Remove or verify tools such as MCP, OpenAI, Hugging Face, and “secure webchat” if they cannot be connected to a public case.
- Do not publish the uncertain exact pipeline speedup.
- Describe the Custom Vision work as **invalid or unusable upload screening**, not fraud detection.
- Omit raw-note material about peer resentment, burnout, organizational frustration, and a failed course from the homepage. Those details could support a thoughtful essay later, but distract from the portfolio’s job.

## Recommended website structure

### 1. Hero

**Purpose:** Establish identity, category, and value within seconds.

**Content:** Name as H1; “Agentic AI Engineer / Quant Analytics Associate”; one differentiated statement about building systems around AI; current employer/context; CTAs to selected work, resume, and contact. Use the real portrait as full-bleed media rather than placing the primary experience in a profile card.

### 2. Evidence strip

**Purpose:** Give recruiters and executives immediate proof.

**Content:** 20+ EastWest banking automations; 70+ models actively monitored; 200+ community members; TALA operational-excellence recognition within the first year.

### 3. Professional identity / About

**Purpose:** Explain the through-line rather than restating a resume.

**Content:** Build, operate, govern, and teach. Add one restrained personal paragraph about Samal, public-school education, arriving at UP without prior programming classes, and learning beyond requirements.

### 4. Selected systems

**Purpose:** Prove judgment through concrete work.

**Content:** Four major case studies: agentic reporting and knowledge assistance; production ML/LLM operations; ESTA conversational banking; cloud data platform modernization. Each should show context, response, impact, technology, and one decision that reveals judgment.

### 5. Career progression

**Purpose:** Make the expanding scope obvious.

**Content:** Interface and automation -> data platforms -> AI operations and governance -> agentic systems and organizational capability. Keep role labels easy to scan.

### 6. Teaching and community

**Purpose:** Elevate leadership and communication from a footnote to a differentiator.

**Content:** Ignite community, Spark bootcamps, Google Cloud certification reviews, and planned team learning. Use real workshop imagery only after employer/privacy review.

### 7. Research roots

**Purpose:** Show that experimentation predates the current AI cycle.

**Content:** Filipino NLP, bioinformatics, research awards, and conference invitations. Connect research curiosity to current systems thinking.

### 8. Technical stack and credentials

**Purpose:** Support project evidence without becoming a logo wall.

**Content:** Group tools by system layer: agent systems, data/orchestration, ML operations, cloud/analytics. Put credentials in a secondary disclosure.

### 9. Writing / reflections

**Purpose:** Eventually demonstrate how AL thinks.

**Content:** Do not add an empty section now. Add it when there are two or three substantive pieces, such as operating agentic AI, moving from dashboards to interactive reporting, or lessons from building an internal community.

### 10. Contact

**Purpose:** Give different audiences a clear next action.

**Content:** Email, LinkedIn, GitHub, and resume. Use a specific invitation around agentic systems, production AI, data platforms, or technical community building.

## Design and UX recommendations

- Use an editorial systems aesthetic: strong typography, ruled bands, restrained diagrams, and real evidence. Avoid a generic circuit-board motif.
- Keep the palette multi-hued and functional: near-black for authority, off-white and white for reading, teal for system signals, and coral for calls to action.
- Use AL’s portrait as the first-viewport visual and the name as the H1.
- Leave a visible hint of the evidence strip below the hero on common desktop and mobile viewports.
- Reserve cards for discrete projects. Use full-width bands, timelines, and ruled lists elsewhere.
- Present architecture through small, sanitized system maps instead of decorative illustrations.
- Use expandable project details so the first scan stays concise while technical readers can inspect decisions.
- Build a real mobile navigation menu; the current four-link nav can clip at narrow widths.
- Keep type sizes fixed by breakpoint rather than scaling continuously with viewport width.
- Maintain 44px minimum interactive targets, visible keyboard focus, semantic headings, a skip link, and reduced-motion support.
- Add JSON-LD, canonical metadata, accurate social metadata, descriptive image alt text, and `aria` state for the mobile menu.
- Treat the Ignite photo as publication-sensitive because it includes an internal screen and audience members. Obtain employer/privacy clearance or use an approved crop before publishing.

## Suggested homepage content

### Hero

**Eyebrow:** Agentic AI / Production Systems / Financial Services

**Name:** Aleimar “AL” Villabrille

**Tagline:** I build the systems around AI.

**Supporting copy:** From banking chatbots and cloud data platforms to ML/LLM operations and multi-agent systems, I turn emerging capabilities into tools that teams can run, govern, and trust.

**Role:** Agentic AI Engineer / Quant Analytics Associate, JPMorganChase Philippines

**Calls to action:** Explore systems / View resume

### Evidence strip

- **20+** banking automation initiatives during the EastWest chapter
- **70+** production ML models actively monitored at GCash
- **200+** members in an AI community launched at JPMorganChase Philippines
- **TALA** Operational Excellence recognition within the first year

### Professional identity

**Heading:** The model is only one part of the system.

Most AI work becomes difficult after the prototype: integrations, cost, controls, drift, review paths, adoption, and the people responsible for keeping it useful. My work spans that entire path.

I began with full-stack conversational banking, moved through distributed data engineering, built operating practices for production ML and LLM systems, and now develop agentic experiences for enterprise analytics and reporting.

The durable thread is ownership. I learn the domain, build the missing layer, observe how people use it, and turn what works into a system or practice others can carry forward.

**Build:** Turn unfamiliar problems into working systems.

**Operate:** Treat production discipline as part of the product.

**Enable:** Make technical learning travel.

### Personal through-line

**Heading:** I learned computer science by closing the gap.

I grew up in a small barangay in Samal and arrived at UP Mindanao without the programming background many classmates already had. Computer science clicked through operating systems and programming languages. After one class ended, I kept extending the language I had built through the summer simply because I wanted to understand it better. That habit still defines my work: learn deeply, build beyond the assignment, and share what becomes useful.

### Selected systems

**Heading:** Work that moved beyond the demo.

Different generations of applied AI, one operating pattern: understand the real workflow, build the missing layer, and make the result useful inside an organization.

Use the four project cases in the next section as the complete card copy.

### Career progression

**Heading:** Each chapter widened the system boundary.

Interface, data, operations, agents, and organizational capability: the breadth is one coherent progression rather than a collection of unrelated tools.

- **JPMorganChase Philippines — Build + lead:** Multi-agent knowledge and analytics workflows, current GraphRAG and interactive-reporting development, operational-excellence recognition, and the Ignite AI community.
- **GCash — Operate + govern:** MLOps policies, model monitoring, Airflow orchestration, DataRobot operations, operational dashboards, and an LLM Operational Framework.
- **Accenture — Scale + teach:** AWS workload orchestration, Azure data-platform modernization, Apache Spark bootcamps, cloud certification reviews, and cross-platform credentials.
- **EastWest Bank — Build from zero:** Full-stack conversational banking, backend automation, intent and vision capabilities, acquisition experiments, and expansion into a broader service channel.
- **UP Mindanao + Philippine Genome Center — Learn through inquiry:** Filipino-language NLP, molecular simulation, academic recognition, and the experimentation habits that still shape the work.

### Working principles

**Heading:** Useful AI is a system, not a model demo.

The workflow, data, controls, interfaces, economics, and people around a model determine whether it earns trust.

- Start with the work, not the novelty.
- Design for reviewability.
- Treat operations as part of the product.
- Share what you learn.

### Teaching and community

**Heading:** Teaching is part of the engineering loop.

I do not treat certifications as shelf items. Teaching is how I test what I know, make it clearer, and turn individual learning into shared capability.

Feature the 200+ member Ignite Community of Practice, Apache Spark bootcamp lectures, Google Cloud certification reviews, and planned team learning around advanced AI and agentic systems.

### Research roots

**Heading:** Before production AI, there was experimentation.

My early work crossed language and biology: Filipino sentiment modeling at UP Mindanao, then molecular modeling and dynamics through the DOST and Philippine Genome Center’s IMBUE program.

Feature Best Undergraduate Special Problem recognition, the ICE 2019 invitation, the IUBMB Education Conference invitation, the Honorific Award, and the College Dean’s Medal for Culture and Arts.

### Contact

**Heading:** Bring me the AI problems that do not end at the model.

I am most interested in work where emerging AI must meet real data, real controls, and teams who need to trust what the system does.

**Calls to action:** Email AL / LinkedIn / GitHub / Resume

## Suggested project card content

### Agentic reporting and knowledge assistance

**Short description:** A multi-agent system that combines retrieval over report guidance and internal documentation with SQL-based analysis.

**Impact:** Associated with a TALA Award for Operational Excellence within AL’s first year at the firm.

**Technologies:** Google ADK, multi-agent orchestration, RAG, SQL, internal platforms.

**CTA:** Read the system story

### Production ML and LLM operations

**Short description:** Policies, workflows, dashboards, and governance for deploying and monitoring supervised, unsupervised, and generative AI systems.

**Impact:** Active operational oversight of at least 70 models and creation of an LLM Operational Framework.

**Technologies:** Airflow, DataRobot, Looker, Metabase, MLOps, LLMOps.

**CTA:** See the operating model

### ESTA conversational banking channel

**Short description:** A full-stack chatbot and automation layer that grew from credit-card applications into broader banking service workflows.

**Impact:** More than 20 automation initiatives across the EastWest chapter, plus progression from Junior Officer to Assistant Manager.

**Technologies:** Azure Bot Framework, Cosmos DB, SQL, Logic Apps, LUIS, Wit.ai, Custom Vision.

**CTA:** Follow the build decisions

### Cloud data platform modernization

**Short description:** Cost-aware AWS workload orchestration and an Azure streaming/lakehouse modernization for enterprise data processing.

**Impact:** Workload-based sizing on AWS; Azure proof of concept reduced processing from hours to minutes and reached development/UAT.

**Technologies:** AWS EMR, Lambda, Apache Spark, Kafka, Azure Data Lake, Databricks, Power BI.

**CTA:** Explore the data architecture

## Suggested tagline options

1. I build the systems around AI.
2. From promising model to trusted operation.
3. Agentic AI, built for enterprise reality.
4. Build it. Operate it. Teach it forward.
5. Applied AI with an operating model behind it.
6. I turn emerging AI into working systems.
7. AI systems that survive contact with the enterprise.
8. Beyond the model: data, orchestration, governance, adoption.
9. Building intelligent systems people can actually run.
10. Where agentic AI meets production discipline.

## Suggested short bio options

### Formal

Aleimar “AL” Villabrille is an applied AI systems engineer with experience building agentic applications, cloud data platforms, and production ML operating models in financial services. His work spans multi-agent orchestration, retrieval, data engineering, model monitoring, governance, and technical capability building.

### Balanced

I build the systems around AI: the workflows, data, orchestration, monitoring, and operating practices that make advanced models useful in real organizations. My path has moved from conversational banking and cloud data engineering to MLOps, LLM governance, and agentic systems, with teaching and community building running through every chapter.

### Personal / creative

I arrived at UP Mindanao from Samal with little programming experience and kept extending my first programming-language project after class simply because I wanted to understand it. That pattern stayed: learn the unfamiliar, build the useful system around it, then share what worked. Today that means agentic AI, production discipline, and communities that help technical knowledge travel.

## Publication checks before replacing the live homepage

- Confirm that employer names, internal project descriptions, tool names, the TALA reference, and model/community counts are approved for public use.
- Verify the formal current title and whether “Agentic AI Engineer / Quant Analytics Associate” is the preferred public phrasing.
- Verify exact credential names and link to public badges.
- Confirm that the resume file selected for the CTA is the intended public version.
- Do not publish `Ignite.JPG` without employer and participant/privacy review.
