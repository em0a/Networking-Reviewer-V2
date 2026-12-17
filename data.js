/* ============================================================
   ADDED STUDY CONTENT: command decoder data + deeper lessons
   ============================================================ */
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const CMDREF={
enable:{cat:'basics',name:'enable',mode:'Router>',syntax:'enable',parts:[['(no arguments)','Move from user EXEC mode (>) to privileged EXEC mode (#). Privileged mode unlocks show, debug, copy and configuration commands.']],ex:'Router> enable',note:'The prompt changes from > to #. If an enable secret is set, IOS asks for it first. Type disable to return to user mode.'},
disable:{cat:'basics',name:'disable',mode:'Router#',syntax:'disable',parts:[['(no arguments)','Leave privileged EXEC and go back to user EXEC.']],ex:'Router# disable',note:'From user mode, exit logs out of the router.'},
conft:{cat:'basics',name:'configure terminal',mode:'Router#',syntax:'configure terminal',parts:[['configure terminal','Enter global configuration mode. Short forms: conf t, config t.']],ex:'Router# configure terminal',note:'Global config is shown as Router(config)#. Type end from any config submode to jump straight back to Router#.'},
hostname:{cat:'basics',name:'hostname',mode:'Router(config)#',syntax:'hostname <name>',parts:[['hostname','Sets the router name shown in the prompt, SSH banner and show output.'],['<name>','One word (letters, digits, hyphens). No spaces.']],ex:'Router(config)# hostname R1',note:'Immediately changes the prompt from Router(config)# to R1(config)#.'},
interface:{cat:'basics',name:'interface',mode:'Router(config)#',syntax:'interface <type> <slot/port>',parts:[['interface','Selects one physical or logical interface to configure.'],['<type> <slot/port>','For example fastethernet 0/0 (fa0/0), gigabitethernet 0/1 (gi0/1), serial 0/0/0 (s0/0/0).']],ex:'R1(config)# interface fastethernet 0/0',note:'Prompt becomes R1(config-if)#. Use exit to return to global config. IOS lets you abbreviate: int fa0/0.'},
ipaddr:{cat:'basics',name:'ip address',mode:'Router(config-if)#',syntax:'ip address <ip-address> <subnet-mask>',parts:[['ip address','Assigns an IPv4 address to the selected interface.'],['<ip-address>','The router’s address on that link, e.g. 192.168.1.1.'],['<subnet-mask>','Dotted-decimal subnet mask, e.g. 255.255.255.0. This is a normal mask, not a wildcard.']],ex:'R1(config-if)# ip address 192.168.1.1 255.255.255.0',note:'The interface must also be enabled with no shutdown. A wrong mask makes the router put the interface in the wrong subnet.'},
noshut:{cat:'basics',name:'no shutdown',mode:'Router(config-if)#',syntax:'no shutdown',parts:[['no','Negates the command that follows. shutdown administratively disables an interface; no shutdown enables it.'],['shutdown','Short form of no shutdown is no shut.']],ex:'R1(config-if)# no shutdown',note:'Router interfaces are administratively down by default. Check with show ip interface brief: look for up/up, not administratively down.'},
desc:{cat:'basics',name:'description',mode:'Router(config-if)#',syntax:'description <text>',parts:[['description','Adds a label to the interface. It has no effect on routing.'],['<text>','Free text, e.g. LINK-TO-R2. Useful documentation for show run and show interfaces.']],ex:'R1(config-if)# description LINK-TO-R2',note:'Good habit: label every WAN link and LAN interface so troubleshooting is faster.'},
exitend:{cat:'basics',name:'exit / end',mode:'Router(config-if)# / (config-router)#',syntax:'exit\nend',parts:[['exit','Moves up one level: interface or router submode → global config; global config → privileged EXEC. From privileged EXEC it closes the session.'],['end','Jumps straight from any configuration submode to privileged EXEC (#).']],ex:'R1(config-if)# exit\nR1(config)# end\nR1#',note:'Do not confuse exit with end. exit steps back one level; end goes all the way out.'},
exitif:{cat:'basics',name:'exit (interface mode)',mode:'Router(config-if)#',syntax:'exit',parts:[['exit','Return from interface configuration to global configuration.']],ex:'R1(config-if)# exit',note:'Your settings stay applied when you exit.'},
doverify:{cat:'basics',name:'do',mode:'Router(config)# / (config-if)# / (config-router)#',syntax:'do <privileged-EXEC-command>',parts:[['do','Runs a show, ping, copy or other privileged EXEC command without leaving configuration mode.'],['<command>','Any command that works at Router#, e.g. show ip route or show ip interface brief.']],ex:'R1(config-if)# do show ip interface brief',note:'Huge time-saver while configuring. Plain show is not valid in configuration mode; do show is.'},
copyrun:{cat:'basics',name:'copy running-config startup-config',mode:'Router#',syntax:'copy running-config startup-config',parts:[['copy','Copies a configuration file.'],['running-config','The active configuration in RAM (what show running-config displays).'],['startup-config','The saved configuration in NVRAM, loaded when the router boots.']],ex:'R1# copy running-config startup-config',note:'Short forms: copy run start or write memory (wr). Save after every change you want to keep. Press Enter to accept the default filename.'},
showrun:{cat:'verify',name:'show running-config',mode:'Router#',syntax:'show running-config',parts:[['show','Displays information about the router.'],['running-config','The active configuration: hostname, interfaces, routing processes and static routes. Short form: sh run.']],ex:'R1# show running-config',note:'To filter the output use a pipe: show running-config | include router|network|ip route.'},
showiproute:{cat:'verify',name:'show ip route',mode:'Router#',syntax:'show ip route [network] [mask]',parts:[['show ip route','Displays the routing table: all routes the router will actually use.'],['[network] [mask]','Optional filter: show only the route for a specific network, e.g. show ip route 20.0.0.0.']],ex:'R1# show ip route',note:'Read the code first (C, L, S, R, D, O), then the prefix, then [AD/metric], then the next hop and exit interface.'},
showipint:{cat:'verify',name:'show ip interface brief',mode:'Router#',syntax:'show ip interface brief',parts:[['show ip interface brief','One line per interface: IP address, OK?, Method, Status, Protocol. Short form: sh ip int br.']],ex:'R1# show ip interface brief',note:'First command in almost every troubleshooting ticket. Status/Protocol must be up/up, and the IP/mask must be correct.'},
showprotocols:{cat:'verify',name:'show ip protocols',mode:'Router#',syntax:'show ip protocols',parts:[['show ip protocols','Shows which dynamic routing protocols are running, their timers, advertised networks, passive interfaces, neighbors and AD.']],ex:'R1# show ip protocols',note:'Confirms that your network statements matched the interfaces you expected. If a network is missing here, it will not be advertised.'},
showver:{cat:'verify',name:'show version',mode:'Router#',syntax:'show version',parts:[['show version','IOS version, uptime, memory, configuration register and the current configuration source.']],ex:'R1# show version',note:'Uptime resets on reload. “Configuration register is 0x2102” means boot from NVRAM if present.'},
ping:{cat:'verify',name:'ping',mode:'Router# / Router>',syntax:'ping <ip-address>',parts:[['ping','Sends ICMP echo requests to test reachability.'],['<ip-address>','Destination IPv4 address, e.g. 20.0.0.2.']],ex:'R1# ping 20.0.0.2',note:'!!!!! means success; ..... means no reply. A failed ping can be a missing route, a down interface, a return-path problem, NAT or an ACL.'},
traceroute:{cat:'verify',name:'traceroute',mode:'Router# / Router>',syntax:'traceroute <ip-address>',parts:[['traceroute','Sends probes with increasing TTL to discover each router along the path.'],['<ip-address>','Destination IPv4 address or hostname.']],ex:'R1# traceroute 8.8.8.8',note:'Each line is a hop. Stars (* * *) mean a hop did not reply (often filtered), not always a broken path.'},
iproute:{cat:'static',name:'ip route',mode:'Router(config)#',syntax:'ip route <network> <mask> {<next-hop> | <exit-interface>} [<AD>] [name <word>] [permanent]',parts:[['ip route','Creates a static IPv4 route in the global routing table.'],['<network> <mask>','Destination network and subnet mask, e.g. 20.0.0.0 255.0.0.0. Use the network address, not a host address.'],['<next-hop>','Neighbor IP address that should receive the packet, e.g. 192.168.1.2. Must be reachable through a connected or known route.'],['<exit-interface>','Alternative: send out this local interface, e.g. Serial0/0/0. On Ethernet, prefer a next-hop address.'],['[AD]','Optional administrative distance, 1–255 (default 1). Higher than the primary route makes it a floating static backup.'],['[name <word>] / [permanent]','Optional label for documentation; permanent keeps the route even if the exit interface goes down.']],ex:'R1(config)# ip route 20.0.0.0 255.0.0.0 192.168.1.2\nR1(config)# ip route 20.0.0.0 255.0.0.0 192.168.1.2 5',note:'A static route only works in one direction. The remote router still needs a route back to your LAN. Check it with show ip route.'},
noiproute:{cat:'static',name:'no ip route',mode:'Router(config)#',syntax:'no ip route <network> <mask> [<next-hop> | <exit-interface>]',parts:[['no','Removes the matching static route from the configuration.'],['<network> <mask> [next-hop]','The exact route you want to delete. Including the next hop is safest when several routes share a prefix.']],ex:'R1(config)# no ip route 20.0.0.0 255.0.0.0 192.168.1.2',note:'Verify with show ip route: the S entry should be gone.'},
riprouter:{cat:'rip',name:'router rip',mode:'Router(config)#',syntax:'router rip',parts:[['router rip','Enables the RIP routing process and enters router configuration mode, shown as Router(config-router)#.']],ex:'R1(config)# router rip',note:'RIP is enabled globally, but it only advertises and listens on interfaces matched by network statements.'},
ripversion:{cat:'rip',name:'version 2',mode:'Router(config-router)#',syntax:'version 2',parts:[['version','Selects the RIP version sent by this router.'],['2','RIPv2: classless, includes subnet masks, supports VLSM, uses multicast 224.0.0.9. Version 1 is classful and broadcasts.']],ex:'R1(config-router)# version 2',note:'All routers in the RIP domain should use the same version. RIPv2 is the standard choice today.'},
ripnetwork:{cat:'rip',name:'network (RIP)',mode:'Router(config-router)#',syntax:'network <classful-network-address>',parts:[['network','Tells RIP which connected interfaces to advertise and use for updates.'],['<classful-network-address>','A classful major network address, e.g. 10.0.0.0, 172.16.0.0, 192.168.1.0. IOS converts it to the classful boundary; do not type a subnet mask here.']],ex:'R1(config-router)# network 10.0.0.0\nR1(config-router)# network 192.168.1.0',note:'If an interface address falls inside the network statement, RIP is enabled on it. The network itself does not have to be configured on the router, but it has no effect unless it matches an interface.'},
noauto:{cat:'rip',name:'no auto-summary',mode:'Router(config-router)# [RIP/EIGRP]',syntax:'no auto-summary',parts:[['no','Turns off the behavior that follows.'],['auto-summary','Stops RIP/EIGRP from summarizing subnets to their classful boundary at the edge of the network. Required for discontiguous subnets and VLSM designs.']],ex:'R1(config-router)# no auto-summary',note:'RIPv2 auto-summarizes by default. On modern IOS, EIGRP already has auto-summary off by default, but typing it is harmless and reinforces the concept.'},
passive:{cat:'verify',name:'passive-interface',mode:'Router(config-router)#',syntax:'passive-interface <interface>',parts:[['passive-interface','Stops routing protocol hellos/updates from being sent out that interface while still advertising its connected network.'],['<interface>','Interface facing users or a LAN, e.g. fastethernet 0/0 or gi0/1.']],ex:'R1(config-router)# passive-interface fastethernet 0/0',note:'Use it on LAN-facing ports to save bandwidth and prevent rogue routing devices. Never make a transit link passive — the neighbor will never form.'},
ripdefault:{cat:'rip',name:'default-information originate (RIP/OSPF)',mode:'Router(config-router)#',syntax:'default-information originate [always]',parts:[['default-information originate','Tells the routing protocol to advertise a default route (0.0.0.0/0) to neighbors.'],['[always]','OSPF only: originate the default even if this router does not have one in its own routing table. Without always, OSPF needs a default route to exist first.']],ex:'R1(config-router)# default-information originate',note:'Useful on an edge router that already has a default route to the ISP. Check the neighbor’s table for a candidate default (S*, or O*E2 / R*).'},
ripdebug:{cat:'rip',name:'debug ip rip',mode:'Router#',syntax:'debug ip rip [events]',parts:[['debug ip rip','Prints RIP updates sent and received in real time, with routes and hop counts.'],['[events]','Optional: shows only RIP events, not every update packet.']],ex:'R1# debug ip rip',note:'Debug output is CPU-intensive. Turn it off with undebug all (u all) when finished.'},
showripdb:{cat:'rip',name:'show ip rip database',mode:'Router#',syntax:'show ip rip database',parts:[['show ip rip database','Shows every RIP route RIP knows about, including routes that may not be in the routing table.'],['(no options)','Contrast with show ip route, which only shows installed best routes.']],ex:'R1# show ip rip database',note:'Useful when a route is in the RIP database but missing from the routing table (for example, a better route with lower AD exists).'},
eigrpr:{cat:'eigrp',name:'router eigrp',mode:'Router(config)#',syntax:'router eigrp <as-number>',parts:[['router eigrp','Enables EIGRP and enters router configuration mode.'],['<as-number>','Autonomous System number, 1–65535, e.g. 500. It is locally significant but must match on every router that should become an EIGRP neighbor.']],ex:'R1(config)# router eigrp 500',note:'Mismatched AS numbers = no neighbor, no routes. The AS number is EIGRP’s process identifier, not a routing metric.'},
eigrpnet:{cat:'eigrp',name:'network (EIGRP)',mode:'Router(config-router)#',syntax:'network <classful-network> [<wildcard>]',parts:[['network','Enables EIGRP on interfaces whose addresses match the statement and advertises those networks.'],['<classful-network>','Normally the classful major network, e.g. 10.0.0.0 or 192.168.1.0.'],['[<wildcard>]','Optional wildcard mask for more precise matching, e.g. network 10.1.1.0 0.0.0.255. Omit it to match the whole classful network.']],ex:'R1(config-router)# network 10.0.0.0\nR1(config-router)# network 192.168.1.0',note:'Like RIP, the network command both enables EIGRP on matching interfaces and advertises them.'},
eigrpvar:{cat:'eigrp',name:'variance',mode:'Router(config-router)#',syntax:'variance <multiplier>',parts:[['variance','Allows EIGRP to install unequal-cost backup routes for load balancing (ECMP-like).'],['<multiplier>','1–128. A route is eligible if its metric is ≤ the successor’s feasible distance × multiplier AND it is a feasible successor. Default 1 = equal cost only.']],ex:'R1(config-router)# variance 2',note:'Variance does not override the feasibility condition: the backup must still pass RD &lt; FD.'},
eigrpdefault:{cat:'eigrp',name:'redistribute static / ip default-network',mode:'Router(config-router)# / Router(config)#',syntax:'ip default-network <classful-network>\nredistribute static',parts:[['ip default-network <network>','Legacy method to mark a classful network as a candidate default in EIGRP. The network must be in the routing table.'],['redistribute static','Injects static routes, including a static 0.0.0.0/0, into EIGRP.']],ex:'R1(config)# ip route 0.0.0.0 0.0.0.0 203.0.113.1\nR1(config)# router eigrp 500\nR1(config-router)# redistribute static',note:'EIGRP does not use the OSPF/RIP default-information originate command. Redistributing a static default is the cleanest modern option.'},
seigrpnei:{cat:'eigrp',name:'show ip eigrp neighbors',mode:'Router#',syntax:'show ip eigrp neighbors',parts:[['show ip eigrp neighbors','Lists every EIGRP adjacency: neighbor address, local interface, hold time, uptime, SRTT, RTO, queue count and sequence number. Short form: sh ip eigrp nei.']],ex:'R1# show ip eigrp neighbors',note:'If the table is empty, check AS number, network statements, interface status, authentication and ACLs.'},
seigrptop:{cat:'eigrp',name:'show ip eigrp topology',mode:'Router#',syntax:'show ip eigrp topology [network] [mask]',parts:[['show ip eigrp topology','Shows the topology table: every route DUAL knows, with successors, feasible distance (FD) and reported distance (RD).'],['[network] [mask]','Optional filter for one prefix, e.g. show ip eigrp topology 20.0.0.0 255.0.0.0.']],ex:'R1# show ip eigrp topology',note:'P = Passive (stable, no queries running); A = Active (DUAL is querying). Stuck in Active (SIA) means a query never got a reply.'},
seigrptraffic:{cat:'eigrp',name:'show ip eigrp traffic',mode:'Router#',syntax:'show ip eigrp traffic',parts:[['show ip eigrp traffic','Counters for EIGRP packet types: Hellos, Updates, Queries, Replies and ACKs.']],ex:'R1# show ip eigrp traffic',note:'Hellos should keep increasing. Query/Reply counters climbing quickly can point to flapping links.'},
ospfr:{cat:'ospf',name:'router ospf',mode:'Router(config)#',syntax:'router ospf <process-id>',parts:[['router ospf','Enables OSPF and enters router configuration mode.'],['<process-id>','1–65535, locally significant. Neighbors can use different process IDs; it does not have to match.']],ex:'R2(config)# router ospf 100',note:'Process ID is not an AS number. It only identifies the OSPF instance inside this router.'},
ospfrid:{cat:'ospf',name:'router-id',mode:'Router(config-router)#',syntax:'router-id <a.b.c.d>',parts:[['router-id','Manually sets the 32-bit router ID used to identify this router in OSPF.'],['<a.b.c.d>','Any unique IPv4-formatted value, commonly 1.1.1.1, 2.2.2.2, etc. It does not have to be a reachable interface, but a loopback is best practice.']],ex:'R1(config-router)# router-id 1.1.1.1',note:'Selection order: manual router-id → highest up loopback IP → highest up physical interface IP. A new router-id needs clear ip ospf process to take effect.'},
ospfnet:{cat:'ospf',name:'network ... area',mode:'Router(config-router)#',syntax:'network <network-address> <wildcard-mask> area <area-id>',parts:[['network','Matches interfaces by IP address so OSPF runs on them and advertises their networks.'],['<network-address>','Network address, e.g. 10.0.0.0 or 192.168.1.0.'],['<wildcard-mask>','Inverse of the subnet mask: 1 bits mean “ignore this bit”, 0 bits mean “must match”. /24 → 0.0.0.255, /8 → 0.255.255.255, /30 → 0.0.0.3.'],['area <area-id>','OSPF area for matching interfaces. Backbone is area 0 (or 0.0.0.0). Non-backbone areas must connect to area 0 through an ABR.']],ex:'R1(config-router)# network 10.0.0.0 0.255.255.255 area 0\nR1(config-router)# network 192.168.1.0 0.0.0.255 area 0',note:'The #1 OSPF mistake: typing a subnet mask instead of a wildcard. 255.255.255.0 matches almost nothing (or the wrong set) and the interface stays silent.'},
ospfcost:{cat:'ospf',name:'auto-cost reference-bandwidth',mode:'Router(config-router)#',syntax:'auto-cost reference-bandwidth <mbps>',parts:[['auto-cost reference-bandwidth','Changes the reference bandwidth used to calculate default OSPF interface cost.'],['<mbps>','Reference speed in Mbps. Default is 100 (so a 100 Mbps link = cost 1, Gigabit also = 1). Set 1000 or 10000 on modern networks.']],ex:'R1(config-router)# auto-cost reference-bandwidth 1000',note:'Set the same reference bandwidth on all routers in the OSPF domain, or path selection becomes inconsistent.'},
ospfpassive:{cat:'ospf',name:'passive-interface (OSPF)',mode:'Router(config-router)#',syntax:'passive-interface <interface>\npassive-interface default\nno passive-interface <interface>',parts:[['passive-interface <interface>','Advertises the interface’s network but stops sending/receiving OSPF hellos on it.'],['passive-interface default','Makes every interface passive by default.'],['no passive-interface <interface>','Re-enables hellos on the links that must form adjacencies.']],ex:'R2(config-router)# passive-interface default\nR2(config-router)# no passive-interface serial 0/0/0\nR2(config-router)# no passive-interface fastethernet 0/1',note:'Modern best practice: passive by default, then un-passive only the transit links. The network command alone does not decide adjacency; hellos do.'},
ospfdefault:{cat:'ospf',name:'default-information originate (OSPF)',mode:'Router(config-router)#',syntax:'default-information originate [always] [metric <value>] [metric-type <1|2>]',parts:[['default-information originate','Injects a default route into OSPF as an external LSA (Type 5, or Type 7 in NSSA).'],['[always]','Originates even without an existing default route in the routing table.'],['[metric <value>]','Seed metric for the external default (default 20 for Type 2).'],['[metric-type <1|2>]','E1 accumulates internal cost plus external metric; E2 (default) uses only the external metric for comparison.']],ex:'R1(config-router)# default-information originate',note:'Without a local default route (or the always keyword), the command is configured but no default is advertised. Verify with show ip route on a neighbor.'},
sospfnei:{cat:'ospf',name:'show ip ospf neighbor',mode:'Router#',syntax:'show ip ospf neighbor [detail]',parts:[['show ip ospf neighbor','Lists neighbors with Neighbor ID, priority, state, dead time, neighbor address and local interface. Short form: sh ip ospf nei.'],['[detail]','Optional verbose view including DR/BDR addresses and timers.']],ex:'R1# show ip ospf neighbor',note:'FULL is the goal on point-to-point links and with the DR/BDR. Two DROthers on a broadcast segment stay in 2-WAY — that is normal.'},
sospfdb:{cat:'ospf',name:'show ip ospf database',mode:'Router#',syntax:'show ip ospf database',parts:[['show ip ospf database','Displays the link-state database (LSDB): Router Link States (Type 1), Network Link States (Type 2), Summary Net (Type 3), ASBR Summary (Type 4), AS External (Type 5), NSSA (Type 7).']],ex:'R1# show ip ospf database',note:'All routers in the same area should have an identical LSDB for that area. If not, an adjacency is not fully formed or an LSA is filtered.'},
sospfint:{cat:'ospf',name:'show ip ospf interface brief',mode:'Router#',syntax:'show ip ospf interface brief',parts:[['show ip ospf interface brief','One line per OSPF-enabled interface: process ID, area, IP/mask, cost, state (DR/BDR/DROTHER/P2P) and neighbor counts.']],ex:'R1# show ip ospf interface brief',note:'Quick way to confirm which interfaces OSPF actually matched, which area they are in and what their calculated cost is.'},
sospfproto:{cat:'ospf',name:'show ip protocols (OSPF)',mode:'Router#',syntax:'show ip protocols',parts:[['show ip protocols','Shows the OSPF process, router ID, reference bandwidth, areas, networks, passive interfaces and AD (110).']],ex:'R1# show ip protocols',note:'Check “Routing for Networks” and “Routing Interface List” to confirm your wildcard masks matched the intended interfaces.'},
defroute:{cat:'default',name:'ip route 0.0.0.0 0.0.0.0',mode:'Router(config)#',syntax:'ip route 0.0.0.0 0.0.0.0 <next-hop> [<AD>]',parts:[['0.0.0.0 0.0.0.0','Destination prefix 0.0.0.0/0: matches every IPv4 address. Because it is the shortest possible prefix, any more specific route wins.'],['<next-hop>','Gateway that receives traffic when no specific route matches, e.g. 10.0.0.2. It must be reachable.'],['[<AD>]','Optional administrative distance. A floating static default normally uses a higher AD than the primary default (for example 5 or 200).']],ex:'R1(config)# ip route 0.0.0.0 0.0.0.0 10.0.0.2',note:'The route appears as S* in show ip route and sets the Gateway of last resort. It is only useful if the next-hop router can actually reach the Internet and route replies back.'},
defgateway:{cat:'default',name:'ip default-gateway',mode:'Router(config)#',syntax:'ip default-gateway <ip-address>',parts:[['ip default-gateway','Sets a gateway of last resort for a device that is NOT routing, typically a Layer 2 switch.'],['<ip-address>','Management gateway on the local subnet.']],ex:'S1(config)# ip default-gateway 192.168.1.1',note:'Do not use this to route traffic on a router. Routers use ip route 0.0.0.0 0.0.0.0. On a switch, no ip routing is in effect.'},
defverify:{cat:'default',name:'show ip route 0.0.0.0',mode:'Router#',syntax:'show ip route 0.0.0.0\nshow ip route <destination>',parts:[['show ip route 0.0.0.0','Confirms the default route is installed and shows its next hop and AD/metric.'],['show ip route <destination>','Longest-prefix match check: shows which route the router will actually use for a specific destination.']],ex:'R1# show ip route 8.8.8.8',note:'If the output shows “Gateway of last resort is not set”, there is no usable default route.'},
};
const CMDS_ORDER=['enable','disable','conft','hostname','interface','ipaddr','noshut','desc','exitif','exitend','copyrun','doverify','showipint','showiproute','showrun','showprotocols','showver','ping','traceroute','iproute','noiproute','riprouter','ripversion','ripnetwork','noauto','passive','ripdefault','ripdebug','showripdb','eigrpr','eigrpnet','eigrpvar','eigrpdefault','seigrpnei','seigrptop','seigrptraffic','ospfr','ospfrid','ospfnet','ospfcost','ospfpassive','ospfdefault','sospfnei','sospfdb','sospfint','sospfproto','defroute','defgateway','defverify'];

