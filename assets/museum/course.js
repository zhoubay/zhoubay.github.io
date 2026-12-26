/* Standalone tour lessons. One tiny catalog shard per eight objects, no external requests. */
(function(){
'use strict';
const base = new URL('lessons/',document.currentScript.src);
const english=/^en\b/i.test(document.documentElement?.lang||'');
const tr=(zh,en)=>english?en:zh;
const loaded=new Map(), waiting=new Map(), owners=new WeakMap();
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const btn=(action,label,extra='')=>'<button type="button" data-do="'+action+'" class="cc-btn '+extra+'">'+label+'</button>';
function receive(k,v){loaded.delete(k);loaded.set(k,v);if(loaded.size>20)loaded.delete(loaded.keys().next().value)}
function load(k){
 if(loaded.has(k))return Promise.resolve(loaded.get(k));
 if(waiting.has(k))return waiting.get(k);
 const promise=new Promise((resolve,reject)=>{
  const s=document.createElement('script');s.src=new URL(k+'.js',base).href;
  const end=()=>{clearTimeout(deadline);waiting.delete(k);s.remove();s.onload=s.onerror=null;
   loaded.has(k)?resolve(loaded.get(k)):reject(new Error('load '+k))};
  const deadline=setTimeout(end,15000);
  s.async=true;s.charset='utf-8';s.onload=s.onerror=end;document.head.append(s)
 });waiting.set(k,promise);return promise
}
async function unpack(id,caption){
 const k=Math.floor(id/1000),group=Math.ceil((k+1)*81/378)-1;
 const batch=await load('v'+group);
 const bytes=Uint8Array.from(atob(batch[k-Math.floor(group*378/81)]),x=>x.charCodeAt(0));
 const [table,movie,labels]=await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate'))).json();
 let i=0;for(const cmd of table)if(cmd[2]===null){
  cmd[2]=caption?.[i]??labels[id%1000][i];
  i++
 }
 return movie.map(frames=>{
  let prev=[[],[]];return frames.map(groups=>groups.map((path,i)=>{
   if(path[0]===-1){
    path=path.slice(1);const copy=prev[i].slice();
    for(let j=0;j<path.length;j+=2)copy[path[j]]=path[j+1];
    path=copy
   }
   prev[i]=path;return path.map(idx=>table[idx])
  }))
 })
}
function draw(canvas,picture){
 if(!canvas||!picture)return;
 const c=canvas.getContext('2d');if(!c)return;
 c.setTransform(2,0,0,2,0,0);c.fillStyle='#102537';c.fillRect(0,0,640,310);
 for(const [x,y,w,h,color] of picture[0]){c.fillStyle='#'+color;c.fillRect(x,y,w,h)}
 c.textBaseline='top';
 for(const [x,y,s,fs,color] of picture[1]){
  c.font='600 '+fs+'px '+tr('"Microsoft YaHei", "PingFang SC", sans-serif','"Segoe UI",Arial,sans-serif');
  c.fillStyle='#'+color;
  let w=640-x;
  if(english){
   // A caption can grow in English. Leave room for neighboring readouts and borders.
   for(const [tx,ty] of picture[1])if(tx>x+5&&Math.abs(y-ty)<fs*.7)w=Math.min(w,tx-x-4);
   for(const [bx,by,bw,bh] of picture[0])if(bw>50&&x>=bx&&x<bx+24&&y>=by&&y+fs<=by+bh+2)w=Math.min(w,bx+bw-x-4)
  }
  c.fillText(s,x,y,Math.max(1,w))
 }
}
function mount(root,n,tab){
 owners.get(root)?.();n=Number(n);
 const practice=tab==='practice';let disposed=false,modelOff,raf=0,timer=0,z=0,elapsed=0,playing=false,answered=false,complete=false;
 let payload,frames,bits='',pressed=[],loadedGraph=false,failure='';
 const box=document.createElement('section');box.className='cc-box';root.replaceChildren(box);
 const find=sel=>box.querySelector(sel);
 const say=(msg,bad=false)=>{const line=find('.cc-msg');if(line){line.classList.toggle('cc-warn',bad);line.textContent=msg}};
 const teardown=()=>{if(disposed)return;disposed=true;playing=false;cancelAnimationFrame(raf);clearTimeout(timer);
  modelOff?.();box.remove();owners.delete(root)};
 owners.set(root,teardown);
 function intro(){
  const [,href,year,about,guide,words]=payload;
  const hasModel=typeof window.MuseumModel?.mount==='function';
  box.innerHTML='<div class="cc-grid cc-intro"><div><div class="cc-model"'+(hasModel?'':' hidden')+'></div><div class="cc-metadata"><small>'+esc(year)+'</small><a target="_blank" rel="noopener noreferrer" href="'+esc(href)+'">'+tr('馆藏记录','Museum record')+' ↗</a></div><p class="cc-about">'+esc(about)+'</p></div>'+
   '<div class="cc-explain"><h3>'+tr('它能帮谁做什么？','Who used it and why?')+'</h3><p>'+esc(guide[0])+'</p><h3>'+tr('先看懂这里','How it works')+'</h3><p>'+esc(guide[1])+'</p><h3>'+tr('跟着例子看一遍','A step-by-step example')+'</h3><ol>'+guide.slice(2).map(x=>'<li>'+esc(x)+'</li>').join('')+'</ol>'+
   (words.length?'<details><summary>'+tr('相关名词','Glossary')+' · '+words.length+'</summary><dl>'+words.map(([k,v])=>'<dt>'+esc(k)+'</dt><dd>'+esc(v)+'</dd>').join('')+'</dl></details>':'')+'</div></div>';
  if(hasModel)try{modelOff=window.MuseumModel.mount(find('.cc-model'),n)}catch{find('.cc-model').hidden=true}
 }
 function panel(){
  const [prompt,choices,good,hint,done,extra]=payload[8][z];
  if(!extra)return '<div class="cc-answers">'+choices.map((v,j)=>btn('pick'+j,'<span>'+(j+1)+'</span>'+esc(v))).join('')+'</div>';
  const [kind,goal,keys]=extra;
  if(kind==='line')return '<form class="cc-line"><input aria-label="'+tr('键入命令','Enter a command')+'" placeholder="'+tr('键入命令，回车提交','Type a command')+'" spellcheck="false" autocomplete="off" autocapitalize="none" maxlength="90"><button type="submit" class="cc-btn cc-next">'+tr('提交','Submit')+'</button></form>';
  if(kind==='keys')return '<div class="cc-bank" style="--cols:'+ (n===199?3:keys.length>12?5:keys.length>6?4:3)+'">'+keys.map((v,j)=>btn('key'+j,esc(v),'cc-key')).join('')+'</div><div class="cc-enter">'+esc(pressed.join(' · ')||tr('点击面板按键','Press the keys on the panel'))+'</div>';
  const group=bits.length===12?tr('检查拨码','Check bits')+'|LOAD ADD|DEP':'EXAMINE|DEPOSIT|RUN';
  return '<div class="cc-bits" style="--bits:'+bits.length+'">'+[...bits].map((v,j)=>'<button type="button" data-do="bit'+j+'" aria-label="'+tr('位值 ','Bit value ')+2**(bits.length-j-1)+'" aria-pressed="'+(v==='1')+'">'+v+'</button>').join('')+'</div><div class="cc-enter">'+tr('拨码从左到右排列，按一下切换 0 和 1','Press any switch to flip its value between 0 and 1.')+'</div><div class="cc-bank" style="--cols:3">'+group.split('|').map(v=>btn('send'+v,esc(v),'cc-key')).join('')+'</div>'
 }
 function visualize(){
  if(disposed||!payload||!find('.cc-video'))return;
  const frame=Math.min(12,Math.floor(elapsed/130));
  const part=practice&&!answered?(z?frames?.[z-1]?.[12]:frames?.[0]?.[0]):frames?.[z]?.[frame];
  if(!part)return;
  let canvas=find('canvas');
  if(!canvas){find('.cc-video').innerHTML='<canvas aria-label="'+tr('操作步骤动态图','Animated demonstration')+'" width="1280" height="620"></canvas>';canvas=find('canvas')}
  draw(canvas,part)
 }
 function title(k){const s=payload[8][k],v=s[5];
  if(!v)return s[1][s[2]];
  if(v[0]==='bank')return v[1]+' → '+v[2];
  if(v[0]==='line')return v[1]+' ↵';
  return v[1].join(' → ')
 }
 function paint(){
  const [,url,year,about,guide,words,goal,note,steps]=payload;
  const [prompt,choices,good,hint,done,extra]=steps[z];
  const last=z===steps.length-1;
  const nums=steps.map((v,j)=>practice?'<i class="'+(j<=z?'cc-current':'')+'"></i>':btn('goto'+j,String(j+1),j===z?'cc-current':'')).join('');
  const lead='<div class="cc-goal"><strong>'+(practice?tr('练习目标','Your task'):tr('操作目标','Goal'))+'</strong><span>'+esc(goal)+'</span></div>';
  let right='<div class="cc-route"><small>'+tr('第 ','Step ')+(z+1)+' / '+steps.length+tr(' 步','')+'</small><div>'+nums+'</div></div><h3>'+esc(prompt)+'</h3>';
  if(practice){
   if(answered)right+='<p class="cc-action">'+esc(title(z))+'</p><p class="cc-done">'+esc(done)+'</p>'+btn(last?'again':'advance',last?tr('再练一次','Try again'):tr('下一步 →','Next step →'),'cc-next');
   else right+=panel()+'<div role="status" class="cc-msg"></div>'+btn('hint',tr('需要提示？','Get a hint'),'cc-link')+btn('help',tr('查看操作','Show answer'),'cc-link');
  }else{
   right+='<p class="cc-action">'+esc(title(z))+'</p><p class="cc-done">'+esc(done)+'</p>'
  }
  const controls=practice?'':'<div class="cc-progress"><div></div></div><div class="cc-controls">'+btn('back',tr('上一步','Back'))+btn('play',playing?tr('暂停','Pause'):complete?tr('重播','Replay'):tr('继续','Resume'),'cc-next')+btn('next',last?tr('从头看','Restart'):tr('下一步','Next'))+'</div>';
  box.innerHTML=lead+'<div class="cc-grid cc-work"><div><div class="cc-video">'+(failure?failure:tr('正在载入操作示意…','Loading demonstration…'))+'</div>'+controls+'</div><div class="cc-step">'+right+'</div></div><div class="cc-note"><b>'+(complete&&practice?tr('已完成本项练习　','Practice complete! '):'')+'</b>'+esc(note)+'</div>';
  visualize();progress();
 }
 function progress(){
  const line=find('.cc-progress div');if(line)line.style.width=(100*elapsed/duration())+'%'
 }
 function duration(){return practice?1560:Math.max(4900,payload[8][z][4].length*tr(125,59)+1050)}
 function start(){
  cancelAnimationFrame(raf);let prev=performance.now(),lastFrame=-1;
  function loop(now){
   if(!playing||disposed)return;
   elapsed=Math.min(duration(),elapsed+Math.min(150,now-prev));prev=now;
   progress();
   const f=Math.min(12,Math.floor(elapsed/130));
   if(lastFrame!==f){lastFrame=f;visualize()}
   if(elapsed>=duration()){
    if(!practice&&z+1<payload[8].length){z++;elapsed=0;lastFrame=-1;paint()}
    else{playing=false;if(!practice){complete=true;find('[data-do=play]').textContent=tr('重播','Replay')}return}
   }
   raf=requestAnimationFrame(loop)
  }
  if(playing)raf=requestAnimationFrame(loop)
 }
 function enter(i,auto){
  z=i;elapsed=0;playing=auto;answered=false;complete=false;pressed=[];
  const mode=payload[8][z][5];if(mode?.[0]==='bank')bits=z?payload[8][z-1][5][1]:'0'.repeat(mode[1].length);
  paint();start()
 }
 function submit(ok){
  if(!practice||answered)return;
  if(!ok){pressed=[];const line=find('.cc-enter');if(line&&payload[8][z][5]?.[0]==='keys')line.textContent=tr('请重新按键','Start the key sequence again');say(payload[8][z][3],true);return}
  elapsed=0;playing=true;answered=true;complete=z===payload[8].length-1;
  paint();start();
  if(complete)window.dispatchEvent(new CustomEvent('museum-complete',{detail:n}))
 }
 async function animation(){
  if(loadedGraph)return;
  if(!window.DecompressionStream){failure=tr('当前浏览器可阅读文字步骤。使用新版浏览器查看动态图。','Follow the text steps here. Update your browser to see the animation.');paint();return}
  loadedGraph=true;
  try{frames=await unpack(payload[9],payload[10]);if(!disposed)visualize()}
  catch(e){loadedGraph=false;if(!disposed){failure=tr('未能加载动态图 ','Animation unavailable. ')+btn('visual',tr('重新加载','Retry'));find('.cc-video').innerHTML=failure}}
 }
 box.addEventListener('submit',e=>{
  e.preventDefault();const line=find('input');if(!line||disposed)return;
  const norm=v=>{v=v.trim().replace(/\s+/g,' ');return [653,654,655,671,678].includes(n)?v:v.toUpperCase()};
  const ok=norm(line.value)===norm(payload[8][z][5][1]);submit(ok);if(!ok){line.focus();line.select()}
 });
 box.addEventListener('click',e=>{
  const hit=e.target.closest('[data-do]');if(!hit||disposed)return;
  const a=hit.dataset.do;
  if(a==='reload'){init();return}
  if(a==='visual'){animation();return}
  if(!payload)return;
  const [prompt,choices,good,hint,done,extra]=payload[8][z];
  if(a==='hint')say(hint);
  if(a==='help')say(tr('请试试 ','Try ')+title(z));
  if(a.startsWith('pick'))submit(+a.slice(4)===good);
  if(a.startsWith('key')){
   const v=extra[2][+a.slice(3)];
   if(v!==extra[1][pressed.length])submit(false);
   else{pressed.push(v);say('');find('.cc-enter').textContent=pressed.join(' · ');if(pressed.length===extra[1].length)submit(true)}
  }
  if(a.startsWith('bit')){
   const i=+a.slice(3),v=bits[i]==='0'?'1':'0';
   bits=bits.slice(0,i)+v+bits.slice(i+1);hit.setAttribute('aria-pressed',String(v==='1'));hit.textContent=v;say('')
  }
  if(a.startsWith('send'))submit(bits===extra[1]&&a.slice(4)===extra[2]);
  if(a==='advance')enter(z+1,false);
  if(a==='again')enter(0,false);
  if(a==='play'){
   if(complete)enter(0,true);
   else{playing=!playing;hit.textContent=playing?tr('暂停','Pause'):tr('继续','Resume');start()}
  }
  if(a==='back')enter(Math.max(0,z-1),true);
  if(a==='next')enter((z+1)%payload[8].length,true);
  if(a.startsWith('goto'))enter(+a.slice(4),true)
 });
 async function init(){
  box.innerHTML='<div class="cc-wait" role="status">'+tr('正在载入本件导读…','Loading this exhibit…')+'</div>';
  try{
   const page=await load((english?(tab==='intro'?'en/i':'en/c'):'c')+Math.floor((n-1)/8));
   if(disposed)return;
   payload=page[(n-1)%8];
   if(payload[0]!==n)throw Error('id');
   if(tab==='intro')intro();
   else{
    if(english)payload=[n,null,null,null,null,null,...payload.slice(1)];
    enter(0,!practice);animation()
   }
  }catch(error){if(!disposed)box.innerHTML='<div class="cc-wait">'+tr('本件内容未载入。 ','Unable to load this exhibit. ')+btn('reload',tr('重新加载','Retry'))+'</div>'}
 }
 init();return teardown
}
window.MuseumCourse={mount,_receive:receive};
})();
