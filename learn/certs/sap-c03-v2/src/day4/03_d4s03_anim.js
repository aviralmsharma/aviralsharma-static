/* ---------- d4s03: (1) ingestion step by step, (2) one question to a cited answer, (3) vector store chooser ---------- */
(function(){
  function box(on, col, title, sub){
    return '<div class="' + (on ? 'pop' : '') + '" style="flex:1;min-width:110px;border:2px solid ' + (on ? col : 'var(--line2)') + ';border-radius:10px;padding:8px;background:' + (on ? 'var(--tint-p)' : 'var(--card)') + '"><div style="display:inline-block;padding:2px 8px;border-radius:6px;color:#fff;font-size:.8rem;background:' + col + '">' + title + '</div><div class="small" style="margin-top:6px">' + sub + '</div></div>';
  }
  function panel(html){
    return '<div style="margin-top:10px;border:1px solid var(--line2);border-radius:10px;padding:10px;background:var(--soft)">' + html + '</div>';
  }

  /* ===== 1. Ingestion ===== */
  Anim('a-d4s03-ingest', {
    title:'Ingestion: one PDF becomes searchable chunks',
    intro:'Example Corp uploads <code>leave-policy-de.pdf</code> to the S3 data source of a customer-managed knowledge base on OpenSearch Serverless. Next to it sits <code>leave-policy-de.pdf.metadata.json</code>: <code>{"metadataAttributes": {"country": "DE", "allowed_groups": ["emp-de", "hr"]}}</code>. The key numbers are in a table on page 3. Press <b>Step</b>.',
    init:function(){ return {hl:'src', job:false, parser:null, chunks:false, vec:false, stored:false, resync:false, direct:false}; },
    steps:[
      {c:'A <b>sync</b> starts: <code>StartIngestionJob</code> on the data source. The KB service role lists the bucket and compares it with what is already indexed. One new file and its metadata file are found; nothing else is touched.', f:function(s){ s.hl = 'src'; s.job = true; }},
      {p:'Predict: with the default parser, what happens to the table on page 3 (leave type, weeks, country)?', c:'The <b>default parser</b> outputs text only, so the table arrives as a flat run of words and numbers and the link between "parental" and "14" is weak. Switching the data source to a <b>BDA or foundation model parser</b> keeps the table as rows with headers. The cost: every PDF in the source is now parsed and billed that way.', f:function(s){ s.hl = 'parse'; s.parser = 'fm'; }},
      {c:'<b>Hierarchical chunking</b>: each section becomes a <b>parent</b> chunk, split into small <b>child</b> chunks. Children are what the search will match (precise); the parent is what the model will read (context). The table row ends up in its own child chunk.', f:function(s){ s.hl = 'chunk'; s.chunks = true; }},
      {c:'Each child chunk goes through <b>Titan Text Embeddings V2</b> at 1,024 dimensions: one list of 1,024 numbers per chunk. The same model and dimension must later embed every question.', f:function(s){ s.hl = 'embed'; s.vec = true; }},
      {c:'The store writes, per chunk: the <b>vector</b>, the <b>text</b>, the <b>source URI</b> and page number for citations, and the <b>metadata</b> (country, allowed_groups) copied from the sidecar file. Those attributes are what a filter will match at query time.', f:function(s){ s.hl = 'store'; s.stored = true; }},
      {p:'Predict: next month HR edits only this PDF and runs the sync again. What does the job process?', c:'Only the <b>changed document</b>: its old chunks are removed and the new version is parsed, chunked, embedded and stored. Unchanged files are skipped. A file deleted from S3 has its chunks removed at the next sync. Between syncs the KB still answers from the <b>old version</b>.', f:function(s){ s.hl = 'src'; s.resync = true; }},
      {c:'Urgent fix? <code>IngestKnowledgeBaseDocuments</code> writes a document straight into the index without a full sync (S3 and custom sources). With S3, make the same change in the bucket too, or the next sync puts the old version back.', f:function(s){ s.hl = 'store'; s.direct = true; }}
    ],
    render:function(s, el){
      var srcSub = 'leave-policy-de.pdf<br>+ .metadata.json' + (s.job ? '<br><b>sync: 1 new file</b>' : '') + (s.resync ? '<br><b>re-sync: 1 changed, rest skipped</b>' : '');
      var parseSub = s.parser ? 'FM / BDA parser:<br>table kept as rows' : 'waiting';
      var chunkSub = s.chunks ? 'hierarchical:<br>2 parents, 5 children' : 'waiting';
      var embSub = s.vec ? 'Titan Text V2<br>1,024 dimensions' : 'waiting';
      var stSub = s.stored ? 'vector + text + source<br>+ country, allowed_groups' + (s.direct ? '<br><b>direct ingest</b>' : '') : 'empty';
      var flow = '<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:stretch">' +
        box(s.hl === 'src', '#7AA116', '1 S3 source', srcSub) +
        box(s.hl === 'parse', '#01A88D', '2 Parse', parseSub) +
        box(s.hl === 'chunk', '#01A88D', '3 Chunk', chunkSub) +
        box(s.hl === 'embed', '#01A88D', '4 Embed', embSub) +
        box(s.hl === 'store', '#527FFF', '5 Vector store', stSub) + '</div>';
      var detail = '';
      if (s.hl === 'src' && !s.job) detail = '<b>Page 3 table</b> (as a human sees it): Parental leave | 14 weeks | DE &middot; Sick leave | 6 weeks paid | DE &middot; Annual leave | 30 days | DE';
      else if (s.hl === 'src' && s.job && !s.resync) detail = 'Index before: 0 chunks from this file. Other files in the bucket: unchanged, not reprocessed.';
      else if (s.hl === 'parse') detail = '<div class="two"><div><b>Default parser output</b><div class="small" style="background:var(--tint-r);padding:6px;border-radius:6px;margin-top:4px">Leave type Duration Country Parental leave 14 weeks DE Sick leave 6 weeks paid DE Annual leave 30 days DE</div></div><div><b>FM or BDA parser output</b><div class="small" style="background:var(--tint-g);padding:6px;border-radius:6px;margin-top:4px">| Leave type | Duration | Country |<br>| Parental leave | 14 weeks | DE |<br>| Sick leave | 6 weeks paid | DE |<br>| Annual leave | 30 days | DE |</div></div></div>';
      else if (s.hl === 'chunk') detail = '<div style="display:flex;gap:10px;flex-wrap:wrap"><div style="flex:1;min-width:200px;border:2px solid #01A88D;border-radius:8px;padding:6px"><b class="small">Parent P1: Section 2 Leave entitlements</b><div style="display:flex;gap:4px;margin-top:6px;flex-wrap:wrap"><span class="chip">C1 intro</span><span class="chip">C2 table: parental 14 weeks</span><span class="chip">C3 table: sick, annual</span></div></div><div style="flex:1;min-width:200px;border:2px solid #01A88D;border-radius:8px;padding:6px"><b class="small">Parent P2: Section 3 How to request leave</b><div style="display:flex;gap:4px;margin-top:6px;flex-wrap:wrap"><span class="chip">C4 HR portal steps</span><span class="chip">C5 approval by manager</span></div></div></div><div class="small" style="margin-top:6px">Search matches a child (C2); the KB returns its parent (P1) so the model sees the whole section.</div>';
      else if (s.hl === 'embed') detail = '<code>C2 "Parental leave | 14 weeks | DE"</code> &rarr; <code>[0.021, -0.113, 0.087, ... 1,021 more]</code><div class="small" style="margin-top:4px">Numbers are illustrative. What matters: one fixed-length vector per child chunk, from one model.</div>';
      else if (s.hl === 'store' && !s.direct) detail = '<div class="tw"><table class="t"><tr><th>chunk</th><th>vector</th><th>text</th><th>source</th><th>country</th><th>allowed_groups</th></tr><tr><td>C2</td><td>[0.021, ...]</td><td>Parental leave | 14 weeks</td><td>s3://hr/leave-policy-de.pdf p.3</td><td>DE</td><td>emp-de, hr</td></tr><tr><td>C4</td><td>[-0.040, ...]</td><td>Request leave in the HR portal</td><td>s3://hr/leave-policy-de.pdf p.4</td><td>DE</td><td>emp-de, hr</td></tr></table></div>';
      else if (s.resync) detail = 'Re-sync: <b>remove</b> old chunks of leave-policy-de.pdf, <b>add</b> chunks of the new version. Other documents: skipped. Cost and time scale with what changed, not with the bucket.';
      else if (s.direct) detail = 'Direct ingestion: the index changes now; the S3 bucket does not, unless you change it too. Do not run it at the same time as a sync job.';
      el.innerHTML = flow + (detail ? panel(detail) : '');
    }
  });

  /* ===== 2. Query path ===== */
  var CH = [
    {id:'US-1', t:'US policy: parental leave, 12 weeks', c:'US', g:'emp-us', v:0.89, r:0.41},
    {id:'DE-HR', t:'DE manager guidance: leave disputes', c:'DE', g:'hr', v:0.84, r:0.38},
    {id:'DE-2', t:'DE table: parental leave | 14 weeks', c:'DE', g:'emp-de', v:0.81, r:0.93},
    {id:'DE-1', t:'DE leave entitlements: introduction', c:'DE', g:'emp-de', v:0.86, r:0.57},
    {id:'FR-1', t:'FR policy: conge parental', c:'FR', g:'emp-fr', v:0.80, r:0.35},
    {id:'GL-1', t:'Global: how to request leave in the HR portal', c:'GLOBAL', g:'emp-de, emp-fr, emp-us', v:0.78, r:0.49}
  ];
  function allowed(x){ return (x.c === 'DE' || x.c === 'GLOBAL') && x.g.indexOf('emp-de') >= 0; }
  Anim('a-d4s03-query', {
    title:'One question to a cited answer: embed, filter, search, rerank, generate',
    intro:'Ana works in Germany (token claims: <code>country=DE</code>, <code>groups=[emp-de]</code>). She asks: <b>"How many weeks of parental leave do I get?"</b> The app backend calls the knowledge base. Scores below are illustrative. Press <b>Step</b>.',
    init:function(){ return {hl:'q', qv:false, list:null, filt:false, rer:false, top:null, ans:false, ground:false}; },
    steps:[
      {c:'The KB embeds the question with the <b>same embedding model</b> used at ingestion, giving one question vector in the same space as the chunks.', f:function(s){ s.hl = 'emb'; s.qv = true; }},
      {p:'Predict: with no filter, which chunk is the closest match to the question vector?', c:'The <b>US policy chunk</b> scores highest: it is about exactly the same topic. Similarity measures topic, not "true for this user". The HR-only manager guidance also ranks high. Without a filter both would reach the model.', f:function(s){ s.hl = 'search'; s.list = 'all'; }},
      {c:'The backend builds a <b>metadata filter from Ana\'s verified token</b>, never from the request body: <code>andAll[ in(country, [DE, GLOBAL]), listContains(allowed_groups, emp-de) ]</code>. The search now considers only chunks Ana may read: the US, FR and HR-only chunks are gone before ranking.', f:function(s){ s.hl = 'search'; s.list = 'filt'; s.filt = true; }},
      {p:'Predict: a reranker now scores the question and each remaining chunk together. Which chunk moves to the top?', c:'The <b>table chunk DE-2</b>. The first pass compared two vectors made separately, and the introduction chunk "sounded" closer. The reranker reads question and chunk as a pair and sees that DE-2 holds the actual answer. A reranker can only reorder what the search returned.', f:function(s){ s.hl = 'rerank'; s.rer = true; }},
      {c:'The best chunks (hierarchical chunking returns their <b>parent</b> sections) go into the prompt template with an instruction to answer only from these sources. With <b>RetrieveAndGenerate</b> the KB does this and calls the model or inference profile you named; with <b>Retrieve</b> your code would build this prompt itself.', f:function(s){ s.hl = 'gen'; s.top = ['DE-2', 'DE-1', 'GL-1']; }},
      {c:'The model answers: <i>"You get 14 weeks of parental leave [1]. Request it in the HR portal [2]."</i> The response carries <b>citations</b>: each part of the answer points to its source chunk and S3 location (page 3 and page 4), so the app can link them.', f:function(s){ s.hl = 'gen'; s.ans = true; }},
      {c:'Optional last gate: a guardrail with a <b>contextual grounding check</b> (Day 4, Guardrails) compares the answer with the retrieved text and can block an answer that is not supported, for example if the model had added "plus 2 weeks bonus".', f:function(s){ s.hl = 'gen'; s.ground = true; }}
    ],
    render:function(s, el){
      var flow = '<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:stretch">' +
        box(s.hl === 'q', '#ED7100', 'Question', 'Ana, DE, emp-de') +
        box(s.hl === 'emb', '#01A88D', 'Embed', s.qv ? 'question vector<br>[0.034, -0.090, ...]' : 'waiting') +
        box(s.hl === 'search', '#527FFF', 'Search', s.list ? ('top-k by similarity' + (s.filt ? '<br><b>+ metadata filter</b>' : '<br>no filter')) : 'waiting') +
        box(s.hl === 'rerank', '#01A88D', 'Rerank', s.rer ? 'question + chunk<br>scored as pairs' : 'not yet') +
        box(s.hl === 'gen', '#01A88D', 'Generate', s.ans ? 'answer + 2 citations' + (s.ground ? '<br>grounding: pass' : '') : (s.top ? 'prompt with 3 sources' : 'not yet')) + '</div>';
      var body = '';
      if (s.list) {
        var rows = CH.slice();
        var key = s.rer ? 'r' : 'v';
        rows.sort(function(a, b){
          var oa = s.filt && !allowed(a) ? 1 : 0, ob = s.filt && !allowed(b) ? 1 : 0;
          return (oa - ob) || (b[key] - a[key]);
        });
        body = '<div class="tw"><table class="t"><tr><th>#</th><th>Chunk</th><th>country</th><th>allowed_groups</th><th>vector score</th>' + (s.rer ? '<th>rerank score</th>' : '') + '</tr>' +
          rows.map(function(x, i){
            var out = s.filt && !allowed(x);
            var inTop = s.top && s.top.indexOf(x.id) >= 0;
            var bg = out ? 'background:var(--tint-r);opacity:.45' : (inTop ? 'background:var(--tint-g)' : '');
            return '<tr style="' + bg + '"><td>' + (out ? '-' : (i + 1)) + '</td><td>' + esc(x.id) + ': ' + esc(x.t) + (out ? ' <b>(filtered out)</b>' : '') + '</td><td>' + x.c + '</td><td>' + x.g + '</td><td>' + x.v.toFixed(2) + '</td>' + (s.rer ? '<td>' + (out ? '-' : x.r.toFixed(2)) + '</td>' : '') + '</tr>';
          }).join('') + '</table></div>';
        if (s.ans) body += panel('<b>Answer:</b> You get 14 weeks of parental leave <sup>[1]</sup>. Request it in the HR portal <sup>[2]</sup>.<div class="small" style="margin-top:4px">[1] s3://hr/leave-policy-de.pdf, page 3 &middot; [2] s3://hr/leave-request-global.pdf, page 1</div>' + (s.ground ? '<div class="small" style="margin-top:4px;color:var(--ok)"><b>Contextual grounding check: supported by sources, relevant to the question.</b></div>' : ''));
      } else {
        body = panel('Chunks in the index for this topic: ' + CH.length + ' (US, DE, FR, global, HR-only). The search has not run yet.');
      }
      el.innerHTML = flow + '<div style="margin-top:10px">' + body + '</div>';
    }
  });

  /* ===== 3. Vector store chooser ===== */
  var el = document.getElementById('a-d4s03-chooser'); if (!el) return;
  var R = [
    {k:'none', q:'No vector database to run; sources in SharePoint or Confluence; per-user document permissions', a:'Bedrock Managed Knowledge Base (2026-06)', why:'Bedrock runs storage, embeddings and reranking, offers native connectors and <b>ACL-aware retrieval</b> (deny overrides allow, live checks for some connectors). Since 30 Sep 2026 new SharePoint and Confluence connectors cannot be created on customer-managed KBs.', risk:'Launched after the exam guide was drafted. ACL awareness is filtering, not authorization: your app must pass a verified identity.'},
    {k:'cheap', q:'Hundreds of millions of vectors, queried a few times an hour, lowest cost', a:'Amazon S3 Vectors', why:'Built for <b>large, infrequently queried</b> sets: up to 2 billion vectors per index and up to 90% lower cost to upload, store and query (AWS figure); warm queries typically under 100 ms.', risk:'Float32 only, 1 KB and 35 metadata keys per vector with a KB, no startsWith or stringContains filters, avoid hierarchical chunking.'},
    {k:'hybrid', q:'Users search exact part numbers and error codes as well as concepts; high query rate', a:'Amazon OpenSearch Serverless', why:'Supports <b>hybrid</b> keyword plus vector search in a KB, the richest filter set (in, listContains) and binary vectors, with no cluster to manage.', risk:'Use the faiss engine for filtering. Costs more than S3 Vectors for a cold archive.'},
    {k:'pg', q:'The app already runs on PostgreSQL and vectors should sit next to relational data', a:'Amazon Aurora PostgreSQL with pgvector', why:'One engine for app data and vectors, SQL joins, familiar operations; KB hybrid search is supported.', risk:'You size and scale the cluster. Put KB metadata in one indexed custom metadata column.'},
    {k:'graph', q:'Questions span entities and relationships across many documents (which supplier links to which failed part)', a:'Amazon Neptune Analytics (GraphRAG)', why:'The KB builds embeddings plus an <b>entity-relationship graph</b> and combines vector search with graph traversal, which plain similarity search cannot do for multi-hop questions.', risk:'More components than a plain vector index; only worth it when relationships drive the answers.'},
    {k:'domain', q:'The team already operates an OpenSearch Service domain and wants cluster-level tuning', a:'Amazon OpenSearch Service managed cluster', why:'Reuses the domain, its skills and tooling; binary vectors supported.', risk:'You own sizing, patching and scaling.'},
    {k:'saas', q:'The company has standardized on Pinecone, Redis Enterprise Cloud or MongoDB Atlas', a:'The partner store the company already runs', why:'All three are supported KB vector stores; MongoDB Atlas also supports hybrid search.', risk:'Credentials in a Secrets Manager secret; review where the partner service runs for residency.'},
    {k:'sql', q:'Questions are about totals and trends in a Redshift data warehouse', a:'No vector store: structured data retrieval', why:'A KB with an Amazon Redshift query engine turns the question into <b>SQL</b> (GenerateQuery) and answers from the query result, so sums and counts are exact.', risk:'Charged per SQL generation request; good table and column descriptions improve the SQL.'}
  ];
  var cur = 'hybrid';
  function draw(){
    var x = R.filter(function(r){ return r.k === cur; })[0];
    el.innerHTML = '<div class="anim-h"><b>&#9654; Vector store chooser: pick the requirement that dominates</b></div><div class="stage">' +
      '<div style="display:flex;flex-direction:column;gap:6px">' + R.map(function(r){
        var on = r.k === cur;
        return '<button class="btn sm" data-k="' + r.k + '" style="text-align:left;' + (on ? 'outline:2px solid var(--accent);background:var(--tint-p)' : '') + '">' + esc(r.q) + '</button>';
      }).join('') + '</div>' +
      '<div class="pop" style="margin-top:10px;border:2px solid #527FFF;border-radius:10px;padding:10px;background:var(--card)"><div style="display:inline-block;padding:2px 8px;border-radius:6px;color:#fff;background:#527FFF">' + esc(x.a) + '</div>' +
      '<p style="margin:8px 0 4px"><b>Why:</b> ' + x.why + '</p><p class="small" style="margin:0"><b>Watch out:</b> ' + x.risk + '</p></div></div>';
    $$('button[data-k]', el).forEach(function(b){ b.addEventListener('click', function(){ cur = b.getAttribute('data-k'); draw(); }); });
  }
  draw();
})();
