const $=s=>document.querySelector(s),sleep=ms=>new Promise(r=>setTimeout(r,ms)),NS='http://www.w3.org/2000/svg';
const DEFS=`<defs><linearGradient id="gr" x1="0" x2="1"><stop offset="0" stop-color="#7fb0c8"/><stop offset=".5" stop-color="#b7d8e8"/><stop offset="1" stop-color="#5f8ea6"/></linearGradient>
<g id="r"><ellipse cy="12" rx="17" ry="7" fill="#5f8ea6"/><rect x="-17" y="-6" width="34" height="18" fill="url(#gr)"/><ellipse cy="-6" rx="17" ry="7" fill="#a9cfe0" stroke="#3d6a82"/><path d="M-9-6H9M0-10V-2" stroke="#fff" stroke-width="1.8"/><path d="M12-6L7-8.7V-3.3zM-12-6L-7-8.7V-3.3zM0-12.5L-2.7-8H2.7zM0 .5L-2.7-4H2.7z" fill="#fff"/></g>
<g id="s"><rect x="-21" y="-5" width="42" height="13" rx="2" fill="#6d9cb5" stroke="#3d6a82"/><polygon points="-21,-5 -15,-12 27,-12 21,-5" fill="#a9cfe0" stroke="#3d6a82"/><path d="M-13 1.5H-3M3 1.5H13" stroke="#fff" stroke-width="1.6"/><path d="M-15 1.5l3-2v4zM-1 1.5l-3-2v4zM1 1.5l3-2v4zM15 1.5l-3-2v4z" fill="#fff"/></g>
<g id="p"><rect x="-12" y="-15" width="24" height="17" rx="2" fill="#d4dde3" stroke="#6b7b86"/><rect x="-10" y="-13" width="20" height="13" fill="#58b0e0"/><rect x="-4" y="2" width="8" height="3" fill="#9aa8b2"/><polygon points="-13,8 13,8 16,13 -16,13" fill="#c3ced6" stroke="#6b7b86"/></g>
<g id="i"><path d="M-26 8a9 9 0 0 1 4-15a12 12 0 0 1 22-4a11 11 0 0 1 20 6a8 8 0 0 1-2 13z" fill="#eaf0f4" stroke="#7b93a4"/></g></defs>`;
const T={
m:{N:{R1:[75,48,'r','Router1','2811'],R2:[215,48,'r','Router2','2811'],R3:[345,48,'r','Router3','2621XM'],S0:[75,128,'s','Switch0','2960-24TT'],S1:[215,128,'s','Switch1','2960-24TT'],A:[35,200,'p','PC0','10.0.0.2'],B:[115,200,'p','PC1','10.0.0.3'],C:[175,200,'p','PC2','20.0.0.2'],D:[255,200,'p','PC3','20.0.0.3']},
 E:[['R1','R2','s'],['R2','R3','d'],['R1','S0'],['R2','S1'],['S0','A'],['S0','B'],['S1','C'],['S1','D']],
 L:[[145,28,'192.168.1.0/24'],[280,28,'150.150.150.0/24'],[28,122,'10.0.0.0/8'],[268,122,'20.0.0.0/8'],[110,60,'.1'],[180,60,'.2']]},
d:{N:{R1:[75,55,'r','R1',''],R3:[215,55,'r','R3',''],I:[340,55,'i','Internet',''],R2:[75,170,'r','R2','']},
 E:[['R1','R3'],['R3','I'],['R1','R2']],L:[[145,38,'10.0.0.0/24'],[105,50,'.1'],[185,50,'.2'],[48,115,'192.168.0.0/24']]}};
let mode='basics',S={conv:false,cut:false},run=0,done={};try{done=JSON.parse(localStorage.getItem('routingReviewerDone')||'{}')||{}}catch(e){done={}}
const COL={rip:'#2b6cb0',eigrp:'#7c3aed',ospf:'#ea580c',static:'#555',default:'#555'};
function mapMarkup(tk,opt){
 const o=opt||{},t=T[tk],N=t.N;let h=DEFS;
 if(o.areas)h+='<rect class="area" x="45" y="12" width="195" height="205" rx="10"/><text class="tg" x="143" y="236">Area 0</text><rect class="area" x="300" y="14" width="90" height="70" rx="10"/><text class="tg" x="345" y="95">Area 1</text><text class="tg" x="238" y="82" style="fill:#ea580c">ABR</text>';
 t.E.forEach(([a,b,k])=>{const[x1,y1]=N[a],[x2,y2]=N[b],c=!!o.cut&&a==='R1'&&b==='R2';
  if(k==='s'){const mx=(x1+x2)/2;h+=`<path class="lk s ${c?'x':''}" d="M${x1} ${y1}H${mx-14}L${mx-4} ${y1+8}L${mx+4} ${y1-8}L${mx+14} ${y1}H${x2}"/>`}
  else h+=`<line class="lk ${k||''}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`;
  const L=Math.hypot(x2-x1,y2-y1),ux=(x2-x1)/L,uy=(y2-y1)/L,d=22;
  [[x1+ux*d,y1+uy*d],[x2-ux*d,y2-uy*d]].forEach(p=>h+=`<circle cx="${p[0]}" cy="${p[1]}" r="3.2" fill="${c?'#e11d2e':'#2ecc40'}" stroke="#145"/>`);
  if(c)h+=`<text class="tg" style="font-size:16px;fill:#e11d2e" x="${(x1+x2)/2}" y="${y1+5}">×</text>`});
 for(const k in N){const[x,y,ty,nm,sub]=N[k];h+=`<use href="#${ty}" x="${x}" y="${y}"/>`;
  if(ty==='r')h+=`<text class="md" x="${x}" y="${y-18}">${sub}</text><text class="nm" x="${x}" y="${y+26}">${nm}</text>`;
  else if(ty==='s')h+=`<text class="md" x="${x}" y="${y-15}">${sub}</text><text class="nm" x="${x}" y="${y+20}">${nm}</text>`;
  else if(ty==='p')h+=`<text class="nm" x="${x}" y="${y+25}">${nm}</text><text class="md" x="${x}" y="${y+33}">${sub}</text>`;
  else h+=`<text class="nm" x="${x}" y="${y+22}">${nm}</text>`}
 t.L.forEach(([x,y,s])=>h+=`<text class="tg" x="${x}" y="${y}">${s}</text>`);
 return h}
