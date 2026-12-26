/* Loaded on the first interaction with a guide, map or exhibit. */
(function(){
'use strict';
const EN=document.documentElement.lang==='en';
const date=s=>EN?String(s||'').replace('约','c. ').replaceAll('年代','s').replace('至','–').replace('（复制）',' (replica)').replace('（线上展）',' (online)').replace('（馆录）',' (catalog)').replaceAll('、',', '):s;
const d=document.getElementById('overlay'),q=s=>d.querySelector(s);
let A,L,stack=[],dispose,token=0;
function clear(){++token;dispose?.();dispose=null;d.onclick=d.onkeydown=null;stack=[]}
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const icon=k=>'<svg aria-hidden="true"><use href="#'+k+'"/></svg>';
const btn=(a,label,cls='u-btn',tip='')=>'<button data-nav="'+a+'" class="'+cls+'"'+(tip?' aria-label="'+esc(tip)+'" title="'+esc(tip)+'"':'')+'>'+label+'</button>';
const anchor=(url,label)=>'<a class="u-link" href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">'+esc(label)+' ↗</a>';
const num=z=>A.pad(z),id=n=>A.pad(n,4);
const title=z=>num(z)+'　'+esc(L.z[z][0]);
const jump=(z,label)=>btn('go '+z,icon('pin')+(label||(EN?"Visit gallery":'前往展区')),'u-btn hot');
const count=z=>L.z[z][4]-L.z[z][3]+1;
const aside=(list)=>'<div class="u-recs">'+list.map(([n,t])=>btn('item '+n,'<em>'+id(n)+'</em><span>'+esc(t)+'</span>'+icon('go'),'u-rec')).join('')+'</div>';
const row=(n,name,desc)=>'<div class="u-row">'+btn('item '+n,'<em>'+id(n)+'</em><span>'+esc(name)+(desc?'<small>'+esc(desc)+'</small>':'')+'</span>','u-name')+btn('focus '+n,icon('pin')+(EN?"<span>Go to display</span>":'<span>到展台</span>'),'u-pin',(EN?"Go to exhibit ":'到 ')+id(n)+(EN?"":' 展台'))+'</div>';
function head(lead,name,tools=''){
 d.innerHTML='<div class="u-head">'+(stack.length>1?btn('back',icon('go'),'u-icon back',(EN?"Back":'返回上页')):'')+'<div class="u-caption"><small>'+lead+'</small><h2>'+name+'</h2></div>'+tools+document.getElementById('language').outerHTML.replace('id="language"','id="switchGuide"')+btn('close',icon('cross'),'u-icon',(EN?"Return to the museum":'回到展馆'))+'</div><div id="guide"></div>';
 q('#switchGuide').onclick=e=>A.translate(e.currentTarget,stack.at(-1));
 d.scrollTop=0
}
function map(){
 head((EN?"FLOOR PLAN　 /　19 galleries · 1,100 exhibits":'FLOOR PLAN　 /　19 个展区 · 1,100 件展品'),(EN?"Museum map":'展馆地图'),btn('find',icon('searchico')+(EN?"Search":'搜索'),'u-btn plain'));
 let wall=L.wall.map(w=>'M'+w.slice(0,2)+'L'+w.slice(2)).join('');
 const dot=(g,i)=>'<g data-nav="go '+i+'" transform="translate('+(633+g[5]/L.s)+','+(466-g[6]/L.s)+')" class="u-dot"><title>'+title(i)+'</title><circle r="33" fill="'+(i===A.here?'#ffb06c':'#193d48')+'" stroke="#fff8e9" stroke-width="4"/><text fill="'+(i===A.here?'#182e39':'#fff9eb')+'" font-size="29" font-weight="700" y="10" text-anchor="middle">'+num(i)+'</text></g>';
 const s=(EN?"<svg role=\"img\" aria-label=\"Museum floor plan\" viewBox=\"235 42 790 695\"><polygon fill=\"#fffdf6\" points=\"":'<svg role="img" aria-label="展区平面图" viewBox="235 42 790 695"><polygon fill="#fffdf6" points="')+L.outline.join(' ')+'"/><polygon fill="#c8d5d0" points="'+L.core.join(' ')+'"/><path fill="none" stroke="#689188" stroke-width="4" d="'+wall+'"/><path fill="none" stroke="#df9b51" stroke-width="4" stroke-dasharray="8 6" d="M'+L.route.join('L')+'"/>'+L.z.map((g,i)=>g?dot(g,i):'').join('')+(EN?"<text x=\"794\" y=\"699\" font-size=\"22\" font-weight=\"bold\" fill=\"#24535c\" text-anchor=\"end\">Entry ↑</text></svg>":'<text x="794" y="699" font-size="24" font-weight="bold" fill="#24535c" text-anchor="end">主展入口 ↑</text></svg>');
 q('#guide').innerHTML='<div class="u-map"><div><div class="u-plan">'+s+(EN?"</div><p>Choose a number to visit a gallery or a book to read its guide.</p><div class=\"u-actions\">":'</div><p>点编号或展区名直接前往，也可以先读展板。</p><div class="u-actions">')+btn('go 0',icon('homeico')+(EN?"Lobby":'回序厅'))+btn('lobby 1',icon('read')+(EN?"Lobby guide":'序厅导读'))+'</div></div><div class="u-route">'+L.z.map((g,i)=>g?'<div class="u-dest'+(i===A.here?' now':'')+'">'+btn('go '+i,'<em>'+num(i)+'</em><span>'+esc(g[0])+'</span><small>'+count(i)+(EN?"</small>":' 件</small>'),'u-name')+btn('hall '+i,icon('read'),'u-pin',(EN?"Read gallery ":'读 ')+num(i)+(EN?" guide":' 区展板'))+'</div>':'').join('')+'</div></div>';
 const now=q('.now');if(now&&innerWidth>738)now.parentNode.scrollTop=now.offsetTop-132
}
function lobby(i){
 const first=i===1;
 head((EN?"LOBBY　 /　PANEL 0":'LOBBY　 /　序厅 0')+i+' · 02',first?(EN?"Computer History Museum":'计算机历史博物馆'):(EN?"A message underfoot":'地面藏着一句话'));
 let grid='<div class="u-card"><b></b><b>C</b><b>H</b><b>M</b>';
 for(let j=0;j<12;j++)grid+='<span>'+[12,11,0,1,2,3,4,5,6,7,8,9][j]+'</span>'+[[0,5],[0,10],[1,6]].map(a=>'<i class="'+(a.includes(j)?'hole':'')+'"></i>').join('');
 const story=first?(EN?"<h2>Why keep a machine after it retires?</h2><p>In Mountain View, California, the Computer History Museum preserves devices from abacuses to early computers. It also collects software, manuals and personal accounts. Together they tell us what it was like to live and work with these machines.</p><h3>Imagine finding an old computer</h3><p>You can count the switches on the front panel. Which one do you flip first? The manual might give you the sequence. An engineer’s story might explain why the controls ended up in that order.</p><p>Try exhibit 0010, a calculator small enough to fit in your hand. Which gears move when you turn the crank once?</p>":'<h2>机器退役了，为什么还要留下它？</h2><p>这座博物馆位于美国加州山景城。馆里既有算盘和早期电脑，也收藏软件、手册和亲历者的回忆。把它们放在一起，才能看懂一台机器怎样改变了人的生活。</p><h3>假如只留下一台电脑……</h3><p>你能数出面板上的开关，却很难猜出开机后要先拨哪一个。翻开使用手册就能找到顺序。再听工程师的口述，你还能知道当时为什么要这样设计。</p><p>试试 0010 号手摇计算器。你能看出摇一圈时，里面哪组齿轮在转吗？</p>')+anchor('https://computerhistory.org/about/',(EN?"About the museum":'了解博物馆')):
 (EN?"<h2>Look down. The floor can spell.</h2><p>The museum lobby floor resembles a giant punched card. Pale tiles stand for paper and dark tiles stand for holes. Reading the columns reveals an early statement of the museum’s purpose.</p><div class=\"u-example\">":'<h2>低头看看，地面也能写字</h2><p>馆方把大厅地面设计成一张巨大的穿孔卡。浅色砖像纸，深色砖像孔。按列读出孔的位置，就能读到博物馆早期的建馆宗旨。</p><div class="u-example">')+grid+(EN?"</div><div><h3>Read CHM from left to right</h3><p>These three columns follow an IBM 80-column card convention. Holes in rows 12 and 3 stand for C. Rows 12 and 8 give H. Rows 11 and 4 give M.</p></div></div><p>The virtual floor uses a new example sentence. “We preserve the machines and stories of computing for future generations.”</p>":'</div><div><h3>从左向右读出 CHM</h3><p>这三列按照 IBM 80 列卡的规则排列。第一列的第 12 行和第 3 行有孔，合起来就代表 C。第二列是 12 和 8，第三列是 11 和 4，分别表示 H 和 M。</p></div></div><p>网页版地面另编了一句英文，意思是“我们为后人保存计算的机器和故事”。</p>')+anchor('https://computerhistory.org/building/',(EN?"The museum building":'馆方的建筑介绍'));
 q('#guide').innerHTML='<div class="u-tabs">'+btn('lobby 1',(EN?"01　Why collect?":'01　为什么收藏'),first?'sel':'')+btn('lobby 2',(EN?"02　Read the floor":'02　脚下的密码'),first?'':'sel')+'</div><div class="u-split"><article>'+story+(EN?"</article><aside><h3>Start with an exhibit</h3>":'</article><aside><h3>从一件展品开始</h3>')+aside(first?[[1,(EN?"How do beads store numbers?":'算珠怎样记住数字？')],[10,(EN?"What does one turn add?":'摇一圈，为什么能相加？')],[279,(EN?"How does a disk find a record?":'硬盘怎样找回资料？')]]:[[91,(EN?"How do you read a card?":'穿孔卡怎样被读取？')],[199,(EN?"How did astronauts give commands?":'航天员怎样输入指令？')],[1078,(EN?"How does a message travel?":'消息怎样通过网络？')]])+'<div class="u-actions">'+jump(1,(EN?"Visit Gallery 1":'进入第 1 区'))+btn('map',icon('mapico')+(EN?"Map":'地图'))+(EN?"</div><p class=\"u-dim\">An independent tour with simplified models and display locations. ":'</div><p class="u-dim">独立制作的中文教学漫游，展位与模型经过简化。')+btn('help',(EN?"About this tour":'查看说明'),'u-link')+'</p></aside></div>'
}
function hall(z,data){
 let {r}=data;
 head('GALLERY　 /　'+esc(L.z[z][1]),title(z),btn('map',icon('mapico'),'u-icon',(EN?"Open map":'打开地图')));
 q('#guide').innerHTML='<div class="u-split"><article><h2>'+esc(r.question)+(EN?"</h2><h3>From ":'</h2><h3>从')+(z===1?(EN?"the lobby":'序厅'):esc(L.z[z-1][0]))+(EN?"</h3><p>":'走来</h3><p>')+esc(r.bridge)+(EN?"</p><h3>Historical context</h3><p>":'</p><h3>历史背景</h3><p>')+esc(r.history)+(EN?"</p><h3>What to look for</h3><p>":'</p><h3>本区看点</h3><p>')+esc(r.focus)+'</p>'+anchor(r.refs[0],(EN?"Explore the original exhibition":'馆方专题'))+(EN?"</article><aside><h3>Start here</h3>":'</article><aside><h3>建议先看</h3>')+aside(r.stops)+btn('list '+z,(EN?"Browse all ":'浏览本区全部 ')+count(z)+(EN?" exhibits ":' 件展品 ')+icon('go'),'u-btn full')+'<div class="u-actions">'+jump(z,(EN?"Visit gallery":'前往本区'))+(z<19?btn('hall '+(z+1),(EN?"Next guide":'下一区')+icon('go')):btn('go 0',(EN?"Lobby":'返回序厅')))+'</div></aside></div>'
}
function list(z,data){
 head('COLLECTION　 /　'+count(z)+(EN?" exhibits":' 件展品'),title(z),btn('hall '+z,icon('read')+(EN?"Guide":'展板'),'u-btn plain'));
 q('#guide').innerHTML='<div class="u-list">'+data.items.map(r=>row(r[0],r[1])).join('')+'</div>'
}
function find(st){
 head((EN?"SEARCH　 /　1,100 exhibits":'SEARCH　 /　1,100 件展品'),(EN?"Find an exhibit":'搜索展品'),btn('map',icon('mapico'),'u-icon',(EN?"Open map":'打开地图')));
 q('#guide').innerHTML='<div class="u-search"><label>'+icon('searchico')+(EN?"<input type=\"search\" aria-label=\"Name, exhibit number or year\" autocomplete=\"off\" placeholder=\"Name, year or number, e.g. 0010\"></label><div id=\"examples\">":'<input type="search" aria-label="名称、展品编号或年代" autocomplete="off" placeholder="输入名称、编号或年代，比如 0010"></label><div id="examples">')+['0010',(EN?"abacus":'算盘'),'PDP-1',(EN?"robot":'机器人'),'Apple'].map(t=>btn('query '+t,t,'u-tip')).join('')+'</div></div><div id="u-count"></div><div class="u-list" id="results"></div>';
 const inp=q('input');inp.value=st.str||'';
 inp.oninput=()=>{
  st.str=inp.value;const words=inp.value.trim().toLowerCase().split(/\s+/),results=[];
  for(let n=1;n<MuseumNames.length;n++){
   const [cn,en,y,cat]=MuseumNames[n],k=[cn,en,y,cat,id(n)].join(' ').toLowerCase();
   if(words.every(w=>k.includes(w)))results.push(n)
  }
  if(words.length===1&&results.includes(+words[0]))results.unshift(...results.splice(results.indexOf(+words[0]),1));
  q('#u-count').textContent=results.length?(EN?"Matches: ":'共 ')+results.length+(EN?"":' 件')+(results.length>80?(EN?". Showing the first 80. Add more keywords to narrow your search.":'，显示前 80 件，请输入更多关键词缩小范围。'):''):(EN?"No matches. Try a four-digit number or a shorter search.":'没有匹配的展品。试试四位编号或较短的关键词。');
  q('#results').innerHTML=results.slice(0,80).map(n=>row(n,MuseumNames[n][EN?1:0],[L.z[A.section(n)][0],date(MuseumNames[n][2])].filter(Boolean).join(' · '))).join('')
 };
 inp.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)q('#results button')?.click()};
 inp.oninput();if(innerWidth>700&&!st.str)inp.focus({preventScroll:true})
}
function help(){
 head((EN?"VISITOR GUIDE　 /　CONTROLS":'VISITOR GUIDE　 /　参观帮助'),(EN?"Explore the museum":'怎样在馆内探索？'));
 q('#guide').innerHTML=(EN?"<div class=\"u-split\"><article><h3>Walk and look around</h3><p>Move forward and back with W and S. Step left or right with A and D. Hold Shift to walk faster.</p><p>Use ↑ and ↓ to look up and down, and ← and → to turn. Try holding W and → to turn as you walk. You can also drag to look around and scroll to zoom.</p><h3>Phones and tablets</h3><p>Move with the stick on the left and swipe to turn. Tap a machine, a label or a gallery panel to open it. Landscape mode gives a wider view.</p><h3>Jump to a display</h3><p>Press M for the map. Select a gallery or press F to search for an exhibit such as 0010. The pin takes you to the display. The logo takes you back to the lobby.</p><h3>More shortcuts</h3><p>E opens the item in front of you. T opens the gallery guide and B opens the lobby guide. In an exhibit, V shows how it works. Press Esc to return to the floor.</p></article><aside><h3>About this tour</h3><p>This independent educational tour draws on the Computer History Museum’s Revolution exhibition and collection records. Its 19 galleries include 1,100 entries, including additional collection objects and demonstration systems.</p><p>The layout, models and exercises are simplified. Some exhibits share an animation to illustrate a common principle. Consult the collection records and original manuals for details.</p><p>Use a current browser to view compressed models and animations.</p>":'<div class="u-split"><article><h3>电脑</h3><p>W 前进，S 后退，A 左移，D 右移。按住 Shift 可以快走。</p><p>↑ 抬头，↓ 低头，← 左转，→ 右转。可以同时按住 W 和 →，边走边向右转。也可以拖动鼠标环顾四周，滚轮缩放。</p><h3>手机和平板</h3><p>左手拖动左下角摇杆，右手滑动画面转向。点击机器、铭牌或展板就能阅读。横屏可以看见更宽的展柜。</p><h3>不想走路时</h3><p>按 M 打开地图，点展区名传送。按 F 搜索，例如输入 0010。点图钉直接站到展品面前。点左上角的标志随时返回序厅。</p><h3>其他快捷键</h3><p>E 打开正对的展品或展板　·　T 读本区展板　·　B 读序厅导览　·　V 在展品页看三维原理　·　Esc 返回展馆</p></article><aside><h3>关于这次漫游</h3><p>这是一份独立制作的中文教学导览，以计算机历史博物馆的 Revolution 展览和馆藏资料为参考。19 区共 1,100 条展项，含补充馆藏和演示系统。</p><p>平面、展位与外观经过简化。部分展品共用相同原理的示意动画，操作练习用于解释概念。请以馆方记录与原机手册为准。</p><p>建议使用新版浏览器，以便加载压缩的模型和动画。</p>')+anchor('https://www.computerhistory.org/revolution/',(EN?"Original exhibition":'馆方线上展览'))+'<div class="u-actions">'+btn('map',icon('mapico')+(EN?"Map":'地图'))+btn('item 10',(EN?"Try 0010":'试试 0010'),'u-btn hot')+'</div></aside></div>'
}
const modes={intro:(EN?"Overview":'中文介绍'),demo:(EN?"Demo":'操作演示'),motion:(EN?"How it works":'三维原理'),practice:(EN?"Practice":'动手练习')};
async function item(st,z,data,t){
 const n=st.v,r=data.items.find(r=>r[0]===n),mode=st.mode||'intro';
 head(btn('list '+z,title(z),'u-parent')+'　/　'+id(n),esc(r[1]),btn('focus '+n,icon('pin')+(EN?"<span>Go to display</span>":'<span>到展台</span>'),'u-btn plain',(EN?"Go to exhibit ":'到 ')+id(n)+(EN?"":' 展台')));
 q('#guide').innerHTML='<div class="u-tabs">'+Object.entries(modes).map(([k,v])=>btn('mode '+k,v,k===mode?'sel':'')).join('')+(EN?"</div><div id=\"lesson\"><div class=\"waiting\">Loading ":'</div><div id="lesson"><div class="waiting">正在加载')+modes[mode]+'…</div></div><div class="u-foot">'+(n>1?btn('item '+(n-1),(EN?"‹　Previous":'‹　上一件'),'u-link'):'<span></span>')+btn('hall '+z,(EN?"Gallery guide":'本区展板'),'u-link')+(n<1100?btn('item '+(n+1),(EN?"Next　›":'下一件　›'),'u-link'):'<span></span>')+'</div>';
 const motion=mode==='motion',files=motion?['player.css','player.js']:['course.js','course.css'];
 if(mode==='intro')files.push('model.js');
 await Promise.all(files.map(A.load));if(t!==token)return;
 const root=q('#lesson');root.replaceChildren();
 dispose=motion?MuseumPlayer.mount(root,n):MuseumCourse.mount(root,n,mode)
}
async function render(){
 const t=++token,st=stack.at(-1),{k,v}=st;
 dispose?.();dispose=null;
 try{
  if(k==='map')map();
  if(k==='help'){
   help();
   q('#guide aside').prepend(document.getElementById('walkthrough').content.cloneNode(true))
  }
  if(k==='lobby')lobby(v);
  if(['hall','list','item','find'].includes(k)){
   const z=k==='item'?A.section(v):v;
   if(k==='find'?!window.MuseumNames:!MuseumParts[z]){
    head('GUIDE',(EN?"Visitor guide":'互动导览'));q('#guide').innerHTML=(EN?"<div class=\"waiting\">Loading…</div>":'<div class="waiting">正在加载内容…</div>')
   }
   const data=k==='find'?await A.load('zones/names.js'):await A.zone(z);
   if(token!==t)return;
   if(k==='hall')hall(z,data);
   if(k==='list')list(z,data);
   if(k==='find')find(st);
   if(k==='item')await item(st,z,data,t)
  }
  if(token===t)d.scrollTop=st.scroll||0
 }catch(e){
  if(token===t){head('GUIDE',(EN?"Unable to load":'加载中断'));q('#guide').innerHTML=(EN?"<div class=\"waiting\">Check your connection and try again. ":'<div class="waiting">请检查网络或站点文件。 ')+btn('retry',(EN?"Retry":'重试'))+'</div>'}
 }
}
function action(cmd){
 let [k,p]=cmd.split(' '),v=Number(p),st=stack.at(-1);
 if(k==='close')return A.close();
 if(k==='go')return A.go(v);
 if(k==='focus')return A.focus(v);
 if(k==='query'){const inp=q('input');inp.value=p;inp.oninput();return}
 if(k==='back'){if(stack.length>1)stack.pop();else return A.close()}
 else if(k==='mode'){st.mode=p;st.scroll=0}
 else if(k!=='retry'){
  st.scroll=d.scrollTop;
  if(k===st.k&&['item','lobby','hall'].includes(k))stack.pop();
  if(stack.length>32)stack.shift();
  stack.push({k,v})
 }
 render()
}
function open(a,k,v,mode){
 clear();A=a;L=a.L;
 stack.push({k,v,mode});
 d.onclick=e=>{const trg=e.target.closest('[data-nav]');if(trg)action(trg.dataset.nav)};
 d.onkeydown=e=>{if(!e.ctrlKey&&!e.metaKey&&!e.altKey&&e.key.toLowerCase()==='v'&&!e.repeat&&e.target.tagName!=='INPUT'&&stack.at(-1)?.k==='item')action('mode motion')};
 render()
}
window.MuseumUI={open,clear}
})();
