/* ============================================================
   IOS CLI SIMULATOR — part 1: addressing, state, routing engine
   ============================================================ */
const IPRE=/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/;
function isIp(s){const m=IPRE.exec(String(s||'').trim());return !!m&&m.slice(1).every(x=>{const n=+x;return n>=0&&n<=255&&(x==='0'||!x.startsWith('0'))})}
function ipInt(s){const p=String(s).trim().split('.').map(Number);return (((p[0]<<24)>>>0)+(p[1]<<16)+(p[2]<<8)+p[3])>>>0}
function intIp(n){n=n>>>0;return [(n>>>24)&255,(n>>>16)&255,(n>>>8)&255,n&255].join('.')}
function isMask(s){if(!isIp(s))return false;const inv=(~ipInt(s))>>>0;return (inv&(inv+1))===0}
function maskPlen(s){return 32-((((~ipInt(s))>>>0).toString(2).match(/1/g)||[]).length)}
function plenMask(p){return p<=0?0:(p>=32?0xFFFFFFFF:((0xFFFFFFFF<<(32-p))>>>0))}
function netIntOf(ip,plen){return (ipInt(ip)&plenMask(plen))>>>0}
function cidrOf(n,p){return intIp(n)+'/'+p}
function classOf(ip){const a=(ipInt(ip)>>>24);return a<128?{plen:8,label:'A'}:a<192?{plen:16,label:'B'}:{plen:24,label:'C'}}
function classNet(ip){return netIntOf(ip,classOf(ip).plen)}
function classCidr(ip){return cidrOf(classNet(ip),classOf(ip).plen)}
function classMatch(netCmd,ip){return netIntOf(ip,classOf(netCmd).plen)===classNet(netCmd)}
function shortIf(n){return String(n).replace('FastEthernet','Fa').replace('GigabitEthernet','Gi').replace('Serial','Se').replace('Loopback','Lo')}
function ifaceBw(n){const l=String(n).toLowerCase();if(l.startsWith('serial'))return 1544;if(l.startsWith('gigabit'))return 1000000;if(l.startsWith('fastethernet'))return 100000;if(l.startsWith('ethernet'))return 10000;if(l.startsWith('loopback'))return 100000000;return 100000}

function normalizeIfaceName(dev,input){
 const raw=String(input||'').toLowerCase().replace(/\s+/g,'').replace(/-/g,'');
 for(const name of Object.keys(dev.interfaces)){
  const low=name.toLowerCase(),num=low.replace(/^[a-z]+/,'');let pre=[];
  if(low.startsWith('fastethernet'))pre=['fastethernet','fa','f','fast','fasteth'];
  else if(low.startsWith('gigabitethernet'))pre=['gigabitethernet','gi','g','gig','gigeth'];
  else if(low.startsWith('serial'))pre=['serial','se','s','ser'];
  else if(low.startsWith('loopback'))pre=['loopback','lo'];
  else if(low.startsWith('vlan'))pre=['vlan','vl'];
  if(raw===low)return name;
  for(const p of pre)if(raw===p+num||raw===p)return name;
 }
 return null;
}
function ifaceList(dev){return Object.keys(dev.interfaces).map(shortIf).join(', ')}

function normIface(o){
 const it={ip:null,mask:null,plen:null,admin:false,desc:''};Object.assign(it,o||{});
 if(typeof it.ip==='string'&&it.ip.includes('/')){const [ip,p]=it.ip.split('/');it.ip=ip;it.plen=+p;it.mask=intIp(plenMask(it.plen))}
 if(it.ip&&it.plen==null&&it.mask){it.plen=maskPlen(it.mask)}
 if(it.plen!=null&&!it.mask){it.mask=intIp(plenMask(it.plen))}
 return it;
}
function baseDev(name,ifaces){
 const d={name,hostname:name,enableSecret:'',priv:false,ctx:{t:'exec'},interfaces:{},staticRoutes:[],saved:false,defaultGateway:null,
  rip:{on:false,version:1,networks:[],auto:true,passive:[],defaultOriginate:false},
  eigrp:{on:false,as:null,networks:[],auto:false,passive:[],variance:1,redistributeStatic:false},
  ospf:{on:false,pid:null,rid:null,networks:[],passive:[],defaultOriginate:false,always:false,refBw:100}};
 Object.entries(ifaces||{}).forEach(([n,o])=>{d.interfaces[n]=normIface(o)});
 return d;
}
function ifaceUp(it){return !!(it.admin&&it.ip&&it.plen!=null)}

