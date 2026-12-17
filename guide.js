/* ============================================================
   COMMAND GUIDE + WILDCARD/SUBNET DRILL + BOOT
   ============================================================ */
const CATS=[['all','All'],['basics','Modes & setup'],['static','Static'],['rip','RIP'],['eigrp','EIGRP'],['ospf','OSPF'],['default','Default'],['verify','Verification']];
let guideCat='all',guideQuery='';
function renderGuideTab(){
 $('#app').innerHTML=`<div class="card"><h2>IOS Command Reference</h2><p class="tag">Every command used in the lessons and CLI labs, with each argument explained in plain English. Search it, filter it, or jump here from any lesson’s syntax decoder.</p>
 <div class="note"><b>The IOS mode ladder:</b> <code>Router&gt;</code> — <code>enable</code> → <code>Router#</code> — <code>configure terminal</code> → <code>Router(config)#</code> — <code>interface fa0/0</code> → <code>Router(config-if)#</code>; or <code>router rip | eigrp | ospf</code> → <code>Router(config-router)#</code>. <code>exit</code> moves up one level; <code>end</code> jumps straight back to <code>#</code>.</div>
 <input class="inp" id="gsearch" placeholder="Search commands, e.g. wildcard, passive, default, neighbor…" oninput="guideQuery=this.value;renderGuideList()" value="${esc(guideQuery)}">
 <div class="chips" id="gcats"></div></div><div id="glist"></div>`;
 renderGuideCats();renderGuideList();
}
function renderGuideCats(){$('#gcats').innerHTML=CATS.map(c=>`<button class="chip ${c[0]===guideCat?'on':''}" onclick="guideCat='${c[0]}';renderGuideCats();renderGuideList()">${c[1]}</button>`).join('')}
function guideMatch(c){
 if(guideCat!=='all'&&c.cat!==guideCat)return false;
 const q=guideQuery.trim().toLowerCase();if(!q)return true;
 return (c.name+' '+c.mode+' '+c.syntax+' '+c.parts.map(p=>p[0]+' '+p[1]).join(' ')+' '+c.ex+' '+c.note+' '+c.cat).toLowerCase().includes(q);
}
function renderGuideList(){
 const el=$('#glist');if(!el)return;
 const list=CMDS_ORDER.map(id=>CMDREF[id]).filter(guideMatch);
 el.innerHTML=list.length?`<div class="card"><p class="tag" style="margin:0 0 4px">${list.length} command${list.length===1?'':'s'} shown</p>${list.map(c=>`<div class="gcard"><h3>${esc(c.name)} <span class="pill ${c.cat}">${CATS.find(x=>x[0]===c.cat)?CATS.find(x=>x[0]===c.cat)[1]:c.cat}</span> <span class="muted mono" style="font-weight:500;font-size:11px">${esc(c.mode)}</span></h3><code class="synline">${esc(c.syntax)}</code><table class="parts">${c.parts.map(p=>`<tr><td>${esc(p[0])}</td><td>${p[1]}</td></tr>`).join('')}</table><span class="muted">Example</span><code class="exline">${esc(c.ex)}</code><div class="tip"><b>Good to know:</b> ${c.note}</div></div>`).join('')}</div>`:`<div class="card"><p class="muted">No commands match “${esc(guideQuery)}” in this category. Try another word or choose <b>All</b>.</p></div>`;
}