function synHTML(id){const c=CMDREF[id];if(!c)return '';
 return `<details class="syn"><summary>${esc(c.name)} <span class="mt">${esc(c.mode)}</span></summary><div class="synbody"><code class="synline">${esc(c.syntax)}</code><table class="parts">${c.parts.map(p=>`<tr><td>${esc(p[0])}</td><td>${p[1]}</td></tr>`).join('')}</table><span class="muted">Example</span><code class="exline">${esc(c.ex)}</code><div class="tip"><b>Good to know:</b> ${c.note}</div></div></details>`}

/* ---------- BASICS ---------- */
Object.assign(M.basics,{
 syn:['enable','conft','hostname','interface','ipaddr','noshut','exitend','copyrun','doverify','showipint','showiproute','showrun'],
 deep:[
  ['Inside the routing table','A route entry answers four questions: <b>which destination</b> (prefix + mask), <b>how trusted</b> (administrative distance), <b>how good</b> (metric) and <b>where to send it</b> (next hop and/or exit interface). In <code>show ip route</code> the line <code>O IA 150.150.150.0/24 [110/65] via 150.150.150.1, Serial0/0/0</code> means: learned by OSPF as an inter-area route, AD 110, cost 65, send to 150.150.150.1 out Serial0/0/0.'],
  ['How the router picks one route','<ol><li><b>Longest prefix match first.</b> A /24 always beats a /16, a /8 or the default /0 — even if the less-specific route has a lower AD. <code>10.1.1.0/24</code> wins for 10.1.1.5 over <code>10.0.0.0/8</code>.</li><li><b>If the prefix length is identical, lowest administrative distance wins.</b> Static (1) beats EIGRP (90), EIGRP beats OSPF (110), OSPF beats RIP (120).</li><li><b>If AD is also identical, lowest metric wins.</b> Metric is compared only inside the same protocol.</li><li><b>If prefix, AD and metric tie</b>, the router can install up to four equal-cost paths (ECMP) by default and load-balance across them.</li></ol>'],
  ['Administrative distance cheat sheet','<div class="tw"><table class="wrap"><tr><th>Route source</th><th>AD</th><th>What it means</th></tr><tr><td>Connected / local</td><td>0</td><td>Interface is up with an IP; most trusted.</td></tr><tr><td>Static route</td><td>1</td><td>Admin’s manual route; beats every dynamic protocol.</td></tr><tr><td>EIGRP summary</td><td>5</td><td>Summary route created by EIGRP.</td></tr><tr><td>EIGRP internal</td><td>90</td><td>Learned inside the same EIGRP AS.</td></tr><tr><td>OSPF</td><td>110</td><td>All normal OSPF routes.</td></tr><tr><td>RIP</td><td>120</td><td>Hop-count routes.</td></tr><tr><td>EIGRP external</td><td>170</td><td>Redistributed into EIGRP (D EX).</td></tr><tr><td>Unknown / unreachable</td><td>255</td><td>Never installed.</td></tr></table></div><p class="muted">AD compares different sources for the same prefix. It never overrides a longer prefix.</p>'],
  ['Classful addresses, CIDR and wildcard masks','<b>Class A</b> 1–126 defaults to /8, <b>Class B</b> 128–191 to /16, <b>Class C</b> 192–223 to /24. CIDR lets any prefix length exist, and VLSM lets you use different masks inside the same major network. A <b>wildcard mask</b> is the bitwise inverse of the subnet mask: <code>255.255.255.255 − subnet mask</code>. A <code>0</code> bit means “must match”, a <code>1</code> bit means “don’t care”.<div class="tw"><table><tr><th>Prefix</th><th>Subnet mask</th><th>Wildcard</th><th>Wildcard in binary (last octet)</th></tr><tr><td>/24</td><td>255.255.255.0</td><td>0.0.0.255</td><td>00000000 ignores none of last octet</td></tr><tr><td>/25</td><td>255.255.255.128</td><td>0.0.0.127</td><td>01111111</td></tr><tr><td>/26</td><td>255.255.255.192</td><td>0.0.0.63</td><td>00111111</td></tr><tr><td>/27</td><td>255.255.255.224</td><td>0.0.0.31</td><td>00011111</td></tr><tr><td>/30</td><td>255.255.255.252</td><td>0.0.0.3</td><td>00000011</td></tr><tr><td>/8</td><td>255.0.0.0</td><td>0.255.255.255</td><td>ignore the last three octets</td></tr></table></div>'],
  ['A repeatable troubleshooting ladder','<ol><li><b>Layer 1/2:</b> <code>show ip interface brief</code> — is the interface up/up? Cabling, speed/duplex, shutdown?</li><li><b>Layer 3 local:</b> IP address and mask correct? Can the router ping its directly connected neighbor?</li><li><b>Routing table:</b> <code>show ip route</code> — is there a matching route? Is it learned from the protocol you expected? Correct next hop?</li><li><b>Protocol health:</b> <code>show ip protocols</code>, then neighbors/topology/database for the specific protocol.</li><li><b>Path and policy:</b> <code>traceroute</code>, ACLs, NAT, return route. Remember: routing must work in both directions.</li></ol>']
 ]});

