/* Architecture in the coordinate system of the Blender tour. */
window.MuseumWorld=function(R,L){
 const EN=document.documentElement?.lang==="en";
 const {PI,sin,cos,hypot,min,max,abs}=Math,fromPlan=(x,y)=>[(x-633)*L.s,(466-y)*L.s];
 const C=(s,k=1)=>[0,2,4].map(j=>min(1,parseInt(s.slice(j,j+2),16)*k/255)),tau=2*PI;
 const walls=[],panels=[],bays=[],groups=new Map(),base=[],objIds=new Map();
 const Q=(x,y,a,u,v,z)=>[x+cos(a)*u-sin(a)*v,y+sin(a)*u+cos(a)*v,z];
 const local=(b,x,y)=>[(x-b.x)*b.c+(y-b.y)*b.s,(y-b.y)*b.c-(x-b.x)*b.s];
 const bounds=(x,y,z,w,d,h,a=0,info={})=>({x,y,z,w:w/2,d:d/2,h:h/2,c:cos(a),s:sin(a),...info});
 let vertices=[];
 function quad(p,q,r,t,co,uv){
  const [a,b,c,d]=uv||[-1,0,-1,0],v=vertices;
  v.push(...p,...co,a,b,...q,...co,c,b,...r,...co,c,d,...p,...co,a,b,...r,...co,c,d,...t,...co,a,d)
 }
 function block(x,y,z,w,d,h,hex,a=0,u=0,v=0){
  const p=[],b=z-h/2,t=z+h/2;
  for(const k of [b,t])for(const [r,s] of [[-1,-1],[1,-1],[1,1],[-1,1]])p.push(Q(x,y,a,u+r*w/2,v+s*d/2,k));
  for(let j=0;j<4;j++){let i=(j+1)%4;quad(p[j],p[i],p[4+i],p[4+j],C(hex,[.966,.83,.918,.79][j]))}
  quad(p[4],p[5],p[6],p[7],C(hex,1.045));quad(p[0],p[1],p[2],p[3],C(hex,.66))
 }
 function flat(x,y,z,w,d,hex,a=0){const f=(u,v)=>Q(x,y,a,u*w/2,v*d/2,z);quad(f(-1,1),f(1,1),f(1,-1),f(-1,-1),C(hex))}
 function face(x,y,z,w,h,a,offset,uv){
  const f=(u,v)=>Q(x,y,a,u*w/2,offset,z+v*h/2);
  quad(f(-1,1),f(1,1),f(1,-1),f(-1,-1),[1,1,1],uv)
 }
 function line(p,q,z,w,h,col){
  const [x,y]=p,dx=q[0]-x,dy=q[1]-y;
  block(x+dx/2,y+dy/2,z,hypot(dx,dy)+.02,w,h,col,Math.atan2(dy,dx))
 }
 function collect(list,atlas){if(vertices.length){list.push(R.mesh(vertices,atlas));vertices=[]}}
 function texture(w,h){let c=document.createElement('canvas');c.width=w;c.height=h;return c.getContext('2d')}
 function fill(ctx,col,x,y,w,h){ctx.fillStyle=col;ctx.fillRect(x,y,w,h)}
 function write(ctx,str,x,y,size,col='#fff',weight=600,limit=900,align='left'){
  ctx.fillStyle=col;ctx.textAlign=align;ctx.font=weight+' '+size+'px "Segoe UI","Microsoft YaHei",sans-serif';ctx.fillText(str,x,y,limit)
 }
 function uv(x,y,w,h,W=1024,H=1024){return [(x+1)/W,(y+1)/H,(x+w-1)/W,(y+h-1)/H]}
 function outline(ctx,pts,c,w=2){ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();for(const p of pts)ctx.lineTo(...p);ctx.stroke()}
 function disc(ctx,x,y,r,col){ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.fillStyle=col;ctx.fill()}
 // Original vector illustrations on the two lobby panels.
 function poster(j){
  const c=texture(1024,1024),paper='#fff2d6',ink='#132f39',tint=j?'#f9bc73':'#7adcbe';
  fill(c,j?'#a74327':'#10525b',0,0,1024,1024);
  fill(c,tint,0,0,1024,15);
  write(c,j?(EN?"02   /   READ THE FLOOR":'02   /   看懂地面'):(EN?"01   /   THE MUSEUM":'01   /   认识博物馆'),68,93,35,paper,600);
  write(c,'LOBBY   0'+(j+1),950,91,25,tint,650,360,'right');
  write(c,j?(EN?"A hidden message":'地面藏着一句话'):(EN?"Why save a computer?":'计算机历史博物馆'),64,217,EN?82:89,paper,720,901);
  write(c,j?'THE  PUNCHED  CARD':'COMPUTER  HISTORY  MUSEUM',68,279,33,tint,600);
  for(let a=0;a<34;a++)for(let b=0;b<14;b++)fill(c,'#ffffff24',68+27*a,340+28*b,2,2);
  if(!j){
   // Bead frame and engraved brass wheels
   c.save();c.translate(77,370);c.transform(1,.074,-.18,.894,60,-33);
   fill(c,ink,0,0,555,412);fill(c,'#f3b369',0,0,555,13);fill(c,'#db8950',0,399,555,13);
   for(let i=0;i<10;i++){
    let x=39+53*i;fill(c,'#f0cd8b',x-2,16,4,382);
    for(let k=0;k<7;k++){
     let y=k<2?44+k*34+(i%3===0?24:0):386-(k-2)*34-((6-k)<(i*13)%5?48:0);
     fill(c,k<2?'#ef8550':tint,x-21,y-14,42,28);fill(c,k<2?'#ffbd7d':paper,x-20,y-12,40,5);
    }
   }
   fill(c,paper,0,142,555,14);fill(c,'#dc8a58',0,156,555,9);c.restore();
   for(const [x,y,r,n,col,ang] of [[798,486,109,16,'#e8b05e',.12],[699,656,77,12,'#ff9155',.03],[882,694,44,9,tint,.33]]){
    c.save();c.translate(x,y);c.rotate(ang);
    for(let k=0;k<n;k++){c.rotate(tau/n);fill(c,col,-r*.10,-r*1.1,r*.2,r*.29)}
    disc(c,0,0,r*.93,col);disc(c,0,0,r*.75,ink);
    for(let k=0;k<6;k++){c.rotate(PI/3);fill(c,col,-.067*r,0,.134*r,r*.79)}
    disc(c,0,0,r*.34,col);disc(c,0,0,r*.13,ink);c.restore()
   }
  }else{
   c.save();c.translate(500,530);c.rotate(-.135);c.transform(1,0,-.13,1,0,0);
   for(let a=2;a>=0;a--){
    c.save();c.translate(a*19,a*34);fill(c,['#ffedc4','#eb9957','#6e2920'][a],-393,-146,790,277);
    if(a===0){
     write(c,'C   H   M      /      8 0    C O L U M N S',-365,-104,21,ink,700);
     for(let k=0;k<48;k++)for(let q=0;q<12;q++){
      const x=-366+k*15.4,y=-83+q*16.5;
      fill(c,L.punch[10+k].includes(q)?'#783f2b':'#e1ca9f',x,y,8,13)
     }
    }c.restore()
   }c.restore();
  }
  fill(c,'#fff2d667',67,811,886,2);
  write(c,j?(EN?"Find the letters in the dark tiles":'读出藏在深色地砖里的字母'):(EN?"Machines, memories and the people behind them":'看机器、文献与人留下的故事'),67,888,EN?38:40,paper,560,862);
  write(c,(EN?"READ THE STORY":'点 击 阅 读'),68,966,32,tint);
  outline(c,[[854,950],[947,950],[919,928],[947,950],[919,972]],tint,5);
  return c.canvas
 }
 function lobby(){
  let [x,y]=fromPlan(802,873);
  const B=(u,v,z,w,d,h,col)=>block(x+u,y+v,z,w,d,h,col);
  // Fluted wall, a deep reveal, bronze trim and luminous doorway.
  for(let side of [-1,1]){
   B(side*6.64,.51,2.18,9,.44,4.36,'967053');
   for(let j=0;j<74;j++)B(side*(2.24+j*.119),.23,2.22,.086,.15,4.44,j%3?'bb906c':'c49a75');
   B(side*2.08,-.045,1.48,.26,1.01,2.96,'1d3033');
   B(side*1.936,-.57,1.5,.038,.04,3,'ffe0a7');
   B(side*2.325,-.15,1.5,.045,.83,3,'835b40');
   B(side*6.1,.02,.11,7.91,.47,.22,'192b2e');
   for(const k of [-.58,-.22,.15,.52]){
    B(side*2.08,k,.022,.37,.27,.044,'453a30')
   }
  }
  B(0,-.023,3.376,4.45,1.09,1.052,'182f34');
  B(0,-.08,4.147,4.47,1.01,.49,'203638');
  B(0,-.605,2.89,4.45,.085,.059,'ffcd85');
  B(0,-.627,3.905,4.48,.09,.032,'b28c5d');
  B(0,-.66,2.927,3.87,.055,.027,'fff1c7');
  for(let s of [-1,1])for(let k=0;k<5;k++)B(s*(1.92-.10*k),-.612,4.15,.036,.035,.14,'cda16a');
  for(const [j,[px,py,a]] of L.lobby.entries()){
   const co=(z,w,d,h,color,v=0,u=0)=>block(px,py,z,w,d,h,color,a,u,v);
   co(.07,3.68,.47,.14,'253339');co(.19,3.6,.29,.14,'443c32');
   co(1.64,3.68,.24,2.94,'192e33');
   co(1.66,3.565,.04,2.823,'e4be87',-.138);
   co(3.156,3.69,.35,.075,'1b3032');co(3.113,3.46,.17,.022,'ffdbc1',-.10);
   for(let k of [-1,1])co(1.63,.034,.045,2.92,'ceb093',-.13,1.827*k)
  }
  collect(base);
  for(const [j,[px,py,a]] of L.lobby.entries()){
   face(px,py,1.66,3.51,2.77,a,-.166,uv(0,0,1024,1024));
   face(px,py,1.66,3.51,2.77,a+PI,-.166,uv(0,0,1024,1024));
   panels.push(bounds(px,py,1.6,3.78,.37,3.14,a,{info:j+1}));
   collect(base,poster(j))
  }
  const c=texture(1024,256);fill(c,'#182f34',0,0,1024,256);
  write(c,'R E V O L U T I O N',512,116,91,'#ffd493',700,897,'center');
  write(c,(EN?"The First 2,000 Years of Computing":'计算的前两千年    /    主展入口'),512,207,EN?43:46,'#fff5da',500,880,'center');
  face(x,y,3.40,4.39,.91,0,-.584,uv(0,0,1024,256,1024,256));
  collect(base,c.canvas)
 }
 function architecture(){
  // Stone tiles in the foyer, dark cork in the galleries.
  flat(0,0,-.028,100,138,'696f70');
  const [cx,cy]=fromPlan(802,873);
  for(const s of [-1,1])walls.push(bounds(cx+s*6.54,cy+.52,1.55,9.25,.44,3.1));
  flat(cx,cy-9.12,-.012,48,21.1,'a59b8b');
  for(let i=-8;i<9;i++)for(let j=0;j<11;j++)flat(cx+1.44*i,cy+.356-1.44*j,-.005,1.431,1.431,['dbd2bd','d8d0ba','d8cfbb','d6cdb9'][(i*i+2*j*j)%4]);
  for(let i=0;i<L.punch.length;i++)for(let j of L.punch[i]){
   flat(cx+.127*(i-39.5),cy-2.91+.249*(5.5-j),.001,.079,.167,(i+j)%3?'655f56':'897866')
  }
  for(let side of [-1,1]){
   flat(cx+side*1.79,cy-4.5,.003,.037,14,'96734b');flat(cx+side*1.84,cy-4.5,.003,.014,14,'f7e0ad');
   for(let i=0;i<11;i++)flat(cx+side*1.81,cy-i*.86,.006,.095,.19,'654f3d')
  }
  flat(0,0,4.5,110,138,'252f31');
  for(let y=-55;y<39;y+=2.3){
   block(0,y,4.353,82,.087,.228,'384347');
   for(let x=-33;x<32;x+=4)block(x,y,4.221,2.48,.12,.05,'fff4d2')
  }
  for(let i=-6;i<=6;i++){
   const x=cx+i*1.415;
   for(let j=0;j<3;j++){
    block(x,cy-1-3.45*j,4.237,.120,3.39,.141,'394143');
    block(x,cy-1-3.45*j,4.159,.074,2.98,.036,'fff0c5')
   }
  }
  for (let i=0;i<L.wall.length;i++){
   const [x,y,u,v]=L.wall[i],p=fromPlan(x,y),q=fromPlan(u,v),h=i<L.tall?4.5:(x>750&&x<900&&y>500&&y<635?3.04:3.53);
   line(p,q,h/2,.147,h,i%3?'dbd7ca':'c9c7ba');line(p,q,.089,.191,.178,'273d42');line(p,q,h-.11,.171,.149,'273a3c');line(p,q,h-.2,.181,.035,'e6a166');
   walls.push(bounds((p[0]+q[0])/2,(p[1]+q[1])/2,h/2,hypot(q[0]-p[0],q[1]-p[1])+.06,.164,h,Math.atan2(q[1]-p[1],q[0]-p[0])))
  }
  for(let j=1;j<L.route.length;j++){
   const p=fromPlan(...L.route[j-1]),q=fromPlan(...L.route[j]);if(p[1]<cy-.2||q[1]<cy-.2)continue;
   const d=hypot(q[0]-p[0],q[1]-p[1]),a=Math.atan2(q[1]-p[1],q[0]-p[0]);
   for(let i=.15;i<d;i+=.56)flat(p[0]+i*cos(a),p[1]+i*sin(a),.01,.29,.037,'e6ba7e',a)
  }
  for(let k of [0,1,2])for(let s of [-1,1])flat(cx+s*.145,cy-2.17-k*.36,.012,.366,.064,'a55424',-s*.55);
  collect(base);lobby();
  const c=texture(1024,1024);
  for(let i=1;i<=19;i++){
   const [title,en,col,start,end,x,y,bx,by,a,w]=L.z[i];
   let px=((i-1)%2)*512,py=Math.floor((i-1)/2)*102;
   fill(c,'#142e34',px,py,512,102);fill(c,'#'+col,px,py,104,102);
   write(c,('0'+i).slice(-2),px+51,py+72,56,'#fff',700,90,'center');
   write(c,title,px+306,py+49,38,'#fff9df',650,378,'center');
   write(c,en,px+306,py+84,21,'#a4d3ce',600,381,'center');
   const rot=i<3?0:Math.atan2(L.z[i][11]-x,y-L.z[i][12]);
   block(x,y,3.24,3.31,.126,.728,'173039',rot);
   for(let f of [rot,rot+PI])face(x,y,3.24,3.27,.662,f,-.068,uv(px,py,512,102));
   for(let k of [-1,1])block(x,y,3.968,.021,.021,.79,'566269',rot,k*1.33);
   block(bx,by,1.32,w,.127,2.42,'162f37',a);block(bx,by,.077,w,.38,.154,'253435',a);
   block(bx,by,2.53,w,.146,.045,col,a);
   for(let f of [a,a+PI])face(bx,by,2.294,w-.045,.391,f,-.071,uv(px,py,512,102));
   panels.push(bounds(bx,by,1.331,w,.176,2.46,a,{zone:i}))
  }
  collect(base,c.canvas);
  for(const [zone,x,y,a,w,d,z0,step,rows] of L.shelves){
   const h=z0+(rows-1)*step;
   bays.push(bounds(x,y,max(.875,h/2+.266),w,d,max(1.75,h+.532),a,{zone}));
  }
 }
 function putZone(z,data){
  if(groups.has(z))return;
  let pieces=[],faces=[],g=L.z[z],sign=texture(512,512),accent='#'+g[2];
  const {r,items}=data,xx=g[7],yy=g[8],a=g[9],w=g[10];
  fill(sign,'#162f37',0,0,512,512);
  write(sign,r.question,256,53,EN?31:33,'#ffc681',700,475,'center');
  for(let j=0;j<3;j++){
   write(sign,[z==1?(EN?"From the lobby":'从序厅开始'):(EN?"From ":'接上 ')+L.z[z-1][0],(EN?"HISTORICAL CONTEXT":'历 史 背 景'),(EN?"LOOK CLOSER":'本 区 看 点')][j],256,109+120*j,23,'#7ce2c7',650,465,'center');
   const line=r.short[j];
   if(EN&&line.length>32){
    let b=line.lastIndexOf(' ',Math.ceil(line.length/2)+3);
    if(b<7)b=line.indexOf(' ',Math.floor(line.length/2));
    if(b>0){for(const [k,t] of [line.slice(0,b),line.slice(b+1)].entries())write(sign,t,256,142+120*j+k*29,25,'#fff3dc',550,475,'center');continue}
   }
   write(sign,line,256,159+120*j,EN?27:30,'#fff3dc',550,471,'center')
  }
  fill(sign,accent,32,435,448,57);write(sign,(EN?"Explore the gallery  →":'点击展板  /  读故事 · 看展品'),256,473,25,'#fff',650,415,'center');
  for(const k of [a,a+PI])face(xx,yy,1.124,w-.046,1.907,k,-.072,uv(0,0,512,512,512,512));
  collect(pieces,sign.canvas);
  const counts=new Map();
  for(const r of items)counts.set(r[2],max(counts.get(r[2])||0,r[5]+r[9]+.22));
  for(const [k,height] of counts){
   const [,x,y,a,w,d,z0,step,rows]=L.shelves[k],h=max(height,z0+(rows-1)*step+.43);
   const m=(u,v,Z,W,D,H,col)=>block(x,y,Z,W,D,H,col,a,u,v);
   m(0,.002,(z0-.06)/2,w,d-.023,z0-.06,'c8c9c5');m(0,d/2+.005,h/2,w,.042,h,'e6e1d3');m(0,-.02,.062,w-.076,d-.044,.124,'172634');
   for(let j of [-1,1])m((w/2-.018)*j,0,h/2,.041,d,h,'acb4b1');
   m(0,0,h-.087,w,d+.045,.174,'1b303c');m(0,-d/2-.026,h-.012,w,.016,.024,g[2]);m(0,-d/2+.036,h-.19,w-.08,.069,.032,'fff0c8');
   for(let j=3;j>=1;j--)flat(x,y,-.026+j*-.0003,w+j*.16,d+j*.14,['','495156','565e61','60676a'][j],a);
   for(let j=0;j<rows;j++){
    const t=z0+j*step;
    m(0,-.014,t-.045,w,d+.063,.09,'efeada');m(0,-d/2-.05,t-.069,w,.036,.128,'efeade');
    m(0,-d/2-.05,t-.134,w,.037,.009,'ec7826');
   }
  }
  collect(pieces);
  const W=1024,H=2**Math.ceil(Math.log2(Math.ceil(items.length/4)*40)),ct=texture(W,H);
  fill(ct,'#fff4d7',0,0,W,H);
  for(const [j,r] of items.entries()){
   const [n,cn,b,x,y,h,ang,s,t,v,ex,ey,ez,lx,ly,lz,X,Y,Z,pitch]=r,px=j%4*256,py=Math.floor(j/4)*40;
   fill(ct,'#f3e7ce',px,py,256,40);fill(ct,'#1c4148',px,py,61,40);
   write(ct,String(n).padStart(4,'0'),px+30,py+28,20,'#ffe5ad',700,54,'center');
   if(EN&&cn.length>18){
    const s=cn.length>43?cn.slice(0,41).replace(/\s+\S{0,6}$/,'')+'…':cn;
    const k=s.lastIndexOf(' ',Math.ceil(s.length/2)+3);
    const cut=k<6?Math.ceil(s.length/2):k;
    write(ct,s.slice(0,cut),px+68,py+17,17,'#152f32',650,182);
    write(ct,s.slice(cut).trim(),px+68,py+34,17,'#152f32',650,182)
   }else write(ct,cn,px+68,py+28,EN?19:22,'#152f32',650,182);
   face(X,Y,Z,pitch-.035,.106,ang,-.008,uv(px,py,256,40,W,H));
   objIds.set(n,r);
   for(let j=2;j>0;j--)flat(x,y,h+.0016-j*.0004,s*(.87+j*.12),t+.025*j,j===1?'b6b4ab':'d8d4c8',ang);
   const o={n,zoneId:z,r};
   faces.push(bounds(x,y,h+.009+v*.5,min(s+.046,pitch*.984),t+.017,v+.018,ang,o),
   bounds(X,Y,Z,pitch*.994,.034,.126,ang,o));
  }
  collect(pieces,ct.canvas);
  groups.set(z,{pieces,faces,objects:[]})
 }
 function putObjects(z,gen){
  const group=groups.get(z);if(!group||group.objects.length)return;
  for(const {n,pos,col} of gen){
   const r=objIds.get(n);if(!r)continue;
   const v=new Float32Array(pos.length/3*8);
   for(let i=0,p=0;i<pos.length;i+=3,p+=8){v[p]=pos[i];v[p+1]=pos[i+1];v[p+2]=pos[i+2];v[p+3]=col[i];v[p+4]=col[i+1];v[p+5]=col[i+2];v[p+6]=-1}
   // Batch nearby exhibits by cabinet to keep the number of draw calls small.
   group.objects.push({b:r[2],v});
  }
  const packed=new Map();
  for(const {b,v} of group.objects){if(!packed.has(b))packed.set(b,[]);packed.get(b).push(v)}
  group.objects=Array.from(packed,([b,arr])=>{
   let count=0;for(const a of arr)count+=a.length;let mesh=new Float32Array(count);let start=0;for(const a of arr){mesh.set(a,start);start+=a.length}
   return {b:bays[b],mesh:R.mesh(mesh)}
  })
 }
 function remove(z){
  let group=groups.get(z);if(group){for(const m of group.pieces)R.release(m);for(const o of group.objects)R.release(o.mesh);groups.delete(z)}
 }
 function distance(b,x,y){const [u,v]=local(b,x,y);return hypot(max(0,abs(u)-b.w),max(0,abs(v)-b.d))}
 function nearby(x,y){
  const scores=L.z.map((g,i)=>g?min(hypot(g[5]-x,g[6]-y),hypot(g[7]-x,g[8]-y)+.38):10000);
  for(const b of bays)if(abs(b.x-x)<16&&abs(b.y-y)<16)scores[b.zone]=min(scores[b.zone],distance(b,x,y));
  return scores.map((d,i)=>({i,d})).filter(t=>t.i).sort((a,b)=>a.d-b.d)
 }
 function free(x,y){
  for(const w of walls)if(abs(x-w.x)<w.w+.4&&abs(y-w.y)<w.w+.4&&distance(w,x,y)<.192)return false;
  for(const p of panels){const [u,v]=local(p,x,y);if(abs(u)<p.w+.23&&abs(v)<.45)return false}
  for(const b of bays)if(abs(x-b.x)<b.w+b.d+.43&&abs(y-b.y)<b.w+b.d+.43){
   const [u,v]=local(b,x,y);if(abs(u)<b.w+.209&&abs(v)<b.d+.26)return false
  }
  return true
 }
 function hit(b,o,d,maxD){
  const [x,y]=local(b,o[0],o[1]),dx=d[0]*b.c+d[1]*b.s,dy=d[1]*b.c-d[0]*b.s;
  let t=.001,end=maxD;
  for(const [u,v,w] of [[x,dx,b.w],[y,dy,b.d],[o[2]-b.z,d[2],b.h]]){
   if(abs(v)<.00001){if(abs(u)>w)return Infinity;continue}
   let r=(-w-u)/v,s=(w-u)/v;
   t=max(t,min(r,s));end=min(end,max(r,s));
   if(end<t)return Infinity
  }
  return t
 }
 function pick(o,d){
  let limit=9,p=null;
  for(const w of walls)if(abs(w.x-o[0])<w.w+15&&abs(w.y-o[1])<w.w+15)limit=min(limit,hit(w,o,d,limit));
  for(const b of panels){
   const f=hit(b,o,d,limit);if(f<limit){p=b;limit=f}
  }
  for(const b of bays){
   if(abs(o[0]-b.x)>12||abs(o[1]-b.y)>12)continue;
   const [u,v]=local(b,o[0],o[1]);
   const dx=d[0]*b.c+d[1]*b.s,dy=d[1]*b.c-d[0]*b.s;
   if(v<0&&dy>0&&abs(u+dx*(-b.d-v)/dy)<b.w)continue;
   const f=hit(b,o,d,limit);if(f<limit){limit=f;p=null}
  }
  for(const {faces} of groups.values())for(const b of faces){
   if(abs(b.x-o[0])>limit*1.8+1||abs(b.y-o[1])>limit*1.8+1)continue;
   if((o[1]-b.y)*b.c-(o[0]-b.x)*b.s>0)continue;
   let t=hit(b,o,d,limit);if(t<limit){limit=t;p=b}
  }
  return p
 }
 function draw(cam,moving){
  const draw=base.slice(),[x,y,,a]=cam;
  for(const g of groups.values()){
   draw.push(...g.pieces);
   for(const {b,mesh} of g.objects){
    const s=(b.x-x)*sin(a)+(b.y-y)*cos(a);
    if(s> -b.w-b.d&&distance(b,x,y)<(R.hardware?14:moving?4.4:8.6))draw.push(mesh)
   }
  }
  R.draw(cam,draw,moving);
 }
 architecture();
 return {draw,pick,free,nearby,putZone,putObjects,groups,remove,panels,bays,local,fromPlan}
};