/* ---------- topology: who is advertising what, and who is adjacent to whom ---------- */
function getTopology(states){
 const devices=Object.keys(states),ifaces=[],ripMap={},eigMap={},ospfMap={};
 for(const dn of devices){const d=states[dn];
  for(const iname of Object.keys(d.interfaces)){const it=d.interfaces[iname];if(!ifaceUp(it))continue;
   const n=netIntOf(it.ip,it.plen);const e={dev:dn,iface:iname,ip:it.ip,ipInt:ipInt(it.ip),plen:it.plen,netInt:n,prefix:cidrOf(n,it.plen)};
   ifaces.push(e);
   if(d.rip.on&&d.rip.networks.some(x=>classMatch(x,it.ip))){
    const adv=(d.rip.version===2&&!d.rip.auto)?e.prefix:classCidr(it.ip);
    ripMap[dn+'|'+iname]={adv};
   }
   if(d.eigrp.on&&d.eigrp.networks.some(x=>eigrpMatch(x,it.ip))){
    const adv=d.eigrp.auto?classCidr(it.ip):e.prefix;
    eigMap[dn+'|'+iname]={adv};
   }
   if(d.ospf.on){const m=d.ospf.networks.find(x=>ospfMatch(x,it.ip));
    if(m){const cost=Math.max(1,Math.round(d.ospf.refBw*1000/ifaceBw(iname)));ospfMap[dn+'|'+iname]={adv:e.prefix,area:m.area,cost}}
   }
  }
 }
 const ripAdj={},eigAdj={},ospfAdj={};
 const push=(adj,a,b,extra)=>{(adj[a.dev]||(adj[a.dev]=[])).push(Object.assign({to:b.dev,nh:b.ip,iface:a.iface,myIp:a.ip,peerIface:b.iface},extra||{}))};
 for(let i=0;i<ifaces.length;i++)for(let j=i+1;j<ifaces.length;j++){
  const a=ifaces[i],b=ifaces[j];if(a.dev===b.dev)continue;
  if(a.netInt!==b.netInt||a.plen!==b.plen)continue;
  const ka=a.dev+'|'+a.iface,kb=b.dev+'|'+b.iface;
  if(ripMap[ka]&&ripMap[kb]){push(ripAdj,a,b);push(ripAdj,b,a)}
  if(eigMap[ka]&&eigMap[kb]&&states[a.dev].eigrp.as===states[b.dev].eigrp.as){push(eigAdj,a,b);push(eigAdj,b,a)}
  if(ospfMap[ka]&&ospfMap[kb]&&ospfMap[ka].area===ospfMap[kb].area){push(ospfAdj,a,b,{area:ospfMap[ka].area,cost:ospfMap[ka].cost});push(ospfAdj,b,a,{area:ospfMap[kb].area,cost:ospfMap[kb].cost})}
 }
 return {devices,ifaces,ripMap,eigMap,ospfMap,ripAdj,eigAdj,ospfAdj};
}
function eigrpMatch(n,ip){
 if(n.wild){const w=ipInt(n.wild),mask=(~w)>>>0;return ((ipInt(ip)&mask)>>>0)===((ipInt(n.net)&mask)>>>0)}
 return classMatch(n.net,ip);
}
function ospfMatch(n,ip){const mask=(~ipInt(n.wild))>>>0;return ((ipInt(ip)&mask)>>>0)===((ipInt(n.net)&mask)>>>0)}
function routerIdOf(dev){
 if(dev.ospf&&dev.ospf.rid&&isIp(dev.ospf.rid))return dev.ospf.rid;
 let best='0.0.0.0',loop='0.0.0.0';
 for(const [n,it] of Object.entries(dev.interfaces)){if(!it.admin||!it.ip)continue;
  if(n.toLowerCase().startsWith('loopback')){if(ipInt(it.ip)>ipInt(loop))loop=it.ip}else if(ipInt(it.ip)>ipInt(best))best=it.ip}
 return loop!=='0.0.0.0'?loop:best;
}

/* ---------- distance-vector (RIP & EIGRP) and link-state (OSPF) calculations ---------- */
function runDV(states,topo,proto){
 const maps=proto==='rip'?topo.ripMap:topo.eigMap,adj=proto==='rip'?topo.ripAdj:topo.eigAdj,devs=topo.devices;
 const own={},dist={};devs.forEach(d=>{own[d]=new Set();dist[d]={}});
 for(const e of topo.ifaces){const m=maps[e.dev+'|'+e.iface];if(m)own[e.dev].add(m.adv)}
 for(const d of devs)for(const p of own[d])dist[d][p]={hops:0,nh:null,iface:null,via:null};
 const n=devs.length;
 for(let it=0;it<n;it++){let changed=false;
  for(const u of devs)for(const edge of (adj[u]||[]))for(const p of Object.keys(dist[edge.to])){
   const hops=dist[edge.to][p].hops+1;if(hops>15)continue;const cur=dist[u][p];
   if(!cur||hops<cur.hops){dist[u][p]={hops,nh:edge.nh,iface:edge.iface,via:edge.to};changed=true}
  }
  if(!changed)break;
 }
 return {dist,own};
}
function ospfCosts(states,topo,src){
 const D={};if(!states[src].ospf.on)return {D,adv:[]};
 const adj=topo.ospfAdj,seen={};D[src]={cost:0,first:null,prev:null};
 for(let it=0;it<topo.devices.length;it++){
  let u=null,uc=Infinity;
  for(const d of topo.devices)if(D[d]&&!seen[d]&&D[d].cost<uc){uc=D[d].cost;u=d}
  if(u==null)break;seen[u]=true;
  for(const e of (adj[u]||[])){const nd=D[u].cost+e.cost;
   if(!D[e.to]||nd<D[e.to].cost){D[e.to]={cost:nd,first:u===src?{nh:e.nh,iface:e.iface,area:e.area}:D[u].first,prev:u}}
  }
 }
 const adv=[];for(const k in topo.ospfMap){const e=topo.ifaces.find(x=>x.dev+'|'+x.iface===k);if(!e)continue;adv.push({dev:e.dev,prefix:e.prefix,area:topo.ospfMap[k].area})}
 return {D,adv};
}
function mkRoute(prefix,o){const [n,p]=prefix.split('/');return Object.assign({prefix,netInt:ipInt(n),plen:+p},o)}