function draw(){$('#map').innerHTML=mapMarkup(M[mode].topo,{cut:S.cut,areas:mode==='ospf'})+'<g id="fx"></g>'}
function bub(id,s){const n=T[M[mode].topo].N[id],w=s.length*3.9+10,x=Math.min(Math.max(n[0],w/2+2),398-w/2),g=document.createElementNS(NS,'g');g.setAttribute('class','bub');
 g.innerHTML=`<rect x="${x-w/2}" y="${n[1]-40}" width="${w}" height="12" rx="3"/><text x="${x}" y="${n[1]-31.5}">${s}</text>`;$('#fx').appendChild(g);setTimeout(()=>g.remove(),2300)}
const cap=s=>{$('#cap').innerHTML=s};
function mv(el,a,b,ms){return new Promise(r=>{const t0=performance.now();(function f(t){const p=Math.min(1,(t-t0)/ms);el.setAttribute('transform',`translate(${a[0]+(b[0]-a[0])*p},${a[1]+(b[1]-a[1])*p})`);p<1?requestAnimationFrame(f):r()})(t0)})}
async function fly(path,my,pdu,col){
 const N=T[M[mode].topo].N,el=document.createElementNS(NS,'g');
 el.innerHTML=pdu?'<rect x="-7" y="-5" width="14" height="10" fill="#f5c542" stroke="#6b4e00"/><path d="M-7-5L0 1L7-5" fill="none" stroke="#6b4e00"/>':`<circle r="4" fill="${col}" stroke="#fff"/>`;
 el.setAttribute('transform',`translate(${N[path[0]][0]},${N[path[0]][1]})`);$('#fx').appendChild(el);
 for(let i=0;i<path.length-1;i++){if(my!==run){el.remove();return}await mv(el,N[path[i]],N[path[i+1]],pdu?550:500)}
 el.remove()}
function mark2(id,ok){const n=T[M[mode].topo].N[id],g=document.createElementNS(NS,'text');g.setAttribute('class','tg');g.setAttribute('style',`font-size:18px;fill:${ok?'#16a34a':'#e11d2e'}`);g.setAttribute('x',n[0]+16);g.setAttribute('y',n[1]-8);g.textContent=ok?'✓':'✕';$('#fx').appendChild(g);setTimeout(()=>g.remove(),2500)}
const LEARN={static:[['S','20.0.0.0/8 [1/0] via 192.168.1.2']],rip:[['R','20.0.0.0/8 [120/1] via 192.168.1.2, Fa0/1'],['R','150.150.150.0/24 [120/1] via 192.168.1.2, Fa0/1']],eigrp:[['D','20.0.0.0/8 [90/30720] via 192.168.1.2, Fa0/1'],['D','150.150.150.0/24 [90/2172416] via 192.168.1.2, Fa0/1']],ospf:[['O','20.0.0.0/8 [110/2] via 192.168.1.2, Fa0/1'],['O IA','150.150.150.0/24 [110/65] via 192.168.1.2, Fa0/1']],default:[['S*','0.0.0.0/0 [1/0] via 10.0.0.2']]};
const BASE={m:[['C','10.0.0.0/8 is directly connected, Fa0/0'],['C','192.168.1.0/24 is directly connected, Fa0/1']],d:[['C','10.0.0.0/24 is directly connected, Gi0/1'],['C','192.168.0.0/24 is directly connected, Gi0/0']]};
function rt(){const m=M[mode];if(!m.topo)return;const rows=[...BASE[m.topo],...(S.conv&&!S.cut?LEARN[mode]:[])];
 $('#rt').innerHTML=`<h3>${mode==='default'?'R1':'Router1'} routing table</h3><div class="tw"><table class="rt"><tr><th>Code</th><th>Route</th></tr>${rows.map(r=>`<tr><td>${r[0]}</td><td>${r[1]}</td></tr>`).join('')}</table></div>`}
