/* ============================================================
   IOS CLI SIMULATOR — part 3: parser, exec modes and config modes
   ============================================================ */
function fail(out,coach,cls){return {out:out||"% Invalid input detected at '^' marker.",cls:cls||'terr',coach:coach||''}}
function ok(out,coach,cls){return {out:out||'',cls:cls||'',coach:coach||''}}

function cliHelp(dev,pfx){
 const t=dev.ctx.t;let rows=[];
 if(!dev.priv)rows=[['enable','Enter privileged EXEC mode (required for almost everything)'],['ping <ip>','Test reachability'],['exit','Log out'],['?','Show this help']];
 else if(t==='exec')rows=[['show ip interface brief','Interface IPs and up/up status'],['show ip route','Routing table'],['show ip protocols','Routing protocol details'],['show running-config','Active configuration'],['show version','IOS information'],['configure terminal','Enter global configuration'],['copy run start','Save configuration (or wr)'],['ping / traceroute <ip>','Test reachability'],['disable','Back to user EXEC'],['?','Show this help']];
 else if(t==='global')rows=[['hostname <name>','Set router name'],['enable secret <password>','Set privileged-mode password'],['interface <type> <number>','Enter interface config (e.g. interface fa0/0)'],['ip route <net> <mask> <next-hop> [AD]','Add a static route'],['no ip route <net> <mask>','Remove a static route'],['router rip | eigrp <AS> | ospf <PID>','Enter routing protocol config'],['do <show command>','Run a show command from here'],['end / exit','Leave configuration mode'],['?','Show this help']];
 else if(t==='if')rows=[['ip address <ip> <mask>','Assign IPv4 address and subnet mask'],['no shutdown','Enable the interface'],['shutdown','Disable the interface'],['description <text>','Label the interface'],['do show ip interface brief','Verify from here'],['exit / end','Leave interface config'],['?','Show this help']];
 else if(t==='router'&&dev.ctx.p==='rip')rows=[['version 2','Use RIPv2 (classless, multicast 224.0.0.9)'],['network <classful-network>','Advertise a network and enable RIP on matching interfaces'],['no auto-summary','Send real subnet masks'],['passive-interface <interface>','No RIP updates out that port'],['default-information originate','Advertise a default route'],['exit / end','Leave router config'],['?','Show this help']];
 else if(t==='router'&&dev.ctx.p==='eigrp')rows=[['network <network> [wildcard]','Advertise a network and enable EIGRP'],['no auto-summary','Disable classful summarization'],['passive-interface <interface>','No EIGRP hellos out that port'],['variance <1-128>','Unequal-cost load balancing'],['redistribute static','Inject static routes (e.g. a default)'],['exit / end','Leave router config'],['?','Show this help']];
 else if(t==='router'&&dev.ctx.p==='ospf')rows=[['router-id <a.b.c.d>','Set the OSPF Router ID'],['network <net> <wildcard> area <id>','Match interfaces and place them in an area'],['passive-interface <interface>','No hellos out that port'],['auto-cost reference-bandwidth <mbps>','Change the reference bandwidth'],['default-information originate [always]','Inject a default route'],['exit / end','Leave router config'],['?','Show this help']];
 const p=(pfx||'').toLowerCase();
 const list=rows.filter(r=>r[0].toLowerCase().startsWith(p)||!p);
 return 'Available commands'+(p?` starting with "${p}"`:' in this mode')+':\n'+list.map(r=>`  ${r[0].padEnd(48)} ${r[1]}`).join('\n');
}
function cliCompletions(dev){
 const t=dev.ctx.t;
 if(!dev.priv)return ['enable','ping','exit'];
 if(t==='exec')return ['show','configure','copy','write','ping','traceroute','disable','exit'];
 if(t==='global')return ['hostname','enable','interface','ip','no','router','do','exit','end'];
 if(t==='if')return ['ip','no','shutdown','description','do','exit','end'];
 if(t==='router')return ['network','no','version','passive-interface','router-id','variance','default-information','auto-cost','redistribute','do','exit','end'];
 return [];
}
function cliPrompt(dev){
 const h=dev.hostname||dev.name;
 if(!dev.priv)return h+'>';
 if(dev.ctx.t==='exec')return h+'#';
 if(dev.ctx.t==='global')return h+'(config)#';
 if(dev.ctx.t==='if')return h+'(config-if)#';
 if(dev.ctx.t==='router')return h+'(config-router)#';
 return h+'#';
}
function cliSave(dev){
 dev.saved=true;
 return ok('Destination filename [startup-config]? \nBuilding configuration...\n[OK]','<b>copy running-config startup-config</b> copies the active config in RAM to NVRAM. It survives a reload. Short form: <b>wr</b>.','tsys');
}

