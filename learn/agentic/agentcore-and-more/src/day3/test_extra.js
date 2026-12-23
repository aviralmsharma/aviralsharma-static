  /* Day 3 widget checks */
  ['w-tokx','w-violate'].forEach(function(id){ var e=document.getElementById(id); chk('calc '+id, e && e.querySelector('.kpis')); });
  var wt=document.getElementById('w-tokx'); var b0=wt.querySelectorAll('.kpis b')[3].textContent; var rt=wt.querySelector('input[data-k=n]'); rt.value=100000; rt.dispatchEvent(new Event('input',{bubbles:true}));
  chk('calc w-tokx reacts', wt.querySelectorAll('.kpis b')[3].textContent!==b0, b0+' -> '+wt.querySelectorAll('.kpis b')[3].textContent);
  var wv=document.getElementById('w-violate'); var v0=wv.querySelector('.kpis b').textContent; var rv=wv.querySelector('input[data-k=p]'); rv.value=10; rv.dispatchEvent(new Event('input',{bubbles:true}));
  chk('calc w-violate reacts', wv.querySelector('.kpis b').textContent!==v0, v0+' -> '+wv.querySelector('.kpis b').textContent);
  var ch=document.getElementById('w-oneormany'); ch.querySelector('[data-i]').click(); chk('chooser leaf (measure)', !!ch.querySelector('.fix'));
  ch.querySelector('[data-restart]').click(); ch.querySelectorAll('[data-i]')[1].click(); ch.querySelectorAll('[data-i]')[0].click(); ch.querySelectorAll('[data-i]')[0].click(); chk('chooser deep leaf (fan out)', /Orchestrator-workers/.test(ch.textContent));
  var wm=document.getElementById('w-mast'); chk('mast cells 14', wm && wm.querySelectorAll('[data-m]').length===14, String(wm && wm.querySelectorAll('[data-m]').length));
  wm.querySelector('[data-m="FM-3.2"]').click(); chk('mast click shows detail', /No or incomplete verification/.test(wm.querySelector('.fade').textContent));
  var sb=document.getElementById('w-spotbug'); sb.querySelector('[data-o="0"]').click(); chk('spotbug answer feedback', !!sb.querySelector('.callout'));
  sb.querySelector('[data-n="1"]').click(); chk('spotbug next trace', /2 of 6/.test(sb.textContent) && !sb.querySelector('.callout'));
  chk('day 3 animations', document.querySelectorAll('.anim').length===8, String(document.querySelectorAll('.anim').length));
  chk('day 3 diagrams', document.querySelectorAll('.arch').length===2, String(document.querySelectorAll('.arch').length));
  var dr=document.getElementById('dg-research'); dr._setSlot('sub','fixed'); chk('research n/a shown for fixed graph', !dr.querySelector('.na').hidden); dr._setSlot('sub','inproc'); chk('research n/a hidden', dr.querySelector('.na').hidden);
  var dd=document.getElementById('dg-durable'); dd._setSlot('dur','rt'); chk('durable n/a for single session', !dd.querySelector('.na').hidden); dd._setSlot('dur','ldf');
  chk('lab 3 block', !!document.querySelector('.opt-blk[data-t^="Lab 3"]'));
  chk('claude lens callouts', document.querySelectorAll('#d3s10 .callout.claude, #d3s7 .callout.claude').length===2);
