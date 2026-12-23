/* ===================== UI round 2: acronym tooltips + sidebar search =====================
   Pattern from learn/UI-CHANGES.md items 5 and 7 (reference: learn/certs/sap-c03/src/common).
   Add new acronyms to ABBR; never hard-code <abbr> in content. Dotted .g terms keep their richer popover. */
var ABBR = {
  'A2A':'Agent2Agent protocol - how one agent hands a task to another independent agent and follows it to completion (Day 4).',
  'ACP':'Two different things: IBM\'s Agent Communication Protocol (merged into A2A) and the Stripe/OpenAI Agentic Commerce Protocol.',
  'ADK':'Google Agent Development Kit - Google\'s open-source agent framework.',
  'ADOT':'AWS Distro for OpenTelemetry - AWS\'s supported OpenTelemetry SDKs and collector.',
  'AG-UI':'Agent-User Interaction protocol - an event stream between an agent backend and a frontend (Day 4).',
  'AI':'Artificial intelligence.',
  'AP2':'Agent Payments Protocol - Google-originated protocol for agent payment mandates.',
  'API':'Application programming interface - the calls a service accepts.',
  'ARN':'Amazon Resource Name - the unique identifier of an AWS resource, used in IAM policies.',
  'AZ':'Availability Zone - one or more isolated data centres inside a Region.',
  'CAF':'AWS Cloud Adoption Framework - AWS guidance for planning and scaling cloud and AI adoption across an organization.',
  'CDK':'AWS Cloud Development Kit - define infrastructure in code; it synthesizes CloudFormation templates.',
  'CI/CD':'Continuous integration and continuous delivery - automated build, test and deploy pipelines.',
  'CLI':'Command line interface.',
  'CMK':'Customer managed key - a KMS key you create and control.',
  'CPU':'Central processing unit.',
  'CRIS':'Cross-Region inference - inference profiles that route a Bedrock request to one of several Regions.',
  'CTO':'Chief technology officer.',
  'DAG':'Directed acyclic graph - steps with dependencies and no cycles.',
  'DCR':'Dynamic client registration - an OAuth client registers itself with the authorization server at run time.',
  'ECR':'Amazon Elastic Container Registry - stores container images.',
  'ECS':'Amazon Elastic Container Service - AWS-native container orchestration.',
  'EFS':'Amazon Elastic File System, or (for Claude models on Bedrock) Enterprise Frontier Safeguards - check the context.',
  'EKS':'Amazon Elastic Kubernetes Service - managed Kubernetes.',
  'EOL':'End of life - the date after which a model or version can no longer be called.',
  'Dogwood':'Dogwood - open-source policy language for agents that extends Cedar with session history (temporal) and guardrail conditions.',
  'GA':'Generally available - released for production use, past preview.',
  'GDPR':'General Data Protection Regulation - the EU data protection law.',
  'GPU':'Graphics processing unit - the accelerator most model inference runs on.',
  'HIPAA':'Health Insurance Portability and Accountability Act - US health data law.',
  'HTTP':'Hypertext Transfer Protocol.',
  'HTTPS':'HTTP over TLS (encrypted).',
  'IaC':'Infrastructure as code - infrastructure defined in templates or code.',
  'IAM':'AWS Identity and Access Management - users, roles and policies that control access to AWS.',
  'IdP':'Identity provider - the system that signs users in and asserts who they are (for example Okta, Microsoft Entra ID, Amazon Cognito).',
  'IPR':'Intelligent Prompt Routing - a Bedrock feature that routes between two models of one family by predicted quality.',
  'JSON':'JavaScript Object Notation - the text data format used by these APIs.',
  'JWT':'JSON Web Token - a signed token carrying claims, used by OIDC and OAuth 2.0.',
  'KMS':'AWS Key Management Service - creates and controls encryption keys.',
  'KPI':'Key performance indicator - the metric that shows whether an initiative delivers value.',
  'LLM':'Large language model - a model trained on text that generates text.',
  'M2M':'Machine to machine - a service authenticates as itself, with no user involved (OAuth client credentials).',
  'MAST':'Multi-Agent System failure Taxonomy - 14 failure modes in 3 categories from the paper "Why Do Multi-Agent LLM Systems Fail?" (Day 3).',
  'MCP':'Model Context Protocol - a standard way for an agent to discover and call tools, resources and prompts on a server (Day 4).',
  'MoE':'Mixture of experts - a model where only part of the parameters are active for each token.',
  'MPP':'A machine payment protocol supported by AgentCore Payments alongside x402 (Day 6).',
  'NAT':'Network address translation - lets private subnets reach the internet through a NAT gateway.',
  'OAuth':'Open authorization standard (OAuth 2.0 / 2.1) - delegated authorization with access tokens.',
  'OBO':'On-behalf-of token exchange - trade the user\'s token for a narrower token for a downstream API (Day 6).',
  'OIDC':'OpenID Connect - an identity layer on OAuth 2.0 for federated sign-in with JSON tokens.',
  'OTel':'OpenTelemetry - the open standard for traces, metrics and logs.',
  'OWASP':'Open Worldwide Application Security Project - publishes the Top 10 lists for LLM and agentic applications.',
  'PII':'Personally identifiable information - data that identifies a person.',
  'PKCE':'Proof Key for Code Exchange - protects the OAuth authorization code flow.',
  'RAG':'Retrieval-augmented generation - the model answers using documents retrieved for the question.',
  'REST':'Representational state transfer - resource-oriented HTTP APIs.',
  'RFC':'Request for Comments - an IETF standards document (for example RFC 9728 for OAuth protected resource metadata).',
  'ROI':'Return on investment.',
  'RPM':'Requests per minute - a rate quota.',
  'S3':'Amazon Simple Storage Service - object storage.',
  'SA':'Solutions Architect.',
  'SaaS':'Software as a service.',
  'SDK':'Software development kit.',
  'SigV4':'AWS Signature Version 4 - how AWS SDKs sign requests with IAM credentials.',
  'SLA':'Service level agreement - the availability committed to customers.',
  'SLO':'Service level objective - the reliability target you set for your own service.',
  'SOP':'Standard operating procedure.',
  'SSE':'Server-sent events - a one-way HTTP stream from server to client, used for token streaming.',
  'SSO':'Single sign-on - one sign-in for many applications.',
  'STS':'AWS Security Token Service - issues temporary credentials.',
  'TLS':'Transport Layer Security - encryption in transit.',
  'TPM':'Tokens per minute - the main Bedrock throughput quota.',
  'TPS':'Transactions per second - a request-rate quota.',
  'TTL':'Time to live - how long a cache entry or record stays valid.',
  'UI':'User interface.',
  'URL':'Web address.',
  'VPC':'Amazon Virtual Private Cloud - your isolated network in an AWS Region.',
  'CI':'Continuous integration - automated builds and checks that run on every change, for example GitHub Actions.',
  'OTLP':'OpenTelemetry Protocol - the wire format for sending traces, metrics and logs to a collector or backend.',
  'PR':'Pull request - a proposed code change for review before it is merged.',
  'YAML':'A human-readable data format used for configuration files and Markdown frontmatter.',
  'ZDR':'Zero data retention - the provider keeps no prompts or completions after the request.'
};
/* day terms.js files push extra acronyms into ABBR_EXTRA (they load before this file) */
(typeof ABBR_EXTRA !== 'undefined' ? ABBR_EXTRA : []).forEach(function(o){ Object.keys(o).forEach(function(k){ ABBR[k] = o[k]; }); });
function annotateAbbr(root){
  if (!root) return;
  var keys = Object.keys(ABBR).sort(function(a, b){ return b.length - a.length; });
  var rx = new RegExp('(^|[^A-Za-z0-9_/-])(' + keys.map(function(k){ return k.replace(/[.*+?^${}()|[\]\\\/]/g, '\\$&'); }).join('|') + ')(s?)(?![A-Za-z0-9_-])', 'g');
  var SKIP = 'code,pre,svg,script,style,textarea,abbr,mark,select,option,input,button:not(.opt),a.btn,.sec-h,#nav,#side,#topbar,.lv,.chip,.qtags,.g,.stage,.daybar,h1,h2,h3,h4';
  var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {acceptNode:function(n){
    var p = n.parentElement; if (!p || p.closest(SKIP)) return NodeFilter.FILTER_REJECT;
    rx.lastIndex = 0; return rx.test(n.nodeValue) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP;
  }});
  var nodes = []; while (w.nextNode()) nodes.push(w.currentNode);
  nodes.forEach(function(n){
    var t = n.nodeValue, frag = document.createDocumentFragment(), last = 0, m; rx.lastIndex = 0;
    while ((m = rx.exec(t))) {
      var start = m.index + m[1].length;
      frag.appendChild(document.createTextNode(t.slice(last, start)));
      var a = document.createElement('abbr'); a.className = 'ab'; a.title = m[2] + ': ' + ABBR[m[2]];
      a.textContent = m[2] + m[3]; frag.appendChild(a);
      last = start + m[2].length + m[3].length;
    }
    frag.appendChild(document.createTextNode(t.slice(last)));
    n.parentNode.replaceChild(frag, n);
  });
}
/* run after the day's animations and widgets have rendered */
setTimeout(function(){ annotateAbbr(document.querySelector('main')); }, 0);

