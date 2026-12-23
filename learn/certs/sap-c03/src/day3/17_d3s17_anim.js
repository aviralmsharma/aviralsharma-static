/* ---------- d3s17: pick a sharing need, predict the mechanism, see why ---------- */
(function(){
  var el = document.getElementById('a-d3s17-chooser');
  if (!el) return;
  var M = [
    ['lf', 'Lake Formation grants through AWS RAM', '#DD344C'],
    ['rs', 'Amazon Redshift data sharing', '#8C4FFF'],
    ['s3', 'S3: bucket policy, access points or Access Grants', '#7AA116'],
    ['cr', 'AWS Clean Rooms', '#01A88D'],
    ['dx', 'AWS Data Exchange', '#E7157B']
  ];
  var N = [
    {t:'Internal analytics accounts', a:'lf',
     d:'Twelve analytics accounts in your organization need SELECT on the curated sales tables in the central data lake account, but never the PII columns. New tables appear every week and must be shared without new work. Analysts use Athena.',
     how:['Tag the tables and PII columns with LF-tags (domain=sales, classification=pii) and grant SELECT on <code>domain=sales AND classification=public</code> to the analytics OU (cross-account version settings 3 or later).', 'Lake Formation creates the RAM share; inside the organization it is available at once. New tables with the tags are covered automatically.', 'Each consumer data lake administrator creates a <b>resource link</b> and grants DESCRIBE on it and SELECT on the target to analyst roles. Athena reads producer S3 with vended credentials, no copy.'],
     no:{rs:'The data is open-format tables in S3 read by Athena, not warehouse tables in Redshift managed storage.', s3:'A bucket policy or access point gives whole objects: every column, including PII. No column control.', cr:'The analysts are your own staff and may see rows. Clean Rooms would limit them to approved aggregates for no reason.', dx:'Data Exchange licenses data to subscribers; it is not an internal governance tool and is not on the C03 list.'}},
    {t:'Partner joint analysis, no raw rows', a:'cr',
     d:'A retailer and a consumer brand want campaign attribution: how many customers who saw the brand\'s ads bought in store. Neither company may see the other\'s customer records, and the retailer wants to approve the exact queries.',
     how:['Create a <b>collaboration</b>: the brand is the member who can query and receive results, the retailer approves.', 'Each side adds a <b>configured table</b> (data stays in its S3, Athena, Snowflake or Databricks source) with a <b>custom analysis rule</b> that allows only an approved <b>analysis template</b>.', 'Add <b>differential privacy</b> to stop differencing attacks, or <b>C3R</b> if data must stay encrypted while in use. Only aggregate results leave the room.'],
     no:{lf:'A Lake Formation share gives the partner rows (even if filtered). The requirement is that they see none.', rs:'A datashare exposes live tables to the consumer, so the brand could read retailer rows.', s3:'Any S3 option hands over raw files.', dx:'Data Exchange delivers data to a subscriber; the subscriber then sees all of it.'}},
    {t:'Cross-Region warehouse consumers', a:'rs',
     d:'The ETL warehouse in us-east-1 builds finance marts. A BI team in eu-west-1, in another account, needs live, transactionally consistent data and its own compute so dashboards never slow the ETL. No nightly copies.',
     how:['The producer creates a <b>datashare</b> with the mart schemas and adds the consumer account; the producer account administrator <b>authorizes</b> it.', 'The consumer account administrator <b>associates</b> it with eu-west-1 (or a namespace there) and creates a database from the datashare.', 'Queries run on the consumer\'s warehouse. The consumer pays compute and <b>cross-Region data transfer</b>; the producer pays storage.'],
     no:{lf:'The data lives in Redshift managed storage. Lake Formation can govern datashares, but the sharing mechanism is still the datashare.', s3:'Unloading to S3 and reloading is exactly the copy the stem forbids, and the copy is stale between runs.', cr:'The BI team is internal and must see the rows.', dx:'Data Exchange is for licensing to external subscribers.'}},
    {t:'Raw files for a partner and many users', a:'s3',
     d:'An approved ML partner must read training images under one prefix of your bucket from its own account. Separately, 3,000 employees signed in through IAM Identity Center need per-team prefixes, with each read traced to the person in CloudTrail.',
     how:['For the partner: a grant (or a bucket policy statement) for the partner\'s role on that prefix; the partner\'s IAM policy must allow it too.', 'For the employees: <b>S3 Access Grants</b> maps prefixes to directory groups; the app calls <code>GetDataAccess</code> and gets temporary credentials for just that prefix.', 'With trusted identity propagation, each S3 data event in CloudTrail names the user. Share the Access Grants instance with other accounts through RAM.'],
     no:{lf:'These are image files, not catalog tables; there is nothing to filter by column or row.', rs:'No warehouse is involved.', cr:'The partner must actually receive the files to train on them.', dx:'Data Exchange could deliver files to a paying subscriber, but this is an approved partner and internal staff, not a data product.'}},
    {t:'Sell a dataset to subscribers', a:'dx',
     d:'A market-data company wants to publish a curated dataset, including a Redshift datashare, that other AWS customers can find, subscribe to and pay for.',
     how:['<b>AWS Data Exchange</b> publishes data products (files, APIs, Redshift datashares) that subscribers find and subscribe to.', 'Billing and entitlement are handled by the product subscription.', 'It is <b>not on the C03 services list</b>: recognize it, but expect the exam to focus on the other four.'],
     no:{lf:'Lake Formation shares with known accounts you grant; it has no product catalog or billing.', rs:'A plain datashare to each customer works technically, but you would build subscription and billing yourself.', s3:'Bucket policies per customer do not scale into a commercial product.', cr:'Subscribers want the data itself, not joint aggregate results.'}}
  ];
  var S = {n:0, pick:null};
  function mech(id){ for (var i = 0; i < M.length; i++) if (M[i][0] === id) return M[i]; return null; }
  function draw(){
    var n = N[S.n];
    var tabs = N.map(function(x, i){ return '<button class="btn sm' + (i === S.n ? ' on' : '') + '" data-n="' + i + '"' + (i === S.n ? ' style="outline:2px solid var(--accent)"' : '') + '>' + esc(x.t) + '</button>'; }).join(' ');
    var picks = M.map(function(m){
      var st = '';
      if (S.pick !== null){
        if (m[0] === n.a) st = 'background:var(--tint-g);border-color:var(--ok)';
        else if (m[0] === S.pick) st = 'background:var(--tint-r);border-color:var(--bad)';
      }
      return '<button class="btn sm" data-m="' + m[0] + '" style="margin:3px 4px 3px 0;border:1px solid var(--line2);' + st + '"><i style="display:inline-block;width:10px;height:10px;border-radius:2px;margin-right:6px;background:' + m[2] + '"></i>' + esc(m[1]) + '</button>';
    }).join('');
    var res = '';
    if (S.pick === null){
      res = '<div class="small" style="margin-top:8px;color:var(--muted)">Predict first: which mechanism meets the need? Click one.</div>';
    } else {
      var right = S.pick === n.a, am = mech(n.a);
      res = '<div class="pop" style="margin-top:10px;padding:8px 10px;border-radius:8px;background:' + (right ? 'var(--tint-g)' : 'var(--tint-y)') + '">' +
        '<div style="font-weight:700">' + (right ? '&#10003; Right: ' : 'Not quite. The answer is ') + esc(am[1]) + '</div>' +
        (right ? '' : '<div style="font-size:.88rem;margin-top:4px"><b>Why not ' + esc(mech(S.pick)[1]) + ':</b> ' + n.no[S.pick] + '</div>') +
        '<ol style="margin:6px 0 0 18px;font-size:.88rem">' + n.how.map(function(x){ return '<li>' + x + '</li>'; }).join('') + '</ol>' +
        '<div class="small" style="margin-top:6px"><b>The near-misses:</b></div><ul style="margin:2px 0 0 18px;font-size:.85rem">' +
        M.filter(function(m){ return m[0] !== n.a; }).map(function(m){ return '<li><b>' + esc(m[1]) + ':</b> ' + n.no[m[0]] + '</li>'; }).join('') + '</ul></div>';
    }
    el.innerHTML = '<div class="anim-h"><b>&#9654; Sharing need to mechanism: pick a need, predict, then check</b></div><div class="stage">' +
      '<div class="small" style="margin-bottom:6px">Sharing need: ' + tabs + '</div>' +
      '<div style="border:1px solid var(--line2);border-radius:8px;padding:8px 10px;font-size:.9rem">' + n.d + '</div>' +
      '<div style="margin-top:8px">' + picks + '</div>' + res + '</div>';
    $$('button[data-n]', el).forEach(function(b){ b.addEventListener('click', function(){ S.n = +b.getAttribute('data-n'); S.pick = null; draw(); }); });
    $$('button[data-m]', el).forEach(function(b){ b.addEventListener('click', function(){ S.pick = b.getAttribute('data-m'); draw(); }); });
  }
  draw();
})();
