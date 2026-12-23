# Adrian Góra

AI / Software Engineer | systemy LLM, RAG, agenci i ewaluacje | TypeScript, Python

- Email: adrian.gora14@gmail.com · Telefon: +48 694 983 705
- Portfolio: https://adagora.github.io/
- GitHub: https://github.com/adagora
- LinkedIn: https://www.linkedin.com/in/adrian-gora/
- Lokalizacja: Polska · Zdalnie lub hybrydowo (Polska, UE, świat)
- Dostępność: Dostępny od zaraz, bez okresu wypowiedzenia
- Forma współpracy: B2B lub umowa o pracę
- Szukane role: AI Engineer, Software Engineer

## Profil

Inżynier oprogramowania od 2020. W Wiśniowski budowałem wewnętrzne narzędzia AI, w tym asystenta RAG nad dokumentacją PDF, raporty ze spotkań Teams, tłumaczenia i analitykę marszrut; wcześniej fintech i full-stack TypeScript.

## Doświadczenie

### AI Engineer · Wiśniowski (02.2025 – 11.2026)

Budowa wewnętrznych narzędzi AI dla polskiego producenta bram, drzwi i ogrodzeń.

- **Asystent RAG:** Zbudowałem dwie wersje asystenta RAG nad technicznymi PDF-ami: pierwszą w Pythonie/RAGFlow na Linuxie z monitoringiem (Open WebUI, Langfuse, Kibana, Elastic Agent) oraz nową od podstaw wersję v2 w TypeScript (Node.js, LanceDB, RBAC).
- **Pipeline spotkań Microsoft Teams:** Zautomatyzowałem obsługę spotkań w lokalnym Exchange/Outlook przez Microsoft Graph (webhooki i polling), tworząc ustrukturyzowane raporty JSON z nagrań i transkrypcji z kontrolą dostępu RBAC.
- **Portal tłumaczeń z AI:** Zbudowałem import danych, w którym Gemini uzupełnia lub proponuje brakujące tłumaczenia przy zachowaniu firmowego glosariusza.
- **Analityka marszrut (prototyp):** Zbudowałem prototyp, w którym technolodzy analizują historię produkcji i porównują marszruty; deterministyczny rdzeń w Go liczy statystyki, a moduły LLM wspierają wnioski.
- **Agent wywiadów procesowych:** Zbudowałem głosowo-tekstowego agenta wywiadów (z obsługą Excela i zrzutów ekranu) w Gemini managed agents, tworzącego wiki wiedzy, specyfikacje automatyzacji i instrukcje dla agentów.
- **Technologie:** TypeScript, Python, Node.js, RAG, LLMs, AI Agents, LanceDB, RAGFlow, Open WebUI, Langfuse, Kibana, Elastic Agent, OpenAI API, Gemini API, Microsoft Graph, Webhooks, RBAC, Linux, Go, Gherkin

### Software Engineer · Freelance (08.2023 – 01.2025)

- Budowałem prototypy AI (modele predykcyjne, czat nad dokumentami) oraz wdrożyłem interfejs aplikacji stakingowej web/mobile (TypeScript, React, ethers.js). 2. miejsce w LearnWeb3 AI Hackathon.
- **Technologie:** TypeScript, React, Node.js, LLMs, RAG, Predictive ML, ethers.js

### Full-Stack Engineer (kontrakt) · Playdate App Limited (06.2023 – 08.2023)

- Wdrożyłem wersjonowanie wydań mobilnych do migracji starszych klientów iOS/Android, naprawiłem krytyczny błąd onboardingu na Androidzie i prowadziłem CI/CD na AWS Elastic Beanstalk (React Native, Django).
- **Technologie:** React Native, Django, Python, AWS Elastic Beanstalk, CI/CD, iOS, Android

### Software Engineer · Ariable (12.2022 – 06.2023)

- Dostarczyłem MVP frontendu platformy kontraktów perpetual na NFT, zbudowałem watcher transakcji on-chain w czasie rzeczywistym (Node.js + PostgreSQL) i przeglądałem kontrakty Solidity.
- **Technologie:** Node.js, PostgreSQL, Solidity, Frontend, Web3

