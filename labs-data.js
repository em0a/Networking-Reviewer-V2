/* ============================================================
   HANDS-ON CLI LABS — topologies, task checkers and hints
   ============================================================ */
function D(name,ifaces,fn){const d=baseDev(name,ifaces);if(fn)fn(d);return d}
function ifOk(d,n,ip,plen){const it=d.interfaces[n];return !!it&&it.ip===ip&&it.plen===plen&&it.admin}
function ripReady(d,nets){return d.rip.on&&d.rip.version===2&&!d.rip.auto&&nets.every(n=>d.rip.networks.includes(n))&&d.rip.networks.length===nets.length}
function eigrpReady(d,nets){return d.eigrp.on&&d.eigrp.as===500&&nets.every(n=>d.eigrp.networks.some(x=>x.net===n&&!x.wild))&&d.eigrp.networks.length===nets.length}
function ospfHas(d,net,wild,area){return d.ospf.networks.some(x=>x.net===net&&x.wild===wild&&x.area===area)}
function coreIfaces(){
 return {
  R1:{'FastEthernet0/0':{ip:'10.0.0.1/8',admin:true},'FastEthernet0/1':{ip:'192.168.1.1/24',admin:true}},
  R2:{'FastEthernet0/0':{ip:'20.0.0.1/8',admin:true},'FastEthernet0/1':{ip:'192.168.1.2/24',admin:true},'Serial0/0/0':{ip:'150.150.150.1/24',admin:true}},
  R3:{'Serial0/0/0':{ip:'150.150.150.2/24',admin:true}}
 };
}
function coreLabState(){
 return {R1:D('R1',coreIfaces().R1),R2:D('R2',coreIfaces().R2),R3:D('R3',coreIfaces().R3)};
}
const LABS=[
{
 id:'basics',title:'Lab 1 · Bring up R1',time:'~5 min',topic:'basics',
 brief:'R1 is fresh out of the box. Set its <b>hostname to R1</b>, set an <b>enable secret</b> (use <code>class</code>), address and enable both interfaces, and save the configuration.<br><span class="muted">Fa0/0 = LAN 10.0.0.0/8 (R1 is 10.0.0.1). Fa0/1 = link to R2, 192.168.1.0/24 (R1 is 192.168.1.1).</span>',
 make:()=>({R1:D('R1',{'FastEthernet0/0':{},'FastEthernet0/1':{}})}),defaultDev:'R1',
 tasks:[
  {t:'Hostname is set to R1',test:s=>s.R1.hostname==='R1'},
  {t:'An enable secret is configured',test:s=>!!s.R1.enableSecret},
  {t:'Fa0/0 has 10.0.0.1/8 and is enabled (up/up)',test:s=>ifOk(s.R1,'FastEthernet0/0','10.0.0.1',8)},
  {t:'Fa0/1 has 192.168.1.1/24 and is enabled (up/up)',test:s=>ifOk(s.R1,'FastEthernet0/1','192.168.1.1',24)},
  {t:'Configuration saved to startup-config',test:s=>s.R1.saved}
 ],
 hints:[
  {dev:'R1',cmd:'enable',why:'Move from user EXEC (>) to privileged EXEC (#) so configuration is allowed.'},
  {dev:'R1',cmd:'configure terminal',why:'Enter global configuration mode.'},
  {dev:'R1',cmd:'hostname R1',why:'Name the router R1. The prompt changes immediately.'},
  {dev:'R1',cmd:'enable secret class',why:'Require the password "class" for privileged EXEC mode.'},
  {dev:'R1',cmd:'interface fastethernet 0/0',why:'Select the LAN interface. Short form: int fa0/0.'},
  {dev:'R1',cmd:'ip address 10.0.0.1 255.0.0.0',why:'Fa0/0 is the LAN default gateway: 10.0.0.1 with a /8 mask.'},
  {dev:'R1',cmd:'no shutdown',why:'Enable the interface. Router ports are administratively down until you do.'},
  {dev:'R1',cmd:'exit',why:'Leave interface config and return to global config. You must exit one interface before selecting another.'},
  {dev:'R1',cmd:'interface fastethernet 0/1',why:'Select the link toward Router2.'},
  {dev:'R1',cmd:'ip address 192.168.1.1 255.255.255.0',why:'R1’s address on the 192.168.1.0/24 transit link.'},
  {dev:'R1',cmd:'no shutdown',why:'Enable Fa0/1.'},
  {dev:'R1',cmd:'end',why:'Jump back to privileged EXEC from interface mode.'},
  {dev:'R1',cmd:'copy running-config startup-config',why:'Save the active config to NVRAM so it survives a reload.'}
 ]
},
{
 id:'static',title:'Lab 2 · Static routes in both directions',time:'~5 min',topic:'static',
 brief:'Both routers already have working interfaces. PC0’s LAN (10.0.0.0/8) lives behind R1; PC2’s LAN (20.0.0.0/8) lives behind R2. Add static routes so each router can reach the other’s LAN, then verify and save.',
 make:()=>{const c=coreLabState();delete c.R3;return c},defaultDev:'R1',
 tasks:[
  {t:'R1 has an active static route to 20.0.0.0/8 via 192.168.1.2',test:s=>hasRoute(s,'R1','20.0.0.0/8','S')},
  {t:'R2 has an active static route to 10.0.0.0/8 via 192.168.1.1',test:s=>hasRoute(s,'R2','10.0.0.0/8','S')},
  {t:'R1 can reach 20.0.0.2 (ping succeeds)',test:s=>!!routeLookup(s,'R1','20.0.0.2')},
  {t:'Both configurations are saved',test:s=>s.R1.saved&&s.R2.saved}
 ],
 hints:[
  {dev:'R1',cmd:'enable',why:'Privileged EXEC on R1.'},
  {dev:'R1',cmd:'configure terminal',why:'Global configuration on R1.'},
  {dev:'R1',cmd:'ip route 20.0.0.0 255.0.0.0 192.168.1.2',why:'Destination network + mask + next hop (R2’s Fa0/1). The next hop must be reachable via a connected subnet.'},
  {dev:'R1',cmd:'end',why:'Return to privileged EXEC.'},
  {dev:'R2',cmd:'enable',why:'Switch to device R2 above, then enter privileged EXEC.'},
  {dev:'R2',cmd:'configure terminal',why:'Global configuration on R2.'},
  {dev:'R2',cmd:'ip route 10.0.0.0 255.0.0.0 192.168.1.1',why:'The return route: R1’s LAN via R1’s Fa0/1 address.'},
  {dev:'R2',cmd:'end',why:'Return to privileged EXEC.'},
  {dev:'R1',cmd:'ping 20.0.0.2',why:'Test from R1. It matches the static route to 20.0.0.0/8.'},
  {dev:'R1',cmd:'copy running-config startup-config',why:'Save R1 so the route survives a reload.'},
  {dev:'R2',cmd:'copy running-config startup-config',why:'Save R2 too.'}
 ]
},
{
 id:'rip',title:'Lab 3 · RIPv2 across three routers',time:'~10 min',topic:'rip',
 brief:'Interfaces are already configured: R1 (10.0.0.0/8, 192.168.1.0/24), R2 (20.0.0.0/8, 192.168.1.0/24, 150.150.150.0/24) and R3 (150.150.150.0/24). Configure <b>RIPv2</b> with <b>no auto-summary</b> on every router, advertise each router’s connected networks, and make each LAN port passive. R1 should learn 20.0.0.0/8 and 150.150.150.0/24 with code R.',
 make:()=>coreLabState(),defaultDev:'R1',
 tasks:[
  {t:'R1: RIPv2, no auto-summary, networks 10.0.0.0 &amp; 192.168.1.0; Fa0/0 passive',test:s=>ripReady(s.R1,['10.0.0.0','192.168.1.0'])&&s.R1.rip.passive.includes('FastEthernet0/0')},
  {t:'R2: RIPv2, no auto-summary, networks 20.0.0.0, 192.168.1.0 &amp; 150.150.150.0; Fa0/0 passive',test:s=>ripReady(s.R2,['20.0.0.0','192.168.1.0','150.150.150.0'])&&s.R2.rip.passive.includes('FastEthernet0/0')},
  {t:'R3: RIPv2, no auto-summary, network 150.150.150.0',test:s=>ripReady(s.R3,['150.150.150.0'])},
  {t:'R1’s table shows R 20.0.0.0/8 and R 150.150.150.0/24',test:s=>hasRoute(s,'R1','20.0.0.0/8','R')&&hasRoute(s,'R1','150.150.150.0/24','R')},
  {t:'R1 can ping 150.150.150.2 (R3)',test:s=>!!routeLookup(s,'R1','150.150.150.2')}
 ],
 hints:[
  {dev:'R1',cmd:'enable',why:'Privileged EXEC on R1.'},
  {dev:'R1',cmd:'configure terminal',why:'Global configuration on R1.'},
  {dev:'R1',cmd:'router rip',why:'Start the RIP process.'},
  {dev:'R1',cmd:'version 2',why:'Use RIPv2: classless, carries masks, multicast 224.0.0.9.'},
  {dev:'R1',cmd:'no auto-summary',why:'Send real subnet masks instead of classful summaries.'},
  {dev:'R1',cmd:'network 10.0.0.0',why:'Enable RIP on Fa0/0 and advertise 10.0.0.0/8.'},
  {dev:'R1',cmd:'network 192.168.1.0',why:'Enable RIP on the transit link to R2.'},
  {dev:'R1',cmd:'passive-interface fastethernet 0/0',why:'No RIP updates toward the LAN PCs, but the LAN is still advertised.'},
  {dev:'R1',cmd:'end',why:'Back to privileged EXEC.'},
  {dev:'R2',cmd:'enable',why:'Switch to R2, then privileged EXEC.'},
  {dev:'R2',cmd:'configure terminal',why:'Global configuration on R2.'},
  {dev:'R2',cmd:'router rip',why:'Start RIP on R2.'},
  {dev:'R2',cmd:'version 2',why:'Match R1.'},
  {dev:'R2',cmd:'no auto-summary',why:'Needed for consistent masks across the topology.'},
  {dev:'R2',cmd:'network 20.0.0.0',why:'Advertise R2’s LAN.'},
  {dev:'R2',cmd:'network 192.168.1.0',why:'Advertise the link to R1.'},
  {dev:'R2',cmd:'network 150.150.150.0',why:'Advertise the serial link to R3.'},
  {dev:'R2',cmd:'passive-interface fastethernet 0/0',why:'Keep RIP quiet on the LAN port.'},
  {dev:'R2',cmd:'end',why:'Back to privileged EXEC.'},
  {dev:'R3',cmd:'enable',why:'Switch to R3, then privileged EXEC.'},
  {dev:'R3',cmd:'configure terminal',why:'Global configuration on R3.'},
  {dev:'R3',cmd:'router rip',why:'Start RIP on R3.'},
  {dev:'R3',cmd:'version 2',why:'Match the other routers.'},
  {dev:'R3',cmd:'no auto-summary',why:'Keep masks intact.'},
  {dev:'R3',cmd:'network 150.150.150.0',why:'R3’s only connected network.'},
  {dev:'R3',cmd:'end',why:'Back to privileged EXEC.'},
  {dev:'R1',cmd:'show ip route',why:'Look for R 20.0.0.0/8 and R 150.150.150.0/24, both [120/1] via R2 (192.168.1.2), because both networks are directly connected to R2.'},
  {dev:'R1',cmd:'ping 150.150.150.2',why:'End-to-end test to R3.'}
 ]
},
{
 id:'eigrp',title:'Lab 4 · EIGRP AS 500',time:'~10 min',topic:'eigrp',
 brief:'Same three-router topology, now with <b>EIGRP AS 500</b>. Enable EIGRP on all three routers, advertise each router’s connected networks, and make the LAN ports passive. R1 should learn 20.0.0.0/8 and 150.150.150.0/24 with code D.',
 make:()=>coreLabState(),defaultDev:'R1',
 tasks:[
  {t:'R1: EIGRP AS 500, networks 10.0.0.0 &amp; 192.168.1.0; Fa0/0 passive',test:s=>eigrpReady(s.R1,['10.0.0.0','192.168.1.0'])&&s.R1.eigrp.passive.includes('FastEthernet0/0')},
  {t:'R2: EIGRP AS 500, networks 20.0.0.0, 192.168.1.0 &amp; 150.150.150.0; Fa0/0 passive',test:s=>eigrpReady(s.R2,['20.0.0.0','192.168.1.0','150.150.150.0'])&&s.R2.eigrp.passive.includes('FastEthernet0/0')},
  {t:'R3: EIGRP AS 500, network 150.150.150.0',test:s=>eigrpReady(s.R3,['150.150.150.0'])},
  {t:'R1’s table shows D 20.0.0.0/8 and D 150.150.150.0/24',test:s=>hasRoute(s,'R1','20.0.0.0/8','D')&&hasRoute(s,'R1','150.150.150.0/24','D')},
  {t:'R1 can ping 150.150.150.2 (R3)',test:s=>!!routeLookup(s,'R1','150.150.150.2')}
 ],
 hints:[
  {dev:'R1',cmd:'enable',why:'Privileged EXEC on R1.'},
  {dev:'R1',cmd:'configure terminal',why:'Global configuration on R1.'},
  {dev:'R1',cmd:'router eigrp 500',why:'Start EIGRP in AS 500. Every neighbor must use the same AS number.'},
  {dev:'R1',cmd:'network 10.0.0.0',why:'Enable EIGRP on Fa0/0 and advertise 10.0.0.0/8.'},
  {dev:'R1',cmd:'network 192.168.1.0',why:'Enable EIGRP on the transit link.'},
  {dev:'R1',cmd:'passive-interface fastethernet 0/0',why:'No EIGRP hellos on the LAN port.'},
  {dev:'R1',cmd:'end',why:'Back to privileged EXEC.'},
  {dev:'R2',cmd:'enable',why:'Switch to R2, then privileged EXEC.'},
  {dev:'R2',cmd:'configure terminal',why:'Global configuration on R2.'},
  {dev:'R2',cmd:'router eigrp 500',why:'Same AS 500 — otherwise no neighbor with R1 or R3.'},
  {dev:'R2',cmd:'network 20.0.0.0',why:'Advertise R2’s LAN.'},
  {dev:'R2',cmd:'network 192.168.1.0',why:'Advertise the link to R1.'},
  {dev:'R2',cmd:'network 150.150.150.0',why:'Advertise the serial link to R3.'},
  {dev:'R2',cmd:'passive-interface fastethernet 0/0',why:'Silence EIGRP on the LAN port.'},
  {dev:'R2',cmd:'end',why:'Back to privileged EXEC.'},
  {dev:'R3',cmd:'enable',why:'Switch to R3, then privileged EXEC.'},
  {dev:'R3',cmd:'configure terminal',why:'Global configuration on R3.'},
  {dev:'R3',cmd:'router eigrp 500',why:'Same AS number again.'},
  {dev:'R3',cmd:'network 150.150.150.0',why:'R3’s connected serial network.'},
  {dev:'R3',cmd:'end',why:'Back to privileged EXEC.'},
  {dev:'R1',cmd:'show ip eigrp neighbors',why:'Expect one neighbor: 192.168.1.2 (R2). R3 is two hops away, so R1 is not directly adjacent to it.'},
  {dev:'R1',cmd:'show ip route',why:'Look for D routes with [90/metric].'},
  {dev:'R1',cmd:'show ip eigrp topology',why:'Check the FD and RD for the learned routes.'},
  {dev:'R1',cmd:'ping 150.150.150.2',why:'End-to-end test.'}
 ]
},
{
 id:'ospf',title:'Lab 5 · Multi-area OSPF',time:'~15 min',topic:'ospf',
 brief:'Configure <b>OSPF</b> on the three-router topology so it matches the lesson diagram. R1 is internal to Area 0. R2 is the <b>ABR</b>: its links to R1 and its LAN are in Area 0, and the serial link to R3 is in Area 1. R3 is internal to Area 1 with process ID 200 (process IDs are locally significant). Use the router IDs shown in the hints.',
 make:()=>coreLabState(),defaultDev:'R1',
 tasks:[
  {t:'R1: process 100, RID 1.1.1.1, 10.0.0.0/8 and 192.168.1.0/24 in Area 0',test:s=>s.R1.ospf.on&&s.R1.ospf.pid===100&&s.R1.ospf.rid==='1.1.1.1'&&ospfHas(s.R1,'10.0.0.0','0.255.255.255',0)&&ospfHas(s.R1,'192.168.1.0','0.0.0.255',0)},
  {t:'R1: Fa0/0 is passive',test:s=>s.R1.ospf.passive.includes('FastEthernet0/0')},
  {t:'R2 (ABR): process 100, RID 2.2.2.2, 20.0.0.0/8 + 192.168.1.0/24 in Area 0, 150.150.150.0/24 in Area 1',test:s=>s.R2.ospf.on&&s.R2.ospf.pid===100&&s.R2.ospf.rid==='2.2.2.2'&&ospfHas(s.R2,'20.0.0.0','0.255.255.255',0)&&ospfHas(s.R2,'192.168.1.0','0.0.0.255',0)&&ospfHas(s.R2,'150.150.150.0','0.0.0.255',1)},
  {t:'R3 (Area 1): process 200, RID 3.3.3.3, 150.150.150.0/24 in Area 1',test:s=>s.R3.ospf.on&&s.R3.ospf.pid===200&&s.R3.ospf.rid==='3.3.3.3'&&ospfHas(s.R3,'150.150.150.0','0.0.0.255',1)},
  {t:'R1 has O 20.0.0.0/8 and O IA 150.150.150.0/24',test:s=>hasRoute(s,'R1','20.0.0.0/8','O')&&hasRoute(s,'R1','150.150.150.0/24','O IA')},
  {t:'R1 can ping 150.150.150.2 (R3)',test:s=>!!routeLookup(s,'R1','150.150.150.2')}
 ],
 hints:[
  {dev:'R1',cmd:'enable',why:'Privileged EXEC on R1.'},
  {dev:'R1',cmd:'configure terminal',why:'Global configuration on R1.'},
  {dev:'R1',cmd:'router ospf 100',why:'Start OSPF process 100 (locally significant).'},
  {dev:'R1',cmd:'router-id 1.1.1.1',why:'Give R1 a unique, stable Router ID.'},
  {dev:'R1',cmd:'network 10.0.0.0 0.255.255.255 area 0',why:'Wildcard 0.255.255.255 matches every 10.x.x.x address. Fa0/0 joins Area 0.'},
  {dev:'R1',cmd:'network 192.168.1.0 0.0.0.255 area 0',why:'Wildcard 0.0.0.255 matches the /24 transit link.'},
  {dev:'R1',cmd:'passive-interface fastethernet 0/0',why:'Advertise the LAN without sending hellos to the PCs.'},
  {dev:'R1',cmd:'end',why:'Back to privileged EXEC.'},
  {dev:'R2',cmd:'enable',why:'Switch to R2, then privileged EXEC.'},
  {dev:'R2',cmd:'configure terminal',why:'Global configuration on R2.'},
  {dev:'R2',cmd:'router ospf 100',why:'Start OSPF process 100 on R2.'},
  {dev:'R2',cmd:'router-id 2.2.2.2',why:'Unique Router ID for R2.'},
  {dev:'R2',cmd:'network 20.0.0.0 0.255.255.255 area 0',why:'R2’s LAN is in Area 0.'},
  {dev:'R2',cmd:'network 192.168.1.0 0.0.0.255 area 0',why:'The transit link to R1 is in Area 0.'},
  {dev:'R2',cmd:'network 150.150.150.0 0.0.0.255 area 1',why:'The serial link to R3 is in Area 1 — this makes R2 an ABR.'},
  {dev:'R2',cmd:'passive-interface fastethernet 0/0',why:'Silence OSPF on R2’s LAN port.'},
  {dev:'R2',cmd:'end',why:'Back to privileged EXEC.'},
  {dev:'R3',cmd:'enable',why:'Switch to R3, then privileged EXEC.'},
  {dev:'R3',cmd:'configure terminal',why:'Global configuration on R3.'},
  {dev:'R3',cmd:'router ospf 200',why:'A different process ID is fine; it is locally significant.'},
  {dev:'R3',cmd:'router-id 3.3.3.3',why:'Unique Router ID for R3.'},
  {dev:'R3',cmd:'network 150.150.150.0 0.0.0.255 area 1',why:'Match the serial interface and put it in Area 1.'},
  {dev:'R3',cmd:'end',why:'Back to privileged EXEC.'},
  {dev:'R1',cmd:'show ip ospf neighbor',why:'R1 should see R2 (192.168.1.2) FULL/DR or FULL/BDR.'},
  {dev:'R1',cmd:'show ip route',why:'Expect O 20.0.0.0/8 and O IA 150.150.150.0/24. O IA means learned from another area via the ABR.'},
  {dev:'R1',cmd:'ping 150.150.150.2',why:'End-to-end test to R3.'}
 ]
},
{
 id:'default',title:'Lab 6 · Default route to the Internet',time:'~5 min',topic:'default',
 brief:'R1 has a LAN 192.168.0.0/24 and a link 10.0.0.0/24 to R3. R3 is the edge router; it has 10.0.0.0/24 and the “Internet” network 203.0.113.0/24. Add a <b>default route on R1</b> pointing to R3 (10.0.0.2), and a <b>return route on R3</b> for R1’s LAN via 10.0.0.1. Then ping 203.0.113.10 from R1.',
 make:()=>({
  R1:D('R1',{'GigabitEthernet0/0':{ip:'192.168.0.1/24',admin:true},'GigabitEthernet0/1':{ip:'10.0.0.1/24',admin:true}}),
  R3:D('R3',{'GigabitEthernet0/0':{ip:'10.0.0.2/24',admin:true},'GigabitEthernet0/1':{ip:'203.0.113.1/24',admin:true}})
 }),defaultDev:'R1',
 tasks:[
  {t:'R1 has a default route 0.0.0.0/0 via 10.0.0.2 (S*)',test:s=>hasRoute(s,'R1','0.0.0.0/0','S*')},
  {t:'R3 has a static route to 192.168.0.0/24 via 10.0.0.1',test:s=>hasRoute(s,'R3','192.168.0.0/24','S')},
  {t:'R1 can ping 203.0.113.10',test:s=>!!routeLookup(s,'R1','203.0.113.10')},
  {t:'Both configurations are saved',test:s=>s.R1.saved&&s.R3.saved}
 ],
 hints:[
  {dev:'R1',cmd:'enable',why:'Privileged EXEC on R1.'},
  {dev:'R1',cmd:'configure terminal',why:'Global configuration on R1.'},
  {dev:'R1',cmd:'ip route 0.0.0.0 0.0.0.0 10.0.0.2',why:'Quad-zero default route: send anything without a more specific match to R3.'},
  {dev:'R1',cmd:'end',why:'Back to privileged EXEC.'},
  {dev:'R3',cmd:'enable',why:'Switch to R3, then privileged EXEC.'},
  {dev:'R3',cmd:'configure terminal',why:'Global configuration on R3.'},
  {dev:'R3',cmd:'ip route 192.168.0.0 255.255.255.0 10.0.0.1',why:'Without this return route, R3 would not know how to reach R1’s LAN.'},
  {dev:'R3',cmd:'end',why:'Back to privileged EXEC.'},
  {dev:'R1',cmd:'show ip route',why:'Look for S* 0.0.0.0/0 and “Gateway of last resort is 10.0.0.2”.'},
  {dev:'R1',cmd:'ping 203.0.113.10',why:'The packet matches the default route.'},
  {dev:'R1',cmd:'copy running-config startup-config',why:'Save R1.'},
  {dev:'R3',cmd:'copy running-config startup-config',why:'Save R3.'}
 ]
},
{
 id:'troubleshoot',title:'Lab 7 · Ticket: OSPF is missing a route',time:'~10 min',topic:'ospf',
 brief:'<b>Ticket:</b> “Users behind R1 can reach R2’s LAN (20.0.0.0/8) but cannot reach the 150.150.150.0/24 network behind R3. OSPF is configured on all routers.”<br>Investigate with show commands, find the two configuration errors, fix them, and prove the fix with a ping. <span class="muted">Tip: start with show ip ospf interface brief and show ip ospf neighbor on R1 and R2.</span>',
 make:()=>{
  const c=coreLabState();
  c.R1.ospf.on=true;c.R1.ospf.pid=100;c.R1.ospf.rid='1.1.1.1';
  c.R1.ospf.networks=[{net:'10.0.0.0',wild:'255.0.0.0',area:0},{net:'192.168.1.0',wild:'0.0.0.255',area:0}];
  c.R2.ospf.on=true;c.R2.ospf.pid=100;c.R2.ospf.rid='2.2.2.2';
  c.R2.ospf.networks=[{net:'20.0.0.0',wild:'0.255.255.255',area:0},{net:'192.168.1.0',wild:'0.0.0.255',area:0},{net:'150.150.150.0',wild:'0.0.0.255',area:0}];
  c.R3.ospf.on=true;c.R3.ospf.pid=200;c.R3.ospf.rid='3.3.3.3';
  c.R3.ospf.networks=[{net:'150.150.150.0',wild:'0.0.0.255',area:1}];
  return c;
 },defaultDev:'R1',
 tasks:[
  {t:'R1 is advertising 10.0.0.0/8 in Area 0 with the correct wildcard, and the wrong statement is gone',test:s=>ospfHas(s.R1,'10.0.0.0','0.255.255.255',0)&&!s.R1.ospf.networks.some(x=>x.net==='10.0.0.0'&&x.wild==='255.0.0.0')},
  {t:'R2’s 150.150.150.0/24 link is in Area 1 (matches R3)',test:s=>ospfHas(s.R2,'150.150.150.0','0.0.0.255',1)&&!s.R2.ospf.networks.some(x=>x.net==='150.150.150.0'&&x.area===0)},
  {t:'R1 now has O IA 150.150.150.0/24 in its routing table',test:s=>hasRoute(s,'R1','150.150.150.0/24','O IA')},
  {t:'R1 can ping 150.150.150.2 (R3)',test:s=>!!routeLookup(s,'R1','150.150.150.2')}
 ],
 hints:[
  {dev:'R1',cmd:'enable',why:'Privileged EXEC on R1.'},
  {dev:'R1',cmd:'show ip interface brief',why:'Both interfaces are up/up — Layer 1/2 is fine, so look at OSPF.'},
  {dev:'R1',cmd:'show ip ospf interface brief',why:'Only 192.168.1.0/24 appears. The 10.0.0.0/8 LAN is missing from OSPF — the wildcard is wrong.'},
  {dev:'R1',cmd:'show running-config',why:'See the exact bad line: network 10.0.0.0 255.0.0.0 area 0. That is a subnet mask, not a wildcard.'},
  {dev:'R1',cmd:'configure terminal',why:'Enter global config to fix R1.'},
  {dev:'R1',cmd:'router ospf 100',why:'Re-enter the existing OSPF process.'},
  {dev:'R1',cmd:'no network 10.0.0.0 255.0.0.0 area 0',why:'Remove the wrong network statement.'},
  {dev:'R1',cmd:'network 10.0.0.0 0.255.255.255 area 0',why:'Add it back with the correct wildcard for /8: 0.255.255.255.'},
  {dev:'R1',cmd:'end',why:'Back to privileged EXEC.'},
  {dev:'R2',cmd:'enable',why:'Switch to R2, then privileged EXEC.'},
  {dev:'R2',cmd:'show ip ospf neighbor',why:'No neighbor for R3 (150.150.150.2) — only R1 is present.'},
  {dev:'R2',cmd:'show running-config',why:'The 150.150.150.0/24 network is in area 0, but R3 is in area 1. Area mismatch = no adjacency.'},
  {dev:'R2',cmd:'configure terminal',why:'Enter global config to fix R2.'},
  {dev:'R2',cmd:'router ospf 100',why:'Re-enter OSPF.'},
  {dev:'R2',cmd:'no network 150.150.150.0 0.0.0.255 area 0',why:'Remove the wrong area assignment.'},
  {dev:'R2',cmd:'network 150.150.150.0 0.0.0.255 area 1',why:'Place the serial link in Area 1 so it matches R3.'},
  {dev:'R2',cmd:'end',why:'Back to privileged EXEC.'},
  {dev:'R1',cmd:'show ip route',why:'R1 should now have O IA 150.150.150.0/24 via R2.'},
  {dev:'R1',cmd:'ping 150.150.150.2',why:'Prove the ticket is resolved.'}
 ]
}
];
function labById(id){return LABS.find(l=>l.id===id)||LABS[0]}