function showCmd(states,dev,devName,args){
 const norm=args.map(x=>x.toLowerCase()).join(' '),topo=getTopology(states);
 if(/^ip (route|ro)( |$)/.test(norm))return ok(showRoutes(states,devName,norm.split(' ')[2]),'<b>show ip route</b> prints the routing table. Codes: C connected, S static, R RIP, D EIGRP, O OSPF. [AD/metric] shows how trusted and how far.');
 if(/^ip (int|interface)( br| brief| b)?$/.test(norm))return ok(showIpIntBrief(states,devName),'<b>show ip interface brief</b>: check IP, Status and Protocol first. A working link is up/up — not administratively down and not down/down.');
 if(/^(run|running-config|running)$/.test(norm))return ok(showRun(states,devName),'<b>show running-config</b> displays the active configuration in RAM. It is not yet saved unless you run copy run start.');
 if(/^(startup-config|start)$/.test(norm))return ok(showRun(states,devName),'<b>show startup-config</b> shows the saved configuration in NVRAM (simulated here with the current config).');
 if(/^ip (protocols|proto|prot)$/.test(norm))return ok(showIpProtocols(states,devName),'<b>show ip protocols</b> proves what each routing process is advertising, its timers, networks, passive interfaces, neighbors and AD.');
 if(/^ip eigrp (neighbors|nei|neigh)$/.test(norm))return ok(showEigrpNeighbors(states,devName),'<b>show ip eigrp neighbors</b>: an empty table means no EIGRP adjacency — check AS, network statements, interface status and authentication.');
 if(/^ip eigrp (topology|top)$/.test(norm))return ok(showEigrpTopology(states,devName),'<b>show ip eigrp topology</b>: P = passive/stable. FD is this router’s best metric; the number in parentheses is (FD/RD).');
 if(/^ip ospf (neighbor|neighbors|nei|neigh)$/.test(norm))return ok(showOspfNeighbors(states,devName),'<b>show ip ospf neighbor</b>: FULL is the goal. On a serial point-to-point link the state shows FULL/ -; on Ethernet look for FULL/DR or FULL/BDR.');
 if(/^ip ospf (database|data|db)$/.test(norm))return ok(showOspfDatabase(states,devName),'<b>show ip ospf database</b> lists LSAs. Routers in the same area should have the same link-state database.');
 if(/^ip ospf (interface|int)( br| brief| b)?$/.test(norm))return ok(showOspfIntBrief(states,devName),'<b>show ip ospf interface brief</b>: confirms which interfaces OSPF actually matched (wildcard!), their area, cost and DR/BDR state.');
 if(/^ver(sion)?$/.test(norm))return ok(showVersion(states,devName),'<b>show version</b> gives IOS version, uptime and configuration register (0x2102 = normal boot).');
 return fail("% Invalid input detected at '^' marker.",'Try one of: <code>show ip interface brief</code>, <code>show ip route</code>, <code>show ip protocols</code>, <code>show running-config</code>, <code>show ip eigrp neighbors</code>, <code>show ip ospf neighbor</code>, or type <b>?</b>.');
}
function pingCmd(states,devName,w){
 const t=w[1];if(!t||!isIp(t))return fail("% Invalid input detected at '^' marker.",'Usage: <code>ping &lt;ip-address&gt;</code>, for example <code>ping 20.0.0.2</code>.');
 const hit=routeLookup(states,devName,t);const head=`Type escape sequence to abort.\nSending 5, 100-byte ICMP Echos to ${t}, timeout is 2 seconds:`;
 if(hit)return ok(`${head}\n!!!!!\nSuccess rate is 100 percent (5/5), round-trip min/avg/max = 1/1/1 ms`,`<b>ping ${t}</b> matched <code>${hit.prefix}</code> (code ${hit.route.code}). The router found a route and forwarded the echo request.`);
 return fail(`${head}\n.....\nSuccess rate is 0 percent (0/5)`,`<b>ping ${t}</b> failed: no route in the table matches ${t}. Add a route — or fix the routing protocol — and try again.`);
}
function traceCmd(states,devName,w){
 const t=w[1];if(!t||!isIp(t))return fail("% Invalid input detected at '^' marker.",'Usage: <code>traceroute &lt;ip-address&gt;</code>.');
 const hit=routeLookup(states,devName,t);const head=`Type escape sequence to abort.\nTracing the route to ${t}`;
 if(!hit)return fail(`${head}\n\n 1  *  *  *\n\nNo route to destination.`,'No matching route, so the packet cannot leave the router.');
 return ok(`${head}\n\n 1 ${hit.route.nh||t} 1 msec 1 msec 1 msec`,`<b>traceroute</b> uses the same routing table as ping. The first hop is ${hit.route.nh||'the destination itself (directly connected)'} via <code>${hit.prefix}</code>.`);
}

function execPriv(states,dev,devName,w,lc,line,viaDo){
 const p=lc[0];if(!p)return ok('');
 if(['sh','sho','show'].includes(p))return showCmd(states,dev,devName,w.slice(1));
 if(p==='ping')return pingCmd(states,devName,w);
 if(['trace','traceroute','tr'].includes(p))return traceCmd(states,devName,w);
 if(p==='undebug'||p==='u')return ok('','All debugging output is now disabled.');
 return fail("% Invalid input detected at '^' marker.",'At the privileged EXEC prompt (#), type <b>?</b> to see valid commands, or <b>configure terminal</b> to start configuring.');
}

