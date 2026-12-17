/* Lion's Den makine rehberi: ortak sayfa davranışları. Yapılandırma: window.MACHINE */
(function(){
  var M=window.MACHINE;
  var REPS=M.reps, CUES=M.cues;
  var v=document.getElementById('vid'), cueBox=document.getElementById('cue');
  var repEl=document.getElementById('rep'), repN=document.getElementById('repn'), phase=document.getElementById('phase');
  var progi=document.getElementById('progi'), prog=document.getElementById('prog'), body=document.getElementById('body');
  var steps=[].slice.call(document.querySelectorAll('.step'));
  var cueEls=CUES.map(function(c){
    var d=document.createElement('div'); d.className='c';
    d.innerHTML='<div class="bar"></div><div><small>'+c[2]+'</small><strong>'+c[3]+'</strong></div>';
    cueBox.appendChild(d); return d;
  });
  var DUR=M.duration||46;
  REPS.forEach(function(r){var t=document.createElement('span');t.className='tick';t.style.left=(r/DUR*100)+'%';prog.appendChild(t);});

  var pre=M.pre, hold=M.hold, post=M.post, lastRep=-1;
  function tick(){
    var t=v.currentTime||0;
    var n=0; for(var i=0;i<REPS.length;i++){ if(t>=REPS[i]) n=i+1; }
    if(n!==lastRep){ repN.textContent=n; if(n>0 && lastRep>=0 && n>lastRep){ repEl.classList.remove('bump'); void repEl.offsetWidth; repEl.classList.add('bump'); } lastRep=n; }
    var ph=null, flex=false;
    for(var j=0;j<REPS.length;j++){
      var r=REPS[j], h=hold?hold[0]:0;
      if(t>=r-pre[0] && t<r) ph=['pull',pre[1]];
      else if(hold && t>=r && t<r+h) ph=['pull',hold[1]];
      else if(!ph && t>=r+h && t<r+h+post[0]) ph=['rel',post[1]];
      if(t>=r-0.4 && t<r+Math.max(0.5,h)) flex=true;
    }
    phase.className='phase'+(ph?' on':'')+(ph&&ph[0]==='pull'?' pull':'');
    if(ph) phase.textContent=ph[1];
    body.classList.toggle('flex',flex);
    CUES.forEach(function(c,k){ cueEls[k].classList.toggle('on', t>=c[0] && t<c[1]); });
    progi.style.width=(t/DUR*100)+'%';
    steps.forEach(function(s){ var a=+s.dataset.t, e=+s.dataset.end; s.classList.toggle('act', t>=a && t<e+0.6); });
    requestAnimationFrame(tick);
  }
  v.addEventListener('loadedmetadata',function(){ if(v.duration) DUR=v.duration; });
  requestAnimationFrame(tick);

  function tryPlay(){ var p=v.play(); if(p&&p.catch) p.catch(function(){}); }
  tryPlay();
  document.addEventListener('touchstart',function once(){ if(v.paused) tryPlay(); document.removeEventListener('touchstart',once); },{passive:true});

  var sb=document.getElementById('sound'), st=document.getElementById('soundTxt');
  function paintSound(){
    var on=!v.muted; sb.classList.toggle('live',on);
    st.textContent= on?'Anlatım açık':'Sesli anlatım';
    document.getElementById('mx').style.display= on?'none':'';
    document.getElementById('w1').style.display= on?'':'none';
    document.getElementById('w2').style.display= on?'':'none';
  }
  sb.addEventListener('click',function(){ if(v.muted){ v.muted=false; v.currentTime=0; } else { v.muted=true; } tryPlay(); paintSound(); });
  paintSound();
  v.addEventListener('click',function(){ v.paused?tryPlay():v.pause(); });
  prog.addEventListener('click',function(e){ var b=prog.getBoundingClientRect(); v.currentTime=(e.clientX-b.left)/b.width*DUR; tryPlay(); });

  steps.forEach(function(s){ s.addEventListener('click',function(){
    v.currentTime=+s.dataset.t; tryPlay();
    document.getElementById('hero').scrollIntoView({behavior:'smooth',block:'start'});
  });});

  var sp=document.getElementById('splash');
  function hideSplash(){ sp.classList.add('hide'); }
  setTimeout(hideSplash,1900); sp.addEventListener('click',hideSplash);

  var sheet=document.getElementById('sheet'), bg=document.getElementById('sheetBg'), send=document.getElementById('send');
  var chosen=null;
  function openS(){ sheet.classList.add('on'); bg.classList.add('on'); }
  function closeS(){ sheet.classList.remove('on'); bg.classList.remove('on');
    setTimeout(function(){ document.getElementById('formView').hidden=false; document.getElementById('doneView').hidden=true; },350); }
  document.getElementById('openReport').addEventListener('click',openS);
  bg.addEventListener('click',closeS); document.getElementById('close').addEventListener('click',closeS);
  [].forEach.call(document.querySelectorAll('.opt'),function(o){ o.addEventListener('click',function(){
    [].forEach.call(document.querySelectorAll('.opt'),function(x){x.classList.remove('sel');});
    o.classList.add('sel'); chosen=o.dataset.v; send.classList.remove('wait'); send.textContent='Salon yönetimine gönder'; });});
  send.addEventListener('click',function(){
    if(!chosen){ var op=document.getElementById('opts'); op.classList.remove('nudge'); void op.offsetWidth; op.classList.add('nudge'); return; }
    var item={m:M.name,type:chosen,note:document.getElementById('note').value.trim(),at:Date.now()};
    try{ var a=JSON.parse(localStorage.getItem('ld_reports')||'[]'); a.unshift(item); localStorage.setItem('ld_reports',JSON.stringify(a.slice(0,5))); }catch(e){}
    document.getElementById('formView').hidden=true; document.getElementById('doneView').hidden=false;
  });
})();
