# Authoring guide for SAP-C03 day sections

Read this whole file before writing a section. It is the contract between section authors and the build.

## 0. Lessons from Day 1 (read first)

- Day 1 is finished: `src/day1/*` are the best examples of the expected depth, structure, animations and question quality. Read two of them (for example `02_d1s02*` and `14_d1s14*`) before writing.
- Length: Day 1 sections ran about 20-30% over plan. Keep the **core** (everything outside `data-opt` blocks) to about 75-85 words per planned minute; push extra depth into `data-opt` blocks.
- Do not hard-code purple (`#6b4cff`) or gradients; use `var(--accent)` and the tile colours in section 6. No thick coloured left borders. No emoji.
- Tables: avoid `td.nw` except for short codes; long first columns must be allowed to wrap.
- Acronyms get tooltips automatically from `src/common/glossary.js`. Do NOT edit that file; list any new acronyms you used that a reader may not know (full form + one-line definition) in your final summary, and the editor adds them.
- Day 1 already taught (do not re-teach, refer back with "Day 1, <section name>"): Organizations, OUs, SCPs, RCPs, declarative and tag policies, Control Tower, RAM and VPC sharing, IAM policy evaluation, cross-account roles, external ID, ABAC, Identity Center/SAML/OIDC/SCIM, Cognito, EKS Pod Identity, IAM Roles Anywhere, data perimeters (aws:PrincipalOrgID, aws:ResourceOrgID, VPC endpoint policies, Access Analyzer, Verified Access), VPC basics (subnets, route tables, IGW, NAT gateway, SG vs NACL, gateway and interface endpoints, Flow Logs), IPAM, peering, Transit Gateway (route tables, segmentation, appliance mode), PrivateLink, VPC Lattice intro, Cloud WAN, IPv6, inspection (Network Firewall, GWLB, WAF, Shield).

- Day 2 is finished too (`src/day2/*`, same quality bar). It taught: Direct Connect (VIFs, DX gateway, MACsec), resilient hybrid connectivity (DX resiliency models, Site-to-Site VPN, BGP path selection, BFD), hybrid DNS (Resolver endpoints, rules, Profiles, split horizon), global routing (Route 53 policies and health checks, Global Accelerator, CloudFront basics), CloudFront Functions and Lambda@Edge, Outposts / Local Zones / EKS Hybrid Nodes / ECS Anywhere, DataSync / Storage Gateway / Transfer Family / Data Transfer Terminal, KMS in depth (envelope encryption, key policies, grants, multi-Region keys, custom key stores), ACM / Private CA / TLS policies / CloudHSM, post-quantum crypto, CloudTrail / Config / Security Lake / Security Hub and CSPM / GuardDuty, Config rules and conformance packs and SSM remediation, data residency and sovereignty, Artifact and threat modeling (STRIDE), Inspector and Patch Manager, EBS / EFS / FSx / S3 storage classes, S3 performance and replication. Refer back as "Day 2, <section name>".
- Day 3 is finished (`src/day3/*`). It taught: compute selection (EC2, Lambda incl. 30-min timeout and Managed Instances, Fargate, ECS, EKS), ECS/EKS scaling (HPA, Karpenter, Application Auto Scaling, Lambda concurrency), ingress (ALB, NLB, Load Balancer Controller, API Gateway REST/HTTP/WebSocket), VPC Lattice and ECS Service Connect, ECR (lifecycle, scanning, signing), messaging (SQS std/FIFO, SNS, EventBridge, Kinesis, idempotency, ESM options), cross-account/Region event routing, Step Functions Standard/Express and durable Lambda and sagas, stateless apps and WebSocket APIs, Amazon MQ and legacy integration, database selection, RDS Multi-AZ / read replicas / RDS Proxy / Aurora / Aurora Global Database / Blue/Green, DynamoDB modelling and global tables (MREC/MRSC), DSQL, caching (DAX, ElastiCache), lakehouse (Glue Catalog, Lake Formation, Iceberg, S3 Tables), MSK/EMR/Glue/Redshift/AppFlow pipelines, Clean Rooms and data sharing, multi-tenant SaaS isolation. Refer back as "Day 3, <section name>".
- **Write only your own files** (`src/dayN/NN_<id>.html`, `NN_<id>_data.js`, `NN_<id>_anim.js`). Never create, overwrite or rename any other file anywhere (a Day 2 writer once overwrote a tool page in the guide folder). Scratch files go in `%TEMP%` and are deleted afterwards.

## 1. Who reads this and what they want

