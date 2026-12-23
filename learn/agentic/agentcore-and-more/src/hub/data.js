/* ===================== HUB DATA ===================== */
var PAGE = {kind:"hub", day:0, key:"hub"};
var SECTIONS = [];
var TOOLS = [{id:"hub0", t:"Overview and plan"}, {id:"hubcert", t:"Certification hub"}, {id:"exam", t:"Practice exams"}, {id:"flash", t:"Flashcards"}, {id:"qabank", t:"Hard Q&A (optional)"}, {id:"gloss", t:"Glossary"}, {id:"sources", t:"Sources (optional)"}];
var QUIZ = {};
var FLASH = [], QBANK = [], EXAM = [];
(function(){ for (var n = 1; n <= DAYS.length; n++) { var f = window["FLASH_D" + n], q = window["QBANK_D" + n], e = window["EXAM_D" + n]; if (f) FLASH = FLASH.concat(f); if (q) QBANK = QBANK.concat(q); if (e) EXAM = EXAM.concat(e); } })();
/* day quizzes also feed the exam bank when their export lists them */
var CMAP_W = 920, CMAP_H = 330;
var CMAP = [
  {id:"1", x:20, y:30, k:"DAY 1", t:"Agents and models", lv:"l100", go:"day1.html"},
  {id:"2", x:250, y:30, k:"DAY 2", t:"Strands, Claude harnesses", lv:"l200", go:"day2.html"},
  {id:"3", x:480, y:30, k:"DAY 3", t:"Multi-agent patterns", lv:"l300", go:"day3.html"},
  {id:"4", x:250, y:140, k:"DAY 4", t:"MCP, A2A, AG-UI, tools", lv:"l200", go:"day4.html"},
  {id:"5", x:480, y:140, k:"DAY 5", t:"AgentCore: run", lv:"l300", go:"day5.html"},
  {id:"6", x:710, y:140, k:"DAY 6", t:"AgentCore: connect, govern", lv:"l300", go:"day6.html"},
  {id:"7", x:480, y:250, k:"DAY 7", t:"Production: eval, security", lv:"l400", go:"day7.html"},
  {id:"8", x:710, y:250, k:"DAY 8", t:"Architectures, capstone", lv:"l400", go:"day8.html"}
];
var CEDGES = [["1","2"],["2","3"],["1","4"],["2","5"],["4","5"],["5","6"],["3","7"],["6","7"],["7","8"]];
var CERTS = [
  {k:"aip", facts:["65 scored + 10 unscored questions, 180 minutes, pass 750 / 1000, multiple choice and multiple response, compensatory scoring", "Standard (GA) version since March 2026, refreshed to include Amazon Bedrock AgentCore; beta ended 2026-03-31", "Agent-heavy tasks: 2.1 agentic solutions (Strands, AWS Agent Squad, MCP, stopping conditions, human review), 2.5.5, 3.1 Guardrails and prompt injection, 4.1.4 prompt caching, 4.3.4 multi-agent observability, 5.1.7 agent evaluation"], link:"https://docs.aws.amazon.com/aws-certification/latest/ai-professional-01/ai-professional-01.html"},
  {k:"aib", facts:["130 minutes, pass 700 / 1000, multiple choice and multiple response; business judgment, not AWS service depth (the cert page says it does not assess knowledge of AWS AI services)", "Strategic-level familiarity expected: Bedrock (pricing tiers, Guardrails, Knowledge Bases), SageMaker AI, Amazon Quick, AWS CAF, the Well-Architected Responsible AI Lens, pricing models, AWS Marketplace for build-buy-partner", "Question count and current beta/standard status: not on the guide page; check the certification page before booking"], link:"https://docs.aws.amazon.com/aws-certification/latest/ai-business-strategist-01/ai-business-strategist-01.html"},
  {k:"cca", facts:["Tests tradeoff decisions across Claude Code, the Claude Agent SDK, the Claude API and MCP (Anthropic's exam page)", "Format from secondary sources until you read the official PDF: 60 scenario questions, 120 minutes, pass 720 / 1000; 4 of 6 scenarios drawn (customer support agent, code generation, multi-agent research, developer productivity, CI/CD, structured data extraction)", "Proctored by Pearson; registration goes through a Claude Partner Network member organization: check whether you can register through AWS"], link:"https://anthropic-partners.skilljar.com/claude-certified-architect-foundations-certification"}
];
