/* ===================== UI round 3: hamburger menu, drawer, Settings dialog, mini timer =====================
   Pattern from learn/UI-CHANGES.md items 13-15 (reference: learn/certs/sap-c03/src/common/extras.js). */
(function(){
  var root = document.documentElement, mq = window.matchMedia('(max-width:1100px)'), hb = $('#hamb');
  function narrow(){ return mq.matches; }
  function sync(){
    var open = narrow() ? root.classList.contains('side-open') : !root.classList.contains('side-closed');
    if (hb) hb.setAttribute('aria-expanded', open ? 'true' : 'false');
    var sp = $('#sidepin'); if (sp) sp.textContent = store.sideClosed ? 'Collapsed (click to show)' : 'Shown (click to collapse)';
  }
  function closeDrawer(){ root.classList.remove('side-open'); sync(); }
  function setClosed(v){ store.sideClosed = v; root.classList.toggle('side-closed', !!v); save(); sync(); }
  if (hb) hb.onclick = function(){ if (narrow()) { root.classList.toggle('side-open'); sync(); } else setClosed(!store.sideClosed); };
  $('#sidebk').onclick = closeDrawer;
  $('#nav').addEventListener('click', function(e){ if (narrow() && e.target.closest('a')) closeDrawer(); });
  if (mq.addEventListener) mq.addEventListener('change', closeDrawer); else mq.addListener(closeDrawer);
  /* mini timer in the top bar (narrow screens) drives the real timer; the hub has no timer */
  var mini = $('#tmini');
  if (mini) { if (PAGE.kind !== 'day') mini.remove(); else mini.onclick = function(){ $('#tgo').click(); }; }
  /* settings dialog */
  var bk = $('#setbk'), last = null;
  function syncOpt(){ var b = $('#optbtn2'); if (b) b.textContent = store.hideOpt ? 'Hidden (click to show)' : 'Shown (click to hide)'; }
  function openSet(){ last = document.activeElement; bk.hidden = false; syncOpt(); sync(); applyFs(); $('#setx').focus(); }
  function closeSet(){ bk.hidden = true; if (last && last.focus) last.focus(); }
  $('#setbtn').onclick = openSet; $('#setx').onclick = closeSet;
  bk.addEventListener('click', function(e){ if (e.target === bk) closeSet(); });
  document.addEventListener('keydown', function(e){
    if (e.key !== 'Escape') return;
    if (!bk.hidden) closeSet(); else if (root.classList.contains('side-open')) closeDrawer();
  });
  $('#sidepin').onclick = function(){ setClosed(!store.sideClosed); };
  $('#optbtn2').onclick = function(){ $('#optbtn').click(); syncOpt(); };
  applyFs(); sync();
})();
