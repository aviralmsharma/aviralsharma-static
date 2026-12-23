/* ---------- d3s10: pick the legacy situation, see the integration pattern ---------- */
(function(){
  var el = document.getElementById('a-d3s10-legacy');
  if (!el) return;
  var CASES = [
    {t:'Java apps on JMS and ActiveMQ, no code changes allowed',
     pick:'Amazon MQ for ActiveMQ, active/standby',
     flow:[['On-prem Java apps', '#232F3E'], ['Amazon MQ ActiveMQ', '#E7157B'], ['Lambda ESM or Pipe', '#ED7100'], ['New service', '#ED7100']],
     why:'The apps keep their JMS code and only change the broker URL and credentials. Active/standby gives two brokers in two AZs on shared storage. New consumers attach later through a Lambda event source mapping or a Pipe.',
     not:'SQS and SNS would mean rewriting every producer and consumer to the AWS SDK, which the stem forbids. A single-instance broker has no standby.'},
    {t:'Python services use RabbitMQ exchanges and AMQP 0-9-1',
     pick:'Amazon MQ for RabbitMQ, 3-node cluster',
     flow:[['Producers (AMQP)', '#232F3E'], ['Amazon MQ RabbitMQ cluster', '#E7157B'], ['Existing consumers', '#ED7100']],
     why:'Exchanges, bindings and routing keys behave as before. The cluster spreads 3 nodes over 3 AZs behind an NLB, so one AZ can fail.',
     not:'ActiveMQ active/standby is the wrong engine for these clients; SNS plus SQS could copy fan-out but not the AMQP client code.'},
    {t:'New mobile app needs JSON; the order system is a SOAP service on premises',
     pick:'API Gateway REST API plus a Lambda translator',
     flow:[['Mobile app (JSON)', '#ED7100'], ['API Gateway REST', '#8C4FFF'], ['Lambda: JSON to SOAP', '#ED7100'], ['SOAP service (DX or VPN)', '#232F3E']],
     why:'API Gateway handles auth, throttling and validation; Lambda builds the SOAP envelope and parses the XML reply into JSON. The SOAP service does not change, and clients never see XML.',
     not:'A mapping template alone cannot parse the XML reply (it reads input with JSONPath). An HTTP API cannot transform bodies at all.'},
    {t:'A partner posts JSON with different field names to an internal JSON API',
     pick:'API Gateway REST API mapping templates (no Lambda)',
     flow:[['Partner (JSON)', '#232F3E'], ['API Gateway REST + VTL template', '#8C4FFF'], ['Internal JSON API', '#ED7100']],
     why:'Renaming fields and adding constants in JSON is what mapping templates do, with no function to deploy or patch. The template is chosen by Content-Type.',
     not:'A Lambda function works but adds code and cost for a pure reshaping job. HTTP APIs can map only headers, query strings and paths.'},
    {t:'A mainframe writes fixed-width records to a queue; new services want JSON events',
     pick:'EventBridge Pipes with a Lambda enrichment',
     flow:[['Mainframe records', '#232F3E'], ['Amazon MQ or SQS queue', '#E7157B'], ['Pipe: filter + Lambda parse', '#E7157B'], ['EventBridge bus', '#E7157B']],
     why:'The pipe polls the queue for you, filters out records nobody needs, calls a Lambda function synchronously to parse the fixed-width line into JSON, and delivers to the event bus, keeping order from ordered sources.',
     not:'An EC2 poller fleet is custom code to run and scale. Changing the mainframe output format is the change the stem rules out.'},
    {t:'Salesforce account data must land in S3 every night',
     pick:'Amazon AppFlow (First look; Day 3, Streaming and batch pipelines)',
     flow:[['Salesforce', '#232F3E'], ['AppFlow flow (scheduled)', '#8C4FFF'], ['S3 data lake', '#7AA116']],
     why:'A managed, no-code SaaS connector with field mapping, filtering and masking, run on demand, on a schedule or on an event.',
     not:'A Lambda function calling the Salesforce API on a schedule is custom code for credentials, paging and retries.'},
    {t:'A new pricing microservice must use data from the monolith without adopting its model',
     pick:'An anti-corruption layer owned by the new service',
     flow:[['New service (clean model)', '#ED7100'], ['Anti-corruption layer', '#ED7100'], ['Monolith (old model)', '#232F3E']],
     why:'The layer translates calls and data both ways, so the legacy model never leaks into the new code. Later, the strangler fig pattern moves features out of the monolith one by one (Day 5, Replatform and refactor).',
     not:'Letting the new service read the monolith tables directly couples it to the old schema. Plan for the layer\'s latency, scaling and failure handling.'},
    {t:'A greenfield order system needs decoupling; no existing broker or protocol',
     pick:'Amazon SQS and SNS (not Amazon MQ)',
     flow:[['New producers (SDK)', '#ED7100'], ['SNS topic', '#E7157B'], ['SQS queues', '#E7157B'], ['Consumers', '#ED7100']],
     why:'With no protocol to keep, the serverless services win: near-unlimited scale, pay per request, no broker size or maintenance window (Day 3, Messaging semantics).',
     not:'Amazon MQ here adds a broker to size and patch for no benefit. It is the answer only when existing apps depend on a broker protocol.'}
  ];
  var cur = -1, guess = null;
  var OPTS = ['Amazon MQ', 'API Gateway + Lambda', 'API Gateway mapping templates', 'EventBridge Pipes', 'AppFlow', 'Anti-corruption layer', 'SQS and SNS'];
  var ANS = ['Amazon MQ', 'Amazon MQ', 'API Gateway + Lambda', 'API Gateway mapping templates', 'EventBridge Pipes', 'AppFlow', 'Anti-corruption layer', 'SQS and SNS'];
  function flow(f){
    return '<div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin:8px 0">' + f.map(function(x){
      return '<div style="background:' + x[1] + ';color:#fff;border-radius:8px;padding:6px 9px;font-size:.82rem;font-weight:700">' + esc(x[0]) + '</div>';
    }).join('<span style="color:var(--muted)">&rarr;</span>') + '</div>';
  }
  function draw(){
    var list = CASES.map(function(c, i){
      return '<button class="btn sm" data-i="' + i + '" style="text-align:left;margin:0 6px 6px 0' + (i === cur ? ';outline:2px solid var(--accent)' : '') + '">' + esc(c.t) + '</button>';
    }).join('');
    var body = '<div class="small" style="color:var(--muted);margin-top:6px">Pick a situation above.</div>';
    if (cur >= 0){
      var c = CASES[cur];
      if (guess === null){
        body = '<div class="pop" style="margin-top:8px;padding:8px 10px;border:1px dashed var(--line2);border-radius:8px"><b>Predict:</b> which pattern fits? ' +
          OPTS.map(function(o){ return '<button class="btn sm" data-g="' + esc(o) + '">' + esc(o) + '</button>'; }).join(' ') + '</div>';
      } else {
        var right = guess === ANS[cur];
        body = '<div class="pop" style="margin-top:8px;padding:8px 10px;border-radius:8px;background:' + (right ? 'var(--tint-g)' : 'var(--tint-y)') + '">' +
          '<div class="small">' + (right ? '&#10003; Your prediction was right.' : 'You picked ' + esc(guess) + '. The better fit:') + '</div>' +
          '<div style="font-weight:700;margin-top:2px">' + esc(c.pick) + '</div>' + flow(c.flow) +
          '<div style="font-size:.88rem"><b>Why:</b> ' + esc(c.why) + '</div>' +
          '<div style="font-size:.88rem;margin-top:4px"><b>Not the alternatives:</b> ' + esc(c.not) + '</div></div>';
      }
    }
    el.innerHTML = '<div class="anim-h"><b>&#9654; Legacy situation to integration pattern: pick, predict, check</b></div><div class="stage">' + list + body + '</div>';
    $$('button[data-i]', el).forEach(function(b){ b.addEventListener('click', function(){ cur = +b.getAttribute('data-i'); guess = null; draw(); }); });
    $$('button[data-g]', el).forEach(function(b){ b.addEventListener('click', function(){ guess = b.getAttribute('data-g'); draw(); }); });
  }
  draw();
})();