- An AWS Solutions Architect studying for SAP-C03 (AWS Certified Solutions Architect - Professional, live since 17 Nov 2026) in 5 days of about 5.5 hours.
- **The goal is to understand the concepts deeply, not only to pass.** Explain how and why things work, then how the exam tests them.
- He is a careful, slow reader. Use plain, direct sentences, one idea per sentence, bold the key words. Explain basics (L100) before internals and trade-offs (L300-L400).
- He already knows a lot of AWS; he will skim what he knows. So keep the core tight and put extra depth in [Optional] blocks.

## 2. Files you write (per section)

For section id `d1s07` at position 07 in the day (two-digit order = the number in the id):

| File | Content |
|---|---|
| `src/day1/07_d1s07.html` | The `<section>` HTML (skeleton below) |
| `src/day1/07_d1s07_data.js` | Quiz, exam, flashcard and source data (format below) |
| `src/day1/07_d1s07_anim.js` | The animations and widgets for this section |

Write only your own files. Never edit `src/common/*`, `days.json` or other sections' files.

Validate before you finish (both must pass):
```
python src/tools/check_day.py day1 d1s07 d1s08
```
(run from `c:\AVI\Dev\Xtras\learn\certs\sap-c03`; list your section ids). It also runs `node --check` on your JS.

## 3. Hard rules