async function round(pairs,txt,my){pairs.forEach(p=>fly(p,my,0,COL[mode]));[...new Set(pairs.map(p=>p[0]))].forEach(r=>bub(r,txt));await sleep(1100)}
const PR=[['R1','R2'],['R2','R1'],['R2','R3'],['R3','R2']];
async function start(){const my=++run;S.conv=false;S.cut=false;draw();rt();
 if(mode==='static'){cap('The admin types <code>ip route</code> on both routers. Nothing is exchanged between routers.');bub('R1','ip route 20.0.0.0');bub('R2','ip route 10.0.0.0');await sleep(1200)}
 else if(mode==='rip'){cap('Every router sends its routing table to its neighbors every <b>30 seconds</b>.');await round(PR,'0 hops',my);cap('Neighbors add <b>1 hop</b>, keep the better path, and pass it on.');await round(PR,'+1 hop',my)}
 else if(mode==='eigrp'){cap('Routers first discover neighbors with <b>hello</b> packets (neighbor table).');await round(PR,'Hello',my);cap('Then a full update is sent <b>once</b>. After that, only changes.');await round(PR,'Update',my);cap('Topology table built; best routes placed in the routing table.')}
 else if(mode==='ospf'){cap('Routers become neighbors with <b>Hello</b> packets, and elect a DR/BDR on shared segments.');await round(PR,'Hello',my);cap('Each router floods its <b>LSAs</b> so every router has the same LSDB.');await round(PR,'LSA',my);await round(PR,'LSA',my);bub('R1','SPF');bub('R2','SPF');bub('R3','SPF');cap('Each router runs <b>SPF</b> on the LSDB to find the shortest path to every network.');await sleep(900)}
 else{cap('The admin points all unknown traffic at 10.0.0.2.');bub('R1','ip route 0.0.0.0 0.0.0.0');await sleep(1200)}
 if(my!==run)return;S.conv=true;rt();cap('Converged. Routing table updated. Now try a ping.')}
async function ping(){const my=++run;draw();const d=mode==='default',full=d?['R2','R1','R3','I']:['A','S0','R1','R2','S1','C'],ok=S.conv&&!S.cut;
 cap(d?'R2 pings 8.8.8.8 (not in any table).':'PC0 (10.0.0.2) pings PC2 (20.0.0.2).');
 const p=ok?full:full.slice(0,full.indexOf('R1')+1);await fly(p,my,1);if(my!==run)return;
 if(ok){mark2(full[full.length-1],1);cap('Reply received. Both routers know the path, there and back.')}
 else{mark2('R1',0);cap(!S.conv?'R1 has no matching route, so it drops the packet: <b>Destination host unreachable</b>.':'The serial link is down, so the route left the table. Static routes can’t adapt; dynamic ones update on their own.')}}
async function cutf(){run++;S.cut=!S.cut;draw();const m=mode;
 if(S.cut){cap({static:'Exit interface is down, so the static route is removed from the table.',rip:'RIP removes the route only after its timers expire (about 180 s invalid), so it reacts slowly.',eigrp:'Neighbor lost: EIGRP recalculates. With a feasible successor it would switch instantly; here no alternate exists.',ospf:'The change is flooded as an LSA, every router reruns SPF and drops the route quickly.'}[m]);await sleep(m==='rip'?1500:300)}
 else cap('Link restored. '+(m==='static'?'The static route returns.':'Neighbors re-form and routes are relearned.'));rt()}
