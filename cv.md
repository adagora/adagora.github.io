# Adrian Góra

AI / Software Engineer | LLM systems, RAG, agents & evals | TypeScript, Python

- Email: adrian.gora14@gmail.com · Phone: +48 694 983 705
- Portfolio: https://adagora.github.io/
- GitHub: https://github.com/adagora
- LinkedIn: https://www.linkedin.com/in/adrian-gora/
- Location: Poland · Remote or hybrid (Poland, EU, worldwide)
- Availability: Available now, no notice period
- Contract: B2B or employment contract
- Target roles: AI Engineer, Software Engineer

## Profile

Software engineer since 2020. At Wiśniowski I built internal AI tools, including a technical-PDF RAG assistant, Teams meeting reports, translation and route-analytics tools; earlier, fintech and full-stack TypeScript.

## Experience

### AI Engineer · Wiśniowski (Feb 2025 – Nov 2026)

Built internal AI tools for a Polish manufacturer of industrial doors, gates and fences.

- **RAG assistant:** Built two iterations of a technical-PDF RAG assistant: v1 in Python/RAGFlow on Linux with monitoring (Open WebUI, Langfuse, Kibana, Elastic Agent), and a new v2 built from scratch in TypeScript (Node.js, LanceDB, RBAC).
- **Microsoft Teams meeting pipeline:** Automated meeting capture in on-premises Exchange/Outlook via Microsoft Graph (webhooks and polling), converting recordings and transcripts into structured JSON reports with RBAC.
- **AI translation portal:** Built a glossary-checked data import where Gemini fills or proposes missing translations while enforcing company terminology.
- **Process-route analytics (prototype):** Built a prototype letting engineers query historical production traces and compare candidate routes; a deterministic Go core computes metrics while optional LLM modules explain findings.
- **Process-discovery interview agent:** Built a voice-and-text interview agent (supporting Excel and screenshot uploads) in Gemini managed agents that turns daily workflows into a knowledge wiki, automation specs and reusable agent instructions.
- **Tech:** TypeScript, Python, Node.js, RAG, LLMs, AI Agents, LanceDB, RAGFlow, Open WebUI, Langfuse, Kibana, Elastic Agent, OpenAI API, Gemini API, Microsoft Graph, Webhooks, RBAC, Linux, Go, Gherkin

### Software Engineer · Freelance (Aug 2023 – Jan 2025)

- Built AI prototypes (predictive models, document chat) to validate product ideas and shipped a web/mobile staking UI in TypeScript, React and ethers.js. 2nd place, LearnWeb3 AI Hackathon.
- **Tech:** TypeScript, React, Node.js, LLMs, RAG, Predictive ML, ethers.js

### Full-Stack Engineer (Contract) · Playdate App Limited (Jun 2023 – Aug 2023)

- Implemented mobile release version control to migrate users off outdated iOS/Android builds, fixed a critical Android onboarding bug and managed CI/CD on AWS Elastic Beanstalk (React Native, Django).
- **Tech:** React Native, Django, Python, AWS Elastic Beanstalk, CI/CD, iOS, Android

### Software Engineer · Ariable (Dec 2022 – Jun 2023)

- Delivered the frontend MVP of an NFT perpetual trading platform, built a real-time Node.js + PostgreSQL on-chain transaction watcher and reviewed Solidity contracts.
- **Tech:** Node.js, PostgreSQL, Solidity, Frontend, Web3

### Frontend Engineer · BlockchainWares Software (Dec 2020 – Dec 2022)

- Built balance, contacts and sanction-screening workflows for a regulated financial application (React, TypeScript, React Query), a Material-UI component library in Storybook and the Cypress E2E suite.
- **Tech:** TypeScript, React, React Query, Material-UI, Storybook, Cypress, E2E testing, Fintech

### Web Developer · Nervos Network (Dec 2021 – May 2022)

- Contributed to a DAO voting app and built a cross-chain bridge onboarding UI.
- **Tech:** Frontend UI, Web3, DAO, Cross-chain bridge

### Product Engineer · Varroc Lighting Systems, Kraków (Jun 2018 – Jul 2020)

- Designed front and rear lamp components in CATIA V5 from concept and feasibility to tooling requests, BOM and GD&T drawings with Czech R&D.

### CAD Designer · Auto Design, Bielsko-Biała (Sep 2017 – Feb 2018)

- Designed interior trim components for Audi and migrated parts from CATIA V5 to Siemens NX 11.

### Project Engineer · Alpha Technology (Jan 2017 – Aug 2017)

- Prepared technical inquiries for VW Group, contributed to D-FMEA and trained staff on plastics processing.

## Selected projects

### Wymiar: verified ISO drawings, FAI & CNC quoting

Turns a STEP model into an ISO drawing pack, AS9102 inspection sheet and deterministic CNC quote. Every printed dimension is measured twice from independent geometry data; mismatches block release.

- Dual-source dimension check: every number is verified independently against the STEP B-Rep; failing sheets cannot be released.
- Zero silent defaults: missing material, tolerance or finish is flagged in an explicit report alongside all PMI items.
- Deterministic byte-for-byte output with audit decisions signed back into STEP AP242.
- Exposes engine tools to AI agents over MCP while keeping sign-off strictly human-only.

