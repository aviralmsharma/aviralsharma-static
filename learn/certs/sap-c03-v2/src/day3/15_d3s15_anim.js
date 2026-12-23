/* ---------- d3s15: one Athena query through the catalog, Lake Formation and Iceberg ---------- */
(function(){
  var COLS = ['order_id', 'customer_email', 'country', 'order_date', 'total'];
  var ROWS = [
    ['o-1001', 'ana@example.com', 'DE', '2026-12-01', '120.00'],
    ['o-1002', 'li@example.com', 'FR', '2026-12-01', '75.50'],
    ['o-1003', 'max@example.com', 'DE', '2026-12-01', '18.90'],
    ['o-1004', 'eva@example.com', 'IT', '2026-12-01', '240.00']
  ];
  Anim('a-d3s15-query', {
    title:'One query, four checkpoints: Athena, Glue Data Catalog, Lake Formation, Iceberg files in S3',
    intro:'The role <b>Analyst-DE</b> runs <code>SELECT * FROM sales.orders WHERE order_date = DATE \'2026-12-01\'</code> in Athena. The table is Iceberg in a registered S3 location. Lake Formation grants Analyst-DE <code>SELECT</code> through a data filter: all columns except <b>customer_email</b>, rows where <b>country = \'DE\'</b>. Analyst-DE has <b>no S3 permissions</b>. Press <b>Step</b>.',
    init:function(){ return {hl:'athena', meta:false, cols:null, creds:false, files:null, rows:null, direct:null, tt:false}; },
    steps:[
      {c:'Athena parses the SQL and asks the <b>Glue Data Catalog</b> for <code>sales.orders</code>. The table entry says: type <b>ICEBERG</b>, location <code>s3://lake/curated/orders/</code>, and a pointer to the current Iceberg metadata file.', f:function(s){ s.hl = 'catalog'; s.meta = true; }},
      {p:'Predict: the query says SELECT *. Which columns does Athena get back from the catalog for this user?', c:'The catalog checks <b>Lake Formation</b> before answering and returns only the metadata the user may see: <b>four columns</b>, no customer_email. To this user the column simply does not exist, so SELECT * cannot leak it.', f:function(s){ s.hl = 'lf'; s.cols = ['order_id', 'country', 'order_date', 'total']; }},
      {c:'The location is <b>registered</b>, so Athena asks Lake Formation for access to the data. Lake Formation <b>vends temporary credentials</b> scoped to the table location. This is why the analyst needs no <code>s3:GetObject</code> of their own.', f:function(s){ s.hl = 'lf'; s.creds = true; }},
      {c:'With those credentials Athena reads the Iceberg <b>metadata file</b>, then the <b>manifest list</b> and <b>manifests</b>. Partition values and per-file column statistics show that only <b>3 of 40 data files</b> can contain 2026-12-01. No S3 prefix listing is needed.', f:function(s){ s.hl = 's3'; s.files = {total:40, read:3}; }},
      {c:'Athena reads those Parquet files, then applies the <b>row filter</b> (country = \'DE\') and drops the hidden column before returning results. Two rows come back. The FR and IT rows were read by the engine but never reach the user.', f:function(s){ s.hl = 'result'; s.rows = [0, 2]; }},
      {p:'Predict: the analyst copies the S3 path from the table details and runs aws s3 cp on one data file. What happens?', c:'<b>AccessDenied.</b> Lake Formation vends credentials only to <b>integrated engines</b> acting for an authorized user. A direct S3 call is judged by IAM and the bucket policy, and neither allows Analyst-DE. That is the point: the only door to the data is the one that enforces the filter.', f:function(s){ s.hl = 's3'; s.direct = true; }},
      {c:'Last, time travel: <code>... FOR TIMESTAMP AS OF TIMESTAMP \'2026-11-30 00:00:00 UTC\'</code>. Athena follows an <b>older snapshot</b> in the same metadata, so it reads a different set of files, and the <b>same Lake Formation filter</b> still applies. Snapshots last only until retention expires them.', f:function(s){ s.hl = 'result'; s.direct = null; s.tt = true; }}
    ],
    render:function(s, el){
      function node(key, title, sub, col){
        var on = s.hl === key;
        return '<div class="' + (on ? 'pop' : '') + '" style="flex:1;min-width:130px;border:2px solid ' + (on ? col : 'var(--line2)') + ';border-radius:10px;padding:8px;background:' + (on ? 'var(--tint-p)' : 'var(--card)') + '"><div style="display:inline-block;padding:2px 8px;border-radius:6px;color:#fff;font-size:.8rem;background:' + col + '">' + title + '</div><div class="small" style="margin-top:6px">' + sub + '</div></div>';
      }
      var catSub = s.meta ? 'ICEBERG table<br>s3://lake/curated/orders/<br>metadata pointer v57' : 'waiting';
      var lfSub = s.cols ? ('Data filter: ' + s.cols.length + ' of 5 columns, rows country = DE' + (s.creds ? '<br><b>Temporary credentials vended</b>' : '')) : 'no check yet';
      var s3Sub = s.files ? ('metadata &rarr; manifest list &rarr; manifests<br>reads <b>' + s.files.read + ' of ' + s.files.total + '</b> data files') : 'not read yet';
      if (s.direct) s3Sub += '<br><b style="color:var(--bad)">aws s3 cp: AccessDenied</b>';
      var resSub = s.rows ? (s.rows.length + ' rows returned' + (s.tt ? '<br>snapshot as of 2026-11-30' : '')) : 'no result';
      var flow = '<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:stretch">' +
        node('athena', 'Athena', 'Analyst-DE runs SELECT *', '#8C4FFF') +
        node('catalog', 'Glue Data Catalog', catSub, '#8C4FFF') +
        node('lf', 'Lake Formation', lfSub, '#DD344C') +
        node('s3', 'S3: Iceberg files', s3Sub, '#7AA116') +
        node('result', 'Result', resSub, '#ED7100') + '</div>';
      var tbl = '<div class="tw" style="margin-top:10px"><table class="t"><tr>' + COLS.map(function(c){
        var hidden = s.cols && s.cols.indexOf(c) < 0;
        return '<th style="' + (hidden ? 'text-decoration:line-through;color:var(--muted)' : '') + '">' + esc(c) + (hidden ? ' (hidden)' : '') + '</th>';
      }).join('') + '</tr>' + ROWS.map(function(r, i){
        var out = s.rows && s.rows.indexOf(i) < 0;
        return '<tr style="' + (out ? 'opacity:.35' : '') + '">' + r.map(function(v, j){
          var hidden = s.cols && s.cols.indexOf(COLS[j]) < 0;
          return '<td style="' + (hidden ? 'background:var(--tint-r)' : (s.rows && !out ? 'background:var(--tint-g)' : '')) + '">' + (hidden ? '-' : esc(v)) + '</td>';
        }).join('') + '</tr>';
      }).join('') + '</table></div><div class="small" style="margin-top:4px">' + (s.rows ? 'Green rows reach the user; faded rows are removed by the row filter; red cells are the hidden column.' : 'Rows in the table (what the engine could read).') + '</div>';
      el.innerHTML = flow + tbl;
    }
  });
})();