const M={
basics:{t:'Basics & Overview',tag:'Types of routing and router setup.',
 sec:[['What routing is','A router reads the destination IP address of each packet and looks for the best match in its <b>routing table</b>. The match gives it the next hop and the exit interface. How routes get into that table is what separates the routing types.'],
 ['Types of routing','<ul><li><b>Static:</b> routes added manually.</li><li><b>Dynamic:</b> routers adjust routes automatically as the network changes (RIP, EIGRP, OSPF).</li><li><b>Default:</b> a catch-all route (0.0.0.0/0) used when nothing more specific matches.</li></ul>'],
 ['Protocol comparison','<div class="tw"><table><tr><th></th><th>RIP</th><th>EIGRP</th><th>OSPF</th></tr><tr><td>Metric</td><td>Hop count</td><td>Speed + delay</td><td>Cost (shortest path)</td></tr><tr><td>Max hops</td><td>15</td><td>100</td><td>Unlimited</td></tr><tr><td>Updates</td><td>Every 30 s</td><td>Partial, on change</td><td>Flooded on change</td></tr><tr><td>Vendor</td><td>Open</td><td>Cisco</td><td>Open</td></tr><tr><td>Best for</td><td>Small</td><td>Medium Cisco</td><td>Large</td></tr></table></div>'],
 ['Important notes','<ul><li>Use <b>only one routing protocol per router</b>. Mixing them can cause routing loops.</li><li><code>show run</code> displays the full configuration, including routing protocols.</li><li><code>copy run start</code> saves the configuration. Unsaved changes are lost when the router restarts.</li></ul>']],
 walk:[['Router>','en','Enter privileged EXEC mode.'],['Router#','config t','Enter global configuration mode.'],['Router(config)#','interface fastethernet 0/0','Select the interface.'],['Router(config-if)#','ip address 20.0.0.1 255.0.0.0','Assign the IP address and subnet mask.'],['Router(config-if)#','no shut','Enable the interface. Interfaces are shut down by default.']],
 cli:[['Router','copy run start','Destination filename [startup-config]? \nBuilding configuration...\n[OK]']],gl:[['Routing table','The router’s list of known networks and where to send packets for each.'],['Next hop','The neighboring router that a packet is handed to next.']]},
static:{t:'Static Routing',topo:'m',tag:'Adding routes to the routing table manually.',
 sec:[['How it works','The administrator tells each router exactly where each remote network is. The router knows its connected networks (<b>C</b>) automatically; everything else is added with <code>ip route</code> and appears as <b>S</b>.'],
 ['Packet walk: PC0 to PC2','<ol><li>PC0 sends to its gateway, Router1.</li><li>Router1 matches 20.0.0.0/8 and forwards to next hop 192.168.1.2.</li><li>Router2 has 20.0.0.0/8 connected and delivers via Switch1 to PC2.</li><li>The reply needs a route back, so Router2 also needs 10.0.0.0/8 via 192.168.1.1.</li></ol>Routes must exist in <b>both</b> directions.'],
 ['Pros and cons','<ul><li>Pros: no protocol traffic, low CPU, predictable and secure.</li><li>Cons: no automatic recovery from failures; every change is manual; does not scale to large networks.</li></ul>']],
 walk:[['Router1(config)#','ip route 20.0.0.0 255.0.0.0 192.168.1.2','Destination network, its mask, then the next-hop address (Router2).'],['Router1(config)#','exit','Leave configuration mode.'],['Router2(config)#','ip route 10.0.0.0 255.0.0.0 192.168.1.1','Return route to Router1’s LAN.'],['Router2(config)#','exit','Leave configuration mode.']],
 cli:[['Router1','show ip route','Codes: L - local, C - connected, S - static, R - RIP, D - EIGRP, O - OSPF\n\nGateway of last resort is not set\n\nC    10.0.0.0/8 is directly connected, FastEthernet0/0\nC    192.168.1.0/24 is directly connected, FastEthernet0/1\nS    20.0.0.0/8 [1/0] via 192.168.1.2']],
 gl:[['Next hop','The neighbor’s IP address the packet is sent to.'],['[1/0]','Administrative distance 1 (trust level of the source) and metric 0.']]},
rip:{t:'Dynamic Routing: RIP',topo:'m',tag:'Routing Information Protocol. Metric is hop count.',
 sec:[['How it works','A directly connected network has a metric of <b>0</b>. Every <b>30 seconds</b> each RIP router tells its neighbors every network it knows and how many hops away it is. Neighbors add <b>1 hop</b>, decide whether the path is better than what they have, then pass it on.'],
 ['Limits','Maximum <b>15 hops</b>; 16 means unreachable. Because RIP relies on timers it must <b>wait, relearn and recalculate</b> after a change, so recovery is slow. It sends its whole table each time, using more bandwidth.'],
 ['In this lab','Router1 learns 20.0.0.0 and 150.150.150.0 one hop away through Router2. Router3 learns 10.0.0.0 (2 hops) and 20.0.0.0 (1 hop). Each router only advertises the networks listed under <code>network</code>, and only those that match its own interfaces.']],
 walk:[['Router1(config)#','router rip','Start the RIP process.'],['Router1(config-router)#','network 10.0.0.0','Advertise the LAN and enable RIP on its interface.'],['Router1(config-router)#','network 192.168.1.0','Advertise the link to Router2.'],['Router2(config-router)#','network 20.0.0.0','Router2 advertises its LAN...'],['Router2(config-router)#','network 192.168.1.0','...the shared link...'],['Router2(config-router)#','network 150.150.150.0','...and the link to Router3.'],['Router3(config-router)#','network 150.150.150.0','Router3 only has one network.']],
 cli:[['Router1','show ip route','Codes: C - connected, S - static, R - RIP\n\nGateway of last resort is not set\n\nC    10.0.0.0/8 is directly connected, FastEthernet0/0\nC    192.168.1.0/24 is directly connected, FastEthernet0/1\nR    20.0.0.0/8 [120/1] via 192.168.1.2, 00:00:12, FastEthernet0/1\nR    150.150.150.0/24 [120/1] via 192.168.1.2, 00:00:12, FastEthernet0/1']],
 gl:[['Hop count','How many routers a packet crosses to reach a network.'],['Distance-vector','A router learns routes only from neighbors’ announcements, never seeing the whole map.'],['[120/1]','Administrative distance 120 (RIP) and metric 1 hop.']]},
eigrp:{t:'Dynamic Routing: EIGRP',topo:'m',tag:'Enhanced Interior Gateway Routing Protocol. Cisco-proprietary.',
 sec:[['How it works','EIGRP is an upgraded RIP. Routers find each other with hellos and build three tables: <b>Neighbor</b> (adjacent routers), <b>Topology</b> (all routes learned, including backups) and <b>Routing</b> (best routes only).'],
 ['Why it is better than RIP','<ul><li>Supports <b>100 hops</b>.</li><li>Sends <b>partial updates</b> only when something changes, saving bandwidth.</li><li>Chooses routes by <b>speed (bandwidth) and delay</b>, not just hops.</li><li>Knows which path is faster and more reliable, and <b>keeps a backup route ready</b> when one exists.</li></ul>'],
 ['Reading the output','In <code>show ip route</code>, EIGRP routes show as <b>D</b>. The <code>500</code> in <code>router eigrp 500</code> is the AS number; neighbors must use the same one. In the topology table, <b>P</b> means Passive (stable) and FD is the feasible distance, the best metric to the network.']],
 walk:[['Router1(config)#','router eigrp 500','Start EIGRP in autonomous system 500.'],['Router1(config-router)#','network 10.0.0.0','Include the LAN.'],['Router1(config-router)#','network 192.168.1.0','Include the link to Router2.'],['Router1(config-router)#','exit','Return to global configuration.']],
 cli:[['Router1','show ip route','C    10.0.0.0/8 is directly connected, FastEthernet0/0\nL    10.0.0.1/32 is directly connected, FastEthernet0/0\nD    20.0.0.0/8 [90/30720] via 192.168.1.2, 00:01:33, FastEthernet0/1\nD    150.150.150.0/24 [90/2172416] via 192.168.1.2, 00:01:33, FastEthernet0/1\nC    192.168.1.0/24 is directly connected, FastEthernet0/1'],
 ['Router2','sho ip eigrp nei','IP-EIGRP neighbors for process 500\nH   Address         Interface   Hold Uptime   SRTT   RTO  Q  Seq\n                                (sec)         (ms)       Cnt Num\n0   192.168.1.1     Fa0/1       11   00:34:29 40     1000 0  5\n1   150.150.150.2   Se0/1/0     12   00:34:21 40     1000 0  7'],
 ['Router2','show ip eigrp top','IP-EIGRP Topology Table for AS 500/ID(192.168.1.2)\n\nCodes: P - Passive, A - Active, U - Update, Q - Query, R - Reply\n\nP 10.0.0.0/8, 1 successors, FD is 30720\n        via 192.168.1.1 (30720/28160), FastEthernet0/1\nP 20.0.0.0/8, 1 successors, FD is 28160\n        via Connected, FastEthernet0/0\nP 150.150.150.0/24, 1 successors, FD is 2169856\n        via Connected, Serial0/1/0\nP 192.168.1.0/24, 1 successors, FD is 28160\n        via Connected, FastEthernet0/1']],
 gl:[['AS number','A process ID shared by routers that should become EIGRP neighbors.'],['Successor / FD','The best next hop and its total metric (feasible distance).'],['Feasible successor','A pre-approved backup route that can take over immediately.']]},
ospf:{t:'Dynamic Routing: OSPF',topo:'m',tag:'Open Shortest Path First. Vendor-agnostic link-state protocol.',
 sec:[['How it works','Each router describes its links in <b>LSAs</b> (link-state advertisements) and floods them to all routers in the same area. Every router stores them in its <b>link-state database (LSDB)</b> and runs the <b>shortest path first</b> algorithm to calculate the best path to every destination.'],
 ['Why it scales','Supports unlimited hops and is typically used for large networks such as the Internet. Any change in routing information is flooded to all routers, so convergence is fast. Large networks are split into <b>areas</b> to keep the LSDB small.'],
 ['Areas and router roles','<ul><li><b>Area 0</b> is the backbone; all areas connect to it.</li><li><b>Internal routers</b> have all interfaces in one area.</li><li><b>Backbone routers</b> have an interface in Area 0.</li><li><b>ABR (Area Border Router)</b> connects areas. Here Router2 is the ABR between Area 0 and Area 1.</li></ul>'],
 ['Notes','OSPF uses <b>wildcard masks</b> (inverse of the subnet mask): 255.0.0.0 becomes <code>0.255.255.255</code>. The process ID (100, 200) is only locally significant, so Router3 can use 200.']],
 walk:[['Router1(config)#','router ospf 100','Start OSPF process 100.'],['Router1(config-router)#','network 10.0.0.0 0.255.255.255 area 0','Match the LAN with a wildcard mask and place it in Area 0.'],['Router1(config-router)#','network 192.168.1.0 0.0.0.255 area 0.0.0.0','Area 0 can also be written 0.0.0.0.'],['Router2(config-router)#','network 150.150.150.0 0.0.0.255 area 1','Router2’s interface to Router3 is in Area 1, which makes it the ABR.'],['Router3(config)#','router ospf 200','Different local process ID; it still forms a neighbor with Router2.'],['Router3(config-router)#','network 150.150.150.0 0.0.0.255 area 1','Router3 is entirely in Area 1.']],
 cli:[['Router1','show ip ospf neighbor','Neighbor ID     Pri   State        Dead Time   Address       Interface\n192.168.1.2       1   FULL/DR      00:00:35    192.168.1.2   FastEthernet0/1'],
 ['Router2','show ip ospf neighbor','Neighbor ID     Pri   State        Dead Time   Address        Interface\n192.168.1.1       1   FULL/BDR     00:00:37    192.168.1.1    FastEthernet0/1\n150.150.150.2     0   FULL/  -     00:00:34    150.150.150.2  Serial0/1/0'],
 ['Router1','show ip ospf border-routers','OSPF Process 100 internal Routing Table\n\nCodes: i - Intra-area route, I - Inter-area route\n\ni 192.168.1.2 [1] via 192.168.1.2, FastEthernet0/1, ABR, Area 0, SPF 1'],
 ['Router3','show ip ospf border-routers','OSPF Process 200 internal Routing Table\n\nCodes: i - Intra-area route, I - Inter-area route\n\ni 192.168.1.2 [64] via 150.150.150.1, Serial0/1, ABR, Area 1, SPF 64'],
 ['Router2','sh ip ospf database','OSPF Router with ID (192.168.1.2) (Process ID 100)\n\n  Router Link States (Area 0)\nLink ID       ADV Router    Age  Seq#        Checksum Link count\n192.168.1.2   192.168.1.2   33   0x80000006  0x000177 2\n192.168.1.1   192.168.1.1   33   0x80000005  0x00dcaa 2\n\n  Net Link States (Area 0)\n192.168.1.2   192.168.1.2   33   0x80000002  0x004565\n\n  Summary Net Link States (Area 0)\n150.150.150.0 192.168.1.2   58   0x80000002  0x00bd30\n\n  Router Link States (Area 1)\n192.168.1.2   192.168.1.2   63   0x80000003  0x000e8e 2\n150.150.150.2 150.150.150.2 64   0x80000003  0x001330 2']],
 gl:[['LSA / LSDB','LSA: a message describing a router’s links. LSDB: the database where each router stores all LSAs it received.'],['Wildcard mask','A mask where 0 bits must match and 1 bits are ignored.'],['DR / BDR','Designated and Backup Designated Router: elected on a shared segment to reduce LSA traffic.'],['ABR','Router that has interfaces in more than one area.']]},
default:{t:'Default Routing',topo:'d',tag:'Used when no specific path is defined or found.',
 sec:[['How it works','A default route sends packets to a gateway (next hop) when <b>no specific route</b> matches the destination. It is commonly used when the network has a <b>single exit point</b>, such as a connection to the Internet. The IP default route is <b>0.0.0.0/0</b>.'],
 ['In this lab','R1 knows 10.0.0.0/24 and 192.168.0.0/24 only. To reach anything else (the Internet), it forwards to R3 at 10.0.0.2. R1 marks it <b>S*</b> (static, candidate default) and reports a <b>Gateway of last resort</b>.'],
 ['Why 0.0.0.0/0','A /0 mask matches every address, but it has the shortest prefix, so it is only used when nothing more specific matches (longest-prefix match).']],
 walk:[['R1(config)#','ip route 0.0.0.0 0.0.0.0 10.0.0.2','Any destination, any mask, next hop R3.']],
 cli:[['R1','show ip route','Gateway of last resort is 10.0.0.2 to network 0.0.0.0\n\n     10.0.0.0/8 is variably subnetted, 2 subnets, 2 masks\nC       10.0.0.0/24 is directly connected, GigabitEthernet0/1\nL       10.0.0.1/32 is directly connected, GigabitEthernet0/1\n     192.168.0.0/24 is variably subnetted, 2 subnets, 2 masks\nC       192.168.0.0/24 is directly connected, GigabitEthernet0/0\nL       192.168.0.1/32 is directly connected, GigabitEthernet0/0\nS*   0.0.0.0/0 [1/0] via 10.0.0.2']],
 gl:[['Gateway of last resort','The router that receives every packet no other route matches.'],['Longest-prefix match','The most specific matching route always wins over a broader one.']]}};