/* ---------- wildcard & subnet drill ---------- */
let drill={q:null,correct:0,answered:false,value:''};
function ri(a,b){return Math.floor(Math.random()*(b-a+1))+a}
function pick(a){return a[ri(0,a.length-1)]}
function genDrill(){
 const type=ri(0,4);
 if(type===0){
  const p=pick([24,25,26,27,28,30]),m=plenMask(p),wild=intIp((~m)>>>0),mask=intIp(m),net='192.168.1.0';
  return {q:`What <b>wildcard mask</b> matches the network ${net}/${p} (subnet mask ${mask})?`,ans:wild,ex:`Wildcard = 255.255.255.255 − ${mask} = <b>${wild}</b>. A 0 bit means “must match”; a 1 bit means “ignore”.`};
 }
 if(type===1||type===2){
  const p=pick([26,27,28,30]),host=ri(1,254),ip='192.168.1.'+host,n=netIntOf(ip,p),b=intIp((n|((~plenMask(p))>>>0))>>>0),blk=2**(32-p);
  if(type===1)return {q:`What is the <b>network address</b> of ${ip}/${p}?`,ans:intIp(n),ex:`A /${p} has blocks of ${blk} addresses. ${ip} falls in the block starting at <b>${intIp(n)}</b>; broadcast is ${b}.`};
  return {q:`What is the <b>broadcast address</b> of ${ip}/${p}?`,ans:b,ex:`A /${p} has blocks of ${blk} addresses. The block is ${intIp(n)} – ${b}, so the broadcast is <b>${b}</b>.`};
 }
 if(type===3){
  const p=pick([25,26,27,28,30]),ans=2**(32-p)-2;
  return {q:`How many <b>usable host addresses</b> does a /${p} subnet provide?`,ans:String(ans),ex:`Host bits = 32 − ${p} = ${32-p}. Usable hosts = 2^${32-p} − 2 = <b>${ans}</b> (subtract network and broadcast).`};
 }
 const wnum=pick([15,31,63,127]),p=32-Math.log2(wnum+1),wild='0.0.0.'+wnum;
 return {q:`An OSPF network statement uses wildcard mask <b>${wild}</b>. Which prefix length does it match? (Answer as a number, e.g. 24)`,ans:String(p),ex:`${wild} means ${wnum+1} addresses = 2^${Math.log2(wnum+1)} → ${Math.log2(wnum+1)} host bits → prefix /${p}.`};
}
function drillNew(){
 drill.q=genDrill();drill.answered=false;drill.value='';renderDrill();
 const i=$('#dans');if(i)i.focus();
}
function renderDrill(){
 const d=$('#drill');if(!d)return;if(!drill.q)return drillNew();
 const fb=drill.fb||'';
 d.innerHTML=`<div class="muted">Correct answers: <b>${Math.min(5,drill.correct)}</b> / 5 to complete this drill</div><div class="drillq">${drill.q.q}</div><div style="display:flex;gap:8px;flex-wrap:wrap"><input class="inp" id="dans" style="flex:1;min-width:180px" placeholder="Your answer" autocomplete="off" autocapitalize="off" spellcheck="false" value="${esc(drill.value||'')}" ${drill.answered?'disabled':''} oninput="drill.value=this.value" onkeydown="if(event.key==='Enter'){event.preventDefault();drillRun()}"><button class="btn" onclick="drillRun()">${drill.answered?'Next question':'Check'}</button></div><div class="cap" id="dfb">${fb}</div>`;
}
function drillRun(){
 if(drill.answered){drillNew();return}
 const inp=$('#dans');if(!inp)return;drill.value=inp.value;
 const norm=s=>String(s).trim().toLowerCase().replace(/\s+/g,'');
 if(!norm(drill.value)){inp.focus();return}
 const ok=norm(drill.value)===norm(drill.q.ans);drill.answered=true;
 if(ok)drill.correct++;
 drill.fb=`<div class="${ok?'note':'trap'}"><b>${ok?'Correct.':'Not quite. The answer is '+esc(drill.q.ans)+'.'}</b> ${drill.q.ex}</div>`+(drill.correct>=5?'<div class="donebanner"><b>Drill complete!</b> Five correct answers. Reset the page or keep practicing with new questions.</div>':'');
 if(drill.correct>=5)mark('drill5');
 renderDrill();
}

/* ---------- boot ---------- */
const TOTAL_GOALS=28;
function boot(){syncProg();go('basics')}
boot();
