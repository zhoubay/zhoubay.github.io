(function(){
'use strict';
const EN=document.documentElement.lang==='en';
const assets=new URL('.',document.currentScript.src);
const exhibits='Exhibits ',names=["Lobby","Calculators","Punched Cards","Analog Computers","Birth of the Computer","Early Computer Companies","Real-Time Computing","Mainframes","Memory & Storage","Software Theater","Supercomputers","Minicomputers","Digital Logic","AI & Robotics","Graphics, Music & Art","Input & Output","Computer Games","Personal Computers","Mobile Computing","Networking & the Web"];
if(EN){
 window.MuseumEnglish={};
 MuseumLayout.z.forEach((g,i)=>{if(g){g[0]=names[i];g[1]=exhibits+String(g[3]).padStart(4,'0')+' – '+String(g[4]).padStart(4,'0')}})
}
const $=id=>document.getElementById(id),canvas=$('world'),dlg=$('overlay'),L=MuseumLayout,R=MuseumRenderer(canvas),W=MuseumWorld(R,L);
const {sin,cos,min,max,hypot}=Math,clamp=(x,a,b)=>min(b,max(a,x)),pad=(n,d=2)=>String(n).padStart(d,'0');
const files=new Map(),active=new Set(),recent=new Set(),keys=new Set();
let cam=L.start.slice(),here=0,view=0,dir=[0,0],drag,joy,raf,prev,timer,hit,epoch=0,run=0;
function load(path){
 if(!files.has(path))files.set(path,new Promise((ok,fail)=>{
  const css=path.endsWith('.css'),el=document.createElement(css?'link':'script');
  const url=new URL(path,assets).href;
  if(css){el.rel='stylesheet';el.href=url}else el.src=url;
  const timeout=setTimeout(()=>el.onerror(),24000);
  el.onload=()=>{clearTimeout(timeout);ok()};el.onerror=()=>{clearTimeout(timeout);el.remove();files.delete(path);fail(Error(path))};
  document.head.append(el)
 }));
 return files.get(path)
}
const zone=async z=>{
 const path=pad(z)+'.js',meta=load('zones/'+path);
 if(EN)await Promise.all([meta,load('zones/en/'+path)]);else await meta;
 const data=MuseumParts[z];
 if(EN&&!data.english){
  const [panel,labels]=MuseumEnglish[z];
  data.r={...data.r,...panel};data.items.forEach((r,j)=>r[1]=labels[j]);data.english=true
 }
 return data
};
const section=n=>L.z.findIndex(g=>g&&n>=g[3]&&n<=g[4]);
function notice(s='',retry){
 const b=$('notice');clearTimeout(timer);b.textContent=s;
 if(retry){const k=document.createElement('button');k.textContent=(EN?"Retry":'重试');k.onclick=()=>{notice();retry()};b.append(k)}
 else if(s)timer=setTimeout(()=>notice(),3200)
}
function busy(){
 const wait=active.has(here);
 $('whereSmall').textContent=wait?(EN?"Loading exhibits…":'正在加载展品…'):(EN?"You are here":'当前位置');
 $('where').classList.toggle('loading',wait)
}
async function enter(z){
 recent.delete(z);recent.add(z);
 if(recent.size>4){
  const drop=[...recent].find(k=>k!==here);recent.delete(drop);W.remove(drop);paint()
 }
 if(active.has(z)||W.groups.get(z)?.objects.length)return;
 active.add(z);busy();
 try{
  const [data]=await Promise.all([zone(z),load('model.js').catch(()=>null)]);
  if(!recent.has(z))return;
  W.putZone(z,data);paint();
  if(!window.MuseumModel)throw Error('model');
  const batch=await MuseumModel.load(z);
  if(recent.has(z)){W.putObjects(z,batch);paint()}
 }catch(e){if(recent.has(z))notice(window.DecompressionStream?(EN?"The models could not load. You can still read the panels.":'展品加载中断，可先阅读展板。'):(EN?"Update your browser to display the 3D models.":'浏览器版本较旧，请更新后查看模型。'),()=>enter(z))}
 finally{active.delete(z);busy()}
}
function label(z){
 here=z;$('number').textContent=pad(z);$('whereName').textContent=z?L.z[z][0]:(EN?"Lobby":'序厅');
 $('intro').lastChild.textContent=z?(EN?"Gallery guide":'展区导读'):(EN?"Lobby guide":'序厅导读');busy()
}
function frame(){
 const a=innerWidth/innerHeight;
 cam[5]=view===0?(a<.94?max(.56,a*.94):max(1.29,a*.558)):
 view===1?max(.61,a*1.90)/hypot(L.z[here][7]-cam[0],L.z[here][8]-cam[1])*1.08:
 view===2?max(.39,min(1.40,a*.538)):clamp(a*.61,.51,1.45);
 if(view===1)cam[5]=max(cam[5],.62*L.z[here][10]/hypot(L.z[here][7]-cam[0],L.z[here][8]-cam[1]))
}
function go(z){
 close();notice();label(z);cam=z?L.z[z].slice(11):L.start.slice();view=z?1:0;
 frame();paint();if(z)enter(z)
}
async function focus(n){
 const z=section(n);if(z<1)return;
 close();notice();let ticket=epoch;
 try{
  const r=(await zone(z)).items.find(r=>r[0]===n);
  if(ticket!==epoch)return;
  const dx=r[13]-r[10],dy=r[14]-r[11],dz=r[15]-r[12];
  cam=[...r.slice(10,13),Math.atan2(dx,dy),Math.atan2(dz,hypot(dx,dy))];
  label(z);view=2;frame();enter(z);paint()
 }catch(e){notice((EN?"Unable to reach this display.":'没能到达展台。'),()=>focus(n))}
}
function stop(){
 dir=[0,0];keys.clear();drag=joy=null;prev=0;$('stick').firstChild.style.transform='';$('hover').textContent=''
}
function close(){
 ++epoch;++run;stop();window.MuseumUI?.clear();
 if(dlg.open)dlg.close();dlg.replaceChildren();paint()
}
async function open(type,value=here,tab='intro'){
 const t=++run;++epoch;stop();
 if(!dlg.open){dlg.innerHTML=(EN?"<div class=\"waiting\">Opening the guide…</div>":'<div class="waiting">打开导览中…</div>');dlg.showModal()}
 try{
  await Promise.all([load('ui.css'),load('ui.js')]);
  if(run===t&&dlg.open)MuseumUI.open({L,go,focus,zone,section,load,open,close,pad,here,translate},type,value,tab)
 }catch(e){if(t===run){close();notice((EN?"The guide could not load.":'导览加载中断。'),()=>open(type,value))}}
}
dlg.addEventListener('cancel',e=>{e.preventDefault();close()});
dlg.addEventListener('click',e=>{if(e.target===dlg){let r=dlg.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close()}});
function inspect(p){
 if(p?.n)open('item',p.n);
 else if(p?.zone)open('hall',p.zone);
 else if(p?.info)open('lobby',p.info);
 else if(!here)go(1);
 else open('list',here)
}
function advance(dt){
 const k=n=>+keys.has(n),u=dir[0]+k('d')-k('a'),v=dir[1]+k('w')-k('s');
 const turn=k('arrowright')-k('arrowleft'),tilt=k('arrowup')-k('arrowdown');
 const pitch=cam[4];
 cam[3]+=turn*dt*1.67;
 cam[4]=clamp(pitch+tilt*dt*1.08,-1.36,1.34);
 if(drag){drag.a+=turn*dt*1.67;drag.b+=cam[4]-pitch}
 if(!u&&!v)return !!turn||cam[4]!==pitch;
 if(view<3){view=3;frame()}
 const d=(k('shift')?5.3:2.72)*dt/max(1,hypot(u,v)),x=cam[0]+(u*cos(cam[3])+v*sin(cam[3]))*d,y=cam[1]+(v*cos(cam[3])-u*sin(cam[3]))*d;
 if(W.free(x,cam[1]))cam[0]=x;
 if(W.free(cam[0],y))cam[1]=y;
 cam[2]+=(1.6-cam[2])*min(1,dt*6);
 const near=W.nearby(cam[0],cam[1]);
 if(cam[1]<-32&&here)label(0);
 else if(near[0].d<3.9&&here!==near[0].i&&(!here||near[0].d+.42<near.find(n=>n.i===here).d)){
  const g=L.z[here];if(!here||near[0].d<1.2||hypot(cam[0]-g[11],cam[1]-g[12])>1.55)label(near[0].i)
 }
 for(const {d,i} of near.slice(0,2))if(d<6.5&&!recent.has(i))enter(i);
 return true
}
function paint(){if(!raf)raf=requestAnimationFrame(tick)}
function tick(now){
 raf=0;
 const moving=!dlg.open&&advance(min(.065,prev?(now-prev)/1000:.016));
 prev=moving?now:0;
 W.draw(cam,moving||!!drag);
 hit=W.pick(cam,R.camera.ray(0,0));
 if(hit?.zone&&!recent.has(hit.zone))enter(hit.zone);
 const name=hit?.n?(EN?"View ":'查看 ')+pad(hit.n,4):hit?.zone?(EN?"Read panel":'阅读展板'):hit?.info?(EN?"Read panel":'阅读序厅展板'):here?(EN?"Exhibits":'全部展品'):(EN?"Enter museum":'进入展馆');
 if($('next').firstChild.textContent!==name)$('next').firstChild.textContent=name;
 $('intro').lastChild.textContent=here?(hit?.zone?(EN?"Exhibits":'全部展品'):(EN?"Gallery guide":'展区导读')):(EN?"Lobby guide":'序厅导读');
 $('load')?.remove();if(moving)paint()
}
const pick=e=>W.pick(cam,R.camera.ray(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2));
canvas.onpointerdown=e=>{
 if(drag||e.button!==0)return;
 drag={id:e.pointerId,x:e.clientX,y:e.clientY,a:cam[3],b:cam[4]};
 canvas.setPointerCapture(e.pointerId);$('hover').textContent=''
};
canvas.onpointermove=e=>{
 if(!drag){
  if(e.pointerType==='mouse'){
   const p=pick(e);canvas.style.cursor=p?'pointer':'grab';
   $('hover').textContent=p?.n?pad(p.n,4)+' · '+p.r[1]:''
  }
  return
 }
 if(drag.id!==e.pointerId)return;
 const x=e.clientX-drag.x,y=e.clientY-drag.y;
 if(!drag.moved&&hypot(x,y)<5)return;
 drag.moved=true;
 // A finger steers the view. A mouse still grabs and drags the scene.
 const direction=e.pointerType==='touch'?1:-1;
 const scale=direction*2*Math.atan(cam[5])/innerWidth;
 cam[3]=drag.a+x*scale;
 cam[4]=clamp(drag.b-y*scale,-1.36,1.34);paint()
};
canvas.onpointerleave=()=>{$('hover').textContent=''};
canvas.onpointerup=e=>{
 if(drag?.id!==e.pointerId)return;
 const moved=drag.moved;drag=null;paint();if(moved)return;
 const p=pick(e);
 if(p)inspect(p);
 else if(!here&&cam[1]<-36&&Math.abs(e.clientX/innerWidth-.5)<.12&&Math.cos(cam[3])>.9&&Math.abs(e.clientY/innerHeight-.5)<.21)go(1)
};
canvas.onpointercancel=()=>{drag=null;paint()};
canvas.onwheel=e=>{if(e.ctrlKey)return;e.preventDefault();cam[5]=clamp(cam[5]*Math.exp(.001*e.deltaY),.18,1.65);paint()};
const joypad=$('stick');
joypad.onpointerdown=e=>{joy=e.pointerId;joypad.setPointerCapture(joy);joypad.onpointermove(e)};
joypad.onpointermove=e=>{
 if(e.pointerId!==joy)return;
 let b=joypad.getBoundingClientRect(),x=e.clientX-b.left-b.width/2,y=b.top+b.height/2-e.clientY,k=max(30,hypot(x,y));
 dir=[x/k,y/k];joypad.firstChild.style.transform='translate('+dir[0]*30+'px,'+-dir[1]*30+'px)';paint()
};
joypad.onpointerup=joypad.onpointercancel=e=>{if(joy===e.pointerId){joy=null;dir=[0,0];joypad.firstChild.style.transform='';paint()}};
$('intro').onclick=()=>here?open(hit?.zone?'list':'hall',hit?.zone||here):open('lobby',1);
$('next').onclick=()=>inspect(hit);$('brand').onclick=()=>go(0);
$('where').onclick=$('atlas').onclick=()=>open('map');$('find').onclick=()=>open('find');$('help').onclick=()=>open('help');
if(!document.fullscreenEnabled)$('fullscreen').hidden=true;
$('fullscreen').onclick=()=> (document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()).catch(()=>notice((EN?"Open this page in a new tab to use full screen.":'请在新标签页中打开全屏。')));
const keyName=e=>/^Key[WASD]$/.test(e.code)?e.code.slice(-1).toLowerCase():e.key.toLowerCase();
addEventListener('keydown',e=>{
 const k=keyName(e);if(e.altKey||e.metaKey||e.ctrlKey||dlg.open)return;
 if(['w','s','a','d','shift','arrowleft','arrowright','arrowup','arrowdown'].includes(k)){
  e.preventDefault();keys.add(k);$('hover').textContent='';paint()
 }else if(!e.repeat){
  if(k==='e')inspect(hit);if(k==='m')open('map');if(k==='f')open('find');if(k==='b')open('lobby',1);if(k==='t')open(here?'hall':'lobby',here||1);
  if(k==='?')open('help')
 }
});
addEventListener('keyup',e=>keys.delete(keyName(e)));
addEventListener('blur',()=>{stop();paint()});
addEventListener('resize',()=>{frame();paint()});
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();notice((EN?"The 3D view has paused.":'三维画面暂停。'),()=>location.reload())});
function link(){let n=Number(location.hash.slice(1));if(Number.isInteger(n)&&section(n)>0)open('item',n)}
// The link carries only a numeric pose and the current guide page. No storage is needed.
function translate(anchor,st){
 const args=new URLSearchParams({at:[here,view,...cam.map(x=>+x.toFixed(5))].join(',')});
 if(st){args.set('page',st.k);args.set('id',st.v||0);if(st.mode)args.set('mode',st.mode)}
 anchor.hash=args.toString()
}
$('language').addEventListener('click',e=>translate(e.currentTarget));
function resume(){
 const args=new URLSearchParams(location.hash.slice(1));
 if(!args.has('at'))return link();
 const [z,v,...p]=args.get('at').split(',').map(Number),k=args.get('page'),n=Number(args.get('id')),mode=args.get('mode');
 if(!Number.isInteger(z)||z<0||z>19||![0,1,2,3].includes(v)||(!z&&v===1)||p.length!==6||!p.every(Number.isFinite)||Math.abs(p[0])>44||Math.abs(p[1])>60||p[2]<0||p[2]>4.6||Math.abs(p[4])>1.4||p[5]<.12||p[5]>5||!W.free(...p))return;
 label(z);view=v;cam=p;paint();if(z)enter(z);
 if(v===3)for(const a of W.nearby(...p).slice(0,2))if(a.d<6.5&&a.i!==z)enter(a.i);
 if(['map','help','find'].includes(k))open(k);
 else if(Number.isInteger(n)){
  if(k==='item'&&section(n)>0)open(k,n,['demo','practice','motion'].includes(mode)?mode:'intro');
  if((k==='lobby'&&[1,2].includes(n))||(['hall','list'].includes(k)&&n>=1&&n<=19))open(k,n)
 }
 try{history.replaceState(null,'',location.pathname+location.search+(k==='item'?'#'+pad(n,4):''))}catch{}
}
addEventListener('hashchange',resume);frame();paint();resume();
})();
