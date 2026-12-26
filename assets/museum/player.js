/* On-demand three-dimensional teaching models, adapted from the Blender exhibit library. */
(()=>{'use strict';
const base=new URL('.',document.currentScript.src);
const en=/^en(?:-|$)/i.test(document.documentElement.lang);
const assignment=[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,9,1,22,23,24,25,25,26,27,28,29,30,31,1,32,33,34,35,31,36,37,1,38,39,40,41,42,43,44,45,31,46,47,41,48,37,49,50,51,46,52,53,54,30,34,41,55,56,57,57,58,59,34,21,60,17,61,62,63,30,64,65,66,30,52,67,68,46,69,70,71,70,72,71,73,71,74,75,76,71,70,71,73,77,78,70,73,70,79,80,73,81,75,75,75,76,75,82,83,82,82,75,84,85,84,82,86,86,83,82,85,87,75,88,89,90,91,92,71,93,94,95,96,97,98,99,100,101,102,103,92,92,104,105,106,100,103,75,75,107,108,75,109,109,109,71,110,75,71,109,94,109,75,108,110,94,111,108,112,113,100,103,92,92,97,97,114,110,115,114,75,75,75,100,75,110,116,114,114,117,118,114,100,100,119,120,121,117,122,94,123,94,100,100,124,121,125,126,125,125,89,127,127,125,125,119,128,129,130,125,131,132,100,124,133,134,135,132,136,135,124,109,136,5,136,137,138,135,136,139,140,108,108,108,111,141,141,142,132,100,94,108,94,75,75,75,75,132,110,75,132,75,75,143,144,75,145,146,147,148,149,150,151,152,153,154,155,152,156,157,158,159,160,161,161,162,163,164,165,166,167,168,169,170,171,157,172,173,174,175,147,176,177,178,177,150,179,180,174,179,181,182,149,183,184,185,186,187,188,189,190,191,192,149,193,149,194,195,196,197,198,199,200,159,201,202,152,203,177,154,204,205,206,182,161,207,197,176,176,208,209,178,210,211,198,212,213,214,215,216,217,218,219,220,221,222,223,214,221,224,71,225,226,222,215,216,126,75,227,127,218,228,229,230,218,231,232,126,233,234,227,75,221,235,236,237,226,238,239,239,226,109,239,239,226,240,241,161,242,243,244,245,71,246,238,239,247,240,248,161,249,250,250,250,247,240,239,251,252,187,253,75,75,75,241,75,75,75,75,254,75,75,75,75,255,256,257,258,259,260,261,262,263,256,255,256,255,256,264,265,194,266,267,268,269,256,185,270,257,271,257,257,271,272,271,271,271,187,273,274,275,276,71,277,278,194,279,280,194,281,282,282,279,283,284,230,285,166,270,271,75,166,109,109,22,286,255,256,286,287,279,288,255,289,255,256,290,283,291,279,283,291,279,256,255,270,292,293,257,257,257,257,257,282,71,194,294,295,272,186,194,296,297,272,271,257,282,256,298,299,299,298,282,288,255,256,255,256,279,256,270,279,121,255,290,259,300,256,301,302,255,194,287,149,303,304,255,283,305,256,255,256,215,304,255,306,307,245,279,296,308,309,257,310,311,312,313,314,315,316,317,318,319,316,320,317,321,322,323,324,316,325,316,109,326,324,327,323,328,329,330,331,323,321,321,332,333,334,335,75,75,75,75,336,337,75,338,339,335,340,341,342,343,344,345,346,347,348,349,344,350,351,333,352,353,354,355,356,357,343,353,344,358,359,360,361,362,75,353,75,363,364,355,365,366,366,367,368,369,370,371,372,370,373,374,375,333,376,377,345,378,378,379,374,333,333,380,380,345,374,381,382,383,384,385,374,386,387,388,389,390,391,377,377,333,392,393,394,345,395,354,373,333,396,377,397,374,398,374,399,400,401,402,403,404,404,404,404,405,406,407,408,409,372,366,410,365,345,346,411,386,377,412,346,397,413,413,414,366,366,415,416,417,418,419,419,417,417,420,374,374,421,417,416,416,374,374,422,423,424,425,426,424,424,417,365,417,419,383,427,417,427,428,429,430,419,374,431,418,432,433,434,427,427,417,435,349,436,434,71,416,427,422,437,421,421,438,439,422,440,421,441,431,431,442,229,443,418,416,419,444,417,445,446,447,75,431,75,431,448,449,450,451,452,449,450,453,454,455,456,451,454,457,456,456,451,451,458,109,109,451,109,459,460,456,109,456,456,460,450,455,461,462,109,463,463,450,453,460,459,464,456,460,456,454,450,456,451,465,465,451,456,459,453,466,277,455,455,229,229,463,450,455,453,463,456,459,467,450,460,463,456,453,459,468,469,470,456,467,460,458,450,450,462,460,450,450,453,454,451,471,454,75,75,75,75,75,75,75,463,472,473,474,455,475,463,476,455,477,450,75,75,463,454,477,473,478,473,476,476,473,229,75,479,480,463,473,476,476,463,477,473,473,474,473,476,476,477,481,481,481,481,477,477,482,473,483,478,478,473,481,476,484,476,485,481,71,477,473,75,479,463,463,450,476,473,474,463,467,486,473,480,463,459,467,75,476,471,473,473,487,457,457,482,482,488,454,75,489,490,109,109,109,109,109,455,71,488,476,491,470,492,493,457,484,494,490,229,454,461,495,229,453,459,467,496,455,484,484,75,75,479,454,492,109,484,477,454,484,467,454,454,488,454,457,229,497,498,476,499,484,464,484,500,498,499,500,500];
const pending=new Map(),loaded=new Map(),mounts=new WeakMap();
function register(i,text,refs,data){
 if(!pending.has(i))return;
 const job=pending.get(i);pending.delete(i);
 loaded.set(i,{text,refs,data});
 if(loaded.size>16)loaded.delete(loaded.keys().next().value);
 job.ok(loaded.get(i))
}
function request(i){
 if(loaded.has(i))return Promise.resolve(loaded.get(i));
 if(pending.has(i))return pending.get(i).promise;
 let ok,fail;
 const promise=new Promise((resolve,reject)=>{ok=resolve;fail=reject});
 const node=document.createElement('script');
 node.src=new URL('motion/'+i+'.js',base).href;node.async=true;node.charset='utf-8';
 const job={promise,ok,fail};pending.set(i,job);
 const timer=setTimeout(clean,22000);
 function clean(){
  node.remove();clearTimeout(timer);node.onerror=node.onload=null;
  if(pending.get(i)===job){pending.delete(i);fail(new Error('Animation data unavailable'))}
 }
 node.onerror=node.onload=clean;document.head.append(node);
 return promise
}
async function decode(text){
 const bin=atob(text),bytes=Uint8Array.from(bin,c=>c.charCodeAt(0));
 const stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate'));
 const [count,bounds,base,tracks,tags]=JSON.parse(await new Response(stream).text());
 return {count,bounds:bounds.map(n=>n/10000),p:Float64Array.from(base,(n,k)=>k<count*11&&k%11<2?n:n/10000),tracks,tags}
}
const clamp=(v,a,b)=>Math.min(Math.max(v,a),b),rate=16;
const elem=(tag,name,txt)=>{const el=document.createElement(tag);if(name)el.className=name;if(txt!=null)el.textContent=txt;return el};
const cache=new Map();
function shape(k){
 if(cache.has(k))return cache.get(k);
 const v=[],f=[],tau=Math.PI*2,C=Math.cos,S=Math.sin;
 const vert=(x,y,z,a=0,b=0,c=0)=>v.push(x,y,z,a,b,c);
 function strip(a,b,n){
  for(let j=0;j<n;j++){
   const i=(j+1)%n;f.push(a+j,a+i,b+i,a+j,b+i,b+j)
  }
 }
 if(k===0||k===1||k>10){
  const curve=[];
  if(k===0)curve.push([-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5]);
  else if(k===1){for(let i=0;i<24;i++)curve.push([C(i*Math.PI/12),S(i*Math.PI/12)])}
  else{
   const n=k-10;
   for(let i=0;i<n;i++)for(const a of [-.5,-.31,-.145,.145,.31]){
    const ang=(i+a)*tau/n,r=Math.abs(a)<.2?1+1.85/n:1-2.3/n;
    curve.push([r*C(ang),r*S(ang)])
   }
  }
  const n=curve.length;
  for(const z of [-.5,.5])for(const p of curve)vert(...p,z);
  vert(0,0,-.5);vert(0,0,.5);strip(0,n,n);
  for(let j=0;j<n;j++){const i=(j+1)%n;f.push(2*n,i,j,2*n+1,j+n,i+n)}
 }else if(k===2){
  for(let j=0;j<9;j++){
   const a=(j/8-.5)*Math.PI;
   for(let i=0;i<14;i++){const p=i*Math.PI/7;vert(C(a)*C(p),C(a)*S(p),S(a))}
   if(j)strip((j-1)*14,j*14,14)
  }
  for(let j=f.length-3;j>=0;j-=3){
   const ids=f.slice(j,j+3);
   if(ids.filter(k=>k<14).length>1||ids.filter(k=>k>=112).length>1)f.splice(j,3)
  }
 }else if(k===3){
  for(let j=0;j<8;j++){
   const a=j*Math.PI/4;
   for(let i=0;i<30;i++){const p=i*Math.PI/15;vert(C(p),S(p),0,C(p)*C(a),S(p)*C(a),S(a))}
   strip(j*30,((j+1)%8)*30,30)
  }
 }else throw new Error('Unknown primitive');
 const mesh=[Float32Array.from(v,x=>Math.round(x*10000)/10000),Uint16Array.from(f,i=>i*3),new Float32Array(v.length/2)];
 cache.set(k,mesh);return mesh
}
const zhTemplate="\u003cdiv class=\"workbench\">\n\u003cdiv class=\"viewer\">\n\u003cdiv class=\"tools\">\u003cspan data-mp=\"kind\">三维示意\u003c/span>\n\u003cdiv class=\"row\">\u003cbutton data-mp=\"minus\" title=\"缩小\" aria-label=\"缩小\">\u003csvg viewBox=\"0 0 24 24\">\u003cpath d=\"M5 12h14\"/>\u003c/svg>\u003c/button>\u003cbutton data-mp=\"plus\" title=\"放大\" aria-label=\"放大\">\u003csvg viewBox=\"0 0 24 24\">\u003cpath d=\"M5 12h14M12 5v14\"/>\u003c/svg>\u003c/button>\n\u003cbutton data-mp=\"front\" title=\"恢复初始视角\">\u003csvg viewBox=\"0 0 24 24\">\u003cpath d=\"M4 10a8 8 0 1 1 1 7M4 4v6h6\"/>\u003c/svg>复位\u003c/button>\u003cbutton data-mp=\"marks\" aria-pressed=\"true\">标注\u003c/button>\u003c/div>\u003c/div>\n\u003cdiv data-mp=\"stage\" tabindex=\"0\" aria-label=\"三维模型。拖动旋转，滚轮或双指缩放。\">\u003ccanvas data-mp=\"model\">\u003c/canvas>\u003cdiv data-mp=\"labels\">\u003c/div>\u003c/div>\n\u003cdiv class=\"hint\">\u003cb>拖动旋转\u003c/b> · 滚轮或双指缩放 · 双击复位\u003c/div>\n\u003cdiv class=\"transport\">\n\u003cdiv class=\"seek\">\u003cinput data-mp=\"time\" type=\"range\" min=\"0\" max=\"3000\" step=\"1\" value=\"0\" aria-label=\"播放进度\">\u003cspan style=\"left:33.6%\">\u003c/span>\u003cspan style=\"left:66.4%\">\u003c/span>\u003c/div>\n\u003cdiv class=\"actions row spread\">\u003cdiv class=\"row\">\n\u003cbutton data-mp=\"play\">播放\u003c/button>\u003cbutton data-mp=\"again\" title=\"从头播放\">\u003csvg viewBox=\"0 0 24 24\">\u003cpath d=\"M3 12a9 9 0 1 0 3-6L3 9m0-6v6h6\"/>\u003c/svg>重播\u003c/button>\n\u003c/div>\u003cspan class=\"mono\" data-mp=\"clock\">0.0 / 15.0 s\u003c/span>\u003cselect data-mp=\"speed\" aria-label=\"播放速度\">\u003coption value=\".5\">0.5 倍速\u003c/option>\u003coption value=\"1\" selected>1 倍速\u003c/option>\u003coption value=\"1.5\">1.5 倍速\u003c/option>\u003coption value=\"2\">2 倍速\u003c/option>\u003c/select>\u003c/div>\n\u003c/div>\n\u003c/div>\n\u003cdiv class=\"notes\">\u003cdiv class=\"caption\">分三步看懂 · 点击任一步重看\u003c/div>\n\u003ch2 data-mp=\"title\">\u003c/h2>\n\u003cbutton class=\"lesson\" data-mp=\"s0\">\u003cspan class=\"row\">\u003cspan class=\"pip\">1\u003c/span>\u003cspan data-mp=\"p0\">\u003c/span>\u003ci>\u003c/i>\u003c/span>\u003cp data-mp=\"d0\">\u003c/p>\u003c/button>\n\u003cbutton class=\"lesson\" data-mp=\"s1\">\u003cspan class=\"row\">\u003cspan class=\"pip\">2\u003c/span>\u003cspan data-mp=\"p1\">\u003c/span>\u003ci>\u003c/i>\u003c/span>\u003cp data-mp=\"d1\">\u003c/p>\u003c/button>\n\u003cbutton class=\"lesson\" data-mp=\"s2\">\u003cspan class=\"row\">\u003cspan class=\"pip\">3\u003c/span>\u003cspan data-mp=\"p2\">\u003c/span>\u003ci>\u003c/i>\u003c/span>\u003cp data-mp=\"d2\">\u003c/p>\u003c/button>\n\u003c/div>\n\u003c/div>\n";
const ui={
 '三维示意':'3D model','缩小':'Zoom out','放大':'Zoom in','恢复初始视角':'Reset view','复位':'Reset','标注':'Labels',
 '三维模型。拖动旋转，滚轮或双指缩放。':'3D model. Drag to rotate. Scroll or pinch to zoom.',
 '拖动旋转':'Drag to rotate','滚轮或双指缩放':'Scroll or pinch to zoom','双击复位':'Double-click to reset',
 '播放进度':'Playback position','从头播放':'Start over','重播':'Restart','播放速度':'Playback speed','播放':'Play',
 ' 倍速':'×','分三步看懂 · 点击任一步重看':'Select a step to replay it'
};
const template=en?Object.entries(ui).sort(([a],[b])=>b.length-a.length).reduce((html,[zh,label])=>html.replaceAll(zh,label),zhTemplate):zhTemplate;
function localize(track,[text,labels],index){
 const names=new Map();
 for(const [,annotations] of track.tags)for(const point of annotations){
  const source=point[0];
  if(!names.has(source))names.set(source,labels[names.size]??source);
  point[0]=names.get(source)
 }
 return text[index]
}
function mount(root,n){
 mounts.get(root)?.();
 const id=Number(n),i=assignment[id-1],outer=elem('div','museum-motion');
 let gone=false,release=()=>{},retry=0;
 function destroy(){
  if(gone)return;gone=true;release();outer.remove();mounts.delete(root)
 }
 mounts.set(root,destroy);root.replaceChildren(outer);
 async function start(){
  if(gone)return;
  release();release=()=>{};
  const stamp=++retry;
  const status=elem('div','mp-status',en?'Loading the 3D model…':'正在打开三维示意…');status.setAttribute('role','status');outer.replaceChildren(status);
  const outdated=typeof DecompressionStream!=='function';
  try{
   if(!Number.isInteger(id)||i==null||outdated)throw new Error('Unavailable');
   const [{text,refs,data},captions]=await Promise.all([request(i),en?request('en/'+Math.floor(i/10)):null]);
   if(gone||stamp!==retry)return;
   const track=await decode(data);
   if(gone||stamp!==retry)return;
   const index=refs?refs[id]:0;
   release=run(outer,track,en?localize(track,captions.text[i%10],index):text[index]);
  }catch(err){
   if(gone||stamp!==retry)return;
   loaded.delete(i);outer.replaceChildren(status);
   if(en)loaded.delete('en/'+Math.floor(i/10));
   status.textContent=en?(outdated?'Please update your browser to open this 3D model.':'This 3D model could not load.'):(outdated?'此浏览器不能解压三维数据。请使用新版浏览器查看。':'没有载入这件展品的三维示意。');
   if(!outdated){const btn=elem('button','',en?'Try again':'重试');btn.type='button';btn.onclick=start;status.append(btn)}
  }
 }
 start();
 return destroy
}
function run(root,active,[title,parts,steps,archive]){
 root.innerHTML=template;
 const $=id=>root.querySelector('[data-mp="'+id+'"]'),stage=$('stage'),labels=$('labels');
 root.querySelectorAll('button').forEach(b=>b.type='button');
 let canvas=$('model'),yaw=.29,pitch=.32,zoom=1,tagsOn=true,time=0,speed=1,playing=true,last=0,raf=0,gone=false;
 const viewport={w:0,h:0};
 function fresh(){yaw=.29;pitch=.32;zoom=1;queue()}
 function resize(){
  const w=stage.clientWidth,h=stage.clientHeight;if(!w||!h)return;
  const ratio=Math.min(1.7,Math.max(1.1,window.devicePixelRatio||1),1500/w);
  canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);
  viewport.w=w;viewport.h=h;queue()
 }
function sample(frame,tm){
 const f=clamp(tm*rate,0,rate*3),i=Math.min(Math.floor(f),rate*3-1),u=f-i;
 const p=frame.p;
 for(const path of frame.tracks){
  const k=path[0],a=path[i+1],b=path[i+2],slot=k%11;
  if(k<frame.count*11&&slot===1){p[k]=u<.5?a:b;continue}
  let diff=b-a;
  if(k<frame.count*11&&slot>=8&&Math.abs(diff)>31416)diff-=Math.round(diff/62831.853)*62831.853;
  p[k]=(a+diff*u)/10000
 }
 let tag=frame.tags[0];
 for(const t of frame.tags){if(t[0]>f+.5)break;tag=t}
 return tag[1]
}
function axes(){
 const c=Math.cos(yaw),s=Math.sin(yaw),v=Math.sin(pitch),w=Math.cos(pitch);
 const {w:W,h:H}=viewport;
 const [x,y,z,dx,dy,dz]=active.bounds;
 const wide=Math.abs(c)*dx+Math.abs(s)*dy;
 const high=Math.abs(v)*(Math.abs(s)*dx+Math.abs(c)*dy)+Math.abs(w)*dz;
 const scale=zoom*Math.min(W*.86/Math.max(.5,wide),H*.86/Math.max(.5,high));
 return [x,y,z,c,s,v,w,scale,W,H]
}
function locate(a,X,Y,Z){
 const [x,y,z,c,s,v,w,scale,W,H]=a;
 X-=x;Y-=y;Z-=z;
 return [(c*X+s*Y)*scale+W/2,H/2-scale*((-s*X+c*Y)*v+w*Z)]
}
let tris=new Float32Array(16384);
function geometry(a){
 const p=active.p;
 const [ox,oy,oz,cy,sy,sp,cp,scale,W,H]=a;
 let len=0;
 for(let k=0;k<active.count*11;k+=11){
  const kind=p[k],color=p[k+1],X=p[k+2]-ox,Y=p[k+3]-oy,Z=p[k+4]-oz;
  const sx=p[k+5],sy0=p[k+6],sz=p[k+7];
  const [src,faces,out]=shape(kind);
  const m=Math.cos(p[k+8]),n=Math.sin(p[k+8]),c=Math.cos(p[k+9]),d=Math.sin(p[k+9]),e=Math.cos(p[k+10]),f=Math.sin(p[k+10]);
  for(let i=0,j=0;i<src.length;i+=6,j+=3){
   const x=sx*src[i]+sz*src[i+3],y=sy0*src[i+1]+sz*src[i+4],z=sz*(src[i+2]+src[i+5]);
   const py=m*y-n*z,pz=n*y+m*z,rx=c*x+d*pz;
   const wx=X+e*rx-f*py,wy=Y+f*rx+e*py,wz=Z+c*pz-d*x,depth=-sy*wx+cy*wy;
   out[j]=cy*wx+sy*wy;out[j+1]=sp*depth+cp*wz;out[j+2]=-cp*depth+sp*wz
  }
  if(len+faces.length*6>tris.length){
   const next=new Float32Array(Math.max(tris.length*2,len+faces.length*6));next.set(tris);tris=next
  }
  const r=(color>>16)&255,g=(color>>8)&255,b=color&255;
  for(let j=0;j<faces.length;j+=3){
   const A=faces[j],B=faces[j+1],C=faces[j+2];
   const xx=out[B]-out[A],xy=out[B+1]-out[A+1],xz=out[B+2]-out[A+2];
   const yx=out[C]-out[A],yy=out[C+1]-out[A+1],yz=out[C+2]-out[A+2];
   let nz=xx*yy-xy*yx;
   if(nz<=1e-9)continue;
   let nx=xy*yz-xz*yy,ny=xz*yx-xx*yz;
   const mag=1/Math.sqrt(nx*nx+ny*ny+nz*nz);nx*=mag;ny*=mag;nz*=mag;
   const brightness=.49+.51*Math.max(0,-.46*nx+.64*ny+.61*nz)+.14*Math.max(0,.78*nx+.22*ny+.32*nz);
   const shine=21*Math.pow(Math.max(0,-.31*nx+.39*ny+.86*nz),15)+11*(1-nz)*(1-nz);
   const red=clamp(r*brightness+shine,7,255),green=clamp(g*brightness+shine+3,9,255),blue=clamp(b*brightness+shine+7,10,255);
   for(let idx=j;idx<=j+2;idx++){
    const q=faces[idx];tris[len++]=out[q]*scale*2/W;tris[len++]=out[q+1]*scale*2/H;tris[len++]=-out[q+2]/32;
    tris[len++]=red;tris[len++]=green;tris[len++]=blue
   }
  }
 }
 return len
}
function hardware(){
 const gl=canvas.getContext('webgl',{alpha:true,antialias:true,depth:true,preserveDrawingBuffer:false});
 if(!gl)return null;
 const program=gl.createProgram();
 function shader(type,text){
  const sh=gl.createShader(type);gl.shaderSource(sh,text);gl.compileShader(sh);
  if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));
  gl.attachShader(program,sh);gl.deleteShader(sh)
 }
 shader(gl.VERTEX_SHADER,'attribute vec3 pos;attribute vec3 tint;varying vec3 color;void main(){gl_Position=vec4(pos,1.);color=tint/255.;}');
 shader(gl.FRAGMENT_SHADER,'precision mediump float;varying vec3 color;void main(){gl_FragColor=vec4(color,1.);}');
 gl.linkProgram(program);
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
 gl.useProgram(program);
 const buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
 release=()=>{gl.deleteBuffer(buffer);gl.deleteProgram(program);gl.getExtension('WEBGL_lose_context')?.loseContext()};
 for(const [name,offset]of [['pos',0],['tint',12]]){
  const index=gl.getAttribLocation(program,name);gl.vertexAttribPointer(index,3,gl.FLOAT,false,24,offset);gl.enableVertexAttribArray(index)
 }
 gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.clearColor(0,0,0,0);
 return len=>{
  gl.viewport(0,0,canvas.width,canvas.height);
  gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.bufferData(gl.ARRAY_BUFFER,tris.subarray(0,len),gl.STREAM_DRAW);gl.drawArrays(gl.TRIANGLES,0,len/6)
 }
}
// A depth buffer also works on machines with hardware acceleration disabled.
function software(){
 const ctx=canvas.getContext('2d');let img=null,zbuf=null;
 return len=>{
  const W=canvas.width,H=canvas.height;
  if(!img||img.width!==W||img.height!==H){img=ctx.createImageData(W,H);zbuf=new Float32Array(W*H)}
  img.data.fill(0);zbuf.fill(2);
  for(let i=0;i<len;i+=18){
   const ax=(tris[i]+1)*W*.5,ay=(1-tris[i+1])*H*.5,az=tris[i+2];
   const bx=(tris[i+6]+1)*W*.5,by=(1-tris[i+7])*H*.5,bz=tris[i+8]-az;
   const cx=(tris[i+12]+1)*W*.5,cy=(1-tris[i+13])*H*.5,cz=tris[i+14]-az;
   const lo=Math.max(0,Math.floor(Math.min(ax,bx,cx))),hi=Math.min(W-1,Math.ceil(Math.max(ax,bx,cx)));
   const l=Math.max(0,Math.floor(Math.min(ay,by,cy))),u=Math.min(H-1,Math.ceil(Math.max(ay,by,cy)));
   const den=(bx-ax)*(cy-ay)-(by-ay)*(cx-ax);
   if(Math.abs(den)<.000001)continue;
   const ux=(cy-ay)/den,uy=(ax-cx)/den,vx=(ay-by)/den,vy=(bx-ax)/den;
   for(let y=l;y<=u;y++){
    let f=ux*(lo+.5-ax)+uy*(y+.5-ay),g=vx*(lo+.5-ax)+vy*(y+.5-ay),idx=y*W+lo;
    for(let x=lo;x<=hi;x++,idx++,f+=ux,g+=vx){
     if(f<-.0001||g<-.0001||f+g>1.0001)continue;
     const z=az+bz*f+cz*g;
     if(z>zbuf[idx])continue;
     zbuf[idx]=z;const j=4*idx;
     img.data[j]=tris[i+3];img.data[j+1]=tris[i+4];img.data[j+2]=tris[i+5];img.data[j+3]=255
    }
   }
  }
  ctx.putImageData(img,0,0)
 }
}
let release=()=>{},paint;
try{paint=hardware()}catch(error){
 const replacement=canvas.cloneNode(false);canvas.replaceWith(replacement);canvas=replacement
}
if(!paint)paint=software();
canvas.addEventListener('webglcontextlost',e=>e.preventDefault());
canvas.addEventListener('webglcontextrestored',()=>{if(!gone){paint=hardware();queue()}});
const flags=Array.from({length:9},()=>{
 const line=elem('span','leader'),tag=elem('span','label');labels.append(line,tag);return [line,tag]
});
function annotate(a,tags){
 labels.hidden=!tagsOn;if(!tagsOn)return;
 const used=[],W=viewport.w,H=viewport.h;
 let n=0;
 function place(text,pt,mode){
  if(n>=flags.length)return;
  const [line,tag]=flags[n++];
  const x=pt[0],y=pt[1];
  if(x<0||x>W||y<0||y>H){tag.hidden=line.hidden=true;return}
  tag.hidden=line.hidden=false;
  const marker=mode>=0,hot=mode===Math.min(2,Math.floor(time));
  tag.className=marker?'marker'+(hot?' hot':''):'label';tag.textContent=text;
  const hw=marker?14:Math.min(W/2-10,12+Array.from(text).reduce((val,ch)=>val+(ch.charCodeAt(0)>255?6.6:4.1),0));
  const hh=15;
  let best=Infinity,xx=x,yy=y;
  const ang0=marker?Math.atan2(y-H/2,x-W/2):0;
  for(let k=0;k<25;k++){
   const ang=ang0+k*Math.PI/4,dist=marker?30+Math.floor(k/8)*14:k===0?0:26+Math.floor((k-1)/8)*17;
   const u=clamp(x+dist*Math.cos(ang),hw+5,W-hw-5),v=clamp(y+dist*Math.sin(ang),hh+5,H-hh-5);
   const distance=Math.hypot(u-x,v-y);
   let cost=distance+k*.22+(marker&&distance<24?120:0);
   for(const [px,py,pw,ph]of used)if(Math.abs(px-u)<hw+pw+2&&Math.abs(py-v)<hh+ph)cost+=500;
   if(cost<best){xx=u;yy=v;best=cost}
   if(cost<32)break
  }
  used.push([xx,yy,hw,hh]);tag.style.left=xx+'px';tag.style.top=yy+'px';
  const distance=Math.hypot(xx-x,yy-y);
  line.hidden=distance<12;
  line.style.cssText='left:'+x+'px;top:'+y+'px;width:'+Math.max(0,distance-11)+'px;transform:rotate('+Math.atan2(yy-y,xx-x)+'rad);'+(hot?'background:#ffad60':'')
 }
 for(const [text,x,y,z] of tags)place(text,locate(a,x/10000,y/10000,z/10000),-1);
 const p=active.p;
 for(let k=0;k<3;k++){const off=active.count*11+k*3;place(String(k+1),locate(a,p[off],p[off+1],p[off+2]),k)}
 for(;n<flags.length;n++)flags[n][0].hidden=flags[n][1].hidden=true
}
function redraw(){
 if(!active||!viewport.w)return;
 const tags=sample(active,time),a=axes();
 paint(geometry(a));annotate(a,tags)
}

 $('title').textContent=title;
 $('kind').textContent=en?(archive?'Artifact view':'3D model'):(archive?'资料与实物示意':'三维原理示意');
 for(let k=0;k<3;k++){$('p'+k).textContent=parts[k];$('d'+k).textContent=steps[k]}
 const clock=$('clock'),timebar=$('time'),play=$('play');
 let showing='';
 function display(){
  const p=Math.min(2,Math.floor(time)),state=p+':'+playing+':'+(time===3);
  timebar.value=Math.round(time*1000);
  clock.textContent=(time*5).toFixed(1)+' / 15 s';
  if(showing===state)return;
  showing=state;
  for(let k=0;k<3;k++){
   const step=$('s'+k);
   step.setAttribute('aria-current',p===k?'step':'false');
   step.querySelector('i').textContent=p===k?(en?(time===3?'Done':playing?'Playing':'Paused'):(time===3?'已完成':playing?'播放中':'当前')):''
  }
  const path=playing?'M8 5v14M16 5v14':'M6 4v16l13-8Z';
  play.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+path+'"/></svg>'+(en?(playing?'Pause':time===3?'Replay':'Play'):(playing?'暂停':time===3?'再播放':'播放'))
 }
 function queue(){if(!gone&&!raf)raf=requestAnimationFrame(frame)}
 function frame(stamp){
  raf=0;if(gone)return;
  if(playing&&!document.hidden){
   const dt=last?clamp((stamp-last)/1000,0,.115):0;last=stamp;
   time=Math.min(3,time+dt*speed/5);if(time===3)playing=false
  }
  display();redraw();
  if(playing&&!document.hidden)queue()
 }
 function seek(t,play=false){time=clamp(t,0,3);playing=play;last=0;display();queue()}
 function toggle(){seek(time>=3?0:time,!playing)}
