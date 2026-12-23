/* Day 5 glossary and acronym additions (loaded on every page). */
Object.assign(GLOSS, {
  agentcore:{t:'Amazon Bedrock AgentCore', d:'13 AWS services to run, connect, remember, secure, observe and improve agents built with any framework and any model: Harness, Runtime, Memory, Gateway, Identity, Code Interpreter, Browser, Observability, Evaluations, Optimization, Policy, Registry and Payments. Each is used and billed on its own.', s:'d5s1'},
  acharness:{t:'AgentCore Harness', d:'A managed agent loop defined by configuration (model, prompt, tools, skills, memory, limits). AgentCore runs it with Strands inside, on a managed Runtime with one microVM per session. GA 2026-06-17, no harness fee, defaults 75 iterations and 3,600 s.', s:'d5s2'},
  acruntime:{t:'AgentCore Runtime', d:'Serverless hosting for agents and MCP or A2A servers from any framework: one microVM per session for up to 8 hours, or EC2 Instances for up to 14 days, with versions, endpoints and SigV4 or JWT inbound auth.', s:'d5s3'},
  microvm:{t:'microVM', d:'A small, hardware-isolated virtual machine (Firecracker). Runtime gives every session its own microVM with its own CPU, memory and filesystem, and destroys it with its memory sanitized when the session ends.', s:'d5s3'},
  rtsession:{t:'Runtime session', d:'One conversation context on Runtime, named by a runtimeSessionId of 33+ characters. Active while working, Idle while waiting, stopped after the idle timeout (900 s default) or max lifetime (8 h); the same id then gets a fresh microVM.', s:'d5s3'},
  healthybusy:{t:'HealthyBusy', d:'The /ping status that tells Runtime a session is doing background work, so the idle timer does not stop it (up to 8 hours on microVMs). "Healthy" means idle.', s:'d5s3'},
  sesspin:{t:'Session pinning', d:'On Runtime V2 microVMs, a session created with a user identity (JWT sub and iss, or the SigV4 User-Id header) is bound to that user. V1 and Instances do not pin: your backend must enforce the mapping.', s:'d5s3'},
  bacapp:{t:'BedrockAgentCoreApp', d:'The class in the bedrock-agentcore Python SDK that serves the Runtime HTTP contract (POST /invocations, GET /ping on 8080) around your @app.entrypoint handler, with streaming and async-task tracking.', s:'d5s4'},
  platver:{t:'Platform version (V1 / V2)', d:'How a Runtime starts sessions. V1: a best-effort warm pool, cold starts that grow with image size. V2 (default for new runtimes since 2026-11): a snapshot restored per session. Not the same as runtime versions 1, 2, 3.', s:'d5s5'},
  rtsnapshot:{t:'Snapshot restore', d:'On Runtime V2, AgentCore prepares your environment once (running the warmup hook), snapshots it, and restores the snapshot for each new session: under 2 s at P75 on a 2 GB image. Import-time objects are frozen into it.', s:'d5s5'},
  rtinstances:{t:'Runtime Instances', d:'A Runtime compute type that runs agents on AWS-managed EC2 instances in your own account through a capacity provider: sessions up to 14 days, GPUs, nested virtualization. Billed as EC2 plus a management fee. GA 2026-08.', s:'d5s5'},
  capprov:{t:'Capacity provider', d:'The Runtime Instances resource that lists the EC2 instance types, subnets, security groups, OS and EBS volumes AgentCore may launch in your account for agent sessions.', s:'d5s5'},
  rtversion:{t:'Runtime version', d:'An immutable snapshot of a runtime\'s configuration. Creating a runtime makes version 1; every update makes the next one.', s:'d5s6'},
  rtendpoint:{t:'Runtime endpoint', d:'A named, addressable pointer to one runtime version. DEFAULT follows the latest version automatically; custom endpoints (prod, staging) move only when you update them, which is how you promote and roll back.', s:'d5s6'},
  accli:{t:'AgentCore CLI', d:'The npm package @aws/agentcore (v1.0 since 2026-10): create, dev, build, deploy, invoke, logs, traces, add, remove, export. It deploys through a CDK app. It replaces the deprecated Python starter toolkit.', s:'d5s6'},
  codeinterp:{t:'AgentCore Code Interpreter', d:'A managed sandbox where agents run Python, JavaScript or TypeScript. Sessions last 15 minutes by default, up to 8 hours; Sandbox or Public network mode; files up to 100 MB inline or 5 GB through S3.', s:'d5s7'},
  acbrowser:{t:'AgentCore Browser', d:'A managed cloud browser that agents drive over a WebSocket automation stream (Playwright, Nova Act, BrowserUse, Strands). Managed (aws.browser.v1) or custom with recording to S3.', s:'d5s7'},
  liveview:{t:'Live View', d:'The AgentCore Browser stream that lets a person watch a browser session in real time and take control, for example to sign in, then hand back to the agent.', s:'d5s7'},
  iowait:{t:'I/O wait (billing)', d:'Time an agent spends waiting on a model, tool, API or database. Runtime, Browser and Code Interpreter do not charge CPU for it when no other process uses CPU; memory still bills.', s:'d5s8'}
});
ABBR_EXTRA.push({
  'EC2':'Amazon Elastic Compute Cloud - virtual servers. Runtime Instances run on EC2 in your own account.',
  'EBS':'Amazon Elastic Block Store - disk volumes for EC2, used by Runtime Instances for persistent storage.',
  'MMDS':'MicroVM Metadata Service - gives code inside a Runtime microVM its execution-role credentials, like IMDS on EC2. MMDSv2 is required since 2026-06-30.',
  'ODCR':'On-Demand Capacity Reservation - reserved EC2 capacity; applies to the EC2 part of Runtime Instances.',
  'CSV':'Comma-separated values - a plain-text table format.',
  'DOM':'Document Object Model - the browser\'s tree of a web page; Browser recordings capture its changes.',
  'P75':'75th percentile - three quarters of measured values are at or below it.',
  'FUSE':'Filesystem in Userspace - lets a program provide a filesystem; available inside Runtime V2 sessions.'
});