/* ---------- STATIC ---------- */
Object.assign(M.static,{
 syn:['iproute','noiproute','showiproute','showrun','ping','traceroute'],
 deep:[
  ['Floating static routes: a manual backup','A floating static is just a static route with a higher administrative distance than the primary route. <code>ip route 20.0.0.0 255.0.0.0 192.168.1.2 5</code> sits in the config but stays out of the routing table while a route with AD 1–4 exists (for example another static route). As a backup to OSPF (AD 110), give it AD 111+; as a backup to RIP (AD 120), give it 121+. When the primary disappears, the floating static is installed automatically.<div class="tw"><table><tr><th>Primary route</th><th>Example backup static</th><th>Why</th></tr><tr><td>Static AD 1</td><td>Same prefix, AD 2</td><td>Higher AD loses while primary exists.</td></tr><tr><td>EIGRP AD 90</td><td>AD 91 or higher</td><td>Only installed if EIGRP loses the route.</td></tr><tr><td>OSPF AD 110</td><td>AD 111 or higher</td><td>Common exam scenario.</td></tr><tr><td>RIP AD 120</td><td>AD 121 or higher</td><td>Backup only after RIP removes its route.</td></tr></table></div>'],
  ['Next-hop vs exit-interface routes','<code>ip route 20.0.0.0 255.0.0.0 192.168.1.2</code> uses a <b>next-hop address</b>. The router does a recursive lookup to find which connected interface reaches 192.168.1.2. <code>ip route 20.0.0.0 255.0.0.0 Serial0/0/0</code> uses the <b>exit interface</b> directly. On Ethernet links, prefer the next-hop form: it avoids proxy ARP and works on broadcast segments. On point-to-point serial links, the exit-interface form is common. You can also combine both. Adding the <code>permanent</code> keyword keeps the route installed even when the interface goes down.'],
  ['Summaries and blackholes','Instead of ten static routes for 10.1.0.0/24 through 10.1.9.0/24, you can advertise <code>10.1.0.0 255.255.240.0</code> (/20) to a neighbor. Summaries shrink routing tables and hide instability. Watch out: a summary routes traffic for <b>every</b> address in the range, so if some subnets are not actually reachable through that next hop, those packets are black-holed. A <code>ip route 10.1.0.0 255.255.240.0 Null0</code> discard route is sometimes paired with a summary to prevent loops.'],
  ['Where static routing shines — and where it breaks','<b>Good:</b> stub networks with one exit, default routes to an ISP, small predictable topologies, backup/floating routes and summaries.<br><b>Painful:</b> every failure must be fixed by hand, every new subnet must be added on every router, and a link failure does not automatically remove the route unless the exit interface goes down or the route is tied to object tracking. Static routes do not exchange any protocol messages, so they are predictable and secure — and completely blind to topology changes.'],
  ['Common static-route mistakes','<ul><li><b>Wrong mask:</b> <code>ip route 20.0.0.0 255.255.255.0</code> only matches 20.0.0.x, not the whole 20.0.0.0/8.</li><li><b>Host bits in the network:</b> type 20.0.0.0, not 20.0.0.5.</li><li><b>Unreachable next hop:</b> the next hop must be on a connected subnet or reachable through another route, or the route is not installed.</li><li><b>Missing return route:</b> pings fail because the reply has nowhere to go.</li><li><b>Forgetting to save:</b> <code>copy run start</code>.</li></ul>']
 ]});