const BT={static:'Apply static routes',rip:'Start RIP',eigrp:'Start EIGRP',ospf:'Start OSPF',default:'Add default route'};
const PZ={
ip:['Set a router IP','Fa0/0 gets 20.0.0.1 with mask 255.0.0.0 and must be enabled.',['en','config t','interface fastethernet 0/0','ip address 20.0.0.1 255.0.0.0','no shut'],['ip address 20.0.0.1 0.255.255.255']],
static:['Static route (R1)','R1 (LAN 10.0.0.0/8, link 192.168.1.1) must reach 20.0.0.0/8 behind R2 (192.168.1.2).',['config t','ip route 20.0.0.0 255.0.0.0 192.168.1.2','exit'],['ip route 20.0.0.0 255.0.0.0 192.168.1.1']],
rip1:['RIP (Router1)','Advertise R1’s two connected networks.',['config t','router rip','network 10.0.0.0','network 192.168.1.0','exit'],['network 20.0.0.0']],
rip2:['RIP (Router2)','Router2 has three networks: 20.0.0.0, 192.168.1.0 and 150.150.150.0.',['config t','router rip','network 20.0.0.0','network 192.168.1.0','network 150.150.150.0','exit'],['network 10.0.0.0']],
eigrp:['EIGRP (Router1)','Use AS 500 and advertise both of R1’s networks.',['config t','router eigrp 500','network 10.0.0.0','network 192.168.1.0','exit'],['network 10.0.0.0 area 0']],
ospf1:['OSPF (Router1)','Process 100, both networks in Area 0. OSPF needs wildcard masks.',['config t','router ospf 100','network 10.0.0.0 0.255.255.255 area 0','network 192.168.1.0 0.0.0.255 area 0','exit'],['network 192.168.1.0 255.255.255.0 area 0']],
ospf2:['OSPF (Router2, the ABR)','Two networks in Area 0, and the link to Router3 in Area 1.',['config t','router ospf 100','network 20.0.0.0 0.255.255.255 area 0','network 192.168.1.0 0.0.0.255 area 0','network 150.150.150.0 0.0.0.255 area 1','exit'],['network 150.150.150.0 0.0.0.255 area 0']],
ospf3:['OSPF (Router3)','Process 200, only the 150.150.150.0 link, in Area 1.',['config t','router ospf 200','network 150.150.150.0 0.0.0.255 area 1','exit'],['network 150.150.150.0 0.0.0.255 area 0']],
def:['Default route (R1)','Send unknown traffic to R3 at 10.0.0.2. R1 itself is 10.0.0.1.',['config t','ip route 0.0.0.0 0.0.0.0 10.0.0.2','exit'],['ip route 0.0.0.0 0.0.0.0 10.0.0.1']]};
Object.values(PZ).forEach(p=>p[2].push('copy run start'));
const Q=[['Which protocol uses hop count and advertises every 30 seconds?',['EIGRP','RIP','OSPF'],1,'RIP: hop-count metric, 30-second updates.'],
['What is RIP’s maximum hop count?',['15','100','Unlimited'],0,'RIP 15, EIGRP 100, OSPF unlimited.'],
['Which protocol is Cisco-proprietary and sends partial updates?',['OSPF','RIP','EIGRP'],2,'EIGRP, using Neighbor, Topology and Routing tables.'],
['Which three tables does EIGRP use?',['Routing, Topology, Neighbor','ARP, MAC, Routing','LSDB, FIB, ARP'],0,'Routing, Topology and Neighbor tables.'],
['What do OSPF routers flood to share topology?',['LSAs','Pings','Hop counts'],0,'LSAs populate each router’s LSDB.'],
['Which mask style does the OSPF network command use?',['Subnet mask','Wildcard mask','No mask'],1,'e.g. 0.255.255.255 for a /8.'],
['Which router connects Area 0 and Area 1?',['Internal router','ABR','DR'],1,'The Area Border Router.'],
['Which prefix is the default route?',['255.255.255.0','0.0.0.0/0','192.168.1.0'],1,'0.0.0.0/0 matches every destination.'],
['Which command saves config across a restart?',['show run','copy run start','exit'],1,'Unsaved configuration is lost on reboot.'],
['Recommended number of routing protocols per router?',['Mix several','One','Five'],1,'Mixing protocols can cause routing loops.']];
function saveDone(){try{localStorage.setItem('routingReviewerDone',JSON.stringify(done))}catch(e){}}
function syncProg(){const n=Object.keys(done).length,tot=(typeof TOTAL_GOALS!=='undefined'?TOTAL_GOALS:40);$('#prog').textContent=n+' completed';const b=$('#pbar');if(b)b.style.width=Math.min(100,Math.round(n/tot*100))+'%'}
function mark(k){if(!done[k]){done[k]=1;saveDone()}syncProg()}
const tabs=['basics','static','rip','eigrp','ospf','default','clilab','guide','challenge'],NAME={basics:'Basics',static:'Static',rip:'RIP',eigrp:'EIGRP',ospf:'OSPF',default:'Default',clilab:'CLI Lab',guide:'Command Guide',challenge:'Challenge'};
function nav(){$('#nav').innerHTML=tabs.map(k=>`<button class="${k===mode?'on':''}" onclick="go('${k}')">${NAME[k]}</button>`).join('')}
function go(k){run++;mode=k;S={conv:false,cut:false};nav();if(k==='challenge')chal();else if(k==='clilab')renderLabTab();else if(k==='guide')renderGuideTab();else lesson(k);syncProg();scrollTo(0,0)}
function lesson(k){const m=M[k];let h='';
 if(m.topo)h+=`<div class="card"><h2>${m.t}</h2><p class="tag">${m.tag}</p><svg id="map" viewBox="0 0 400 250"></svg><div class="cap" id="cap">Start the protocol, then ping across the network.</div><div class="btns" id="bt"></div><div id="rt"></div></div>`;
 else h+=`<div class="card"><h2>${m.t}</h2><p class="tag">${m.tag}</p>${m.intro||''}</div>`;
 h+=`<div class="card"><h2>Explained</h2>${m.sec.map(s=>`<h3>${s[0]}</h3><div>${s[1]}</div>`).join('')}</div>`;
 if(m.deep)h+=`<div class="card"><h2>Going deeper</h2><p class="tag">The details that separate memorizing from understanding — and the ones exams love to ask.</p>${m.deep.map(s=>`<h3>${s[0]}</h3><div>${s[1]}</div>`).join('')}</div>`;
 h+=`<div class="card"><h2>Commands from the lab</h2>${m.walk.map(w=>`<div class="wk"><code>${w[0]}${w[1]}</code><span>${w[2]}</span></div>`).join('')}</div>`;
 if(m.syn&&m.syn.length)h+=`<div class="card"><h2>Command syntax decoder</h2><p class="tag">Tap a command to see what every argument means, the exact mode to type it in, and the usual mistake.</p>${m.syn.map(id=>synHTML(id)).join('')}</div>`;
 h+=`<div class="card"><h2>Try the show commands</h2><div class="btns">${m.cli.map((c,i)=>`<button class="btn g" onclick="cli(${i})">${c[0]}# ${c[1]}</button>`).join('')}<button class="btn w" onclick="$('#tm').textContent=''">Clear</button></div><div class="term" id="tm"></div></div>`;
 if(m.cli2)h+=`<div class="card"><h2>More verification & troubleshooting output</h2><p class="tag">These are the outputs you would use to prove the protocol is healthy or find out why it is not.</p>${m.cli2.map(c=>`<h3>${c[0]}</h3><pre>${c[1]}</pre>${c[2]?`<p class="muted">${c[2]}</p>`:''}`).join('')}</div>`;
 h+=`<div class="card"><h2>In plain English</h2><dl>${m.gl.map(g=>`<dt>${g[0]}</dt><dd>${g[1]}</dd>`).join('')}</dl></div>`;
 h+=`<div class="card"><h2>Practice it hands-on</h2><p class="tag">Open the CLI lab with this topic loaded, type the real IOS commands, and watch the routing table change as you work.</p><div class="btns"><button class="btn" onclick="openLabFor('${k}')">Open the ${m.t.replace('Dynamic Routing: ','')} CLI lab</button><button class="btn g" onclick="go('guide')">Browse all command syntax</button></div></div>`;
 $('#app').innerHTML=h;
 if(m.topo){draw();rt();const add=(l,f,c)=>{const b=document.createElement('button');b.className='btn '+(c||'');b.textContent=l;b.onclick=()=>{f();mark('see'+k)};$('#bt').appendChild(b)};
  add(BT[k],start);add('Ping',ping,'g');if(k!=='default')add('Cut / restore serial link',cutf,'w')}}