$('play').onclick=toggle;$('again').onclick=()=>seek(0,true);
for(let j=0;j<3;j++)$('s'+j).onclick=()=>seek(j,true);
$('speed').onchange=e=>{speed=Number(e.target.value);last=0};
$('time').oninput=e=>seek(Number(e.target.value)/1000);
function size(newZoom){zoom=clamp(newZoom,.45,4);queue()}
$('minus').onclick=()=>size(zoom/1.2);$('plus').onclick=()=>size(zoom*1.2);
$('front').onclick=stage.ondblclick=fresh;
$('marks').onclick=()=>{tagsOn=!tagsOn;$('marks').setAttribute('aria-pressed',String(tagsOn));queue()};
const pointers=new Map();
stage.onpointerdown=e=>{
 if(e.button!==0)return;stage.focus({preventScroll:true});stage.setPointerCapture(e.pointerId);pointers.set(e.pointerId,[e.clientX,e.clientY]);stage.classList.add('drag')
};
stage.onpointermove=e=>{
 if(!pointers.has(e.pointerId))return;
 const [x,y]=pointers.get(e.pointerId);
 pointers.set(e.pointerId,[e.clientX,e.clientY]);
 if(pointers.size===1){
  yaw-=(e.clientX-x)*.008;pitch=clamp(pitch+(e.clientY-y)*.008,-1.545,1.545);
 }else{
  const [a,b]=Array.from(pointers.entries()).find(([k])=>k!==e.pointerId)[1];
  size(zoom*Math.hypot(e.clientX-a,e.clientY-b)/Math.max(1,Math.hypot(x-a,y-b)))
 }
 queue()
};
stage.onpointercancel=stage.onlostpointercapture=stage.onpointerup=e=>{pointers.delete(e.pointerId);if(!pointers.size)stage.classList.remove('drag')};
stage.addEventListener('wheel',e=>{e.preventDefault();size(zoom*Math.exp(-e.deltaY*.0011))},{passive:false});

 stage.onkeydown=e=>{
  if(e.altKey||e.ctrlKey||e.metaKey)return;
  if(e.key===' ')toggle();
  else if(e.key==='ArrowLeft')seek(time-.1);
  else if(e.key==='ArrowRight')seek(time+.1);
  else if(e.key==='Home')fresh();
  else return;
  e.preventDefault();e.stopPropagation()
 };
 function visibility(){last=0;if(!document.hidden)queue()}
 const observer=new ResizeObserver(resize);observer.observe(stage);
 document.addEventListener('visibilitychange',visibility);
 resize();display();redraw();
 return ()=>{
  gone=true;cancelAnimationFrame(raf);observer.disconnect();document.removeEventListener('visibilitychange',visibility);
  pointers.clear();release();canvas.width=canvas.height=1
 }
}
window.MuseumPlayer={mount,_motion:register};
})();