/* ---------- RIP ---------- */
Object.assign(M.rip,{
 syn:['riprouter','ripversion','ripnetwork','noauto','passive','ripdefault','showprotocols','showripdb','ripdebug'],
 deep:[
  ['RIPv1 vs RIPv2','<div class="tw"><table class="wrap"><tr><th></th><th>RIPv1</th><th>RIPv2</th></tr><tr><td>Class</td><td>Classful — no mask in updates</td><td>Classless — mask included, supports VLSM/CIDR</td></tr><tr><td>Updates sent to</td><td>Broadcast 255.255.255.255</td><td>Multicast 224.0.0.9</td></tr><tr><td>Transport</td><td>UDP port 520</td><td>UDP port 520</td></tr><tr><td>Auto-summary</td><td>Always classful</td><td>On by default; disable with no auto-summary</td></tr><tr><td>Authentication</td><td>None</td><td>Plain text or MD5 (optional)</td></tr><tr><td>Next hop in update</td><td>No</td><td>Yes, can advertise a better next hop</td></tr></table></div><p class="muted">RIPng is the IPv6 version: UDP port 521, multicast FF02::9.</p>'],
  ['The four RIP timers','<div class="tw"><table><tr><th>Timer</th><th>Default</th><th>What happens</th></tr><tr><td>Update</td><td>30 s</td><td>Full routing table is sent to neighbors.</td></tr><tr><td>Invalid</td><td>180 s</td><td>No update received → metric set to 16 (unreachable).</td></tr><tr><td>Holddown</td><td>180 s</td><td>Route stays at 16 and is not replaced by a possibly worse update.</td></tr><tr><td>Flush</td><td>240 s</td><td>Route is removed from the table (after invalid + holddown).</td></tr></table></div><p class="muted">This is why RIP is slow: a failure can take minutes to fully converge.</p>'],
  ['Loop prevention: distance-vector safeguards','<ul><li><b>Maximum hop count:</b> 15 hops is the limit; 16 means unreachable. This caps the size of a RIP network.</li><li><b>Split horizon:</b> do not advertise a route back out the interface it was learned from.</li><li><b>Poison reverse:</b> advertise it back with metric 16 (split horizon with poisoned reverse) so the neighbor knows it is unreachable that way.</li><li><b>Holddown timer:</b> ignore a route with a worse metric for 180 s after it goes invalid, giving bad news time to spread.</li><li><b>Triggered updates:</b> send a change immediately instead of waiting 30 s (still subject to timers for removal).</li></ul>'],
  ['Auto-summary and discontiguous networks','RIPv2 summarizes routes to their classful boundary when crossing a major network boundary unless you configure <code>no auto-summary</code>. Suppose a company uses 10.1.0.0/24 on one site and 10.2.0.0/24 on another, connected by 192.168.x.x WAN links. With auto-summary, both sites advertise 10.0.0.0/8 and routers cannot tell them apart. Disable auto-summary on every router so the real /24 masks travel in the updates.'],
  ['RIP verification and troubleshooting','<ul><li><code>show ip protocols</code> — timers, networks, passive interfaces, neighbors, AD 120.</li><li><code>show ip route</code> — look for <b>R</b> routes with [120/hop].</li><li><code>show ip rip database</code> — all RIP-known routes, even ones not installed.</li><li><code>debug ip rip</code> — watch updates fly; disable with <code>undebug all</code>.</li><li><b>Common issues:</b> version mismatch, missing <code>no auto-summary</code>, a network statement that does not match the interface, a transit link made passive, UDP 520 blocked by an ACL, or authentication mismatch.</li></ul>']
 ]});

