# Build plan: SAP-C03 multi-day study guide

Status (21 Dec 2026): SUPERSEDED by the 5-day version. Decisions from aviaws: 5 days of about 5 hours (up to 6), all topics, no labs, optional short videos, learn the concepts and not only the exam. The live structure is `src/days.json` (5 days, 84 sections, all 115 skills, about 5.5-6.5 h of study plus 1 h of breaks per day, a 12-question day exam per day). Authoring contract: `src/AUTHORING.md`. Build: `powershell -NoProfile -File .\src\build.ps1`; checks: `python src\tools\check_day.py dayN`, `python src\tools\timing.py dayN`, `src\tools\smoke.ps1 day-N.html`. All five days are built (22 Dec 2026): 84 sections, 396 mini-quiz questions (84 multiple response), 207 exam-pool questions, 407 flashcards, 657 AWS sources; every one of the 115 skills has at least 3 questions incl. 1 exam-pool question (src\tools\coverage.py). Final prep (22 Dec 2026): `mock.html` (75 questions in 180 minutes drawn by domain weight 19/19/11/11/15, half mock 38, domain drills, retry missed; test with `smoke.ps1 -page mock.html -runner mock_runner.js`) and `revision.html` (9 parts, about 3,200 words, 20 minutes; `-runner revision_runner.js`). The 21-day plan below is kept for reference.

- Template: `learn/database/postgres-vacuum` and the rules in `learn/README.md` (UI, timer, quizzes, [Optional] blocks, dark theme, verification).
- Content sources: your SAP-C02 tracker (`sapc02/index.html`, read only) and the research in `RESEARCH.md` and `research/`.
- Exam: SAP-C03, live since 17 Nov 2026. 75 questions in 180 minutes, pass 750 of 1,000, multiple choice and multiple response, five domains weighted 25 / 25 / 15 / 15 / 20.

---

## 1. What gets built

`learn/certs/sap-c03/`