/* ---------- sidebar search: highlight every match, count per section in the nav ---------- */
(function(){
  var inp = $('#sq'); if (!inp) return;
  var marks = [], cur = -1, tmr = null, res = $('#sres');
  function clear(){
    $$('mark.hit').forEach(function(m){ var p = m.parentNode; if (!p) return; p.replaceChild(document.createTextNode(m.textContent), m); p.normalize(); });
    marks = []; cur = -1;
  }
  function wrap(node, q){
    var t = node.nodeValue, lt = t.toLowerCase(), i = lt.indexOf(q), last = 0, out = [], frag = document.createDocumentFragment();
    while (i >= 0) {
      frag.appendChild(document.createTextNode(t.slice(last, i)));
      var m = document.createElement('mark'); m.className = 'hit'; m.textContent = t.slice(i, i + q.length); frag.appendChild(m); out.push(m);
      last = i + q.length; i = lt.indexOf(q, last);
    }
    frag.appendChild(document.createTextNode(t.slice(last)));
    node.parentNode.replaceChild(frag, node);
    return out;
  }
  function run(){
    clear();
    var q = inp.value.trim().toLowerCase();
    if (q.length < 2) { window.__hits = null; res.textContent = q ? 'Type 2 or more letters' : ''; buildNav(); return; }
    var w = document.createTreeWalker($('main'), NodeFilter.SHOW_TEXT, {acceptNode:function(n){
      var p = n.parentElement; if (!p || p.closest('script,style,svg,textarea,[hidden]')) return NodeFilter.FILTER_REJECT;
      return n.nodeValue.toLowerCase().indexOf(q) >= 0 ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP;
    }});
    var nodes = [], hits = {}; while (w.nextNode()) nodes.push(w.currentNode);
    nodes.forEach(function(n){ var sec = n.parentElement.closest('section.sec'), ms = wrap(n, q); marks = marks.concat(ms); if (sec) hits[sec.id] = (hits[sec.id] || 0) + ms.length; });
    window.__hits = hits; buildNav();
    var ns = Object.keys(hits).length;
    res.textContent = marks.length ? marks.length + ' matches in ' + ns + ' section' + (ns === 1 ? '' : 's') + ' - Enter for next' : 'No matches';
  }
  function go(d){
    if (!marks.length) return;
    if (cur >= 0 && marks[cur]) marks[cur].classList.remove('cur');
    cur = (cur + d + marks.length) % marks.length;
    var m = marks[cur]; m.classList.add('cur');
    var ob = m.closest('.opt-blk.collapsed'); if (ob) ob.classList.remove('collapsed');
    var dt = m.closest('details'); if (dt) dt.open = true;
    m.scrollIntoView({block:'center'});
    var sec = m.closest('section.sec'), s = sec && SECTIONS.concat(TOOLS).filter(function(x){ return x.id === sec.id; })[0];
    res.textContent = (cur + 1) + ' of ' + marks.length + (s ? ' - ' + s.t : '');
  }
  inp.addEventListener('input', function(){ clearTimeout(tmr); tmr = setTimeout(function(){ tmr = null; run(); }, 250); });
  inp.addEventListener('keydown', function(e){
    if (e.key === 'Enter') { e.preventDefault(); if (tmr || !marks.length) { clearTimeout(tmr); tmr = null; run(); } go(e.shiftKey ? -1 : 1); }
    else if (e.key === 'Escape') { inp.value = ''; run(); }
  });
  $('#snext').onclick = function(){ go(1); };
  $('#sprev').onclick = function(){ go(-1); };
})();