/* ---------- EIGRP ---------- */
Object.assign(M.eigrp,{
 syn:['eigrpr','eigrpnet','noauto','passive','eigrpvar','eigrpdefault','seigrpnei','seigrptop','showprotocols'],
 deep:[
  ['DUAL vocabulary you must know','<ul><li><b>Successor:</b> the best route to a destination; it is installed in the routing table.</li><li><b>Feasible Distance (FD):</b> this router’s total metric to the destination through the successor.</li><li><b>Reported Distance (RD) / Advertised Distance:</b> the neighbor’s metric to the destination.</li><li><b>Feasibility Condition (FC):</b> a neighbor’s route is loop-free if <code>RD &lt; FD</code> (strictly less).</li><li><b>Feasible Successor:</b> a backup route that passes the FC and is kept in the topology table ready to take over instantly.</li><li><b>Passive (P):</b> route is stable, no DUAL computation running. <b>Active (A):</b> route lost its successor and DUAL is querying neighbors; stuck in Active (SIA) means queries were not answered.</li></ul>'],
  ['How EIGRP calculates the classic metric','Default K-values are K1 = 1 (bandwidth), K2 = 0 (load), K3 = 1 (delay), K4 = 0, K5 = 0. The classic 32-bit metric is:<br><code>Metric = 256 × (10,000,000 ÷ minimum bandwidth in kbps + sum of delays in microseconds ÷ 10)</code><br>The <b>slowest link</b> in the path sets the bandwidth value; every link’s delay is added. That is why EIGRP prefers a path that may have more hops but much more bandwidth and lower delay than RIP would choose. Modern IOS “wide metrics” use 64-bit math and include throughput, but the default K-values still ignore load and reliability.'],
  ['Packets, multicast and timers','EIGRP uses IP protocol <b>88</b> (not TCP or UDP) and Reliable Transport Protocol (RTP) for guaranteed delivery of updates, queries and replies. Hellos are multicast to <b>224.0.0.10</b>. Classic timers: hello <b>5 s</b>, hold <b>15 s</b> on LAN and point-to-point links; hello 60 s, hold 180 s on classic NBMA (Frame Relay). EIGRP sends a full update when a neighbor first appears, then <b>partial, bounded</b> updates only when something changes.'],
  ['Neighbor requirements and the network command','Two routers become EIGRP neighbors only if they agree on AS number, authentication, K-values and are on a common subnet with both interfaces up. <code>network</code> statements do two jobs: they enable EIGRP on matching interfaces and advertise those connected networks. The argument is normally classful (10.0.0.0 enables every interface in 10.0.0.0/8) but EIGRP also accepts an optional wildcard for precision. Modern IOS disables auto-summary by default; older IOS defaults to on, so <code>no auto-summary</code> is still worth knowing for exams and for discontiguous networks.'],
  ['Tuning: passive interfaces, variance and stub','<ul><li><code>passive-interface fa0/0</code> stops hellos on the LAN while still advertising the LAN network.</li><li><code>variance 2</code> allows unequal-cost load balancing: a feasible successor is installed if its metric is ≤ FD × variance. It must still pass RD &lt; FD.</li><li><code>maximum-paths 4</code> sets how many equal-cost paths can be installed.</li><li><code>eigrp stub</code> on a branch router stops it from being used as a transit path and limits query scope — a real-world scaling best practice.</li></ul>'],
  ['EIGRP troubleshooting order','<ol><li><code>show ip eigrp neighbors</code> — empty? Check AS, network statements, interface status, authentication and K-values.</li><li><code>show ip eigrp topology</code> — is the route P? Does it have a successor? Is there a feasible successor?</li><li><code>show ip protocols</code> — confirm AS 500, networks, passive interfaces, AD 90/170.</li><li>Auto-summary on discontiguous subnets, MTU mismatch, or multicast blocked by an ACL can also stop adjacencies. <code>debug eigrp packets</code> shows what is being sent/received.</li></ol>']
 ]});

