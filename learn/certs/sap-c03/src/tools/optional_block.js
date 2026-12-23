/* ---------- [Optional] blocks ----------
   Core = what you need to understand the topic and answer exam questions.
   Optional = deep dives (any element with data-opt="Title"), videos, teach-back, sources. */
(function(){
  var WHOLE = ['sources'];
  function words(el){ return (el.textContent || '').trim().split(/\s+/).length; }
  function wrap(nodes, title, fixed){
    if (!nodes.length) return;
    var w = 0, an = 0; nodes.forEach(function(n){ w += words(n); an += n.matches('.anim') ? 1 : n.querySelectorAll('.anim').length; });
    var min = fixed || Math.max(1, Math.round(w / 150 + an * 2));
    var box = h('div', {cls:'opt-blk'});
    var bar = h('div', {cls:'opt-bar', title:'Click to show or hide this optional block'}, '<span class="chip opt">[Optional]</span><span class="ot">' + esc(title) + '</span><span>&middot; about ' + min + ' min &middot; skip if short on time</span><span class="tog" style="margin-left:auto"></span>');
    nodes[0].parentNode.insertBefore(box, nodes[0]); box.appendChild(bar);
    nodes.forEach(function(n){ box.appendChild(n); });
    bar.onclick = function(){ box.classList.toggle('collapsed'); sync(box); };
    box._min = min;
  }
  $$('[data-opt]').forEach(function(el){ if (!el.closest('.opt-blk')) wrap([el], el.getAttribute('data-opt'), +el.getAttribute('data-min') || 0); });
  $$('.yt').forEach(function(el){ if (!el.closest('.opt-blk')) wrap([el], 'Video: ' + (el.getAttribute('data-title') || ''), +el.getAttribute('data-min') || 10); });
  $$('.teach').forEach(function(el){ if (!el.closest('.opt-blk')) wrap([el], 'Teach it back', 2); });
  WHOLE.forEach(function(id){
    var sec = document.getElementById(id); if (!sec) return;
    var kids = Array.prototype.slice.call(sec.children).filter(function(c){ return !c.classList.contains('sec-h'); });
    wrap(kids, 'Whole section');
  });
  function sync(box){ var t = $('.tog', box); if (t) t.textContent = box.classList.contains('collapsed') ? 'show' : 'hide'; }