Stack: Python, OpenCASCADE, Rust, WebAssembly, MCP, Gemini
Open live workbench: https://2-29-22-76.sslip.io/workbench?t=fT28m1qQiG5CpF970ylg6wg_YQvikR7Z

### Auditline (ai-audit): LLM security & audit proxy

Zero-dependency local proxy for OpenAI and Anthropic APIs. Scans text, images and PDFs for secrets and PII, redacts or blocks (HTTP 409) in ~0.6 ms p50, and writes a tamper-evident hash-chained log.

- Three enforcement modes (redact, no-go HTTP 409, advisory) across prompts, tool outputs, images (visual black-out) and PDFs.
- Fail-closed logging: torn logs, full disks or unreadable attachments stop calls before upstream dispatch.
- Hash-chained JSONL audit log with external anchor digests, virtual client keys (aia-) and optional reversible PII vault.
- Policy invariants checked with Bend proofs and TLA+ specs (AuditChain.tla, RequestLifecycle.tla).

Stack: TypeScript, Node.js, OpenAI / Anthropic, Bend, TLA+
Code: https://github.com/adagora/auditline

### IntentGauge: agent evals & regression evidence

Zero-dependency evaluation harness for AI agents: versioned case libraries, CI pass/fail gates, baseline regression diffs, 95% Wilson bounds and multi-reviewer human calibration (Cohen's κ).

- Withholds expected answers from the target system and writes structured report.json plus searchable report.html.
- Compares any run against a saved baseline to surface newly failing and recovered trials.
- Supports two-reviewer packets, Cohen's κ agreement, third-reviewer adjudication and judge calibration imports.

Stack: TypeScript, Node.js, Evals, CI gates
Code: https://github.com/adagora/IntentGauge

### Cairn: deterministic process-route analytics

Go analytics engine that pinpoints where jobs wait, loop or incur extra cost. Every claim carries its sample size and drill-down records; an agent-safe JSON CLI prevents invented numbers.

- Every metric reports sample size, comparison basis and quotability; marked findings can be re-verified on fresh data.
- CLI emits a single JSON envelope per call with quotable sentences, caveats and refused questions for safe agent use.
- Public demo runs on open UCI/BPI datasets while factory traces stay private; includes a VDA 5050 fleet-dispatch testbed.

Stack: Go, TypeScript, Preact, Gherkin, BPMN, VDA 5050
Live demo: https://manufacturing-tool.onrender.com/

### Deskhand: deterministic helpdesk agent

Helpdesk agent where refund math executes in verified Python + TLA+ code, never the model. Durable human approvals, replayable logs and a reviewer cockpit; routes via Auditline and evaluates in IntentGauge.

Stack: Python, TLA+, Temporal, Agents
Code: https://github.com/adagora/deskhand

### PDF-Insight: local-redaction PDF extraction

Runs browser-side PDF inspection, OCR and fail-closed secret redaction before Gemini extracts Zod-validated JSON with source-checked amounts, dates and prompt-injection alerts (298 tests).

- Original PDF bytes and metadata never leave the browser; incomplete inspection blocks the request fail-closed.
- Detects embedded prompt injections in untrusted PDFs and surfaces a warning in the results view.
- Every extracted amount and date is checked against source text; shared Zod schemas drive frontend, Worker and OpenAPI docs.

Stack: TypeScript, React, Cloudflare Workers, Gemini, Zod, Playwright
Code: https://github.com/adagora/PDF-Insight

### Private repositories (code shown on request)

- Takt: workflow-discovery interview studio: AI interview studio that talks with employees (text, voice, CSV/XLSX or screenshots) and generates structured process maps, automation specs and time-savings estimates (Polish demo UI). [TypeScript, AI agents, Voice & multimodal] (Live demo (PL): https://takt-view.ai.studio/)
- PDF wiki: Local-first knowledge base: drop in a PDF to build a cross-linked Markdown wiki with semantic search and Claude vision figure descriptions. [TypeScript, Claude, qmd]
- Robot arm control in the browser: Calibration and control of a LeRobot SO-ARM100 from laptop or phone: keyboard/gamepad input, e-stop and single-owner serial-port locking. [Python, LeRobot, WebSockets]
- HAR to API brief: Turns recorded browser traffic into a structured brief for rebuilding an API client: auth, endpoints, schemas and curl templates. [Python]
- Transport planner: Converts Excel orders into optimized truck loads, delivery routes and 3D loading plans. [Excel, 3D, Routing]
- Allegro selling skill: Agent skill for listing items on Allegro with mandatory human approval before publish. [Agent skills]

### Additional public projects

- [VisualRAG (PixelRAG MVP)](https://github.com/adagora/visualRAG): Indexes technical PDF pages as page-image vectors (Gemini Embedding 2 + local NumPy search) and answers via Gemini with source-page citations; earlier experiments benchmarked hybrid BM25 + RRF. (Python, Gemini Embedding 2, NumPy, PixelRAG)
- [CAD quoting engine for machined parts](https://github.com/adagora/cad-tools/tree/wycena/w1-foundation/skills/wycena): Quotes a machined part from its STEP file: OpenCASCADE computes geometry and physics-floored machining cost while an LLM reviews manufacturability risks. Web UI + 8 test modules. (Python, OpenCASCADE, build123d, trimesh, ezdxf)
- [AI decisions in Excel & translation consistency](https://github.com/adagora/jev-experiments): Excel formulas (=JUDGE, =PICK, =RATE) calling a structured decision API, paired with a glossary review app for translators. (TypeScript, Excel, Decision API)
- [EternalChat: hierarchical conversation memory](https://github.com/adagora/EternalChat): Zero-dependency Python terminal chat implementing UniiChat: append-only logs feed a summary tree with budgeted context views and zoom back to originals. (Python, Claude)
- [Multi-agent pricing playground](https://github.com/adagora/calc-price-agent): Four Bun workspaces on Vercel AI SDK: calculator agent, coding REPL with tool confirmations, eBay pricing pipeline and SSE streaming server. (TypeScript, Bun, Vercel AI SDK)
- [Streaming ML demo (hackathon 2nd place)](https://github.com/adagora/streamr-ml-demo): Live Binance trades over Streamr with ARIMA stream forecasts and charting. 2nd place at LearnWeb3 AI Hackathon. (Node.js, Streamr, ARIMA)
- [meat: reading diffs](https://github.com/adagora/diff-explain): Condenses large git diffs into a smaller reading diff focused on consequential changes (TypeScript CLI, migrated from Go). (TypeScript, Go)
- [Ralph loop for coding agents](https://github.com/adagora/loop-coding-agent): Plan-and-build prompt loop driven by AGENTS.md and specs for Claude Code, opencode and Kilo Code. (Shell)
- [Roaming RAG](https://github.com/adagora/experiment-with-roaming-RAG): Collapses long Markdown documents to headings so the model expands only relevant sections. (Python)
- [MiCA regulation Q&A](https://github.com/adagora/book-ai-chat): Semantic Q&A over the EU MiCA crypto-asset regulation using PostgresML (2024 project). (Node.js, PostgresML, OpenAI) Live demo: https://cryptoregulationtalk.onrender.com/
- [Say: browser speech-to-text](https://github.com/adagora/voice-to-text-research): Local browser transcription with Whisper on Transformers.js and a rich-text editor. (React, Transformers.js, Whisper)
- [Video frames analyzer](https://github.com/adagora/llm-video-extract-frames): Extracts video frames, analyzes them with Gemini, tracks API cost and skips duplicates. (TypeScript, Gemini)
- [Hand-tracking experiments](https://github.com/adagora/mediapipe-for-fun): Human-computer interaction prototypes built with MediaPipe. (Python, MediaPipe)
- [HSS heat treatment](https://github.com/adagora/HSS-heat-treatment): Steel quench simulation with a narrated Manim explainer. (Manim)
- [Eboombox](https://github.com/adagora/eboombox): Turns live Cardano blockchain transactions into sound. (Next.js, Cardano)

## Skills

- AI & LLM systems: RAG (hybrid search, embeddings, reranking, citations), Visual RAG, AI Agents & tool calling, MCP, Evaluation & regression gates, LLM-as-a-judge, Prompt engineering, Guardrails & prompt-injection defense, Structured extraction
- Models, APIs & vector stores: OpenAI, Anthropic (Claude), Google Gemini, Vercel AI SDK, LanceDB, RAGFlow, Open WebUI, Langfuse, Microsoft Graph
- Languages: TypeScript, Python, SQL, JavaScript, Go (working knowledge), Rust (working knowledge)
- Backend, frontend & DevOps: Node.js, Bun, Express, NestJS, FastAPI, PostgreSQL, Redis, REST APIs, Webhooks, RBAC, React, Next.js, React Native, Cloudflare Workers, AWS, Docker, Linux, Kibana, CI/CD (GitHub Actions), Playwright, Cypress, pytest
- Engineering, CAD & verification: CATIA V5, Siemens NX, GD&T, D-FMEA, OpenCASCADE / build123d, STEP & DXF, TLA+, Bend

## Education

- MSc Eng., Materials Engineering (surface engineering & heat treatment), Silesian University of Technology, Gliwice (2010–2016)
- Exchange, Forming technology (Umformtechnik), TU Bergakademie Freiberg, Germany (2014–2015)
- Exchange, Materials science, Universidad de Oviedo, Spain (2013)

## Languages

- Polish: Native
- English: Professional working (B2)
- German: Working knowledge (DSH-2 certified; currently B1)

## Certificates

- CATIA V5, advanced level, CADSOL Design Poland (2018)
- Generative AI Essentials for Software Developers

## Awards & publications

- 2nd place, LearnWeb3 AI Hackathon (2023)
- Co-author: Laser surface treatment technologies: laser ablation

---

I agree to the processing of my personal data provided in this document for the purpose of the recruitment process, in accordance with Regulation (EU) 2016/679 (GDPR).