function cli(i){const c=M[mode].cli[i],t=$('#tm');t.textContent+=`${c[0]}#${c[1]}\n${c[2]}\n\n`;t.scrollTop=1e5}
let pz=null,pi=0,got=[];
function chalDiagram(k){
 const el=$('#chalmap');if(!el)return;
 const topo=k==='def'?'d':'m',areas=typeof k==='string'&&k.indexOf('ospf')===0;
 el.innerHTML=mapMarkup(topo,{areas});
 const cap=$('#chalcap'),note=$('#chalnote');
 if(k==='def'){
  if(cap)cap.innerHTML='<b>Default route challenge</b> — R1 reaches R3 at 10.0.0.2 on 10.0.0.0/24. R1’s LAN is 192.168.0.0/24.';
  if(note)note.innerHTML='<b>R1:</b> 10.0.0.1/24 to R3 · LAN 192.168.0.0/24 &nbsp; <b>R3:</b> 10.0.0.2/24 · Internet behind R3';
 }else{
  if(cap)cap.innerHTML=areas?'<b>OSPF challenge</b> — Area 0 covers Router1, Router2’s LAN and the 192.168.1.0/24 link. Area 1 covers the 150.150.150.0/24 serial link and Router3. Router2 is the ABR.':'<b>Main topology</b> — Router1, Router2 and Router3. Router2 connects to both LANs and the 150.150.150.0/24 serial link to Router3.';
  if(note)note.innerHTML='<b>Router1:</b> Fa0/0 10.0.0.1/8 · Fa0/1 192.168.1.1/24<br><b>Router2:</b> Fa0/1 192.168.1.2/24 · Fa0/0 20.0.0.1/8 · Se0/0/0 150.150.150.1/24<br><b>Router3:</b> Se0/0/0 150.150.150.2/24';
 }
}
function chal(){$('#app').innerHTML=`<div class="card"><h2>Configuration challenge</h2><p class="tag">Pick a task, then tap commands in the correct order. Each task opens with the network diagram it refers to, and some options are wrong on purpose.</p><div class="btns">${Object.keys(PZ).map(k=>`<button class="btn g" onclick="startPz('${k}')">${PZ[k][0]}</button>`).join('')}</div><div id="pz"><p class="muted" style="margin-top:12px">Choose a task above to see its network diagram and start building the configuration.</p></div></div><div class="card"><h2>Wildcard &amp; subnet drill</h2><p class="tag">OSPF and ACLs live and die by wildcard masks. Answer five correctly to complete this drill.</p><div id="drill"></div></div><div class="card" id="qz"></div>`;drillNew();quiz(0,0)}
function startPz(k){pz=k;pi=0;got=[];const p=PZ[k],all=[...p[2],...p[3]].sort(()=>Math.random()-.5);
 $('#pz').innerHTML=`<p class="tag" id="chalcap" style="margin-top:14px"></p><svg id="chalmap" viewBox="0 0 400 250"></svg><div id="chalnote" class="muted mono" style="margin-top:8px;line-height:1.7"></div><h3>${p[0]}</h3><p>${p[1]}</p><div class="term" id="pt">Router#</div><div class="chips">${all.map(c=>`<button class="chip" data-c="${c}" onclick="tap(this)">${c}</button>`).join('')}</div><div id="fb" class="cap"></div>`;
 chalDiagram(k)}