1. **ASCII only** in every file. Plain hyphen `-`, never em or en dashes, no smart quotes, no unicode arrows or symbols typed as characters. In HTML use entities if needed (`&rarr;` is allowed inside diagrams and animation captions only, `&times;`, `&le;`, `&ge;`, `&middot;`, `&#10003;`). In quiz strings (plain text) write words instead ("to", "at most").
2. **Facts only from primary sources.** Use the verified fact files in `research/` (facts-a ... facts-f, blueprint.md, RESEARCH.md). If you need a fact that is not there, check it on docs.aws.amazon.com, aws.amazon.com (What's New, product, pricing pages) or aws.amazon.com/blogs, and add the URL to SOURCES. Never use third-party sites as a source. Do not invent numbers. If a number is uncertain, leave it out.
3. **Freshness rules** (see RESEARCH.md section 3):
   - Value changed near or after the exam launch (for example Lambda timeout 15 -> 30 min on 19 Nov 2026, S3 GET 5,500 -> 11,000 per prefix on 20 Nov 2026, SCP quotas 5 -> 10 per node and 5,120 -> 10,240 characters on 15 May 2026): give both values with `<span class="chip chg">Changed May 2026</span>`. Quiz and exam questions must not hinge on these values.
   - Service closed to new customers or ended: one line, `<span class="chip leg">Legacy</span>`, never a correct answer for a new design (only a distractor).
   - Added in SAP-C03 compared to C02: mark with `<span class="chip new">C03 new</span>` the first time it appears.
   - Renamed services: give both names once, for example "AWS Transform MGN (formerly AWS Application Migration Service)".
4. **Never use a concept before it is introduced.** Check the day plan in section 8: if your section needs an idea taught later (later today or a later day), add a short `<div class="callout first">` "First look" box (2-5 lines) where it first matters, and say where it is covered in full ("Day 3, Service-to-service networking").
5. No "slide" wording. No "all of the above / none of the above" (options are shuffled).
6. No external assets: no images, fonts, scripts or CDNs. Diagrams are inline SVG or HTML/CSS.
7. Dark and light themes must both work: use CSS variables for colours of text and backgrounds (section 6).
8. Keep it scannable: short paragraphs (max 4 lines), lists, tables, comparison cards, diagrams.

## 4. Section skeleton (parts in this order)

```html
<!-- ================= D1S07 IAM POLICY EVALUATION ================= -->
<section class="sec" id="d1s07" data-title="IAM policy evaluation logic" data-lv="l200">
  <div class="sec-h"><span class="lv l200">L200</span><h2>IAM policy evaluation logic: how AWS decides allow or deny</h2><span class="meta">20 min</span></div>
  <p class="tldr"><b>In one sentence:</b> ...</p>

  <h3>Why it matters</h3>
  <p>One short paragraph: the real-world problem this solves and where it shows up in exam scenarios.</p>

  <h3>...concept headings...</h3>
  ... explanation building from basics to depth, with visuals ...
  <div class="anim" id="a-d1s07-eval"></div>

  <div data-opt="Deep dive: how the request context is built">  ... optional depth ... </div>

  <div class="callout tip"><b class="h">Design tip</b> ...</div>
  <div class="callout mis"><b class="h">Misconceptions</b><ul><li>...</li></ul></div>
  <div class="callout lens"><b class="h">Exam lens</b><ul>
    <li><b>Stem words:</b> phrases in a question that point here, and what they usually mean.</li>
    <li><b>Usual distractors:</b> the near-miss answers and why they fail.</li>
    <li><b>Deciding detail:</b> the one fact that separates the last two options.</li>
  </ul></div>
  <details class="qa" open><summary>Questions an architect would ask</summary><div class="in"><dl>
    <dt>Question?</dt><dd>Answer.</dd>
  </dl></div></details>
  <div class="yt" data-id="YOUTUBE_ID" data-title="Video title" data-why="Why watch it" data-min="12" data-src="AWS Events"></div>
  <div class="teach"><p class="tq">Teach it back: explain ... in 60 seconds.</p><textarea placeholder="Type or say your 60-second answer..."></textarea>
    <div><button class="btn sm">Show model answer</button></div><div class="model" hidden>Model answer ...</div></div>
  <div class="quiz" data-q="d1s07"></div>
</section>
```

Required: `sec-h` (level badge matching days.json, full title, minutes), `tldr`, "Why it matters", the concept part with at least one visual and one `.anim`, `callout mis`, `callout lens`, `details.qa` with 3-5 questions, teach-back, `.quiz`. Video is optional (rules in section 7). The engine adds the "Exam skills" chips, timer chip, progress bar and Mark-as-read button itself.

Level badges: `<span class="lv l100">L100</span>`, `l200`, `l300`, `l400`.

### Length
Core reading (everything outside `[data-opt]` blocks) at about 60 words per planned minute: a 20-minute section has about 1,000-1,300 core words plus its animation and quiz. Optional blocks can add 200-600 words each; mark everything beyond the exam's need as optional with `data-opt="Title"` (the engine wraps it in a skippable [Optional] block and estimates its minutes).

### Building blocks you can use (CSS already exists)
- `<div class="tw"><table class="t">...</table></div>` - tables (`<th>` header row; `td.nw` no-wrap).
- `<div class="cmp"><div><h4>Option A</h4><ul><li>...</li></ul></div><div>...</div></div>` - side-by-side comparison cards.
- `<div class="two"><div>...</div><div>...</div></div>` - two columns.
- `<div class="vgrid"><div class="vcard"><div class="vpic"><svg viewBox="0 0 150 96">...</svg></div><div><h4>Term</h4><p>2-3 lines</p></div></div>...</div>` - vocabulary cards: one small picture per definition (classes inside the svg: `bx` box, `m` muted text, `w` white text).
- `<div class="arch"><svg viewBox="0 0 900 360">...</svg><div class="cap2">Caption</div></div>` - architecture diagram (AWS style: white canvas, service tiles, numbered steps). Inside: `class="bx"` boxes, `class="ln"` lines, `text`, `text.m` muted, `text.w` white text on coloured tiles. Arrow heads: `marker-end="url(#va)"`.
- `<div class="kv"><b>Key</b><span>Value</span>...</div>` - label/value list.
- Callouts: `callout tip` (design tip), `callout aws` (AWS-specific detail), `callout first` (First look), `callout mis`, `callout lens`.
- Chips: `<span class="chip new">C03 new</span>`, `<span class="chip chg">Changed Nov 2026</span>`, `<span class="chip leg">Legacy</span>`, `<span class="chip aws">AWS</span>`, `<span class="chip v">2025-12</span>` (date or version).
- `<pre><code>...</code></pre>` for policy JSON and CLI (escape `<`, `>`, `&`). Keep JSON policies short and correct.
- `<div class="legend"><span><i style="background:#ED7100"></i>Compute</span>...</div>` - legend for diagrams.

## 5. Data file format (`NN_<id>_data.js`)

Plain JavaScript, no `var` declarations of these names (they exist already), no HTML inside quiz strings.

```js
Object.assign(QUIZ, {
  d1s07: [
    {q:'Question text (plain text).',
     o:['Option 0','Option 1','Option 2','Option 3'],
     a:2,                                   // index of the right option
     w:['Why 0 is wrong ...','Why 1 is wrong ...','Why 2 is right ...','Why 3 is wrong ...'],
     e:'Optional one-line takeaway.',
     k:['2.1.3']},                          // exam skill ids (from days.json for this section)
    {q:'... Which TWO ...? (multiple response)',
     o:['A','B','C','D','E'],
     a:[1,4],                               // array = multiple response; 5+ options
     w:['...','...','...','...','...'],
     k:['2.1.3']}
  ]
});
EXAM.push(
  {s:'d1s07', k:['2.1.3'], q:'A 90-170 word scenario in the real exam style ...', o:[...4 options...], a:1, w:[...4...]},
  {s:'d1s07', k:['2.1.3'], q:'... Which combination of steps will meet these requirements? (Choose TWO.)', o:[...5...], a:[0,3], w:[...5...]}
);
FLASH.push(
  {f:'Front: a short question or term', b:'Back: the answer with the number and one line of context'}
);
SOURCES.push(
  {s:'d1s07', t:'Policy evaluation logic - IAM User Guide', u:'https://docs.aws.amazon.com/IAM/latest/UserGuide/reference_policies_evaluation-logic.html'}
);
```

### Mini quiz (QUIZ) rules
- 4 questions for a 10-15 minute section, 5 for 20 minutes or more. At least one is multiple response ("Choose TWO", 5 options, `a` is an array of 2).
- Mix: a concept check, a "what happens if" question, a design choice question, and one scenario in the exam style. Stems 25-90 words.
- `w` is the heart of the learning: for every option say concretely why it is right or wrong (1-3 sentences, 20-60 words). Do not just say "incorrect".
- Distractors must be plausible near-misses (the real confusions), not silly.
- Spread the right answer position (the engine shuffles, but write the right one in varied positions anyway).

### Exam pool (EXAM) rules
- 2 per section (3 for 25-minute sections). Real SAP-C03 style: a company scenario of 90-170 words with constraints (scale, accounts, compliance, cost, time, "least operational overhead"), ending with "Which solution will meet these requirements?" or "...MOST cost-effectively?" or "(Choose TWO.)".
- 4 options for single answer; 5 options and `a` of 2 for multiple response. About 1 in 4 of your exam questions is multiple response.
- Options are complete designs of similar length; wrong ones each break one stated requirement. `w` explains which requirement each wrong option breaks.

### FLASH: 3-5 per section. Numbers, limits, defaults, names, "X vs Y" one-liners. Only verified facts.
### SOURCES: 3-8 per section, AWS primary URLs you actually relied on (doc pages, What's New, blogs).

## 6. Colours (dark and light themes)

- Text and backgrounds: `var(--ink)`, `var(--muted)`, `var(--card)`, `var(--soft)`, `var(--soft2)`, `var(--chipbg)`, `var(--line)`, `var(--line2)`.
- Soft tints for states: `var(--tint-g)` (good), `var(--tint-y)` (warning), `var(--tint-r)` (bad), `var(--tint-p)` (highlight), `var(--tint-o)`; strong: `var(--ok)`, `var(--bad)`, `var(--warn)`, `var(--accent)` (#6b4cff).
- AWS service tile colours (white text on them, fine in both themes): Compute `#ED7100`, Networking `#8C4FFF`, Security/Identity `#DD344C`, Storage `#7AA116`, Database `#527FFF`, Management/Governance `#E7157B`, App integration `#E7157B`, Analytics `#8C4FFF`, AI/ML `#01A88D`, Organization/account boundary stroke `#CD2264`, AWS cloud boundary stroke `#232F3E` (use `var(--muted)` in dark-safe drawings).
- Never put dark text on a hard-coded light background or light text on a hard-coded dark one, except text on the AWS tile colours (white).

## 7. Videos (optional extras)

He wants short videos on topics where he is weak. At most one per section, only when it truly helps.
- Official AWS channels only (Amazon Web Services, AWS Events, AWS Developers, AWS Online Tech Talks, AWS Training and Certification). Prefer under 20 minutes; a re:Invent talk is fine if you give the useful minutes in `data-why` ("watch 4:10-18:30").
- Verify every id: fetch `https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=<ID>&format=json` and check the title and author_name match. If you cannot verify it, leave the video out. Put the verified title in `data-title`, the channel in `data-src`, minutes in `data-min`.
- Prefer recent videos (2024-2026) so they do not teach legacy services.

## 8. The 5-day plan (for "First look" links and to avoid overlap)

Day 1 Foundations: d1s00 exam and guide; A accounts, Organizations, OUs; SCPs; RCPs and other org policies; Control Tower; RAM and VPC sharing; designing the organization. B IAM policy evaluation; cross-account access, external ID, ABAC; workforce identity (Identity Center, SAML, OIDC, SCIM); app and workload identity (Cognito, EKS Pod Identity, Roles Anywhere); data perimeters (condition keys, VPC endpoint policies, RCP perimeter, Access Analyzer, Verified Access, Verified Permissions). C VPC building blocks; IP planning and IPAM; connecting VPCs (peering, Transit Gateway, PrivateLink, VPC Lattice, Cloud WAN); IPv6 and dual stack; inspection architectures (Network Firewall, GWLB, WAF, Shield).

Day 2: Direct Connect; resilient hybrid connectivity (DX resiliency, VPN, BGP); hybrid DNS (Route 53 Resolver endpoints, rules, Profiles); global traffic routing (Route 53 policies, Global Accelerator, CloudFront basics); edge compute (CloudFront Functions, Lambda@Edge); hybrid compute and data sync (Outposts, Local Zones, EKS/ECS Anywhere, DataSync, Storage Gateway, Transfer Family, Data Transfer Terminal); KMS in depth; certificates, TLS, CloudHSM; post-quantum crypto; central logging and detection (CloudTrail org trails, Config aggregator, Security Lake, Security Hub and CSPM, GuardDuty); automated compliance (Config rules, conformance packs, remediation); data protection, sovereignty and residency; audit trails, Artifact, threat modeling; Inspector and Patch Manager; storage by access pattern (S3, EBS, EFS, FSx); S3 at scale.

Day 3: compute selection (EC2, Lambda, Fargate, ECS, EKS); container platforms and scaling (HPA, Karpenter, Application Auto Scaling, Lambda concurrency); ingress (ALB, NLB, Load Balancer Controller, API Gateway); service-to-service (VPC Lattice in full, ECS Service Connect); ECR supply chain; messaging semantics (SQS, SNS, EventBridge, Kinesis, idempotency); event routing across accounts and Regions; Step Functions and durable Lambda; stateless apps and WebSocket; legacy integration (Amazon MQ); databases (choice, Aurora and RDS HA, DynamoDB and global tables, caching); lakehouse (Lake Formation, Iceberg); streaming and batch pipelines; data sharing (Clean Rooms); multi-tenant SaaS isolation.

Day 4: Bedrock primer; GenAI across accounts; RAG; AgentCore agents; SageMaker AI inference; Guardrails; securing agents and human approval; AI audit trails; AI cost; AI evaluation and monitoring; purchase options; cost-aware design; data transfer cost; cost visibility (tags, CUR, Cost Categories, Budgets, Anomaly Detection); storage, database and observability cost.

Day 5: migration strategy and AWS Transform; rehost (Transform MGN) and DMS; replatform and refactor; mainframe modernization; DR strategies; DRS, Resilience Hub, ARC, Route 53 failover; multi-cluster containers; AWS Backup and ransomware protection (Vault Lock, Object Lock, snapshot lock); FIS and chaos; CloudFormation, CDK, StackSets; policy as code (Hooks, Guard, CDK aspects) and secrets; pipelines across accounts; DevSecOps and deployment strategies; CloudWatch, X-Ray, ADOT, Container Insights; multi-account observability; alarms, Synthetics, RUM, SLOs; operational automation (Systems Manager, Service Quotas); circuit breakers, bulkheads, backoff, scaling, self-healing.

## 9. Animations and widgets (`NN_<id>_anim.js`)

Use the engine's step-through framework. Give every animation an id `a-<sectionid>-<name>` and put `<div class="anim" id="..."></div>` in the HTML.

```js
Anim('a-d1s07-eval', {
  title:'How one request is evaluated',
  intro:'A developer role in account B calls s3:GetObject on a bucket in account A. Press <b>Step</b>.',
  init:function(){ return {layer:0, verdict:null}; },
  steps:[
    {c:'Caption for step 1 (HTML allowed).', f:function(s){ s.layer = 1; }},
    {p:'Predict: what happens if the SCP has no Allow for s3? (optional predict prompt)', c:'Caption revealed after the prediction.', f:function(s){ s.layer = 2; s.verdict = 'deny'; }}
  ],
  render:function(s, el){ el.innerHTML = '... HTML/SVG drawn from state s ...'; }
});
```
- `init` returns the start state; each step's `f` changes it; `render(s, el)` redraws from scratch (Back and Reset replay from `init`, so `f` must only depend on state).
- 5-9 steps, 1-2 `p` predict prompts at the key moments. Captions say what changed and why.
- Use inline SVG or HTML with the CSS variables. Highlight the element that changed (class `pop` or `flash` animates it once).
- Interactive choosers (pick requirements, see the right service) can be a plain IIFE that renders into a `.anim` box: `(function(){ var el = document.getElementById('a-d1s14-chooser'); if (!el) return; ... })();`. Give them the same header look: `<div class="anim-h"><b>&#9654; Title</b></div><div class="stage">...</div>`.
- Available helpers from the engine: `$(sel, root)`, `$$(sel, root)`, `h(tag, attrs, html)`, `esc(text)`, `shuffle(a)`.
- Each section needs one main animation or widget; a second one is welcome for 20+ minute sections.
