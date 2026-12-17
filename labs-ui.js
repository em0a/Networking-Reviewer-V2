/* ============================================================
   HANDS-ON CLI LAB — terminal UI, hints and task tracking
   ============================================================ */
let labState={cur:null,states:null,dev:null,log:[],hist:[],hi:-1,hintIdx:0,coach:'',complete:false};
let pendingLab=null;
function openLabFor(k){const map={basics:'basics',static:'static',rip:'rip',eigrp:'eigrp',ospf:'ospf',default:'default'};pendingLab=map[k]||'basics';go('clilab')}
function renderLabTab(){
 if(pendingLab){const p=pendingLab;pendingLab=null;startLab(p);return}
 if(!labState.states||!labState.cur){startLab('basics');return}
 $('#app').innerHTML=`<div class="card"><h2>Hands-on IOS CLI Lab</h2><p class="tag">Type real Cisco IOS commands against a working simulator. Routing tables and neighbor tables update live as you configure. Use <b>?</b> for help, <b>Tab</b> to complete, and <b>↑ / ↓</b> for history.</p><div class="chips" id="labpick"></div><div id="labbody"></div></div>`;
 renderLabPicker();renderLabBody();renderLog();labCheck(false);updateDevbar();
}
function renderLabPicker(){
 $('#labpick').innerHTML=LABS.map(l=>`<button class="chip ${l.id===labState.cur?'on':''}" onclick="startLab('${l.id}')">${esc(l.title)}</button>`).join('');
}
function startLab(id){
 const lab=labById(id);
 labState={cur:lab.id,states:lab.make(),dev:lab.defaultDev,log:[{kind:'sys',text:`Connected to ${lab.defaultDev}. ${lab.title}. Type ? for help in any mode.`}],hist:[],hi:-1,hintIdx:0,complete:false,coach:'Start with <b>enable</b>. The coach explains each command here as you type. Read the mission checklist, then work through it one command at a time.'};
 if(!$('#labpick'))renderLabTab();else{renderLabPicker();renderLabBody();renderLog();labCheck(false);updateDevbar()}
 const inp=$('#tin');if(inp)inp.focus();
}
function renderLabBody(){
 const lab=labById(labState.cur),dev=labState.states[labState.dev];
 $('#labbody').innerHTML=`
 <div class="note"><b>${lab.title}</b> <span class="pill">${lab.time}</span><br>${lab.brief}</div>
 <div class="devbar"><span class="lbl">DEVICE</span>${Object.keys(labState.states).map(dn=>`<button class="chip devbtn ${dn===labState.dev?'on':''}" data-dev="${dn}" onclick="switchDev('${dn}')">${dn}</button>`).join('')}</div>
 <ul class="tasks" id="labtasks">${lab.tasks.map(t=>`<li>${t.t}</li>`).join('')}</ul>
 <div class="termwrap" onclick="focusTin()">
  <div class="termbar"><i style="background:#ff5f57"></i><i style="background:#febc2e"></i><i style="background:#28c840"></i><span class="tt">IOS CLI Simulator — ${esc(lab.title)}</span></div>
  <div class="tout" id="tout"></div>
  <div class="tinrow"><span class="tprompt" id="tprompt">${cliPrompt(dev)}</span><input class="tin" id="tin" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="IOS command input" onkeydown="termKey(event)"></div>
 </div>
 <div class="btns" style="margin-top:10px"><button class="btn" onclick="labHint()">Next hint</button><button class="btn g" onclick="labCheck(true)">Check tasks</button><button class="btn g" onclick="labReset()">Reset lab</button><button class="btn w" onclick="go('guide')">Command guide</button></div>
 <div class="hintbox" id="hintbox"></div>
 <div class="coach" id="coach">${labState.coach}</div>
 <div id="labbanner"></div>`;
}
function renderLog(){
 const box=$('#tout');if(!box)return;box.innerHTML='';
 labState.log.forEach(e=>{
  const d=document.createElement('div');
  if(e.kind==='cmd'){d.className='tc';d.textContent=`${e.prompt} ${e.text}`}
  else{d.textContent=e.text;d.className=e.cls||(e.kind==='sys'?'tsys':'')}
  box.appendChild(d);
 });
 box.scrollTop=box.scrollHeight;
}
function updatePrompt(){const p=$('#tprompt');if(p&&labState.states)p.textContent=cliPrompt(labState.states[labState.dev])}
function updateDevbar(){document.querySelectorAll('.devbtn').forEach(b=>b.classList.toggle('on',b.dataset.dev===labState.dev))}
function focusTin(){const i=$('#tin');if(i)i.focus()}
function switchDev(dn,quiet){
 if(!labState.states[dn])return;const changed=labState.dev!==dn;labState.dev=dn;
 if(changed&&!quiet)labState.log.push({kind:'sys',text:`--- Console switched to ${dn} ---`});
 updateDevbar();updatePrompt();if(!quiet)renderLog();
 const i=$('#tin');if(i)i.focus();
}
function submitTerm(){
 const inp=$('#tin');if(!inp)return;const raw=inp.value;if(!raw.trim()){inp.value='';return}
 const lab=labById(labState.cur),dn=labState.dev,dev=labState.states[dn];
 const pBefore=cliPrompt(dev);
 labState.log.push({kind:'cmd',prompt:pBefore,text:raw});
 const res=cliRun(labState.states,dn,raw);
 if(res.out)labState.log.push({kind:'out',text:res.out,cls:res.cls||''});
 if(res.coach){labState.coach=res.coach;const c=$('#coach');if(c)c.innerHTML=res.coach}
 labState.hist.push(raw);labState.hi=labState.hist.length;
 inp.value='';renderLog();updatePrompt();labCheck(false);inp.focus();
}
function termKey(e){
 const inp=e.target;
 if(e.key==='Enter'){e.preventDefault();submitTerm();return}
 if(e.key==='ArrowUp'){e.preventDefault();if(!labState.hist.length)return;labState.hi=Math.max(0,labState.hi-1);inp.value=labState.hist[labState.hi]||'';setTimeout(()=>{try{inp.setSelectionRange(inp.value.length,inp.value.length)}catch(_){ }},0);return}
 if(e.key==='ArrowDown'){e.preventDefault();if(!labState.hist.length)return;labState.hi=Math.min(labState.hist.length,labState.hi+1);inp.value=labState.hi>=labState.hist.length?'':(labState.hist[labState.hi]||'');return}
 if(e.key==='Tab'){e.preventDefault();completeTerm();return}
}
function completeTerm(){
 const inp=$('#tin'),val=inp.value,dev=labState.states[labState.dev];
 const mi=val.match(/^(interface|int)\s+(\S*)$/i);
 if(mi){
  const part=mi[2].toLowerCase(),opts=[];
  Object.keys(dev.interfaces).forEach(n=>{const low=n.toLowerCase(),num=low.replace(/^[a-z]+/,''),s=shortIf(n).toLowerCase();if(low.startsWith(part)||s.startsWith(part)||(part&&low.replace(/[a-z]+/,'').startsWith(part.replace(/[a-z]+/,''))))opts.push('interface '+low)});
  if(opts.length===1)inp.value=opts[0];
  else if(opts.length>1){labState.log.push({kind:'sys',text:'  '+opts.join('   ')});renderLog()}
  return;
 }
 if(!val.includes(' ')){
  const cs=cliCompletions(dev).filter(c=>c.startsWith(val.toLowerCase())&&c!==val.toLowerCase());
  if(cs.length===1)inp.value=cs[0];
  else if(cs.length>1){labState.log.push({kind:'sys',text:'  '+cs.join('   ')});renderLog()}
 }
}
function labCheck(manual){
 const lab=labById(labState.cur);if(!$('#labtasks'))return;
 const res=lab.tasks.map(t=>{try{return !!t.test(labState.states)}catch(err){return false}}),done=res.filter(Boolean).length;
 $('#labtasks').innerHTML=lab.tasks.map((t,i)=>`<li class="${res[i]?'ok':''}">${t.t}</li>`).join('');
 const banner=$('#labbanner');if(!banner)return;
 if(done===res.length){
  banner.innerHTML=`<div class="donebanner"><b>Mission complete!</b> All ${res.length} checks passed. ${lab.id==='troubleshoot'?'Ticket resolved — nice troubleshooting.':'Try the show commands to see the result, or reset and run it again from memory.'}</div>`;
  if(!labState.complete){labState.complete=true;labState.log.push({kind:'sys',text:'✓ Mission complete — every checklist item passed.'});renderLog();mark('lab:'+lab.id)}
 }else{
  labState.complete=false;
  banner.innerHTML=manual?`<div class="note"><b>${done} of ${res.length}</b> checks passed. Keep going — the checklist above updates after every command.</div>`:'';
 }
}
function labHint(){
 const lab=labById(labState.cur);if(!$('#hintbox'))return;
 if(labState.hintIdx>=lab.hints.length){$('#hintbox').innerHTML='<b>No more hints.</b> You have seen every suggested command. Use <code>? </code> help, or reset the lab and try it from memory.';return}
 const h=lab.hints[labState.hintIdx];labState.hintIdx++;
 if(labState.states[h.dev]&&labState.dev!==h.dev)switchDev(h.dev,true);
 const inp=$('#tin');if(inp){inp.value=h.cmd;inp.focus();try{inp.setSelectionRange(h.cmd.length,h.cmd.length)}catch(_){}}
 $('#hintbox').innerHTML=`<b>Hint ${labState.hintIdx} of ${lab.hints.length} · ${h.dev}</b><br>${h.why}<br><code>${esc(h.cmd)}</code> <span class="muted">— filled into the terminal. Press Enter to run it, or edit it first.</span>`;
}
function labReset(){startLab(labState.cur||'basics')}
