/* ---------- d3s09: chat message through a WebSocket API ---------- */
(function(){
  var USERS = [['alice','Alice'], ['bob','Bob'], ['carol','Carol']];
  Anim('a-d3s09-chat', {
    title:'One chat message: WebSocket API, Lambda, a DynamoDB connections table and @connections fan-out',
    intro:'Three people open the chat page for room <b>r1</b>. API Gateway holds the WebSocket connections; two small Lambda functions (ConnectFn, SendFn) keep no state of their own. Press <b>Step</b>.',
    init:function(){ return {conn:{}, table:[], route:'', fn:'', msg:null, push:{}, note:'', hl:''}; },
    steps:[
      {c:'Alice\'s browser sends a WebSocket upgrade request. The <b>$connect</b> route runs first: an authorizer checks her token (the only time credentials are checked), then <b>ConnectFn</b> writes <code>{room: r1, connectionId: A1x, user: alice}</code> to the Connections table, with a TTL about 2 hours ahead. Only then is the connection open.', f:function(s){ s.conn.alice = 'A1x'; s.table.push(['r1', 'A1x', 'alice']); s.route = '$connect'; s.fn = 'ConnectFn'; s.hl = 'table'; }},
      {c:'Bob and Carol connect the same way. API Gateway holds three open connections; the Lambda functions have already finished and hold nothing. Any number of function instances can serve the next message.', f:function(s){ s.conn.bob = 'B7q'; s.conn.carol = 'C3m'; s.table.push(['r1', 'B7q', 'bob']); s.table.push(['r1', 'C3m', 'carol']); s.route = '$connect'; s.fn = 'ConnectFn'; s.hl = 'table'; }},
      {c:'Alice sends <code>{"action":"sendmessage","room":"r1","text":"hi"}</code>. The route selection expression <code>$request.body.action</code> evaluates to <b>sendmessage</b>, so API Gateway invokes <b>SendFn</b> with the message and Alice\'s connection ID.', f:function(s){ s.msg = 'hi'; s.route = 'sendmessage'; s.fn = 'SendFn'; s.push = {}; s.hl = 'route'; }},
      {c:'SendFn <b>queries</b> the table for partition key <code>r1</code> and gets three connection IDs. The table, not the function, is the source of truth for who is online.', f:function(s){ s.note = 'Query room = r1 -> A1x, B7q, C3m'; s.hl = 'table'; }},
      {p:'Carol\'s laptop dropped off the Wi-Fi three minutes ago without closing the socket, and $disconnect has not run. SendFn posts the message to all three IDs. What happens?', c:'Alice and Bob receive <b>hi</b> through <code>POST .../@connections/{id}</code>. The post to <b>C3m</b> returns <b>GoneException</b>: the connection is gone. SendFn deletes that item. Because <b>$disconnect is best effort</b>, this check (plus TTL) is what keeps the table clean.', f:function(s){ s.push = {alice:'ok', bob:'ok', carol:'gone'}; s.table = s.table.filter(function(r){ return r[1] !== 'C3m'; }); delete s.conn.carol; s.note = 'POST @connections: A1x 200, B7q 200, C3m GoneException -> delete item'; s.hl = 'push'; }},
      {p:'Bob reads but types nothing for a long time. What will API Gateway do, and what should the client do about it?', c:'After <b>10 minutes idle</b> API Gateway closes the connection, and any connection is closed after <b>2 hours</b>. The client sends a small heartbeat message to stay active and reconnects (with jittered backoff) when closed; it then gets a <b>new connection ID</b>, which ConnectFn stores again.', f:function(s){ s.push = {}; s.route = 'timeout'; s.fn = ''; s.note = 'Idle 10 min or 2 h max -> connection closed; client reconnects with a new ID'; s.hl = 'conn'; }},
      {c:'At scale, a room with 50,000 members makes one SendFn loop too slow for the 29-second integration timeout. Publish the message once (SNS, EventBridge or SQS) and let <b>parallel workers</b> each post to a slice of the connections. Billing counts each message in 32 KB units, plus connection minutes.', f:function(s){ s.route = 'fan-out'; s.fn = 'workers'; s.note = 'SendFn -> SNS topic -> N workers -> @connections in parallel'; s.hl = 'route'; }}
    ],
    render:function(s, el){
      function tile(t, sub, col, key){ return '<div class="' + (s.hl === key ? 'pop' : '') + '" style="background:' + col + ';color:#fff;border-radius:10px;padding:6px 8px;min-width:120px;text-align:center"><div style="font-weight:700">' + t + '</div><div style="font-size:.75rem">' + sub + '</div></div>'; }
      var clients = USERS.map(function(u){
        var id = s.conn[u[0]], p = s.push[u[0]];
        var bd = p === 'ok' ? 'var(--ok)' : (p === 'gone' ? 'var(--bad)' : 'var(--line2)');
        var bg = p === 'ok' ? 'var(--tint-g)' : (p === 'gone' ? 'var(--tint-r)' : 'var(--soft)');
        return '<div class="' + (s.hl === 'push' && p ? 'pop' : '') + '" style="border:2px solid ' + bd + ';background:' + bg + ';border-radius:8px;padding:5px 8px;margin-bottom:6px;font-size:.85rem"><b>' + u[1] + '</b><br><span class="small">' + (id ? 'connected ' + id : (u[0] === 'carol' && s.table.length && !s.conn.carol && s.push.carol ? 'connection gone' : 'not connected')) + '</span>' + (p === 'ok' ? '<br><b>received: hi</b>' : '') + (p === 'gone' ? '<br><b>GoneException</b>' : '') + '</div>';
      }).join('');
      var rows = s.table.length ? s.table.map(function(r){ return '<tr><td>' + r[0] + '</td><td><code>' + r[1] + '</code></td><td>' + r[2] + '</td></tr>'; }).join('') : '<tr><td colspan="3" style="color:var(--muted)">empty</td></tr>';
      el.innerHTML = '<div style="display:flex;gap:10px;flex-wrap:wrap;align-items:flex-start">' +
        '<div style="flex:1;min-width:150px"><div class="small" style="margin-bottom:4px"><b>Browsers</b></div>' + clients + '</div>' +
        '<div style="flex:2;min-width:240px;display:flex;flex-direction:column;gap:8px">' +
          '<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">' + tile('API Gateway', 'WebSocket API, holds connections', '#8C4FFF', 'conn') + '<span style="color:var(--muted)">&rarr;</span>' + tile(s.fn || 'Lambda', 'stateless', '#ED7100', 'fn') + '<span style="color:var(--muted)">&rarr;</span>' + tile('DynamoDB', 'Connections table', '#527FFF', 'tbl') + '</div>' +
          '<div class="' + (s.hl === 'route' ? 'pop' : '') + '" style="border:1px solid var(--line2);border-radius:8px;padding:5px 8px;font-size:.85rem"><b>Route:</b> ' + (s.route ? '<code>' + esc(s.route) + '</code>' : '<span style="color:var(--muted)">none yet</span>') + (s.msg ? ' &middot; message: <code>' + esc(s.msg) + '</code>' : '') + '</div>' +
          '<div class="' + (s.hl === 'table' ? 'pop' : '') + '"><div class="tw"><table class="t"><tr><th>room (PK)</th><th>connectionId</th><th>user</th></tr>' + rows + '</table></div></div>' +
          (s.note ? '<div class="small" style="border:1px dashed var(--line2);border-radius:8px;padding:5px 8px">' + esc(s.note) + '</div>' : '') +
        '</div></div>';
    }
  });
})();
