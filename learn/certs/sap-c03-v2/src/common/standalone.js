/* Shared prefs (theme, look, text size) and the settings dialog for standalone pages */
var ROOT = 'sapc03-guide-v2', PREFKEY = 'sapc03-guide-v1:prefs';
function lsGet(k){ try { return JSON.parse(localStorage.getItem(k)) || {}; } catch(e){ return {}; } }
function lsSet(k, v){ try { localStorage.setItem(k, JSON.stringify(v)); } catch(e){} }
var prefs = lsGet(PREFKEY);
function esc(s){ return String(s).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
function $(s, r){ return (r || document).querySelector(s); }
function $$(s, r){ return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
function applyPrefs(){
  var de = document.documentElement;
  de.setAttribute('data-theme', prefs.theme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'));
  de.setAttribute('data-skin', prefs.skin === 'classic' ? 'classic' : 'aws');
  de.style.setProperty('--fs', (prefs.fs || 16) + 'px');
  if ($('#thm')) $('#thm').textContent = de.getAttribute('data-theme') === 'dark' ? 'Light' : 'Dark';
  if ($('#skn')) $('#skn').textContent = prefs.skin === 'classic' ? 'Classic (switch to AWS 2026)' : 'AWS 2026 (switch to classic)';
  if ($('#fsv')) $('#fsv').textContent = (prefs.fs || 16) + 'px';
}
function savePrefs(){ var all = lsGet(PREFKEY); ['theme', 'skin', 'fs'].forEach(function(k){ all[k] = prefs[k]; }); lsSet(PREFKEY, all); }
applyPrefs();
(function(){
  var bk = $('#setbk'); if (!bk) return;
  $('#thm').onclick = function(){ prefs.theme = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark'; savePrefs(); applyPrefs(); };
  $('#skn').onclick = function(){ prefs.skin = prefs.skin === 'classic' ? 'aws' : 'classic'; savePrefs(); applyPrefs(); };
  $('#fsm').onclick = function(){ prefs.fs = Math.max(13, (prefs.fs || 16) - 1); savePrefs(); applyPrefs(); };
  $('#fsp').onclick = function(){ prefs.fs = Math.min(22, (prefs.fs || 16) + 1); savePrefs(); applyPrefs(); };
  $('#setbtn').onclick = function(){ bk.hidden = false; $('#setx').focus(); };
  $('#setx').onclick = function(){ bk.hidden = true; };
  bk.addEventListener('click', function(e){ if (e.target === bk) bk.hidden = true; });
  document.addEventListener('keydown', function(e){ if (e.key === 'Escape') bk.hidden = true; });
})();