function globalCmd(states,dev,devName,w,lc){
 let p=lc[0];
 if(p==='host'||p==='hostn'){lc[0]=p='hostname'}
 else if(p==='rou'||p==='route'){lc[0]=p='router'}
 if(p==='hostname'){
  if(!w[1])return fail('% Incomplete command.','Usage: <code>hostname &lt;name&gt;</code>.');
  const old=dev.hostname;dev.hostname=w[1];
  return ok('',`<b>hostname ${w[1]}</b> renamed the router from ${old} to ${w[1]}. The prompt changes immediately; routers still identify themselves by their interface IPs and Router IDs in routing protocols.`);
 }
 if(p==='enable'&&(lc[1]==='secret'||lc[1]==='password')&&w[2]){
  dev.enableSecret=w[2];return ok('',`<b>enable secret ${w[2]}</b> sets the password required for privileged EXEC mode (stored encrypted in real IOS). Remember it!`);
 }
 if(p==='interface'||p==='int'){
  if(w.length<2)return fail('% Incomplete command.',`Usage: <code>interface &lt;type&gt; &lt;number&gt;</code>. Available interfaces: ${ifaceList(dev)}.`);
  const name=normalizeIfaceName(dev,w.slice(1).join(' '));
  if(!name)return fail(`% Invalid interface name. Available: ${ifaceList(dev)}.`,`Interface names like <b>fa0/0</b>, <b>gi0/1</b> or <b>s0/0/0</b> are abbreviated forms. On ${dev.hostname} you have: ${ifaceList(dev)}.`);
  dev.ctx={t:'if',name};return ok('',`You are now configuring <b>${name}</b> (prompt ${cliPrompt(dev)}). Next: assign <code>ip address</code> and enable it with <code>no shutdown</code>.`);
 }
 if(p==='ip'&&(lc[1]==='address'||lc[1]==='addr'))return fail("% Invalid input detected at '^' marker.",'<b>ip address</b> only works inside interface configuration. First run <code>interface fa0/0</code> (or the interface you need), then type the ip address command.');
 if(p==='ip'&&(lc[1]==='route'||lc[1]==='ro'))return ipRouteCmd(dev,w,lc);
 if(p==='no'&&lc[1]==='ip'&&(lc[2]==='route'||lc[2]==='ro')){
  const a=w.slice(3);if(a.length<2)return fail('% Incomplete command.','Usage: <code>no ip route &lt;network&gt; &lt;mask&gt; [next-hop]</code>.');
  if(!isIp(a[0])||!isMask(a[1]))return fail("% Invalid input detected at '^' marker.",'Give the destination network and subnet mask of the route you want to delete.');
  const plen=maskPlen(a[1]),pfx=cidrOf(netIntOf(a[0],plen),plen);const before=dev.staticRoutes.length;
  dev.staticRoutes=dev.staticRoutes.filter(r=>r.prefix!==pfx||(a[2]&&isIp(a[2])&&r.nh!==a[2])||(a[2]&&!isIp(a[2])&&r.iface!==normalizeIfaceName(dev,a[2])));
  if(dev.staticRoutes.length===before)return fail('%No such static route.',`No static route for <code>${pfx}</code> is configured. Check <code>show running-config</code>.`,'twarn');
  return ok('',`<b>no ip route ${a[0]} ${a[1]}</b> removed the static route for ${pfx}. Check with <code>do show ip route</code>.`);
 }
 if(p==='ip'&&lc[1]==='default-gateway'){
  if(!w[2]||!isIp(w[2]))return fail("% Invalid input detected at '^' marker.",'Usage: <code>ip default-gateway &lt;ip-address&gt;</code>.');
  dev.defaultGateway=w[2];return ok('',`<b>ip default-gateway ${w[2]}</b> sets a management gateway for a device that is not routing. On a router, use <code>ip route 0.0.0.0 0.0.0.0 &lt;next-hop&gt;</code> instead.`);
 }
 if(p==='router'){
  if(!w[1])return fail('% Incomplete command.','Usage: <code>router rip</code>, <code>router eigrp &lt;AS&gt;</code> or <code>router ospf &lt;PID&gt;</code>.');
  const proto=lc[1];
  if(proto==='rip'){dev.rip.on=true;dev.ctx={t:'router',p:'rip'};return ok('',`<b>router rip</b> starts the RIP process. Next: <code>version 2</code> and <code>network &lt;classful-network&gt;</code> statements to choose interfaces to advertise.`)}
  if(proto==='eigrp'||proto==='ospf'){
   const n=w[2];if(!n||!/^\d+$/.test(n)||+n<1||+n>65535)return fail('% Incomplete command.',`Usage: <code>router ${proto} &lt;number&gt;</code> where the number is 1–65535.`);
   const val=+n;
   if(proto==='eigrp'){if(dev.eigrp.on&&dev.eigrp.as!==val)dev.eigrp.networks=[];dev.eigrp.on=true;dev.eigrp.as=val;dev.ctx={t:'router',p:'eigrp'};return ok('',`<b>router eigrp ${val}</b> starts EIGRP in AS ${val}. Every router that should become a neighbor must use AS ${val}. Next: <code>network</code> statements (usually classful, e.g. 10.0.0.0), optional <code>no auto-summary</code>, and <code>passive-interface</code> on LAN ports.`)}
   dev.ospf.on=true;dev.ospf.pid=val;dev.ctx={t:'router',p:'ospf'};return ok('',`<b>router ospf ${val}</b> starts OSPF process ${val}. The process ID is locally significant. Next: optionally <code>router-id</code>, then <code>network &lt;net&gt; &lt;wildcard&gt; area &lt;id&gt;</code> statements.`);
  }
  return fail(`% Unknown routing protocol "${w[1]}".`,'Supported here: <b>rip</b>, <b>eigrp &lt;AS&gt;</b>, <b>ospf &lt;PID&gt;</b>.');
 }
 if(p==='network')return fail("% Invalid input detected at '^' marker.",'<b>network</b> belongs inside a routing process. Enter <code>router rip</code>, <code>router eigrp 500</code> or <code>router ospf 1</code> first.');
 if(p==='ip')return fail("% Invalid input detected at '^' marker.",'Global <b>ip</b> commands here: <code>ip route &lt;net&gt; &lt;mask&gt; &lt;next-hop&gt; [AD]</code>, <code>ip default-gateway &lt;ip&gt;</code>. Addresses are set under <code>interface</code>.');
 return fail("% Invalid input detected at '^' marker.",'Global config commands: <code>hostname</code>, <code>interface</code>, <code>ip route</code>, <code>router rip|eigrp|ospf</code>. Type <b>?</b> for the list.');
}
function ipRouteCmd(dev,w,lc){
 const a=w.slice(2),al=lc.slice(2);
 if(a.length<3)return fail('% Incomplete command.','Usage: <code>ip route &lt;network&gt; &lt;mask&gt; &lt;next-hop | exit-interface&gt; [AD]</code>. Example: <code>ip route 20.0.0.0 255.0.0.0 192.168.1.2</code>.');
 const net=a[0],mask=a[1],target=a[2];
 if(!isIp(net)||!isMask(mask))return fail("% Invalid input detected at '^' marker.",'The first two values must be a destination network address and a dotted-decimal subnet mask, e.g. <code>20.0.0.0 255.0.0.0</code>.');
 if(((ipInt(net)&ipInt(mask))>>>0)!==ipInt(net))return fail('%Inconsistent address and mask','<b>'+net+' '+mask+'</b> has host bits set (for example, the .5 in 20.0.0.5). Use the network address: <code>'+intIp(netIntOf(net,maskPlen(mask)))+' '+mask+'</code>.');
 let nh=null,iface=null;
 if(isIp(target))nh=target;else{iface=normalizeIfaceName(dev,target);if(!iface)return fail(`% Invalid next hop or interface "${target}".`,'The third value is either a next-hop IP address (e.g. 192.168.1.2) or a local exit interface (e.g. s0/0/0).')}
 let ad=1,permanent=false;
 for(let i=3;i<a.length;i++){if(/^\d+$/.test(a[i]))ad=+a[i];else if(al[i]==='permanent')permanent=true;else if(al[i]==='name')i++;}
 if(ad<1||ad>255)return fail('% Invalid administrative distance.','AD must be 1–255. Lower is more trusted: 1 is a normal static route, 5/111/121 are typical floating-static backups.');
 const plen=maskPlen(mask),pfx=cidrOf(netIntOf(net,plen),plen);
 dev.staticRoutes=dev.staticRoutes.filter(r=>!(r.prefix===pfx&&r.nh===nh&&r.iface===iface));
 dev.staticRoutes.push({prefix:pfx,net:intIp(netIntOf(net,plen)),mask,plen,nh,iface,ad,permanent});
 let active=false;
 if(iface){const it=dev.interfaces[iface];active=!!(it&&it.admin&&it.ip)}
 else{active=Object.values(dev.interfaces).some(it=>it.admin&&it.ip&&netIntOf(nh,it.plen)===netIntOf(it.ip,it.plen))}
 const why=`<b>ip route ${pfx} via ${nh||iface}</b> installed with AD ${ad}. `+(pfx==='0.0.0.0/0'?'This is a <b>default route</b> (candidate default, shown as S*): it matches any destination only when no more specific route matches. ':'')+(active?`The next hop is reachable through a connected interface, so the route is active.`:`<b>It is inactive</b> until ${nh||iface} is reachable through an up, addressed interface.`);
 if(!active)return ok(`%Note: route configured, but ${nh||iface} is not reachable through an up connected interface yet. It will not be installed until it is.`,why,'twarn');
 return ok('',why);
}
function ifCmd(states,dev,devName,w,lc){
 const p=lc[0],it=dev.interfaces[dev.ctx.name],nm=dev.ctx.name;
 if(p==='ip'&&(lc[1]==='address'||lc[1]==='addr')){
  if(w.length<4)return fail('% Incomplete command.',`Usage: <code>ip address &lt;ip-address&gt; &lt;subnet-mask&gt;</code>, e.g. <code>ip address 10.0.0.1 255.0.0.0</code>.`);
  const ip=w[2],mask=w[3];
  if(!isIp(ip))return fail('% Invalid IP address.','The address must be four octets 0–255, e.g. 192.168.1.1.');
  if(!isMask(mask))return fail('% Invalid subnet mask.','Use a contiguous dotted-decimal mask, e.g. 255.255.255.0 or 255.0.0.0. (0.0.0.255 is a wildcard, not a mask.)');
  it.ip=ip;it.mask=mask;it.plen=maskPlen(mask);
  return ok('',`<b>ip address ${ip} ${mask}</b> assigned ${ip}/${it.plen} to ${nm}. `+(it.admin?`The interface is enabled, so this connected network is now in the routing table.`:`The interface is still administratively down — run <code>no shutdown</code> to enable it.`));
 }
 if(p==='no'&&lc[1]==='ip'&&lc[2]&&lc[2].startsWith('addr')){it.ip=null;it.mask=null;it.plen=null;return ok('',`Address removed from ${nm}.`)}
 if(p==='no'&&lc[1]&&lc[1].startsWith('shut')){
  it.admin=true;return ok('',`<b>no shutdown</b> enabled ${nm}. `+(it.ip?`It is now up/up and its connected network is advertised/installed.`:`It is enabled but has no IP address yet — assign one with <code>ip address</code>.`));
 }
 if(p==='shutdown'||p==='shut'){it.admin=false;return ok('',`<b>shutdown</b> administratively disabled ${nm}. Its connected network leaves the routing table.`)}
 if(p==='description'||p==='desc'){it.desc=w.slice(1).join(' ');return ok('',`Description set on ${nm}: "${it.desc}". Documentation only — no routing effect.`)}
 if(p==='ip'&&(lc[1]==='route'||lc[1]==='ro'))return fail("% Invalid input detected at '^' marker.",'Static routes are added in <b>global config</b>, not interface config. Type <code>exit</code> once, then <code>ip route ...</code>.');
 return fail("% Invalid input detected at '^' marker.",`In interface config you can use: <code>ip address</code>, <code>no shutdown</code>, <code>shutdown</code>, <code>description</code>, <code>exit</code>, <code>end</code>.`);
}
function updateList(arr,val,add){const i=arr.indexOf(val);if(add&&i<0)arr.push(val);if(!add&&i>=0)arr.splice(i,1)}