function computeRoutes(states,devName){
 const topo=getTopology(states),dev=states[devName],own=topo.ifaces.filter(e=>e.dev===devName),best={};
 const consider=r=>{if(!r)return;const c=best[r.prefix];if(!c||r.ad<c.ad||(r.ad===c.ad&&r.metric<c.metric)||(r.ad===c.ad&&r.metric===c.metric&&c.code==='O IA'&&r.code==='O'))best[r.prefix]=r};
 own.forEach(e=>consider(mkRoute(e.prefix,{code:'C',ad:0,metric:0,iface:e.iface,nh:null,viaExit:false})));
 (dev.staticRoutes||[]).forEach(sr=>{
  let active=false,oif=sr.iface||null,nh=sr.nh||null;
  if(sr.iface){const it=dev.interfaces[sr.iface];if(it&&it.admin&&it.ip)active=true}
  else if(nh){const hit=own.find(e=>netIntOf(nh,e.plen)===e.netInt);if(hit){active=true;oif=hit.iface}}
  if(!active)return;
  consider(mkRoute(sr.prefix,{code:sr.prefix==='0.0.0.0/0'?'S*':'S',ad:sr.ad||1,metric:0,nh,iface:oif,viaExit:!!(sr.iface&&!nh)}));
 });
 if(dev.rip.on){const {dist}=runDV(states,topo,'rip');const dd=dist[devName]||{};
  for(const p in dd){const x=dd[p];if(x.hops>0&&x.hops<=15)consider(mkRoute(p,{code:'R',ad:120,metric:x.hops,nh:x.nh,iface:x.iface}))}}
 if(dev.eigrp.on){const {dist}=runDV(states,topo,'eigrp');const dd=dist[devName]||{};
  for(const p in dd){const x=dd[p];if(x.hops>0)consider(mkRoute(p,{code:'D',ad:90,metric:28160+2560*x.hops,nh:x.nh,iface:x.iface}))}}
 if(dev.ospf.on){const {D,adv}=ospfCosts(states,topo,devName);
  for(const a of adv){if(a.dev===devName||!D[a.dev]||D[a.dev].cost<=0)continue;const f=D[a.dev].first;
   consider(mkRoute(a.prefix,{code:f.area===a.area?'O':'O IA',ad:110,metric:D[a.dev].cost,nh:f.nh,iface:f.iface}))}}
 const routes=Object.values(best).sort((a,b)=>{const az=a.prefix==='0.0.0.0/0',bz=b.prefix==='0.0.0.0/0';if(az!==bz)return az?1:-1;return a.netInt-b.netInt||a.plen-b.plen});
 return {routes,best,topo};
}
function routeLookup(states,dev,ip){
 const {best}=computeRoutes(states,dev),n=ipInt(ip);let hit=null;
 for(const r of Object.values(best)){if(((n&plenMask(r.plen))>>>0)===r.netInt&&(!hit||r.plen>hit.plen))hit={route:r,plen:r.plen,prefix:r.prefix}}
 return hit;
}
function hasRoute(states,dev,prefix,code){const {best}=computeRoutes(states,dev);const r=best[prefix];return !!r&&(!code||r.code===code||(code==='S'&&r.code==='S*'))}

function drFor(states,topo,e){
 const group=topo.ifaces.filter(x=>x.netInt===e.netInt&&x.plen===e.plen&&topo.ospfMap[x.dev+'|'+x.iface]);
 const uniq=[];const seen={};
 group.forEach(x=>{if(!seen[x.dev]){seen[x.dev]=1;uniq.push({dev:x.dev,rid:routerIdOf(states[x.dev])})}});
 uniq.sort((a,b)=>ipInt(b.rid)-ipInt(a.rid));
 return {dr:uniq[0]?uniq[0].dev:null,bdr:uniq[1]?uniq[1].dev:null,count:uniq.length};
}
