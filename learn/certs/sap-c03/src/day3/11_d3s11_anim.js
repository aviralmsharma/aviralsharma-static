/* ---------- d3s11: database chooser - describe the workload, see the engine and why the others lose ---------- */
(function(){
  var el = document.getElementById('a-d3s11-chooser'); if (!el) return;
  var Q = [
    {k:'read', t:'How does the application read data?', o:[['key','By key or a few known access patterns'], ['sql','Ad hoc SQL with joins and multi-row transactions'], ['doc','Queries on fields inside JSON documents'], ['graph','Following relationships many hops deep'], ['time','Time windows and aggregates on metrics'], ['scan','Scans and aggregates over billions of rows (BI)']]},
    {k:'lat', t:'Latency needed?', o:[['us','Microseconds'], ['ms','Single-digit milliseconds'], ['any','Tens of ms or seconds is fine']]},
    {k:'rec', t:'Is this store the system of record?', o:[['yes','Yes, it holds the only durable copy'], ['no','No, it sits in front of another database']]},
    {k:'scale', t:'Write volume?', o:[['one','Fits one writer instance'], ['more','More than one writer instance can handle']]},
    {k:'geo', t:'Regions and consistency?', o:[['one','One Region, Multi-AZ'], ['async','Several Regions, asynchronous copies are fine'], ['strong','Active-active in several Regions with strong consistency']]},
    {k:'compat', t:'Existing engine or feature to keep?', o:[['none','None'], ['comm','Oracle, SQL Server or Db2 features'], ['pgext','PostgreSQL extensions (pgvector, PostGIS), triggers'], ['mongo','MongoDB API'], ['cass','Apache Cassandra (CQL)'], ['influx','InfluxDB API']]}
  ];
  var st = {read:'sql', lat:'ms', rec:'yes', scale:'one', geo:'one', compat:'none'};
  var NAMES = {
    rds:'Amazon RDS', aur:'Aurora MySQL / PostgreSQL', dsql:'Aurora DSQL', lim:'Aurora PostgreSQL Limitless Database', ddb:'Amazon DynamoDB',
    docdb:'Amazon DocumentDB', ks:'Amazon Keyspaces', nep:'Amazon Neptune', ec:'Amazon ElastiCache', mdb:'Amazon MemoryDB', ts:'Timestream for InfluxDB', rs:'Amazon Redshift'
  };
  function pick(){
    var s = st;
    if (s.compat === 'mongo') return {id:'docdb', why:'Managed document database with <b>MongoDB compatibility</b>: existing drivers and queries keep working, documents are indexed on any field.' + (s.geo !== 'one' ? ' Global clusters add up to 10 read-only secondary Regions with typical lag under 1 s (asynchronous, so not strongly consistent across Regions).' : '')};
    if (s.compat === 'cass') return {id:'ks', why:'Serverless, <b>Cassandra-compatible</b> (CQL drivers and code keep working), single-digit ms at high write rates, no clusters to run.' + (s.geo !== 'one' ? ' Multi-Region replication gives active-active tables with local reads and writes in each Region.' : '')};
    if (s.compat === 'influx' || s.read === 'time') return {id:'ts', why:'Managed <b>InfluxDB</b> for IoT, metrics and telemetry: fast ingestion and time-window queries. Timestream for LiveAnalytics is closed to new customers, so it is not an option for a new design.'};
    if (s.compat === 'comm') return {id:'rds', why:'Only <b>RDS</b> runs Oracle, SQL Server and Db2 as managed engines. Use Multi-AZ for HA and read replicas for read scale (next section). Moving off the commercial engine later is a migration topic (Day 5).'};
    if (s.read === 'scan') return {id:'rs', why:'Columnar, massively parallel <b>warehouse</b>: big scans and aggregates are what it is built for. Feed it from the OLTP databases with <b>zero-ETL</b> instead of running reports on the primary.'};
    if (s.lat === 'us') {
      if (s.rec === 'yes') return {id:'mdb', why:'Durable <b>in-memory primary</b> database: writes are acknowledged after they reach a <b>Multi-AZ transaction log</b>, reads take microseconds, writes single-digit ms, 99.99% availability.' + (s.geo !== 'one' ? ' MemoryDB Multi-Region adds active-active Regions (up to 99.999%).' : '')};
      return {id:'ec', why:'A <b>cache</b> in front of the system of record: microsecond reads for hot data, cache-aside or write-through patterns, TTLs. Losing a node costs cache misses, not data.'};
    }
    if (s.read === 'graph') return {id:'nep', why:'<b>Neptune Database</b> stores nodes and edges natively (Gremlin, openCypher, SPARQL), so multi-hop traversals stay fast where SQL would need chains of self-joins. For algorithms over the whole graph (PageRank, communities, GraphRAG) load it into <b>Neptune Analytics</b>.'};
    if (s.read === 'doc') return {id:'docdb', why:'Nested <b>JSON documents</b> whose shape varies, indexed and queried on any field. DynamoDB would need every query planned as a key design.'};
    if (s.read === 'key') return {id:'ddb', why:'Keys are <b>hashed to partitions</b>, so each lookup touches one partition at any table size: serverless, single-digit ms, on-demand or provisioned capacity.' + (s.geo === 'strong' ? ' For strong consistency across Regions use <b>global tables with MRSC</b> (multi-Region strong consistency).' : (s.geo === 'async' ? ' <b>Global tables</b> (MREC) give multi-active Regions with asynchronous replication.' : ''))};
    /* relational */
    if (s.geo === 'strong') {
      if (s.compat === 'pgext') return {id:'aur', why:'Conflict: extensions and triggers point to <b>Aurora PostgreSQL</b>, but its <b>Global Database</b> replicates <b>asynchronously</b> (typical lag under 1 s, one writer Region). If strong multi-Region consistency is a hard requirement, remove the extension dependency and use Aurora DSQL.'};
      return {id:'dsql', why:'Active-active endpoints in two peered Regions plus a witness Region, <b>synchronous</b> replication, strongly consistent reads and writes in both, no failover to run. Designed for 99.999% multi-Region availability. The app must retry optimistic-concurrency conflicts (SQLSTATE 40001).'};
    }
    if (s.scale === 'more') {
      if (s.compat === 'pgext') return {id:'lim', why:'Keeps the <b>Aurora PostgreSQL</b> engine and scales writes and storage by <b>sharding on a key</b> behind routers that present one database. Collocate tables that are joined on the shard key; copy small lookup tables as reference tables.'};
      return {id:'lim', why:'Sharded Aurora PostgreSQL behind routers: write throughput and storage beyond one instance with one database image. <b>Aurora DSQL</b> is the other option if the app fits its SQL subset: it scales writes without a shard key.'};
    }
    return {id:'aur', why:'Relational default: compute on a <b>shared cluster volume</b> (six copies in three AZs), up to 15 replicas with lag usually well under 100 ms, Serverless capacity if load is spiky.' + (s.geo === 'async' ? ' Add <b>Aurora Global Database</b> for read-only Regions with typical lag under 1 s and Regional DR.' : '') + (s.compat === 'none' ? ' If you want no instances at all, Aurora DSQL also fits a new app that stays inside its SQL surface.' : '')};
  }
  function lose(id, rid){
    var s = st, rel = s.read === 'sql';
    switch (id) {
      case 'rds': if (s.compat === 'comm') return 'Chosen engine family.';
        if (s.scale === 'more') return 'One writer instance with its own EBS storage; no built-in write scale-out.';
        if (s.geo === 'strong') return 'Cross-Region read replicas are asynchronous and read-only.';
        return rel ? 'Works, but Aurora gives shared Multi-AZ storage, faster failover and more, lower-lag replicas for the same engines.' : 'A relational engine for a non-relational access pattern.';
      case 'aur': if (s.compat === 'comm') return 'Only MySQL- and PostgreSQL-compatible; no Oracle, SQL Server or Db2 features.';
        if (s.geo === 'strong') return 'Global Database is asynchronous with one writer Region: no strong multi-Region consistency.';
        if (s.scale === 'more') return 'One writer per cluster; writes cannot scale out.';
        return rel ? 'Good fit.' : 'Relational model for a ' + (s.read === 'key' ? 'key lookup' : 'non-relational') + ' pattern; you size and scale instances yourself.';
      case 'dsql': if (s.compat === 'pgext') return 'No extensions such as pgvector or PostGIS, no triggers or stored procedures.';
        if (s.compat === 'comm') return 'PostgreSQL-compatible only.';
        if (!rel) return 'Relational engine; the access pattern does not need SQL.';
        return 'Optimistic concurrency means retries, and a transaction modifies at most 3,000 rows; unnecessary if one writer in one Region is enough.';
      case 'lim': if (s.scale !== 'more') return 'Sharding adds moving parts when one writer is enough.';
        if (s.geo === 'strong') return 'Sharding scales writes but does not give strongly consistent multi-Region writes.';
        return rel ? 'Needs a good shard key; cross-shard joins cost more.' : 'Relational engine for a non-relational pattern.';
      case 'ddb': if (rel || s.read === 'scan') return 'No joins or ad hoc queries; every query must be planned as a key or index design.';
        if (s.lat === 'us') return 'Single-digit ms, not microseconds (DAX would add a cache).';
        return 'Fine for key lookups, but this pattern needs ' + (s.read === 'graph' ? 'graph traversals.' : (s.read === 'doc' ? 'queries on arbitrary document fields.' : 'a specialised engine.'));
      case 'docdb': if (s.read === 'doc' || s.compat === 'mongo') return 'Good fit for documents.';
        return 'Document model; ' + (rel ? 'weaker fit for strict relational integrity across many tables.' : 'not optimised for this pattern.');
      case 'ks': if (s.compat === 'cass') return 'Good fit for Cassandra workloads.';
        return 'Wide-column, CQL; no joins, and only worth it for Cassandra-style designs.';
      case 'nep': if (s.read !== 'graph') return 'Graph engine; data in this workload is not highly connected.';
        return 'Good fit.';
      case 'ec': if (s.rec === 'yes') return 'A cache: the system of record must live elsewhere (MemoryDB is the durable in-memory option).';
        return s.lat === 'us' ? 'Good fit as a cache.' : 'Adds microsecond reads you did not ask for; add it later in front of the main store if needed.';
      case 'mdb': if (s.lat !== 'us') return 'In-memory pricing for latency the workload does not need.';
        return s.rec === 'no' ? 'Durability you pay for twice when another database is already the source of truth.' : 'Good fit.';
      case 'ts': if (s.read !== 'time' && s.compat !== 'influx') return 'Time-series engine; this is not time-series data.';
        return 'Good fit.';
      case 'rs': if (s.read !== 'scan') return 'Columnar warehouse for big scans; poor at many small single-row transactions.';
        return 'Good fit.';
    }
    return '';
  }
  function draw(){
    var r = pick();
    var others = Object.keys(NAMES).filter(function(k){ return k !== r.id; });
    el.innerHTML = '<div class="anim-h"><b>&#9654; Database chooser: describe the workload</b></div><div class="stage">' +
      Q.map(function(q){
        var dim = (q.k === 'rec' && st.lat !== 'us') || ((q.k === 'scale') && st.read !== 'sql');
        return '<div style="margin:0 0 8px' + (dim ? ';opacity:.55' : '') + '"><div class="small" style="color:var(--ink);font-weight:600;margin-bottom:3px">' + q.t + (dim ? ' <span style="font-weight:400;color:var(--muted)">(does not change the answer for this read pattern)</span>' : '') + '</div>' +
          q.o.map(function(o){ return '<button class="btn sm' + (st[q.k] === o[0] ? ' pri' : '') + '" data-k="' + q.k + '" data-v="' + o[0] + '" style="margin:0 6px 4px 0">' + o[1] + '</button>'; }).join('') + '</div>';
      }).join('') +
      '<div class="pop" style="margin-top:10px;border:2px solid var(--ok);border-radius:10px;padding:10px 14px;background:var(--tint-g)"><div style="font-weight:700;font-size:1.02rem">Recommended: ' + NAMES[r.id] + '</div><div style="margin-top:4px;font-size:.9rem">' + r.why + '</div></div>' +
      '<div style="margin-top:10px"><div class="small" style="color:var(--ink);font-weight:600;margin-bottom:4px">Why the others lose for this workload</div>' +
      '<table class="t" style="font-size:.82rem;margin:0"><tr><th>Option</th><th>Reason</th></tr>' +
      others.map(function(k){ var why = lose(k, r.id); if (why.indexOf('Good fit') === 0) why = 'Would fit part of the workload, but a stronger requirement you chose (compatibility, latency or Regions) decides for ' + NAMES[r.id] + '.'; return '<tr><td>' + NAMES[k] + '</td><td>' + why + '</td></tr>'; }).join('') + '</table></div></div>';
  }
  el.addEventListener('click', function(e){
    var b = e.target.closest('[data-k]'); if (!b) return;
    st[b.getAttribute('data-k')] = b.getAttribute('data-v'); draw();
  });
  draw();
})();