function tap(b){const p=PZ[pz],c=b.dataset.c;
 if(c===p[2][pi]){b.classList.add('used');got.push(c);pi++;$('#pt').textContent='Router#\n'+got.map(x=>'> '+x).join('\n');
  if(pi===p[2].length){$('#fb').textContent='Complete. Configuration applied and saved.';mark('pz'+pz)}else $('#fb').textContent='Correct.'}
 else{b.classList.add('shake');setTimeout(()=>b.classList.remove('shake'),400);$('#fb').textContent=p[3].includes(c)?'Incorrect: check the network, mask, area or next hop against the diagram.':'Right idea, wrong order. What comes next?'}}
function quiz(i,s){const q=Q[i],pass=Math.ceil(Q.length*0.8);
 if(!q){const ok=s>=pass;$('#qz').innerHTML=`<h2>Score: ${s}/${Q.length}</h2><p>${ok?'Strong result — you are ready for the routing questions on an exam.':'You need '+pass+' correct to pass. Review the lessons and retry.'}</p><button class="btn" onclick="quiz(0,0)">Retry quiz</button>`;if(ok)mark('quiz');return}
 $('#qz').innerHTML=`<h2>Quiz ${i+1} of ${Q.length}</h2><p>${q[0]}</p>${q[1].map((o,j)=>`<button class="opt" data-j="${j}">${o}</button>`).join('')}<div class="cap" id="ex"></div>`;
 document.querySelectorAll('.opt').forEach(b=>b.onclick=()=>{const j=+b.dataset.j,ok=j===q[2];b.classList.add(ok?'ok':'no');
  document.querySelectorAll('.opt').forEach(x=>x.disabled=true);$('#ex').innerHTML=(ok?'Correct. ':'Incorrect. ')+q[3]+'<br><br><button class="btn g" id="nx">Next</button>';$('#nx').onclick=()=>quiz(i+1,s+(ok?1:0))})}
/* boot() is defined in the added study modules below */