| File | What it is |
|---|---|
| `index.html` | Hub: day plan with dates, progress per day and per exam domain, readiness, questions due for review, links to everything |
| `day-00.html` to `day-20.html` | One page per day, each built like the postgres guide (sections L100 to L400, animations, mini quizzes, timer with that day's own budget) |
| `exam.html` | Diagnostic, half mock, two full mocks (75 questions / 180 minutes) and a drill mode by domain or task |
| `cards.html` | Number flashcards, speed rounds (true/false, numbers, A vs B from your C02 blitz decks) and service cards |
| `revision.html` | 10-minute printable one-pager for the night before |
| `PLAN.md`, `RESEARCH.md`, `research/` | This plan, the research summary, 6 fact files (680 checked facts), blueprint index, C02 audit |
| `src/` | Parts plus `build.ps1` that builds every page |

Why one page per day instead of one file: the content is about 34 hours. In one file that is several MB, and the template's timer works per sitting (planned minutes + 30-minute break). A page per day keeps each file the size of the postgres guide and keeps the timer meaningful. I tested Edge headless: two local pages in different folders share localStorage, so the hub can read every day's progress. (Firefox keeps local files apart; Edge and Chrome are fine. Export/import covers the rest.)

## 2. Day plan

Default: Day 0, then 17 study days of about 2 hours, then 2 mock-exam days and an exam-eve day. Each study day has 4-6 sections; each section ends with a mini quiz; each day ends with a 15-minute day review (retry today's misses plus 4 exam-style questions on today's skills).

Order: foundations first (accounts, identity, networks), then the services built on them (security, storage, data, compute, events), then the layers that use all of it (GenAI, cost, migration, DR, automation). Within a day, sections go L200 to L400. No concept is used before it is taught; where an early day needs a later idea, it gets a short "First look" callout that links forward.

| Day | Theme | Sections (level, minutes) | Exam skills | Main animations and widgets | From C02 |
|---|---|---|---|---|---|
| 0 | Start here (80 min) | How the exam and this guide work (GO 10); Anatomy of an SAP question: qualifiers, elimination, multiple response, time plan (L100 20); Diagnostic, 20 questions (48) | all | Dissect a question: constraints light up, options drop out step by step | Exam-day tips |
| 1 | Multi-account foundations (125) | Accounts, Organizations, OUs, delegated admin (L100 15); SCPs end to end (L200 20); RCPs, declarative and other org policies (L300 20); Control Tower and account vending (L200 20); Sharing with RAM and VPC sharing (L300 15); Designing the organization (L400 20) | 2.3.1 2.3.3 2.3.4, first look 3.3.3 | SCPs flowing down an OU tree; SCP vs RCP: who gets blocked | d1-t1, d1-t5 |
| 2 | IAM and identity (125) | Policy evaluation logic (L200 20); Cross-account access, external ID, ABAC (L300 20); Workforce identity: Identity Center, SAML, OIDC, SCIM (L200 15); App and workload identity: Cognito, EKS Pod Identity, Roles Anywhere (L300 25); Data perimeters and external access checks (L400 30) | 2.1.1-2.1.5 | A request walking through every policy layer; perimeter builder: pick an access path, see which control stops it | d1-t2 |
| 3 | VPC design and multi-VPC (125) | VPC building blocks recap (L100 15); IP planning and segmentation with IPAM (L200 15); Connecting VPCs: peering, Transit Gateway, PrivateLink, VPC Lattice, Cloud WAN (L300 30); IPv6 and dual stack (L300 20); Inspection architectures (L400 30) | 1.4.1-1.4.4, 2.3.3 | Connectivity chooser; a packet through an inspection VPC (appliance mode on/off); IPv6-only client reaching IPv4 via DNS64/NAT64 | d1-t3, d1-t4 |
| 4 | Hybrid and global networking (125) | Direct Connect (L200 20); Resilient hybrid connectivity (L300 25); Hybrid DNS (L300 20); Global traffic routing (L300 20); Hybrid compute and data sync (L300 25) | 1.3.1 1.3.2 1.3.4 1.3.5 1.4.5 | Resiliency builder: locations, links, VPN backup, then fail a link; DNS queries in both directions through Resolver endpoints | d1-t3, d2-t1, d4-t2 |
| 5 | Encryption and security operations (125) | KMS in depth (L200 25); Certificates, TLS and HSMs (L300 15); Post-quantum cryptography (L300 15); Central logging and detection (L300 30); Automated compliance (L300 25) | 2.2.1-2.2.4 2.3.2 2.3.5 | Envelope encryption and cross-account decrypt; org trail to Security Lake and Security Hub; Config rule to auto-remediation | d3-t5, d1-t5 |
| 6 | Compliance and storage (120) | Data protection, sovereignty and residency (L300 25); Audit trails, evidence, threat modeling (L300 20); Vulnerability scanning and patching (L200 15); Storage by access pattern (L200 30); S3 at scale (L400 15) | 2.4.1-2.4.6 2.3.6 1.5.5 | Storage chooser; residency guardrails on a Region map | d1-t5, d3-t5, d2-t2 |
| 7 | Databases and caching (110) | Choosing a database (L200 30); Relational HA and Aurora Global Database (L300 25); NoSQL at global scale: DynamoDB, DSQL, MemoryDB (L300 25); Caching (L300 15) | 1.5.3 1.5.4 1.5.6 | Database chooser; Global Database switchover vs failover; global tables MREC vs MRSC; lazy loading vs write-through | d2-t3, d3-t2 |
| 8 | Analytics, data sharing, multi-tenancy (115) | Data lake and lakehouse (L200 25); Streaming and batch pipelines (L300 25); Sharing data across accounts and partners (L300 20); Multi-tenant SaaS isolation (L400 30) | 1.5.1 1.5.2 1.5.7 1.1.3 1.1.13 | Query path through catalog, Lake Formation and Iceberg; tenancy models side by side (isolation, cost, noisy neighbour) | d2-t4 (little) |
| 9 | Compute and containers (110) | Compute selection (L200 20); Container platforms and scaling (L300 25); Ingress patterns (L300 20); Service-to-service networking (L300 15); Container image supply chain (L300 15) | 1.1.6-1.1.10 1.1.2 | Scaling loop: HPA, pending pods, Karpenter, new node; image push, scan, sign, deploy gate | d2-t1, d4-t3 |
| 10 | Event-driven and serverless (120) | Messaging semantics (L200 25); Event routing across accounts and Regions (L300 15); Durable workflows: Step Functions and durable Lambda (L300 25); Stateless apps and real time (L300 15); Edge compute (L300 15); Integrating legacy systems (L300 10) | 1.1.1 1.1.2 1.1.4 1.1.5 1.1.11 1.1.12 1.3.3 | Messaging chooser; FIFO message groups and dedup; checkpoint and replay; WebSocket connection lifecycle | d2-t4, d2-t6, d3-t2 |
| 11 | Generative AI architecture (130) | Bedrock primer: APIs, tiers, quotas, cross-Region inference (L100 25); GenAI across many accounts (L300 20); RAG architectures (L300 30); Agents with AgentCore (L300 25); ML inference with SageMaker AI (L300 15) | 1.2.1-1.2.4 | Request path with tier and inference-profile routing; RAG ingest and retrieve step by step; agent call with inbound auth, tools, outbound OAuth, memory, policy | new |
| 12 | Responsible AI and AI operations (110) | Guardrails (L300 20); Securing agents: identity, policy, human approval (L300 20); AI audit trails and residency (L300 15); AI cost and chargeback (L300 20); Evaluating and monitoring AI (L300 20) | 2.5.1-2.5.3, AI parts of 2.3.2 2.4.3 3.1.4 3.2.5 3.3.4 5.2.4 5.3.5 | Guardrail checks on input and output; approval pause with a task token; AI cost calculator (tier, batch, caching, inference profile) | new |
| 13 | Cost optimization (130) | Purchase options (L200 25); Cost-aware design and rightsizing (L300 20); Data transfer and network cost (L300 25); Cost visibility and allocation (L300 20); Storage, database and observability cost (L300 25) | 3.1.1-3.1.3 3.2.1-3.2.4 3.3.1-3.3.5 3.4.1-3.4.5 | Purchase-mix optimizer on a usage curve; data-transfer path calculator (NAT, endpoints, TGW, peering); tags to cost categories to CUR | d3-t1 |
| 14 | Migration and modernization (115) | Strategy, assessment and waves (L200 25); Rehost and data migration (L300 25); Replatform and refactor (L300 20); Legacy and mainframe modernization (L300 15); Choosing tools under constraints (L400 15) | 4.1.1-4.1.6 | "Which R" and tool picker; MGN replication to cutover timeline; strangler fig in steps | d4-t1, d4-t2, d4-t3 |
| 15 | DR and business continuity (120) | DR strategies (L200 20); Multi-Region recovery tooling (L300 25); Containers across clusters and Regions (L300 15); Backup governance and ransomware protection (L300 20); Resilience engineering and chaos tests (L400 25) | 4.2.1-4.2.6 4.3.1-4.3.5 | DR picker (RTO/RPO sliders to strategy, cost, services); Region switch failover; protection layers; FIS run with stop condition | d2-t5 |
| 16 | IaC and CI/CD (115) | CloudFormation and CDK (L200 25); Policy as code (L300 20); Secrets in IaC (L300 10); Pipelines across accounts and Regions (L300 25); DevSecOps and deployment strategies (L300 20) | 5.1.1-5.1.4 5.2.1-5.2.3 5.2.5 | StackSets rollout across OUs; cross-account pipeline with artifact key and roles; rolling, blue/green, canary, linear with alarm rollback | d3-t4 |
| 17 | Observability and operations (115) | Metrics, logs and traces (L200 25); Multi-account observability (L300 15); Alerting, user experience and SLOs (L300 20); Operational automation (L300 20); Safe remediation and self-healing (L400 20) | 5.3.1-5.3.4 5.3.6 5.3.7 5.4.1-5.4.5 | Telemetry flow across accounts; SLO burn rate; circuit breaker, bulkhead and backoff under load | d3-t3, d3-t4 |
| 18 | Mock exam A (240) | 75 questions, 180 minutes, then 60 minutes of review | all | | |
| 19 | Weak areas and mock exam B (240) | 60 minutes on the weakest tasks (picked from Mock A), then Mock B | all | | |
| 20 | Exam eve (45) | Revision sheet, flashcards, one speed round | all | | |

Totals: 87 sections, about 2,035 minutes on study days 1-17 (34 hours, 2 hours a day on average), about 44 hours including Day 0, mocks and the eve. All 115 skills are assigned to a day; the build checks this.

Pace options (the hub turns these into dates from your start and exam dates):
- Relaxed: one day page per calendar day, 21 days.
- Standard: one on weekdays, two on weekend days (mock days stay one per day), about 17 days.
- Intensive: two per calendar day (mock days stay one per day), about 12 days.

The minutes are estimates for a careful reader and are calibrated on the pilot (Day 0 and Day 1) before the rest is written.

## 3. Section anatomy

Same parts as the postgres guide: one-sentence summary, concept with visuals, animation, callouts, misconceptions, likely questions, teach it back, mini quiz, [Optional] blocks, sources. Three changes for an exam guide:

- "Presenter notes" become "Exam lens": the words in a question stem that point to this topic, the usual distractors and the one detail that decides between the last two options. Built from your C02 exam scenarios and the 245 decision rules in the research.
- Each section shows the exam skills it covers (for example 2.3.4) and a one-line cost angle and security angle where they apply, because most SAP scenarios combine them.
- New chips: `C03 new` (added in C03), `Changed <date>` (value changed recently; both values shown), `Legacy` (closed to new customers; never the answer for a new design).

## 4. Questions

| Set | Size | Style | Used for |
|---|---|---|---|
| Mini quizzes | about 4 per section, ~350 | 40-90 words; about 1 multiple-response per section | End of each section; 80% = ready |
| Exam pool | ~225 | Full SAP length (100-180 words); about 1 in 5 multiple response | Mock A (75), Mock B (75), practice set (75) for the diagnostic, day reviews and drill mode |
| From C02 | ~144 of 165 reused, 14 rewritten, 7 reviewed | Given per-option explanations | Folded into the mini quizzes |

Rules for every question:
- An explanation under every option (`w`), as in the postgres guide. Multiple response is all-or-nothing, like the real exam.
- Tagged with domain, task and skill, so weak spots show per task after every quiz and mock.
- Right answers never rest on a Legacy service or on a value that changed near the exam launch. Legacy services appear only as distractors.
- No "all of the above" (options are shuffled). Distractors are the real near-misses from the research, not filler.

Mock A and Mock B follow the real split: 19 / 19 / 11 / 11 / 15 questions for D1-D5.

## 5. Engine changes

The README lists multiple response as needed. The multi-day format adds the rest.

1. Multiple response: `a` can be an array; the card says "Choose TWO" (or THREE) and waits for that many picks; scoring is all-or-nothing; then every option shows its explanation.
2. State across pages: one localStorage key `sapc03-guide-v1` with a branch per page; the hub reads them all. Export and import as a JSON file.
3. Question tags (`k`: skill ids) and a weak-skill report with links back to the sections.
4. Mock exam page: domain-weighted draw, 180-minute countdown, flag for review, review grid, auto-submit, resume after reload, results per domain and task, time per question.
5. Missed-question bank with spaced repetition across all days (ported from C02: 1, 3, 7, 14, 30 days); the hub shows how many are due today.
6. Calendar and pace on the hub: start date, exam date, pace, then days ahead or behind.
7. Build-time coverage check: every skill in at least one section and at least three questions; exam pool shares within 2 points of the domain weights.

The timer, progress bars, paused state, sticky headings, Mark as read, [Optional] switch, font steppers and themes work as they do now, per page.

## 6. Accuracy and freshness

- Facts come from the 680 checked rows in `research/` (official AWS docs, What's New and AWS blogs only). Each section's Sources list points to them.
- Recent changes are taught in three groups (details in `RESEARCH.md` section 3): exam-era current (taught as the answer), changed near or after launch (both values, a "Changed" chip, and no question hinges on them), and Legacy (one line, distractor only).
- Renamed services show both names, for example AWS Transform MGN (formerly Application Migration Service), Security Hub CSPM, Route 53 VPC Resolver, Amazon Application Recovery Controller, CloudWatch Logs Essentials class (formerly Infrequent Access).
- Before writing each day I re-check any fact dated after Oct 2026 and anything in the "Not verified" lists.
- Prices are us-east-1 list prices with the date read; where a pricing page did not load, the guide says "typical" or leaves the number out.

## 7. What happens to the C02 material

Details in `research/c02-audit.md`. In short:
- 62 of the 115 skills are covered well enough to reuse after fact updates, 33 thinly, 20 not at all (GenAI, policy as code, SLOs, multi-tenancy, post-quantum crypto, mainframes, multi-cluster DR, AI cost).
- Reused: topic bullets as raw material, the decision trees (connectivity, compute, database, DR, "Which R"), 79 of the 93 service cards with their ELI5 lines, the speed rounds after fixes, the exam-day tips, spaced repetition and the weighted mock exam.
- Fixed: about 15 out-of-date numbers and names (VPN tunnel bandwidth, S3 request rate, Lambda timeout, Aurora Global Database Regions, SCP quotas, Snowball, App Mesh, MGN rename, Migration Hub, Security Hub).
- The `sapc02/` folder is not changed.

## 8. Verification

Automated after every build (Python, plus headless Edge as in README section 8):
- ASCII only, no em or en dashes, no "slide N" text.
- Every question: `w.length === o.length`; multiple-response items have 5 or more options and 2 or more answers; ids and tags valid.
- Coverage matrix: 115 skills against sections and questions; exam pool domain shares.
- No right answer that names a Legacy service.
- Per page in Edge: no script errors, scripted quiz and exam runs (including multiple response), timer totals match the section minutes, no horizontal scrollbar at 876, 600 and 420 px, screenshots in both themes.
- Hub reads progress written by a day page (cross-page storage test).

## 9. Build phases (each ends with your review)

1. Pilot: engine changes, hub, Day 0, Day 1, and `exam.html` with the 20-question diagnostic. You check look, depth, reading time and question style; I adjust the template and the minutes.
2. Days 2-6: identity, networks, encryption, compliance, storage.
3. Days 7-12: data, compute, events, GenAI.
4. Days 13-17: cost, migration, DR, IaC, observability.
5. Exam pool, Mock A and B, cards page, revision sheet.
6. Full verification and fixes.

Size: roughly eight to ten times the postgres guide, so this runs over several sessions. Nothing is committed or published; the folder is not in git.

## 10. Decisions I need from you

1. Exam date and hours per day. Without them I default to the Relaxed pace with about 2 hours a day.
2. Question volume: ~350 mini-quiz questions plus a ~225 exam pool. Keep, or go lighter (for example 3 per section and 150 in the pool)?
3. Hands-on labs: add short optional labs for a sandbox account (low cost, for example Access Analyzer policy checks, a Step Functions approval step, ApplyGuardrail), or skip them?
4. Videos: add short verified AWS videos as [Optional] blocks, or skip them?
5. Depth where you already work every day (Bedrock, AgentCore, databases): full depth, or exam-focused only to save time?
6. One page per day (recommended above), or one single file?