function routerCmd(states,dev,devName,w,lc){
 const ABBR={ver:'version',vers:'version',net:'network',netw:'network',pass:'passive-interface',passive:'passive-interface',var:'variance',red:'redistribute',def:'default-information'};
 const applyAbbr=i=>{if(ABBR[lc[i]]){lc[i]=ABBR[lc[i]];w[i]=lc[i]}};
 applyAbbr(0);if(lc[0]==='no')applyAbbr(1);
 let p=lc[0];const proto=dev.ctx.p,no=p==='no';
 if(proto==='rip'){
  if(p==='version'){if(!w[1]||!['1','2'].includes(w[1]))return fail('% Incomplete command.','Usage: <code>version 2</code> (or version 1). RIPv2 is the modern choice.');dev.rip.version=+w[1];return ok('',`<b>version ${w[1]}</b>: RIP will send version ${w[1]} updates. `+(w[1]==='2'?'RIPv2 is classless, carries subnet masks and uses multicast 224.0.0.9.':'RIPv1 is classful and broadcasts; it cannot carry VLSM masks.'))}
  if(p==='network'&&!no){if(!w[1]||!isIp(w[1]))return fail('% Incomplete command.','Usage: <code>network &lt;classful-network-address&gt;</code>, e.g. <code>network 10.0.0.0</code>.');
   if(w[2])return fail('% Invalid input detected at \'^\' marker.','RIP <b>network</b> takes a classful network address with NO mask. Type <code>network '+w[1]+'</code> by itself.');
   const n=intIp(ipInt(w[1]));if(!dev.rip.networks.includes(n))dev.rip.networks.push(n);
   const count=Object.values(dev.interfaces).filter(it=>it.ip&&classMatch(n,it.ip)).length;
   const major=classCidr(n);
   const msg=`<b>network ${n}</b> enables RIP on every interface whose IP is inside the major network ${major} (${count} matched here) and advertises that network.`;
   return count?ok('',msg):ok(`%Note: no interface on ${dev.hostname} currently matches ${n}.`,msg,'twarn');
  }
  if(no&&lc[1]==='network'){if(!w[2]||!isIp(w[2]))return fail('% Incomplete command.','Usage: <code>no network &lt;network&gt;</code>.');const n=intIp(ipInt(w[2]));updateList(dev.rip.networks,n,false);return ok('',`Removed network ${n} from RIP.`)}
  if(p==='auto-summary'&&!no){dev.rip.auto=true;return ok('',`<b>auto-summary</b> re-enabled: RIPv2 will summarize at classful boundaries (dangerous with discontiguous subnets).`)}
  if(no&&lc[1]&&lc[1].startsWith('auto')){dev.rip.auto=false;return ok('',`<b>no auto-summary</b>: RIP now sends the real subnet mask in updates. Essential for VLSM and discontiguous networks.`)}
  if(p==='passive-interface'||p==='passive'){if(!w[1])return fail('% Incomplete command.',`Usage: <code>passive-interface &lt;interface&gt;</code>. Available: ${ifaceList(dev)}.`);const nm=normalizeIfaceName(dev,w[1]);if(!nm)return fail('% Invalid interface.',`Available interfaces: ${ifaceList(dev)}.`);updateList(dev.rip.passive,nm,true);return ok('',`<b>passive-interface ${shortIf(nm)}</b>: RIP still advertises the network on ${shortIf(nm)}, but no RIP updates are sent out it. Great for LAN ports; never for a transit link.`)}
  if(no&&lc[1]&&lc[1].startsWith('passive')){const nm=normalizeIfaceName(dev,w[2]);if(nm)updateList(dev.rip.passive,nm,false);return ok('',`Passive interface removed${nm?' for '+shortIf(nm):''}.`)}
  if(p==='default-information'){dev.rip.defaultOriginate=true;return ok('',`<b>default-information originate</b>: RIP will advertise 0.0.0.0/0 to neighbors, as long as this router has a default route in its table.`)}
  if(no&&lc[1]==='default-information'){dev.rip.defaultOriginate=false;return ok('','Default origination disabled for RIP.')}
 }
 if(proto==='eigrp'){
  if(p==='network'&&!no){if(!w[1]||!isIp(w[1]))return fail('% Incomplete command.','Usage: <code>network &lt;network&gt; [wildcard]</code>, e.g. <code>network 10.0.0.0</code>.');
   let wild=null;
   if(w[2]){if(!isIp(w[2]))return fail('% Invalid wildcard mask.','Optional second value is a wildcard mask such as 0.0.0.255.');if(isMask(w[2])&&w[2]!=='0.0.0.0')return fail('% Invalid wildcard mask (that looks like a subnet mask).','EIGRP’s optional second value is a <b>wildcard</b> mask, the inverse of the subnet mask: for /24 use <code>0.0.0.255</code>. Or omit it entirely to match the classful network <code>'+w[1]+'</code>.');wild=w[2]}
   const entry={net:wild?w[1]:intIp(ipInt(w[1])),wild};
   if(!dev.eigrp.networks.some(x=>x.net===entry.net&&x.wild===entry.wild))dev.eigrp.networks.push(entry);
   const count=Object.values(dev.interfaces).filter(it=>it.ip&&eigrpMatch(entry,it.ip)).length;
   const msg=`<b>network ${entry.net}${wild?' '+wild:''}</b> enables EIGRP on matching interfaces (${count} here) and advertises them.`;
   return count?ok('',msg):ok(`%Note: no interface on ${dev.hostname} currently matches ${entry.net}${wild?' '+wild:''}.`,msg,'twarn');
  }
  if(no&&lc[1]==='network'){if(!w[2]||!isIp(w[2]))return fail('% Incomplete command.','Usage: <code>no network &lt;network&gt; [wildcard]</code>.');const wild=w[3]&&isIp(w[3])?w[3]:null;const net=wild?w[2]:intIp(ipInt(w[2]));const before=dev.eigrp.networks.length;dev.eigrp.networks=dev.eigrp.networks.filter(x=>!(x.net===net&&(wild?x.wild===wild:!x.wild)));if(dev.eigrp.networks.length===before)return ok('% No matching EIGRP network statement to remove.','Check <code>do show running-config</code> for the exact network line.','twarn');return ok('',`Removed <b>network ${net}${wild?' '+wild:''}</b> from EIGRP.`)}
  if(p==='auto-summary'&&!no){dev.eigrp.auto=true;return ok('',`<b>auto-summary</b> enabled: EIGRP will summarize at classful boundaries.`)}
  if(no&&lc[1]&&lc[1].startsWith('auto')){dev.eigrp.auto=false;return ok('',`<b>no auto-summary</b>: EIGRP sends exact prefixes.`)}
  if(p==='passive-interface'||p==='passive'){if(!w[1])return fail('% Incomplete command.',`Usage: <code>passive-interface &lt;interface&gt;</code>. Available: ${ifaceList(dev)}.`);const nm=normalizeIfaceName(dev,w[1]);if(!nm)return fail('% Invalid interface.',`Available interfaces: ${ifaceList(dev)}.`);updateList(dev.eigrp.passive,nm,true);return ok('',`<b>passive-interface ${shortIf(nm)}</b>: no EIGRP hellos leave ${shortIf(nm)}, but its network is still advertised.`)}
  if(no&&lc[1]&&lc[1].startsWith('passive')){const nm=normalizeIfaceName(dev,w[2]);if(nm)updateList(dev.eigrp.passive,nm,false);return ok('',`Passive interface removed${nm?' for '+shortIf(nm):''}.`)}
  if(p==='variance'){const n=+w[1];if(!w[1]||!Number.isInteger(n)||n<1||n>128)return fail('% Invalid variance.','Usage: <code>variance &lt;1-128&gt;</code>. Default 1 means equal-cost paths only.');dev.eigrp.variance=n;return ok('',`<b>variance ${n}</b>: EIGRP may install feasible successors whose metric is within ${n}× the feasible distance, enabling unequal-cost load balancing.`)}
  if(p==='redistribute'&&lc[1]==='static'){dev.eigrp.redistributeStatic=true;return ok('',`<b>redistribute static</b>: static routes (including a default 0.0.0.0/0) are injected into EIGRP.`)}
  if(p==='default-information')return fail("% Invalid input detected at '^' marker.",'EIGRP does not use <b>default-information originate</b>. Create a static default route, then use <code>redistribute static</code> under router eigrp (or the legacy ip default-network).');
 }
 if(proto==='ospf'){
  if(p==='router-id'){if(!w[1]||!isIp(w[1]))return fail('% Incomplete command.','Usage: <code>router-id &lt;a.b.c.d&gt;</code>, e.g. <code>router-id 1.1.1.1</code>.');dev.ospf.rid=w[1];return ok('',`<b>router-id ${w[1]}</b> manually sets this router’s OSPF ID. It is used in LSAs and DR/BDR election tie-breaks.`)}
  if(p==='network'&&!no){
   if(w.length<5||lc[3]!=='area')return fail('% Incomplete command.','Usage: <code>network &lt;network&gt; &lt;wildcard&gt; area &lt;area-id&gt;</code>. Example: <code>network 10.0.0.0 0.255.255.255 area 0</code>.');
   const net=w[1],wild=w[2];if(!isIp(net)||!isIp(wild))return fail('% Invalid network or wildcard.','Both the network and wildcard must be IPv4 addresses, e.g. 192.168.1.0 0.0.0.255.');
   let area;if(isIp(w[4]))area=ipInt(w[4]);else if(/^\d+$/.test(w[4])&&+w[4]<=4294967295)area=+w[4];else return fail('% Invalid area ID.','Area ID can be a decimal like 0 or 1, or dotted like 0.0.0.0.');
   const maskLike=isMask(wild)&&wild!=='0.0.0.0';
   const entry={net,wild,area};if(!dev.ospf.networks.some(x=>x.net===net&&x.wild===wild&&x.area===area))dev.ospf.networks.push(entry);
   const count=Object.values(dev.interfaces).filter(it=>it.ip&&ospfMatch(entry,it.ip)).length;
   let out='',cls='';
   if(maskLike){out=`% Warning: ${wild} looks like a subnet mask, not a wildcard mask. Wildcard = 255.255.255.255 − subnet mask. For 255.255.255.0 use 0.0.0.255.\n`;cls='twarn'}
   if(!count){out+=`% Note: no interface on ${dev.hostname} matches ${net} ${wild}. The statement is saved, but OSPF will not run on any link from it.\n`;cls='twarn'}
   return ok(out.trimEnd(),`<b>network ${net} ${wild} area ${area}</b>: OSPF matches interfaces with the <b>wildcard mask</b> (0 = must match, 1 = ignore); matched interfaces are enabled in Area ${area}. Wildcard 0.0.0.255 matches every address in a /24, 0.255.255.255 matches a /8. ${count} interface(s) matched here.`,cls);
  }
  if(no&&lc[1]==='network'){const net=w[2],wild=w[3],area=lc[4]==='area'&&w[5]!==undefined?(isIp(w[5])?ipInt(w[5]):+w[5]):null;if(!net||!wild)return fail('% Incomplete command.','Usage: <code>no network &lt;network&gt; &lt;wildcard&gt; [area &lt;id&gt;]</code>.');const before=dev.ospf.networks.length;dev.ospf.networks=dev.ospf.networks.filter(x=>!(x.net===net&&x.wild===wild&&(area===null||x.area===area)));if(dev.ospf.networks.length===before)return ok(`% No matching OSPF network statement to remove.`,'Check <code>do show running-config</code> for the exact net/wildcard.','twarn');return ok('',`Removed <b>network ${net} ${wild}${area!==null?' area '+area:''}</b> from OSPF.`) }
  if(p==='passive-interface'||p==='passive'){if(!w[1])return fail('% Incomplete command.',`Usage: <code>passive-interface &lt;interface&gt;</code>. Available: ${ifaceList(dev)}.`);if(lc[1]==='default'){dev.ospf.passiveDefault=true;dev.ospf.passive=Object.keys(dev.interfaces).slice();return ok('',`<b>passive-interface default</b>: every interface is passive. Now use <code>no passive-interface &lt;if&gt;</code> on the links that must form adjacencies.`)}const nm=normalizeIfaceName(dev,w[1]);if(!nm)return fail('% Invalid interface.',`Available interfaces: ${ifaceList(dev)}.`);updateList(dev.ospf.passive,nm,true);return ok('',`<b>passive-interface ${shortIf(nm)}</b>: OSPF still advertises ${shortIf(nm)}’s network, but sends no hellos on it. Never make a transit link passive.`)}
  if(no&&lc[1]&&lc[1].startsWith('passive')){const nm=normalizeIfaceName(dev,w[2]);if(nm)updateList(dev.ospf.passive,nm,false);return ok('',`${nm?shortIf(nm):'Interface'} is no longer passive — hellos can be sent/received.`)}
  if(p==='auto-cost'){const n=+w[2];if(!w[2]||!Number.isFinite(n)||n<1)return fail('% Incomplete command.','Usage: <code>auto-cost reference-bandwidth &lt;mbps&gt;</code>, e.g. 100 or 1000.');dev.ospf.refBw=n;const c=Math.max(1,Math.round(n*1000/100000));return ok('',`<b>auto-cost reference-bandwidth ${n}</b>: a 100 Mbps link now has cost ${c}. Set the same reference bandwidth on every OSPF router.`)}
  if(p==='default-information'){if(lc[1]!=='originate')return fail('% Incomplete command.','Usage: <code>default-information originate [always]</code>.');dev.ospf.defaultOriginate=true;dev.ospf.always=lc.includes('always');const def=computeRoutes(states,devName).best['0.0.0.0/0'];if(!def&&!dev.ospf.always)return ok('% Configured, but no default route exists in this router’s table yet. OSPF will not originate a default until one exists (or add the always keyword).','<b>default-information originate</b> injects a default route into OSPF as an external LSA — but without <b>always</b> it only does so if this router already has a default route. Add <code>ip route 0.0.0.0 0.0.0.0 &lt;next-hop&gt;</code> or use <code>always</code>.','twarn');return ok('',`<b>default-information originate${dev.ospf.always?' always':''}</b>: OSPF will advertise a default route (0.0.0.0/0) to other routers.`)}
  if(no&&lc[1]==='default-information'){dev.ospf.defaultOriginate=false;dev.ospf.always=false;return ok('','Default origination disabled for OSPF.')}
 }
 return fail("% Invalid input detected at '^' marker.",'Type <b>?</b> to see the commands valid in this router submode.');
}