/* ---------- OSPF ---------- */
Object.assign(M.ospf,{
 syn:['ospfr','ospfrid','ospfnet','ospfcost','ospfpassive','ospfdefault','sospfnei','sospfdb','sospfint','showprotocols'],
 deep:[
  ['How link-state routing actually works','<ol><li><b>Hello:</b> routers discover each other and check matching parameters.</li><li><b>Database exchange:</b> neighbors describe their LSDB with Database Description (DD) packets, request missing LSAs (LSR), receive them (LSU) and acknowledge them (LSAck).</li><li><b>SPF:</b> each router runs Dijkstra’s shortest-path-first algorithm on its identical LSDB and builds a shortest-path tree rooted at itself.</li><li><b>Routing table:</b> best paths are installed. Because every router has the full map, OSPF is loop-free within an area and converges quickly after a change.</li></ol>'],
  ['OSPF neighbor states and where it gets stuck','<div class="tw"><table class="wrap"><tr><th>State</th><th>Meaning</th><th>If stuck here…</th></tr><tr><td>Down</td><td>No hellos received.</td><td>Cable/interface down, wrong area, wrong subnet, passive interface, ACL blocking 224.0.0.5.</td></tr><tr><td>Init</td><td>Hello seen, but my Router ID not in it.</td><td>One-way communication: ACL, multicast issue, wrong mask or network type.</td></tr><tr><td>2-Way</td><td>Bidirectional hello. DR/BDR election happens here.</td><td>Normal between two DROthers. Stuck between routers that should be adjacent → priority/DR issue.</td></tr><tr><td>ExStart</td><td>Negotiating master/slave for DD exchange.</td><td>Usually an MTU mismatch between the two interfaces.</td></tr><tr><td>Exchange</td><td>Swapping DD packets.</td><td>MTU mismatch, duplicate Router ID, corrupted packets.</td></tr><tr><td>Loading</td><td>Requesting missing LSAs.</td><td>MTU mismatch, filtering, flapping adjacency.</td></tr><tr><td>Full</td><td>LSDBs are synchronized — adjacency complete.</td><td>The goal.</td></tr></table></div>'],
  ['Hellos, timers and DR/BDR election','On broadcast and point-to-point links: hello <b>10 s</b>, dead <b>40 s</b>, multicast <b>224.0.0.5</b> (all OSPF routers). On NBMA: hello 30 s, dead 120 s. On broadcast multi-access segments (like Ethernet with several routers), a <b>DR</b> (Designated Router) and <b>BDR</b> are elected to reduce adjacencies and LSA flooding. Election: highest interface <b>priority</b> wins (default 1); tie-break by highest <b>Router ID</b>. Priority 0 can never be DR/BDR. The election is not preemptive: a new higher-priority router does not take over until the current DR fails. DROthers send updates to 224.0.0.6 (DR/BDR) and stay in 2-Way with each other.'],
  ['Cost, reference bandwidth and Router ID','<code>Cost = reference bandwidth ÷ interface bandwidth</code>, minimum 1. Default reference is 100 Mbps (10^8 bps), so 100 Mbps FastEthernet = 1, 10 Mbps Ethernet = 10, and a default 1544 kbps serial link = 64. Gigabit also gives 1 with the default reference — a problem on modern networks. Fix it with <code>auto-cost reference-bandwidth 1000</code> (or 10000) on every router, or set <code>ip ospf cost</code> manually. Router ID selection: manual <code>router-id</code> first, then highest IP on an up loopback, then highest IP on an up physical interface.'],
  ['LSA types and areas','<div class="tw"><table class="wrap"><tr><th>LSA</th><th>Name</th><th>Who sends it / what it describes</th></tr><tr><td>Type 1</td><td>Router LSA</td><td>Every router, per area: its links and their states/costs.</td></tr><tr><td>Type 2</td><td>Network LSA</td><td>The DR on a broadcast segment: the segment and attached routers.</td></tr><tr><td>Type 3</td><td>Summary LSA</td><td>ABRs: networks in other areas (inter-area routes, O IA).</td></tr><tr><td>Type 4</td><td>ASBR Summary LSA</td><td>ABRs: where to find an ASBR.</td></tr><tr><td>Type 5</td><td>AS External LSA</td><td>ASBRs: routes redistributed from outside OSPF (O E1/E2).</td></tr><tr><td>Type 7</td><td>NSSA External LSA</td><td>External routes inside a not-so-stubby area (O N1/N2).</td></tr></table></div><p class="muted">Area 0 is the backbone. Other areas must connect to it (directly or by virtual link). An <b>ABR</b> has interfaces in multiple areas; an <b>ASBR</b> redistributes external routes into OSPF.</p>'],
  ['Route codes in show ip route','<ul><li><code>O</code> — intra-area route: destination is in the same area as the outgoing interface.</li><li><code>O IA</code> — inter-area route: learned from another area through an ABR (for example Area 1 network seen from Area 0).</li><li><code>O E1</code> — external Type 1: metric = external metric + internal cost to the ASBR.</li><li><code>O E2</code> — external Type 2 (default): metric = external metric only; internal cost used only to break ties.</li><li><code>O N1 / O N2</code> — same idea for NSSA Type 7 LSAs.</li></ul>'],
  ['OSPF neighbor troubleshooting checklist','<ul><li><b>Area mismatch</b> → stuck in Init/Down. Both ends of a link must be in the same area.</li><li><b>Wildcard too narrow or typed as a subnet mask</b> → interface never joins OSPF; check <code>show ip ospf interface brief</code>.</li><li><b>Passive interface on a transit link</b> → no hellos, no neighbor.</li><li><b>MTU mismatch</b> → stuck in ExStart/Exchange. OSPF DD packets must fit both interfaces; Cisco routers do not use IP fragmentation for OSPF packets.</li><li><b>Duplicate Router IDs</b> → unstable adjacency; set unique manual IDs.</li><li><b>Hello/dead or network type mismatch</b> → no adjacency. Timers should match.</li><li><b>ACL blocking 224.0.0.5 / 224.0.0.6 or IP protocol 89</b> → neighbors never form.</li><li><b>Non-backbone area not connected to Area 0</b> → inter-area routes missing; need a virtual link or redesign.</li></ul>']
 ]});

/* ---------- DEFAULT ---------- */
Object.assign(M.default,{
 syn:['defroute','defgateway','defverify','ospfdefault','ripdefault'],
 deep:[
  ['Default route flavors','<ul><li><b>Static default:</b> <code>ip route 0.0.0.0 0.0.0.0 10.0.0.2</code> — shown as <code>S*</code>; sets Gateway of last resort.</li><li><b>RIP:</b> <code>default-information originate</code> under router rip — advertises 0.0.0.0/0 if the router has a default route.</li><li><b>OSPF:</b> <code>default-information originate [always]</code> — injects an external default (Type 5/7); without <code>always</code>, a local default route must exist.</li><li><b>EIGRP:</b> no default-information originate; use <code>redistribute static</code> after creating a static default, or the older <code>ip default-network</code>.</li><li><b>Layer 2 switch:</b> <code>ip default-gateway 192.168.1.1</code> — management traffic only, because a switch does not route between VLANs by default.</li></ul>'],
  ['Longest-prefix match worked examples','Assume the table has <code>0.0.0.0/0</code>, <code>10.0.0.0/8</code> (RIP), <code>10.1.1.0/24</code> (OSPF) and <code>10.1.1.128/25</code> (static):<div class="tw"><table><tr><th>Destination</th><th>Chosen route</th><th>Why</th></tr><tr><td>8.8.8.8</td><td>0.0.0.0/0</td><td>Only the default matches.</td></tr><tr><td>10.5.5.5</td><td>10.0.0.0/8 (RIP)</td><td>/8 is more specific than /0.</td></tr><tr><td>10.1.1.5</td><td>10.1.1.0/24 (OSPF)</td><td>/24 beats /8 even though OSPF AD 110 is worse than RIP 120? AD only matters at equal prefix length — /24 is the only /24 for .5.</td></tr><tr><td>10.1.1.200</td><td>10.1.1.128/25 (static)</td><td>/25 is longer than /24.</td></tr></table></div>'],
  ['Floating default routes and dual ISPs','A single default route has no failure detection. Two common fixes:<ul><li><b>Floating static default:</b> primary <code>ip route 0.0.0.0 0.0.0.0 10.0.0.2</code> (AD 1), backup <code>ip route 0.0.0.0 0.0.0.0 10.0.0.6 5</code>. The backup is used only if the primary leaves the table.</li><li><b>Two defaults with different AD:</b> add IP SLA with object tracking to withdraw the primary when the ISP stops answering. Static routes alone only notice a down interface, not a broken upstream link.</li></ul>'],
  ['Default-route loops and blackholes','A default route tells the router “if you do not know, send it here.” Problems appear when:<ul><li><b>Two routers point their defaults at each other</b> (R1 → R2 and R2 → R1). A packet for an unknown network loops until TTL expires.</li><li><b>The ISP router has no route back</b> to your private LAN and you are not using NAT, so replies never arrive.</li><li><b>Too broad a summary/default</b> sends traffic for networks that live elsewhere into a black hole. Use a more specific route or a discard route as appropriate.</li><li><b>Originating a default without a real path:</b> OSPF <code>default-information originate</code> without a local default and without <code>always</code> advertises nothing.</li></ul>']
 ]});