### Frontend Engineer · BlockchainWares Software (12.2020 – 12.2022)

- Budowałem moduły sald, kontaktów i screeningu sankcyjnego w regulowanej aplikacji finansowej (React, TypeScript, React Query), bibliotekę Material-UI w Storybooku oraz testy E2E w Cypress.
- **Technologie:** TypeScript, React, React Query, Material-UI, Storybook, Cypress, E2E testing, Fintech

### Web Developer · Nervos Network (12.2021 – 05.2022)

- Rozwijałem aplikację do głosowań DAO i zbudowałem interfejs mostu (bridge) dla nowych użytkowników sieci.
- **Technologie:** Frontend UI, Web3, DAO, Cross-chain bridge

### Product Engineer · Varroc Lighting Systems, Kraków (06.2018 – 07.2020)

- Projektowałem elementy lamp w CATIA V5: od koncepcji i wykonalności po zapytania narzędziowe, BOM i rysunki GD&T we współpracy z czeskim R&D.

### CAD Designer · Auto Design, Bielsko-Biała (09.2017 – 02.2018)

- Projektowałem elementy wnętrza dla Audi i migrowałem modele z CATIA V5 do Siemens NX 11.

### Project Engineer · Alpha Technology (01.2017 – 08.2017)

- Przygotowywałem zapytania techniczne dla Grupy VW, pracowałem w zespole D-FMEA i szkoliłem z przetwórstwa tworzyw.

## Wybrane projekty

### Wymiar: weryfikowane rysunki ISO, FAI i wycena CNC

Zamienia model STEP w pakiet rysunków ISO, arkusz kontroli AS9102 i deterministyczną wycenę CNC. Każdy wymiar jest mierzony dwukrotnie z różnych danych w pliku; rozbieżność blokuje wydanie.

Technologie: Python, OpenCASCADE, Rust, WebAssembly, MCP, Gemini
Otwórz workbench na żywo: https://2-29-22-76.sslip.io/workbench?t=fT28m1qQiG5CpF970ylg6wg_YQvikR7Z

### Auditline (ai-audit): proxy bezpieczeństwa i audytu LLM

Lokalne proxy bez zależności dla API OpenAI i Anthropic. Skanuje tekst, obrazy i PDF-y pod kątem sekretów i PII, maskuje lub blokuje (HTTP 409) w ~0,6 ms p50 i zapisuje dziennik z łańcuchem hashy.

Technologie: TypeScript, Node.js, OpenAI / Anthropic, Bend, TLA+
Kod: https://github.com/adagora/auditline

### IntentGauge: ewaluacje regresyjne agentów AI

Narzędzie ewaluacji agentów AI bez zależności: wersjonowane zestawy przypadków, bramki CI, diff regresji wobec baseline'u, przedziały Wilsona 95% i kalibracja ocen ludzkich (kappa Cohena).

Technologie: TypeScript, Node.js, Evals, CI gates
Kod: https://github.com/adagora/IntentGauge

### Cairn: deterministyczna analityka marszrut

Silnik analityczny w Go wskazujący, gdzie zlecenia czekają, krążą w pętli lub generują nadmiarowy koszt. Każda liczba podaje wielkość próby i otwiera rekordy źródłowe; CLI JSON chroni przed halucynacjami.

Technologie: Go, TypeScript, Preact, Gherkin, BPMN, VDA 5050
Demo na żywo: https://manufacturing-tool.onrender.com/

### Deskhand: deterministyczny agent helpdesku

Agent helpdesku, w którym wyliczenia zwrotów wykonuje weryfikowany kod Python + TLA+, nie LLM. Trwałe zatwierdzenia, odtwarzanie decyzji i kokpit recenzenta; zintegrowany z Auditline i IntentGauge.

Technologie: Python, TLA+, Temporal, Agents
Kod: https://github.com/adagora/deskhand

### PDF-Insight: ekstrakcja PDF z lokalnym maskowaniem

Przeprowadza lokalną inspekcję PDF, OCR i maskowanie sekretów (fail-closed) w przeglądarce przed ekstrakcją JSON przez Gemini ze wspólnymi schematami Zod, kontrolą źródeł i wykrywaniem prompt injection (298 testów).