function cliRun(states,devName,raw){
 const dev=states[devName],line=String(raw||'').trim();
 if(!line)return ok('');
 if(line==='?')return ok(cliHelp(dev),'<b>?</b> shows the commands available in your current mode. In real IOS it is context-sensitive.', 'tinfo');
 if(line.endsWith('?')){const pfx=line.slice(0,-1).trim().toLowerCase();return ok(cliHelp(dev,pfx.split(/\s+/).pop()),'Context help filtered by what you typed.','tinfo')}
 const w=line.split(/\s+/),lc=w.map(x=>x.toLowerCase()),p=lc[0];
 if(p==='help')return ok(cliHelp(dev),'This simulator has a built-in <b>?</b> help in every mode.','tinfo');
 if(p==='enable'&&(lc[1]==='secret'||lc[1]==='password')){
  if(dev.ctx.t==='global')return globalCmd(states,dev,devName,w,lc);
  return fail("% Invalid input detected at '^' marker.",'<b>enable secret</b> is a global configuration command. Run <code>configure terminal</code> first, then <code>enable secret &lt;password&gt;</code>.');
 }
 if(p==='enable'||p==='en'){if(dev.priv)return ok('');dev.priv=true;return ok('',`<b>enable</b> moved you from user EXEC (${dev.hostname}>) to privileged EXEC (${dev.hostname}#). This level unlocks <code>show</code>, <code>configure terminal</code>, <code>copy run start</code> and more.`)}
 if(!dev.priv){
  if(p==='exit'||p==='quit'||p==='logout')return ok('','User EXEC exit logs out of the router.');
  return fail("% Invalid input detected at '^' marker.","You are in <b>user EXEC</b> mode (>), where almost nothing is available. Type <b>enable</b> first. Try <code>?</code> to see what works.");
 }
 if((p==='copy'&&(lc[1]==='run'||lc[1]==='running-config')&&(lc[2]==='start'||lc[2]==='startup-config'))||p==='wr'||(p==='write'&&(lc[1]==='mem'||lc[1]==='memory')))return cliSave(dev);
 if(dev.ctx.t==='exec'){
  if(p==='disable'||p==='dis'){dev.priv=false;return ok('',`<b>disable</b> returned you to user EXEC (${dev.hostname}>).`)}
  if(p==='exit'||p==='quit'){dev.priv=false;return ok('',`<b>exit</b> from privileged EXEC logs out (back to user mode in this simulator).`)}
  if(p==='conf'||p==='config'||p==='configure'){
   if(['t','term','terminal'].includes(lc[1])){dev.ctx={t:'global'};return ok('Enter configuration commands, one per line.  End with CNTL/Z.',`You are in <b>global configuration</b> mode (${cliPrompt(dev)}). Commands typed here affect the whole router: hostname, interfaces, static routes, routing processes.`,'tdim')}
   return fail('% Incomplete command.','Use <code>configure terminal</code> (short: <code>conf t</code>) to enter global configuration mode.');
  }
  return execPriv(states,dev,devName,w,lc,line,false);
 }
 if(p==='end'){dev.ctx={t:'exec'};return ok('',`<b>end</b> jumped straight back to privileged EXEC (${dev.hostname}#).`)}
 if(p==='exit'){
  if(dev.ctx.t==='if'||dev.ctx.t==='router'){dev.ctx={t:'global'};return ok('',`<b>exit</b> moved up one level to global config (${cliPrompt(dev)}). Settings are still applied.`)}
  dev.ctx={t:'exec'};return ok('',`<b>exit</b> returned to privileged EXEC (${cliPrompt(dev)}). Use <code>copy run start</code> to save.`);
 }
 if(p==='do'){if(w.length<2)return fail('% Incomplete command.','Usage: <code>do &lt;privileged-EXEC-command&gt;</code>, e.g. <code>do show ip route</code>.');return execPriv(states,dev,devName,w.slice(1),lc.slice(1),w.slice(1).join(' '),true)}
 if(p==='show'||p==='sh'||p==='sho')return fail("% Invalid input detected at '^' marker.",`You are in configuration mode. Put <b>do</b> in front: <code>do ${line}</code>.`);
 if(dev.ctx.t==='global')return globalCmd(states,dev,devName,w,lc);
 if(dev.ctx.t==='if')return ifCmd(states,dev,devName,w,lc);
 if(dev.ctx.t==='router')return routerCmd(states,dev,devName,w,lc);
 return fail();
}