/* ---------- more verification & troubleshooting output ---------- */
Object.assign(M.basics,{cli2:[
 ['Interface status: read Status and Protocol first',
`R1# show ip interface brief
Interface                  IP-Address      OK? Method Status                Protocol
FastEthernet0/0            10.0.0.1        YES manual up                    up
FastEthernet0/1            192.168.1.1     YES manual up                    up
Serial0/0/0                unassigned      YES unset  administratively down down
Loopback0                  1.1.1.1         YES manual up                    up`,
 '<b>administratively down / down</b> means the port is in <code>shutdown</code> state — run <code>no shutdown</code>. <b>down / down</b> points to Layer 1/2 (no cable, wrong interface, line protocol). <b>up / down</b> on serial often means clock rate, encapsulation or keepalives. <b>unassigned</b> means no IP yet.'],
 ['A full routing table with every code in one screen',
`R1# show ip route
Codes: L - local, C - connected, S - static, R - RIP, M - mobile
       D - EIGRP, EX - EIGRP external, O - OSPF, IA - OSPF inter area
       N1 - OSPF NSSA external type 1, N2 - OSPF NSSA external type 2
       E1 - OSPF external type 1, E2 - OSPF external type 2
       * - candidate default, U - per-user static route, o - ODR
       P - periodic downloaded static route

Gateway of last resort is 192.168.1.2 to network 0.0.0.0

     10.0.0.0/8 is variably subnetted, 2 subnets, 2 masks
C       10.0.0.0/8 is directly connected, FastEthernet0/0
L       10.0.0.1/32 is directly connected, FastEthernet0/0
S*   0.0.0.0/0 [1/0] via 192.168.1.2
R    20.0.0.0/8 [120/1] via 192.168.1.2, 00:00:12, FastEthernet0/1
O    30.0.0.0/24 [110/65] via 192.168.1.2, 00:04:21, FastEthernet0/1
O IA 150.150.150.0/24 [110/65] via 192.168.1.2, 00:04:21, FastEthernet0/1
C    192.168.1.0/24 is variably subnetted, 2 subnets, 2 masks
C       192.168.1.0/24 is directly connected, FastEthernet0/1
L       192.168.1.1/32 is directly connected, FastEthernet0/1`,
 '<code>L</code> is the router’s own interface address (/32 local route). <code>[AD/metric]</code> appears on learned routes; directly connected routes have no brackets. The <code>*</code> marks the candidate default (Gateway of last resort).'],
 ['Saving to NVRAM and checking the saved copy',
`R1# copy running-config startup-config
Destination filename [startup-config]?
Building configuration...
[OK]
R1# show startup-config
Using 1180 out of 524288 bytes
!
hostname R1
!
interface FastEthernet0/0
 ip address 10.0.0.1 255.0.0.0
!
end`,
 'The active configuration lives in RAM (<code>show running-config</code>). A reload wipes anything that was not copied to NVRAM (<code>show startup-config</code>).']
]});
Object.assign(M.static,{cli2:[
 ['Static route in the table and in the configuration',
`R1# show ip route
Gateway of last resort is not set

C    10.0.0.0/8 is directly connected, FastEthernet0/0
S    20.0.0.0/8 [1/0] via 192.168.1.2
C    192.168.1.0/24 is directly connected, FastEthernet0/1

R1# show running-config | include ip route
ip route 20.0.0.0 255.0.0.0 192.168.1.2`,
 'A wildcard <code>| include</code> filters long output — one of the most useful IOS shortcuts. A floating static whose AD is worse than an active route for the same prefix does <b>not</b> appear in <code>show ip route</code>, but it is still in the configuration.'],
 ['A failed ping and an unreachable next hop',
`R1# ping 20.0.0.2
Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 20.0.0.2, timeout is 2 seconds:
.....
Success rate is 0 percent (0/5)

R1(config)# ip route 20.0.0.0 255.0.255.0 172.16.1.1
%Note: route configured, but 172.16.1.1 is not reachable through an up connected interface yet.
R1# show ip route
Gateway of last resort is not set
C    10.0.0.0/8 is directly connected, FastEthernet0/0
C    192.168.1.0/24 is directly connected, FastEthernet0/1`,
 'The next hop must sit on a subnet reachable through an up, addressed interface. Check the mask you typed too: 255.0.255.0 is not 255.0.0.0.']
]});
Object.assign(M.rip,{cli2:[
 ['show ip protocols for RIP',
`R1# show ip protocols
Routing Protocol is "rip"
  Sending updates every 30 seconds, next due in 8 seconds
  Invalid after 180 seconds, hold down 180, flushed after 240
  Outgoing update filter list for all interfaces is not set
  Incoming update filter list for all interfaces is not set
  Redistributing: rip
  Default version control: send version 2, receive version 2
  Interface             Send  Recv  Triggered RIP  Key-chain
  FastEthernet0/0       2     2
  FastEthernet0/1       2     2
  Automatic network summarization is not in effect
  Maximum path: 4
  Routing for Networks:
    10.0.0.0
    192.168.1.0
  Passive Interface(s):
    FastEthernet0/0
  Routing Information Sources:
    Gateway         Distance      Last Update
    192.168.1.2          120      00:00:12
  Distance: 120 (default is 120)`,
 'This one command proves the version, timers, advertised networks, passive interfaces, neighbors, auto-summary state and administrative distance.'],
 ['RIP routes and debug output',
`R1# show ip route rip
R    20.0.0.0/8 [120/1] via 192.168.1.2, 00:00:12, FastEthernet0/1
R    150.150.150.0/24 [120/1] via 192.168.1.2, 00:00:12, FastEthernet0/1

R1# debug ip rip
RIP protocol debugging is on
RIP: sending v2 update to 224.0.0.9 via FastEthernet0/1 (192.168.1.1)
RIP: build update entries
      10.0.0.0/8 via 0.0.0.0, metric 1, tag 0
RIP: received v2 update from 192.168.1.2 on FastEthernet0/1
      20.0.0.0/8 via 0.0.0.0 in 1 hops
      150.150.150.0/24 via 0.0.0.0 in 1 hops
R1# undebug all
All possible debugging has been turned off`,
 'In <code>show ip route rip</code> the number after <code>[120/</code> is the hop count. In <code>debug ip rip</code>, multicasts go to 224.0.0.9 and each update carries the real /24 and /8 masks because auto-summary is off. Always finish with <code>undebug all</code>.']
]});
Object.assign(M.eigrp,{cli2:[
 ['EIGRP neighbors and topology on R1',
`R1# show ip eigrp neighbors
IP-EIGRP neighbors for process 500
H   Address         Interface       Hold Uptime    SRTT   RTO   Q  Seq
                                   (sec)          (ms)        Cnt Num
0   192.168.1.2     Fa0/1             13 00:12:40    40  1000   0  8

R1# show ip eigrp topology
IP-EIGRP Topology Table for AS(500)/ID(10.0.0.1)

Codes: P - Passive, A - Active, U - Update, Q - Query, R - Reply,
       r - reply Status, s - sia Status

P 10.0.0.0/8, 1 successors, FD is 28160
        via Connected, FastEthernet0/0
P 20.0.0.0/8, 1 successors, FD is 30720
        via 192.168.1.2 (30720/28160), FastEthernet0/1
P 150.150.150.0/24, 1 successors, FD is 30720
        via 192.168.1.2 (30720/28160), FastEthernet0/1
P 192.168.1.0/24, 1 successors, FD is 28160
        via Connected, FastEthernet0/1`,
 'In the topology entry <code>(30720/28160)</code> the first number is the feasible distance (this router’s metric) and the second is the reported distance (the neighbor’s metric). <b>P</b> means passive and stable.'],
 ['EIGRP interfaces, traffic and the routing table',
`R1# show ip eigrp interfaces
IP-EIGRP interfaces for process 500

                        Xmit Queue   Mean   Pacing Time   Multicast    Pending
Interface        Peers  Un/Reliable  SRTT   Un/Reliable   Flow Timer   Routes
Fa0/0             0        0/0         0       0/10          0            0
Fa0/1             1        0/0        40       0/10         50            0

R1# show ip route eigrp
D    20.0.0.0/8 [90/30720] via 192.168.1.2, 00:02:31, FastEthernet0/1
D    150.150.150.0/24 [90/30720] via 192.168.1.2, 00:02:31, FastEthernet0/1

R1# show ip eigrp traffic
IP-EIGRP Traffic Statistics for AS 500/ID(10.0.0.1)
  Hellos sent/received: 132/131
  Updates sent/received: 5/6
  Queries sent/received: 0/0
  Replies sent/received: 0/0`,
 '<code>Fa0/0</code> has zero peers because it is passive. The <code>[90/30720]</code> in <code>show ip route eigrp</code> is AD 90 and the EIGRP composite metric (bandwidth + delay), not a hop count.']
]});
Object.assign(M.ospf,{cli2:[
 ['OSPF neighbors and interfaces on R1',
`R1# show ip ospf neighbor
Neighbor ID     Pri   State           Dead Time   Address         Interface
2.2.2.2           1   FULL/DR         00:00:36    192.168.1.2     FastEthernet0/1

R1# show ip ospf interface brief
Interface    PID   Area            IP Address/Mask    Cost  State Nbrs F/C
Fa0/0        100   0               10.0.0.1/8         1     DR    0/0
Fa0/1        100   0               192.168.1.1/24     1     BDR   1/1`,
 '<b>FULL</b> means the link-state databases are synchronized. On Ethernet the second part is the DR/BDR role: R2 (2.2.2.2) is DR, R1 is BDR. <code>Fa0/0</code> shows zero neighbors because it is passive.'],
 ['OSPF link-state database on the ABR (R2)',
`R2# show ip ospf database

            OSPF Router with ID (2.2.2.2) (Process ID 100)

                Router Link States (Area 0)

Link ID         ADV Router      Age         Seq#       Checksum Link count
1.1.1.1         1.1.1.1         33          0x80000004 0x00dcaa 2
2.2.2.2         2.2.2.2         44          0x80000005 0x00dccf 3
3.3.3.3         3.3.3.3         27          0x80000003 0x00dc9c 1

                Summary Net Link States (Area 0)

Link ID         ADV Router      Age         Seq#       Checksum
150.150.150.0   2.2.2.2         58          0x80000002 0x00bd30

                Router Link States (Area 1)

Link ID         ADV Router      Age         Seq#       Checksum Link count
2.2.2.2         2.2.2.2         33          0x80000004 0x00dcaa 3
3.3.3.3         3.3.3.3         44          0x80000005 0x00dccf 1

                Summary Net Link States (Area 1)

Link ID         ADV Router      Age         Seq#       Checksum
10.0.0.0        2.2.2.2         58          0x80000002 0x00bd30
20.0.0.0        2.2.2.2         65          0x80000002 0x00bd33
192.168.1.0     2.2.2.2         72          0x80000002 0x00bd36`,
 'Router LSAs (Type 1) stay inside their area. The ABR (2.2.2.2) generates Summary LSAs (Type 3) to tell Area 0 about Area 1’s network and Area 1 about Area 0’s networks.'],
 ['R1 routing table: O versus O IA',
`R1# show ip route ospf
O    20.0.0.0/8 [110/1] via 192.168.1.2, 00:04:21, FastEthernet0/1
O IA 150.150.150.0/24 [110/1] via 192.168.1.2, 00:04:21, FastEthernet0/1

R2# show ip route ospf
O IA 10.0.0.0/8 [110/1] via 192.168.1.1, 00:04:21, FastEthernet0/1
O    150.150.150.0/24 [110/1] via 150.150.150.2, 00:04:21, Serial0/0/0`,
 '<b>O</b> is intra-area (same area as the outgoing interface); <b>O IA</b> is inter-area, learned through an ABR from a different area. R2 sees 150.150.150.0/24 as plain O because its Serial0/0/0 interface is in Area 1.']
]});
Object.assign(M.default,{cli2:[
 ['Default route and gateway of last resort',
`R1# show ip route
Codes: L - local, C - connected, S - static, R - RIP
       ...
Gateway of last resort is 10.0.0.2 to network 0.0.0.0

     10.0.0.0/24 is variably subnetted, 2 subnets, 2 masks
C       10.0.0.0/24 is directly connected, GigabitEthernet0/1
L       10.0.0.1/32 is directly connected, GigabitEthernet0/1
     192.168.0.0/24 is variably subnetted, 2 subnets, 2 masks
C       192.168.0.0/24 is directly connected, GigabitEthernet0/0
L       192.168.0.1/32 is directly connected, GigabitEthernet0/0
S*   0.0.0.0/0 [1/0] via 10.0.0.2`,
 '<code>S*</code> is a static candidate default. The line above the routes spells out what the router does with unknown destinations. Without it, <code>show ip route</code> says “Gateway of last resort is not set”.'],
 ['Traceroute through a default route',
`R1# traceroute 203.0.113.10
Type escape sequence to abort.
Tracing the route to 203.0.113.10

  1 10.0.0.2 1 msec 1 msec 1 msec
  2 203.0.113.10 2 msec 2 msec 2 msec

R1# ping 203.0.113.10
Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 203.0.113.10, timeout is 2 seconds:
!!!!!
Success rate is 100 percent (5/5), round-trip min/avg/max = 1/2/4 ms`,
 'The first hop is the default-route next hop (R3 at 10.0.0.2). A ping can succeed while the far side has no return route only in one-direction tests; real traffic needs R3 to know 192.168.0.0/24 via 10.0.0.1.']
]});
/* ---------- extra configuration puzzles ---------- */
PZ.eigrp2=['EIGRP (Router2)','AS 500, advertise all three connected networks (20.0.0.0, 192.168.1.0, 150.150.150.0).',['config t','router eigrp 500','network 20.0.0.0','network 192.168.1.0','network 150.150.150.0','exit'],['network 150.150.150.0 255.255.255.0 area 0']];
PZ.float=['Floating static backup (R1)','Add a backup route to 20.0.0.0/8 via 192.168.1.3 with AD 115 so it only appears if OSPF loses the route.',['config t','ip route 20.0.0.0 255.0.0.0 192.168.1.3 115','exit'],['ip route 20.0.0.0 255.255.255.0 192.168.1.3 115']];
PZ.passive=['Passive interface (R1)','Stop RIP hellos from leaving LAN interface FastEthernet 0/0 while still advertising 10.0.0.0.',['config t','router rip','passive-interface fastethernet 0/0','exit'],['passive-interface fastethernet 0/1']];
PZ.v2=['RIPv2 with no auto-summary (R2)','Use RIPv2 and prevent classful summarization on Router2; advertise its three networks.',['config t','router rip','version 2','no auto-summary','network 20.0.0.0','network 192.168.1.0','network 150.150.150.0','exit'],['network 192.168.1.0 255.255.255.0']];
PZ.ospfdef=['OSPF default route (R1)','R1 already has a static default route. Tell OSPF to advertise it to neighbors.',['config t','router ospf 100','default-information originate','exit'],['default-information originate always']];
Object.values(PZ).forEach(p=>{if(!p[2].includes('copy run start'))p[2].push('copy run start')});