Technologie: TypeScript, React, Cloudflare Workers, Gemini, Zod, Playwright
Kod: https://github.com/adagora/PDF-Insight

### Prywatne repozytoria (kod do pokazania na rozmowie)

- Takt: studio wywiadów procesowych: Studio wywiadów AI (tekst, głos, CSV/XLSX i zrzuty ekranu), które przekształca codzienne zadania pracowników w schematy procesów, specyfikacje automatyzacji i szacunki oszczędności czasu. [TypeScript, AI agents, Voice & multimodal] (Demo na żywo: https://takt-view.ai.studio/)
- PDF wiki: Lokalna baza wiedzy: wrzucasz PDF i dostajesz powiązane wiki w Markdown z wyszukiwaniem semantycznym oraz opisami rycin przez Claude Vision. [TypeScript, Claude, qmd]
- Sterowanie ramieniem robota z przeglądarki: Kalibracja i sterowanie ramieniem LeRobot SO-ARM100 z laptopa lub telefonu: klawiatura/gamepad, e-stop i wyłączność na port szeregowy. [Python, LeRobot, WebSockets]
- HAR → opis API: Zamienia nagrany ruch przeglądarki w opis do odtworzenia klienta API: autoryzacja, endpointy, schematy i szablony curl. [Python]
- Planowanie transportu: Zamienia zamówienia z Excela w zoptymalizowane załadunki, trasy i plany załadunku 3D. [Excel, 3D, Routing]
- Skill do sprzedaży na Allegro: Skill agenta do wystawiania ofert na Allegro z obowiązkowym zatwierdzeniem przez człowieka. [Agent skills]

### Dodatkowe projekty publiczne

- [VisualRAG (PixelRAG MVP)](https://github.com/adagora/visualRAG): Indeksuje strony technicznych PDF-ów jako obrazy (Gemini Embedding 2 + lokalny ranking NumPy) i odpowiada przez Gemini z cytowaniem stron; wcześniejsze eksperymenty porównywały hybrydowy BM25 + RRF. (Python, Gemini Embedding 2, NumPy, PixelRAG)
- [Wycena detali obrabianych z modelu CAD](https://github.com/adagora/cad-tools/tree/wycena/w1-foundation/skills/wycena): Wycenia detal obrabiany z pliku STEP: OpenCASCADE liczy geometrię i koszt obróbki, a LLM ocenia ryzyka technologiczne. Aplikacja web + 8 modułów testów. (Python, OpenCASCADE, build123d, trimesh, ezdxf)
- [Decyzje AI w Excelu i spójność tłumaczeń](https://github.com/adagora/jev-experiments): Formuły Excela (=JUDGE, =PICK, =RATE) wywołujące API decyzji AI oraz aplikacja do przeglądu glosariusza dla tłumaczy. (TypeScript, Excel, Decision API)
- [EternalChat: hierarchiczna pamięć rozmowy](https://github.com/adagora/EternalChat): Czat terminalowy w Pythonie bez zależności (projekt UniiChat): dziennik dopisywany zasila drzewo podsumowań z ograniczonym kontekstem i powrotem do oryginałów. (Python, Claude)
- [Wieloagentowy playground do wycen](https://github.com/adagora/calc-price-agent): Cztery workspace'y Bun na Vercel AI SDK: agent-kalkulator, REPL z potwierdzaniem narzędzi, pipeline wyceny eBay i serwer strumieniowy SSE. (TypeScript, Bun, Vercel AI SDK)
- [Demo ML na strumieniu (2. miejsce w hackathonie)](https://github.com/adagora/streamr-ml-demo): Transakcje Binance na żywo przez Streamr z prognozami ARIMA na wykresie. 2. miejsce w LearnWeb3 AI Hackathon. (Node.js, Streamr, ARIMA)
- [meat: diff do czytania](https://github.com/adagora/diff-explain): Skraca duże diffy kodu do najważniejszych zmian (CLI w TypeScript, zmigrowane z Go). (TypeScript, Go)
- [Pętla Ralph dla agentów kodujących](https://github.com/adagora/loop-coding-agent): Pętla planowania i budowania oparta na AGENTS.md i specyfikacjach dla Claude Code, opencode i Kilo Code. (Shell)
- [Roaming RAG](https://github.com/adagora/experiment-with-roaming-RAG): Zwija długie dokumenty Markdown do nagłówków, pozwalając modelowi rozwijać tylko potrzebne sekcje. (Python)
- [Q&A dla rozporządzenia MiCA](https://github.com/adagora/book-ai-chat): Wyszukiwanie semantyczne Q&A nad rozporządzeniem UE MiCA z użyciem PostgresML (projekt z 2024). (Node.js, PostgresML, OpenAI) Demo na żywo: https://cryptoregulationtalk.onrender.com/
- [Say: transkrypcja mowy w przeglądarce](https://github.com/adagora/voice-to-text-research): Lokalna transkrypcja notatek głosowych z Whisper na Transformers.js i edytorem tekstu. (React, Transformers.js, Whisper)
- [Analizator klatek wideo](https://github.com/adagora/llm-video-extract-frames): Wyodrębnia klatki z wideo, analizuje je przez Gemini, śledzi koszty i pomija duplikaty. (TypeScript, Gemini)
- [Eksperymenty ze śledzeniem dłoni](https://github.com/adagora/mediapipe-for-fun): Prototypy interakcji człowiek–komputer w MediaPipe. (Python, MediaPipe)
- [Obróbka cieplna stali HSS](https://github.com/adagora/HSS-heat-treatment): Symulacja hartowania stali z narracyjnym objaśnieniem w Manim. (Manim)
- [Eboombox](https://github.com/adagora/eboombox): Zamienia transakcje w sieci Cardano w dźwięk. (Next.js, Cardano)

## Umiejętności

- Systemy AI i LLM: RAG (wyszukiwanie hybrydowe, embeddingi, reranking, cytowania), Visual RAG, Agenci AI i wywołania narzędzi, MCP, Ewaluacje i bramki regresji, LLM-as-a-judge, Prompt engineering, Guardrails i ochrona przed prompt injection, Ekstrakcja ustrukturyzowana
- Modele, API i bazy wektorowe: OpenAI, Anthropic (Claude), Google Gemini, Vercel AI SDK, LanceDB, RAGFlow, Open WebUI, Langfuse, Microsoft Graph
- Języki programowania: TypeScript, Python, SQL, JavaScript, Go (znajomość praktyczna), Rust (znajomość praktyczna)
- Backend, frontend i DevOps: Node.js, Bun, Express, NestJS, FastAPI, PostgreSQL, Redis, REST APIs, Webhooks, RBAC, React, Next.js, React Native, Cloudflare Workers, AWS, Docker, Linux, Kibana, CI/CD (GitHub Actions), Playwright, Cypress, pytest
- Inżynieria, CAD i weryfikacja: CATIA V5, Siemens NX, GD&T, D-FMEA, OpenCASCADE / build123d, STEP i DXF, TLA+, Bend

## Wykształcenie

- mgr inż., Inżynieria Materiałowa (inżynieria powierzchni i obróbka cieplna), Politechnika Śląska, Gliwice (2010–2016)
- Wymiana, Technologia przeróbki plastycznej (Umformtechnik), TU Bergakademie Freiberg, Niemcy (2014–2015)
- Wymiana, Nauka o materiałach, Universidad de Oviedo, Hiszpania (2013)

## Języki

- polski: ojczysty
- angielski: B2 (swobodna praca zawodowa)
- niemiecki: B1 (certyfikat DSH-2)

## Certyfikaty

- CATIA V5, poziom zaawansowany, CADSOL Design Poland (2018)
- Generative AI Essentials for Software Developers

## Nagrody i publikacje

- 2. miejsce, LearnWeb3 AI Hackathon (2023)
- Współautor: Laser surface treatment technologies: laser ablation

---

Wyrażam zgodę na przetwarzanie moich danych osobowych zawartych w niniejszym dokumencie dla potrzeb niezbędnych do realizacji procesu rekrutacji, zgodnie z Rozporządzeniem Parlamentu Europejskiego i Rady (UE) 2016/679 z dnia 27 kwietnia 2016 r. (RODO).
