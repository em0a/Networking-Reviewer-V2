/* ============================================================
   IOS CLI SIMULATOR — part 2: show commands and verification
   ============================================================ */
const CODES_HDR=`Codes: L - local, C - connected, S - static, R - RIP, M - mobile
       D - EIGRP, EX - EIGRP external, O - OSPF, IA - OSPF inter area
       N1 - OSPF NSSA external type 1, N2 - OSPF NSSA external type 2
       E1 - OSPF external type 1, E2 - OSPF external type 2, i - IS-IS
       * - candidate default, U - per-user static route, o - ODR
       P - periodic downloaded static route`;
function fmtRoute(r){
 const sp=' '.repeat(Math.max(1,5-r.code.length));
 if(r.code==='C'||r.code==='L')return `${r.code}${sp}${r.prefix} is directly connected, ${r.iface}`;
 if(r.code==='S'||r.code==='S*')return r.viaExit?`${r.code}${sp}${r.prefix} is directly connected, ${r.iface}`:`${r.code}${sp}${r.prefix} [${r.ad}/0] via ${r.nh}`;
 return `${r.code}${sp}${r.prefix} [${r.ad}/${r.metric}] via ${r.nh}, ${r.iface}`;
}
function showRoutes(states,devName,filter){
 const {routes,best}=computeRoutes(states,devName);const out=[CODES_HDR,''];
 const def=best['0.0.0.0/0'];
 out.push(def?`Gateway of last resort is ${def.nh||def.iface} to network 0.0.0.0`:'Gateway of last resort is not set','');
 let list=routes;
 if(filter){
  const f=String(filter).trim();
  if(f.includes('/'))list=routes.filter(r=>r.prefix===f);
  else if(isIp(f))list=routes.filter(r=>intIp(r.netInt)===f);
  else return `% Invalid input detected at '^' marker.`;
  if(!list.length)return `% Network not in table`;
 }
 list.forEach(r=>out.push(fmtRoute(r)));
 return out.join('\n').replace(/\n+$/,'');
}
function showIpIntBrief(states,devName){
 const dev=states[devName];const out=['Interface                  IP-Address      OK? Method Status                Protocol'];
 for(const [n,it] of Object.entries(dev.interfaces)){
  const ip=it.ip||'unassigned',ok='YES',method=it.ip?'manual':'unset',status=it.admin?'up':'administratively down',proto=it.admin?(it.ip?'up':'down'):'down';
  out.push(`${n.padEnd(27)}${ip.padEnd(16)}${ok.padEnd(4)}${method.padEnd(7)}${status.padEnd(22)}${proto}`);
 }
 return out.join('\n');
}
function showRun(states,devName){
 const d=states[devName],out=['Building configuration...','',`Current configuration : 1248 bytes`,'!','version 15.2',`hostname ${d.hostname}`,'!'];
 if(d.enableSecret)out.push('enable secret 5 $1$mERr$hx5rVt7rPNoS4wqbXKX7m0','!');
 for(const [n,it] of Object.entries(d.interfaces)){
  out.push(`interface ${n}`);
  if(it.desc)out.push(` description ${it.desc}`);
  if(it.ip)out.push(` ip address ${it.ip} ${it.mask}`);
  out.push(it.admin?' no shutdown':' shutdown','!');
 }
 if(d.defaultGateway)out.push(`ip default-gateway ${d.defaultGateway}`,'!');
 (d.staticRoutes||[]).forEach(sr=>{out.push(`ip route ${sr.net} ${sr.mask} ${sr.nh||sr.iface}${sr.ad&&sr.ad!==1?' '+sr.ad:''}${sr.permanent?' permanent':''}`)});
 if((d.staticRoutes||[]).length)out.push('!');
 if(d.rip.on){out.push('router rip');if(d.rip.version===2)out.push(' version 2');d.rip.networks.forEach(n=>out.push(` network ${n}`));if(!d.rip.auto)out.push(' no auto-summary');d.rip.passive.forEach(p=>out.push(` passive-interface ${shortIf(p)}`));if(d.rip.defaultOriginate)out.push(' default-information originate');out.push('!')}
 if(d.eigrp.on){out.push(`router eigrp ${d.eigrp.as}`);d.eigrp.networks.forEach(n=>out.push(` network ${n.net}${n.wild?' '+n.wild:''}`));if(d.eigrp.auto)out.push(' auto-summary');d.eigrp.passive.forEach(p=>out.push(` passive-interface ${shortIf(p)}`));if(d.eigrp.variance>1)out.push(` variance ${d.eigrp.variance}`);if(d.eigrp.redistributeStatic)out.push(' redistribute static');out.push('!')}
 if(d.ospf.on){out.push(`router ospf ${d.ospf.pid}`);if(d.ospf.rid)out.push(` router-id ${d.ospf.rid}`);if(d.ospf.refBw!==100)out.push(` auto-cost reference-bandwidth ${d.ospf.refBw}`);d.ospf.networks.forEach(n=>out.push(` network ${n.net} ${n.wild} area ${n.area}`));d.ospf.passive.forEach(p=>out.push(` passive-interface ${shortIf(p)}`));if(d.ospf.defaultOriginate)out.push(` default-information originate${d.ospf.always?' always':''}`);out.push('!')}
 out.push('end','');
 return out.join('\n');
}
function neighborLines(topo,dev,adj,kind){
 const seen=new Set(),lines=[];
 for(const e of (adj[dev]||[])){const k=e.to+'|'+e.iface;if(seen.has(k))continue;seen.add(k);lines.push({dev:e.to,nh:e.nh,iface:e.iface})}
 return lines;
}
function showIpProtocols(states,devName){
 const d=states[devName],topo=getTopology(states),out=[];let any=false;
 if(d.rip.on){any=true;const ints=topo.ifaces.filter(e=>e.dev===devName&&topo.ripMap[e.dev+'|'+e.iface]);
  out.push('Routing Protocol is "rip"','  Sending updates every 30 seconds, next due in 8 seconds','  Invalid after 180 seconds, hold down 180, flushed after 240','  Outgoing update filter list for all interfaces is not set','  Incoming update filter list for all interfaces is not set','  Redistributing: rip',`  Default version control: send version ${d.rip.version}, receive version ${d.rip.version}`,'  Interface             Send  Recv  Triggered RIP  Key-chain');
  ints.forEach(e=>out.push(`  ${shortIf(e.iface).padEnd(21)} ${d.rip.version}     ${d.rip.version}`));
  out.push(`  Automatic network summarization is ${d.rip.auto?'in effect':'not in effect'}`,'  Maximum path: 4','  Routing for Networks:');d.rip.networks.forEach(n=>out.push(`    ${n}`));
  out.push('  Passive Interface(s):');(d.rip.passive.length?d.rip.passive:['none']).forEach(p=>out.push(`    ${p==='none'?'none':shortIf(p)}`));
  out.push('  Routing Information Sources:','    Gateway         Distance      Last Update');neighborLines(topo,devName,topo.ripAdj,'rip').forEach(n=>out.push(`    ${n.nh.padEnd(16)}120       00:00:12`));
  out.push('  Distance: 120 (default is 120)','');
 }
 if(d.eigrp.on){any=true;const ints=topo.ifaces.filter(e=>e.dev===devName&&topo.eigMap[e.dev+'|'+e.iface]);
  out.push(`Routing Protocol is "eigrp ${d.eigrp.as}"`,'  Outgoing update filter list for all interfaces is not set','  Incoming update filter list for all interfaces is not set','  Default networks flagged in outgoing updates','  Default networks accepted from incoming updates','  EIGRP metric weight K1=1, K2=0, K3=1, K4=0, K5=0','  EIGRP maximum hopcount 100',`  EIGRP maximum metric variance ${d.eigrp.variance}`,'  Redistributing: eigrp '+d.eigrp.as,`  Automatic network summarization is ${d.eigrp.auto?'in effect':'not in effect'}`,'  Maximum path: 4','  EIGRP NSF-aware route hold timer is 240s',`  Interfaces: ${ints.map(e=>shortIf(e.iface)).join(', ')||'none'}`,'  Routing for Networks:');d.eigrp.networks.forEach(n=>out.push(`    ${n.net}${n.wild?' '+n.wild:''}`));
  out.push('  Passive Interface(s):');(d.eigrp.passive.length?d.eigrp.passive:['none']).forEach(p=>out.push(`    ${p==='none'?'none':shortIf(p)}`));
  out.push('  Routing Information Sources:','    Gateway         Distance      Last Update');neighborLines(topo,devName,topo.eigAdj,'eigrp').forEach(n=>out.push(`    ${n.nh.padEnd(16)} 90       00:00:06`));
  out.push('  Distance: internal 90 external 170','');
 }
 if(d.ospf.on){any=true;const areas=new Set(d.ospf.networks.map(n=>n.area));const ints=topo.ifaces.filter(e=>e.dev===devName&&topo.ospfMap[e.dev+'|'+e.iface]);
  out.push(`Routing Protocol is "ospf ${d.ospf.pid}"`,'  Outgoing update filter list for all interfaces is not set','  Incoming update filter list for all interfaces is not set',`  Router ID ${routerIdOf(d)}`,`  It is ${areas.size>1?'an area border router':'an internal router'}`, `  Number of areas in this router is ${Math.max(1,areas.size)}. ${Math.max(1,areas.size)} normal 0 stub 0 nssa`,'  Maximum path: 4','  Routing for Networks:');d.ospf.networks.forEach(n=>out.push(`    ${n.net} ${n.wild} area ${n.area}`));
  out.push(`  Routing Interface List:`);ints.forEach(e=>out.push(`    ${e.iface.padEnd(22)} area ${topo.ospfMap[e.dev+'|'+e.iface].area}`));
  out.push('  Passive Interface(s):');(d.ospf.passive.length?d.ospf.passive:['none']).forEach(p=>out.push(`    ${p==='none'?'none':shortIf(p)}`));
  out.push('  Routing Information Sources:','    Gateway         Distance      Last Update');neighborLines(topo,devName,topo.ospfAdj,'ospf').forEach(n=>out.push(`    ${n.nh.padEnd(16)}110       00:01:20`));
  out.push('  Distance: 110 (default is 110)','');
 }
 return any?out.join('\n').trimEnd():'No dynamic routing protocols are configured.';
}
function showEigrpNeighbors(states,devName){
 const d=states[devName],topo=getTopology(states),nb=neighborLines(topo,devName,topo.eigAdj);
 const out=[`IP-EIGRP neighbors for process ${d.eigrp.as||'?'}`,'H   Address         Interface       Hold Uptime    SRTT   RTO   Q  Seq','                                   (sec)           (ms)        Cnt Num'];
 nb.forEach((n,i)=>out.push(`${String(i).padEnd(4)}${n.nh.padEnd(16)}${shortIf(n.iface).padEnd(16)}${'13'.padEnd(5)}00:12:40   40     1000  0  ${8+i}`));
 return out.join('\n');
}
function showEigrpTopology(states,devName){
 const d=states[devName],topo=getTopology(states),{dist,own}=runDV(states,topo,'eigrp'),dd=dist[devName]||{};
 const out=[`IP-EIGRP Topology Table for AS(${d.eigrp.as||'?'})/ID(${Object.values(d.interfaces).map(i=>i.ip).filter(Boolean)[0]||'0.0.0.0'})`,'','Codes: P - Passive, A - Active, U - Update, Q - Query, R - Reply,','       r - reply Status, s - sia Status',''];
 const connected={};topo.ifaces.forEach(e=>{if(e.dev===devName&&topo.eigMap[devName+'|'+e.iface])connected[topo.eigMap[devName+'|'+e.iface].adv]=e});
 const prefixes=Object.keys(Object.assign({},connected,dd)).sort((a,b)=>{if(a==='0.0.0.0/0')return 1;if(b==='0.0.0.0/0')return -1;return ipInt(a.split('/')[0])-ipInt(b.split('/')[0])||(+a.split('/')[1])-(+b.split('/')[1])});
 prefixes.forEach(p=>{
  if(connected[p]){out.push(`P ${p}, 1 successors, FD is 28160`,`        via Connected, ${connected[p].iface}`)}
  else if(dd[p]&&dd[p].hops>0){const fd=28160+2560*dd[p].hops,rd=28160+2560*(dd[p].hops-1);out.push(`P ${p}, 1 successors, FD is ${fd}`,`        via ${dd[p].nh} (${fd}/${rd}), ${dd[p].iface}`)}
 });
 return out.join('\n');
}
function showOspfNeighbors(states,devName){
 const topo=getTopology(states),adj=topo.ospfAdj[devName]||[],out=['Neighbor ID     Pri   State           Dead Time   Address         Interface'];const seen={};
 for(const e of adj){const k=e.to+'|'+e.iface;if(seen[k])continue;seen[k]=1;
  const local=topo.ifaces.find(x=>x.dev===devName&&x.iface===e.iface);const serial=/serial/i.test(e.iface);
  let role='  -';if(!serial&&local){const dr=drFor(states,topo,local);if(dr.dr===e.to)role='DR ';else if(dr.bdr===e.to)role='BDR';else role='  -'}
  const state=serial?'FULL/  -':`FULL/${role}`;
  out.push(`${routerIdOf(states[e.to]).padEnd(16)}1     ${state.padEnd(16)}00:00:36    ${e.nh.padEnd(16)}${e.iface}`);
 }
 return out.join('\n');
}
function showOspfIntBrief(states,devName){
 const d=states[devName],topo=getTopology(states),out=['Interface            PID   Area            IP Address/Mask    Cost  State Nbrs F/C'];
 for(const e of topo.ifaces){if(e.dev!==devName)continue;const m=topo.ospfMap[devName+'|'+e.iface];if(!m)continue;
  const nbrs=(topo.ospfAdj[devName]||[]).filter(x=>x.iface===e.iface).length;const serial=/serial/i.test(e.iface);
  let state='P2P';if(!serial){const dr=drFor(states,topo,e);state=dr.dr===devName?'DR':dr.bdr===devName?'BDR':'DROTHER'}
  out.push(`${shortIf(e.iface).padEnd(21)}${String(d.ospf.pid).padEnd(6)}${String(m.area).padEnd(16)}${(e.ip+'/'+e.plen).padEnd(19)}${String(m.cost).padEnd(6)}${state.padEnd(6)}${nbrs}/${nbrs}`);
 }
 return out.join('\n');
}
function showOspfDatabase(states,devName){
 const d=states[devName],topo=getTopology(states),out=[`            OSPF Router with ID (${routerIdOf(d)}) (Process ID ${d.ospf.pid})`];
 const areas=[...new Set(Object.values(topo.ospfMap).map(x=>x.area))].sort((a,b)=>a-b);
 areas.forEach(area=>{
  const routers=[...new Set(topo.ifaces.filter(e=>topo.ospfMap[e.dev+'|'+e.iface]&&topo.ospfMap[e.dev+'|'+e.iface].area===area).map(e=>e.dev))];
  out.push('',`                Router Link States (Area ${area})`,'','Link ID         ADV Router      Age         Seq#       Checksum Link count');
  routers.forEach((dn,i)=>{const rid=routerIdOf(states[dn]);const links=topo.ifaces.filter(e=>e.dev===dn&&topo.ospfMap[dn+'|'+e.iface]).length;out.push(`${rid.padEnd(16)}${rid.padEnd(16)}${String(33+i*11).padEnd(12)}0x8000000${Math.min(9,4+i)} 0x00${(0xdcaa+i*37).toString(16).padStart(4,'0')} ${links}`)});
  const nets=[...new Set(topo.ifaces.filter(e=>topo.ospfMap[e.dev+'|'+e.iface]&&topo.ospfMap[e.dev+'|'+e.iface].area!==area).map(e=>e.prefix))];
  if(nets.length){out.push('',`                Summary Net Link States (Area ${area})`,'','Link ID         ADV Router      Age         Seq#       Checksum');
   nets.forEach((n,idx)=>{const abrs=routers.filter(dn=>new Set(states[dn].ospf.networks.map(x=>x.area)).size>1);const adv=abrs[0]||routers[0];out.push(`${n.split('/')[0].padEnd(16)}${routerIdOf(states[adv]).padEnd(16)}${String(58+idx*7).padEnd(12)}0x80000002 0x00bd${(0x30+idx*3).toString(16)}`)})}
 });
 return out.join('\n');
}
function showVersion(states,devName){
 return `Cisco IOS Software, C2900 Software (C2900-UNIVERSALK9-M), Version 15.2(4)M6, RELEASE SOFTWARE\nTechnical Support: http://www.cisco.com/techsupport\nCompiled Sat 01-Jan-22 00:00 by prod_rel_team\n\nROM: System Bootstrap, Version 15.0(1r)M9\n\n${devName} uptime is 2 hours, 14 minutes\nSystem returned to ROM by reload\nSystem image file is "flash0:c2900-universalk9-mz.SPA.152-4.M6.bin"\n\nConfiguration register is 0x2102`;
}