/* ---------- expanded quiz ---------- */
Q.push(
 ['A packet matches both 10.1.0.0/16 (RIP) and 10.1.1.0/24 (OSPF). Which route is used?',['The OSPF /24 route','The RIP /16 route','Both, load-balanced'],0,'Longest prefix match is checked before administrative distance, so the more specific /24 wins.'],
 ['Which route source has administrative distance 110?',['RIP','EIGRP internal','OSPF','Static'],2,'OSPF is AD 110. RIP is 120, EIGRP internal 90, static 1.'],
 ['What wildcard mask matches the network 172.16.1.0 255.255.255.0 for OSPF?',['0.0.0.255','255.255.255.0','0.0.255.255','255.255.255.255'],0,'The wildcard is the inverse of 255.255.255.0, which is 0.0.0.255.'],
 ['Which RIP timer removes a route that has not been refreshed for 240 seconds?',['Invalid','Holddown','Flush','Update'],2,'Update 30 s, invalid 180 s, holddown 180 s, flush 240 s.'],
 ['What does EIGRP call a loop-free backup route that passes RD < FD?',['Successor','Feasible successor','Active route','Summary route'],1,'The feasible successor is kept in the topology table and can take over immediately.'],
 ['Two OSPF routers on a point-to-point link are stuck in ExStart. What is the most likely cause?',['Area mismatch','MTU mismatch','Wrong process ID','Passive interface'],1,'ExStart/Exchange problems are classically caused by mismatched MTU (OSPF DD packets are not fragmented).'],
 ['Which OSPF LSA type is generated by an ABR to advertise networks in other areas?',['Type 1','Type 2','Type 3','Type 5'],2,'Type 3 summary LSAs are sent by ABRs; they produce O IA routes.'],
 ['What is the purpose of the passive-interface command under a routing process?',['Disable the interface completely','Stop routing updates/hellos from being sent on that interface','Block user traffic on the interface','Remove the network from the routing table'],1,'The interface still advertises its connected network but no protocol packets are sent out it.'],
 ['Which command advertises a default route into OSPF even if the router has no default route itself?',['default-information originate always','redistribute static','ip default-gateway','network 0.0.0.0 0.0.0.0 area 0'],0,'Without always, OSPF only originates a default if one exists in the routing table.'],
 ['A static route to 20.0.0.0/8 via 192.168.1.2 has AD 1. You add another with AD 5 to 192.168.1.3. What happens?',['Both routes are load-balanced','The AD 5 route is installed only if the AD 1 route disappears','The AD 5 route replaces the AD 1 route','The router rejects the second route'],1,'That is a floating static route: the higher AD makes it a standby.'],
 ['Which command shows which networks a dynamic routing protocol is advertising and which interfaces are passive?',['show ip interface brief','show ip protocols','show running-config','show ip route'],1,'show ip protocols summarizes the routing processes, networks, timers, AD and passive interfaces.'],
 ['What maximum hop count can EIGRP support?',['15','100','255','Unlimited'],1,'EIGRP’s maximum hop count is 100 by default; RIP is 15 and OSPF has no hop-count limit.'],
 ['Which statement about RIPv2 is correct?',['It is classful and broadcasts updates','It sends updates to 224.0.0.9 and supports VLSM','It uses TCP port 520','It supports unlimited hops'],1,'RIPv2 is classless, multicasts to 224.0.0.9 and still has the 15-hop limit.']
);
