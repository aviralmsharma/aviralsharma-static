/* ---------- d3s16: build a pipeline - source, latency, transform, operations ---------- */
(function(){
  var el = document.getElementById('a-d3s16-build'); if (!el) return;
  var Q = [
    {k:'src', t:'1 Where does the data come from?', o:[['app','App or device events (new system)'], ['kafka','Existing Kafka producers and consumers'], ['saas','SaaS app such as Salesforce'], ['db','Aurora, RDS or DynamoDB tables'], ['files','Files dropped into S3 by partners']]},
    {k:'lat', t:'2 How fresh must the result be?', o:[['sec','Seconds'], ['min','A few minutes'], ['hour','Hourly or daily is fine']]},
    {k:'tx', t:'3 What transformation is needed?', o:[['light','Light, per record (clean, enrich, convert)'], ['heavy','Heavy: joins, aggregations, large Spark jobs'], ['sql','Mostly SQL in a data warehouse']]},
    {k:'ops', t:'4 What does the team prefer?', o:[['least','Least operational overhead'], ['eks','Reuse our existing EKS platform'], ['control','Full control and tuning']]}
  ];
  var st = {src:'app', lat:'min', tx:'light', ops:'least'};
  var C = {stream:'#8C4FFF', compute:'#ED7100', store:'#7AA116', db:'#527FFF', integ:'#E7157B'};
  function step(n, col, why){ return {n:n, c:col, w:why}; }
  function build(){
    var s = st, out = [], notes = [], fast = s.lat !== 'hour', stream = false;
    /* ingest */
    if (s.src === 'app'){
      if (fast){ out.push(step('Kinesis Data Streams (on-demand)', C.stream, 'Durable, ordered by partition key, replayable, several consumers; on-demand mode removes shard sizing.')); stream = true; }
      else out.push(step('Amazon Data Firehose', C.stream, 'Hourly is enough, so buffer and deliver to S3 with no stream to size. Not on the C03 list; Kinesis plus Lambda is the listed alternative.'));
    } else if (s.src === 'kafka'){
      out.push(step(s.ops === 'least' ? 'MSK Serverless' : 'MSK provisioned (Express brokers)', C.stream, s.ops === 'least' ? 'Keeps the Kafka API with no capacity to size. Clients must use IAM access control.' : 'Keeps the Kafka API and configuration control; Express brokers scale up to 20x faster than Standard.'));
      out.push(step('MSK Connect (S3 sink)', C.integ, 'Managed Kafka Connect lands topics in S3 without a Connect cluster of your own.'));
      stream = true;
    } else if (s.src === 'saas'){
      out.push(step('Amazon AppFlow', C.integ, fast ? 'Event-triggered flow on source changes, with field mapping, filtering and masking; no SaaS API code.' : 'Scheduled, incremental flow into S3 or Redshift; no SaaS API code to maintain.'));
    } else if (s.src === 'db'){
      if (s.tx === 'sql' || fast){ out.push(step('Zero-ETL integration to Redshift', C.db, 'AWS-managed replication from Aurora, RDS or DynamoDB into Redshift; nothing to build or run.')); }
      else out.push(step('AWS Glue ETL (JDBC) with job bookmarks', C.compute, 'Nightly extract of only new rows (bookmark key columns) into the S3 raw zone.'));
    } else {
      out.push(step('S3 raw zone', C.store, fast ? 'S3 event notifications (or EventBridge) start processing as each file arrives.' : 'Files accumulate; a scheduled job picks up only new ones.'));
    }
    /* transform */
    if (s.src === 'db' && (s.tx === 'sql' || fast)){
      /* zero-ETL already lands in Redshift */
    } else if (s.tx === 'sql'){
      if (stream && fast) out.push(step('Redshift streaming ingestion', C.db, 'Reads Kinesis or MSK straight into a materialized view; no S3 landing for the warehouse path.'));
      else out.push(step('Load into Redshift (COPY) or query with Spectrum', C.db, 'SQL transforms run inside the warehouse; Spectrum reads the lake in place.'));
    } else if (s.tx === 'light'){
      if (stream || (s.src === 'files' && fast)) out.push(step('AWS Lambda', C.compute, (stream ? 'Event source mapping with a batching window (up to 300 s) writes fewer, larger Parquet objects.' : 'Triggered per file; fine for per-record work that fits the timeout.')));
      else if (s.src === 'db') { /* the JDBC Glue job already cleans the rows on the way in */ }
      else if (s.src === 'app') out.push(step('Firehose transform and Parquet conversion', C.compute, 'Optional Lambda transform plus JSON to Parquet conversion with a Glue schema.'));
      else out.push(step('AWS Glue ETL (Python shell or small Spark)', C.compute, 'Light scheduled clean-up with the catalog built in; enable job bookmarks.'));
    } else {
      if (stream && fast){
        if (s.ops === 'least') out.push(step('AWS Glue streaming ETL', C.compute, 'Serverless Spark Structured Streaming in micro-batches over Kinesis or MSK; Managed Flink (not on the list) for stateful windows.'));
        else out.push(step(s.ops === 'eks' ? 'EMR on EKS (Spark Structured Streaming)' : 'EMR on EC2 (Spark Structured Streaming)', C.compute, s.ops === 'eks' ? 'Runs in a virtual cluster on your EKS namespace; shares the platform team tooling.' : 'Full control of instance types, Spot and tuning for a long-running streaming cluster.'));
      } else {
        if (s.ops === 'least') out.push(step('AWS Glue ETL or EMR Serverless', C.compute, 'Serverless Spark: Glue adds catalog and job bookmarks; EMR Serverless adds EMR release control. Nothing to size.'));
        else if (s.ops === 'eks') out.push(step('EMR on EKS', C.compute, 'Spark jobs share the existing EKS capacity through a virtual cluster per namespace.'));
        else out.push(step('EMR on EC2', C.compute, 'Choose instance types, Spot, custom AMIs and bootstrap actions for deep tuning.'));
      }
    }
    /* store and serve */
    if (s.tx === 'sql' || (s.src === 'db' && fast)){
      out.push(step(s.ops === 'control' ? 'Redshift provisioned (RA3)' : 'Redshift Serverless', C.db, s.ops === 'control' ? 'RA3 managed storage lets you size nodes for compute; steady load suits reserved nodes.' : 'Pay for RPUs while queries run; scales by itself.'));
    } else {
      out.push(step(s.ops === 'least' ? 'Iceberg in S3 Tables' : 'Iceberg in S3 + Glue optimizers', C.store, s.ops === 'least' ? 'Automatic compaction and snapshot cleanup for the curated zone.' : 'Self-managed Iceberg tables; turn on Glue table optimizers so small files do not pile up.'));
      out.push(step('Glue Data Catalog + Lake Formation + Athena', C.stream, 'One catalog, fine-grained grants, serverless SQL billed per TB scanned.'));
      if (s.lat === 'sec' && stream) notes.push('For dashboards that need seconds, add <b>Redshift streaming ingestion</b> from the same stream; Athena on S3 is minutes, not seconds.');
    }
    if (s.src === 'saas' && s.lat === 'sec') notes.push('AppFlow is event-driven, not a stream: if the business truly needs second-level freshness, check what change events the SaaS app emits.');
    if (s.src === 'files' && s.lat === 'sec') notes.push('Files arrive when partners send them; the pipeline can react at once, but freshness is bounded by the upload schedule.');
    if (!fast && stream) notes.push('Hourly freshness with a stream: a batch path would cost less to run.');
    if (fast) notes.push('Streaming trade-off: capacity runs all the time and you own ordering, duplicates and replay. Keep raw data in S3 so batch can rebuild anything.');
    else notes.push('Batch trade-off: cheapest and simplest; freshness is the schedule interval. Make reruns idempotent (bookmarks plus MERGE or partition overwrite).');
    return {chain:out, notes:notes};
  }
  function draw(){
    var r = build();
    el.innerHTML = '<div class="anim-h"><b>&#9654; Build a pipeline: pick the source, latency, transform and operations model</b></div><div class="stage">' +
      Q.map(function(q){
        return '<div style="margin:0 0 8px"><div class="small" style="color:var(--ink);font-weight:600;margin-bottom:3px">' + q.t + '</div>' +
          q.o.map(function(o){ return '<button class="btn sm' + (st[q.k] === o[0] ? ' pri' : '') + '" data-k="' + q.k + '" data-v="' + o[0] + '" style="margin:0 6px 4px 0">' + o[1] + '</button>'; }).join('') + '</div>';
      }).join('') +
      '<div class="pop" style="margin-top:10px;display:flex;flex-wrap:wrap;gap:6px;align-items:stretch">' +
      r.chain.map(function(c, i){
        return (i ? '<div style="align-self:center;font-weight:700;color:var(--muted)">&rarr;</div>' : '') +
          '<div style="flex:1;min-width:150px;border:1px solid var(--line2);border-radius:10px;padding:8px;background:var(--card)"><div style="display:inline-block;padding:3px 8px;border-radius:6px;color:#fff;font-size:.82rem;font-weight:600;background:' + c.c + '">' + (i + 1) + ' ' + c.n + '</div><div class="small" style="margin-top:6px">' + c.w + '</div></div>';
      }).join('') + '</div>' +
      '<div style="margin-top:10px;border:1px solid var(--line2);border-radius:8px;padding:8px 12px;background:var(--soft2)"><ul style="margin:0;padding-left:18px">' + r.notes.map(function(n){ return '<li class="small">' + n + '</li>'; }).join('') + '</ul></div></div>';
  }
  el.addEventListener('click', function(e){
    var b = e.target.closest('[data-k]'); if (!b) return;
    st[b.getAttribute('data-k')] = b.getAttribute('data-v'); draw();
  });
  draw();
})();
