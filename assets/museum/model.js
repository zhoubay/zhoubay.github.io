/* Exhibit geometry from the local Blender museum, decoded one gallery at a time. */
(function(){
'use strict';
const tr=(zh,en)=>document.documentElement?.lang==='en'?en:zh;
const current=document.currentScript, directory=new URL('meshes/',(current && current.src)||document.baseURI);
const active=new Map(),cache=new Map();
// Exhibits whose original display includes an image material omitted in the web edition.
const unprinted=new Set([24,36,39,44,45,55,59,69,73,82,83,84,85,87,100,101,115,116,117,119,124,128,135,136,137,138,160,161,164,169,177,183,193,194,195,196,197,198,220,221,222,223,226,227,228,229,230,231,232,234,235,238,261,266,267,268,269,271,272,274,275,276,277,278,283,289,310,330,337,340,362,364,387,389,390,391,392,393,394,396,397,398,399,400,401,402,403,404,408,423,424,444,445,446,447,448,449,450,451,452,453,454,455,456,463,490,492,494,495,501,502,508,511,513,529,539,566,577,587,588,596,600,642,643,644,645,646,647,648,669,680,681,682,683,684,685,945,946,947,948,949,950,951,963,964,975,1028,1040,1055,1057,1072,1073,1083,1096,1097,1098,1099,1100]);
const end=[0,90,119,138,162,198,232,278,367,369,405,456,605,651,685,773,851,951,1032,1100];
const zone=n=>end.findIndex(last=>last>=n);
async function unpack(z,encoded){
  const txt=atob(encoded),buf=new Uint8Array(txt.length);
  for(let i=0;i<txt.length;i++)buf[i]=txt.charCodeAt(i);
  if(!window.DecompressionStream)throw Error(tr('请更新浏览器以查看三维展品','Update your browser to view 3D models.'));
  const stream=new Blob([buf]).stream().pipeThrough(new DecompressionStream('deflate'));
  const raw=await new Response(stream).arrayBuffer(),src=new Uint8Array(raw),v=new DataView(raw);
  const count=end[z]-end[z-1];
  if(v.getUint16(0,true)!==z||v.getUint16(2,true)!==count)throw Error(tr('模型目录不匹配','The model index does not match this gallery.'));
  let p=4;const models=[];
  // Three planar delta streams; low and high bytes are separated for repeated mechanical parts.
  function read(m){
    const out=new Uint16Array(m*3),upper=p+3*m;
    for(let a=0;a<3;a++){
      let q=0;
      for(let j=a,k=p+a*m,h=upper+a*m;j<3*m;j+=3)out[j]=q=(q+src[k++]+(src[h++]<<8))&65535;
    }
    p+=6*m;return out;
  }
  for(let step=1;step<=count;step++){
    const n=v.getUint16(p,true),nv=v.getUint16(p+2,true),nf=v.getUint32(p+4,true);
    if(n!==step+end[z-1]||nv<3||nf<1||p+48+nv*6+9*nf>src.length)throw Error(tr('展品数据不完整','The exhibit data is incomplete.'));
    const [x0,y0,z0,w,d,h,tx,ty,tz,yaw]=Array.from({length:10},(_,j)=>v.getFloat32(p+8+j*4,true));
    p+=48;
    const ca=Math.cos(yaw),sa=Math.sin(yaw),verts=read(nv),faces=read(nf);
    const coords=new Float32Array(nv*3),pos=new Float32Array(nf*9),col=new Float32Array(nf*9);
    for(let i=0;i<verts.length;i+=3){
      const a=x0+verts[i]*w/65535,b=y0+verts[i+1]*d/65535;
      coords[i]=tx+ca*a-sa*b;coords[i+1]=ty+sa*a+ca*b;
      coords[i+2]=tz+z0+verts[i+2]*h/65535;
    }
    for(let i=0,j=0;i<nf;i++){
      const red=src[p+i]/255,green=src[p+i+nf]/255,blue=src[p+i+2*nf]/255;
      for(let k=0;k<3;k++){
        const a=faces[3*i+k]*3;
        if(a>=coords.length)throw Error(tr('展品几何不完整','The model geometry is incomplete.'));
        pos[j]=coords[a];col[j++]=red;pos[j]=coords[a+1];col[j++]=green;pos[j]=coords[a+2];col[j++]=blue;
      }
    }
    p+=3*nf;
    const x=x0+w*.5,y=y0+d*.5;
    models.push({n,pos,col,yaw,dims:[w,d,h],center:[tx+ca*x-sa*y,ty+sa*x+ca*y,tz+z0+h*.5]});
  }
  if(p!==src.length)throw Error(tr('模型数据长度不匹配','The model data has an unexpected length.'));
  return models;
}
function receive(z,encoded){
  const job=active.get(z);
  if(!job||job.received)return;
  job.received=true;
  unpack(z,encoded).then(items=>job.done(null,items),err=>job.done(err));
}
function load(z){
  z=Number(z);
  if(!Number.isInteger(z)||z<1||z>19)return Promise.reject(Error(tr('展区编号无效','Invalid gallery number.')));
  if(cache.has(z)){
    const models=cache.get(z);cache.delete(z);cache.set(z,models);return Promise.resolve(models);
  }
  if(active.has(z))return active.get(z).promise;
  const el=document.createElement('script'),job={};
  el.async=true;el.src=new URL(String(z).padStart(2,'0')+'.js',directory).href;
  job.promise=new Promise((resolve,reject)=>{
    const tid=setTimeout(()=>job.done(Error(tr('载入超时','Loading timed out.'))),28000);
    job.done=(err,models)=>{
      if(active.get(z)!==job)return;
      active.delete(z);clearTimeout(tid);el.onload=el.onerror=null;el.remove();
      if(err){reject(err);return}
      // Bound the retained CPU memory for a long walk. Scene buffers are owned by the host.
      cache.set(z,models);if(cache.size>4)cache.delete(cache.keys().next().value);
      resolve(models);
    };
    el.onerror=()=>job.done(Error(tr('模型载入失败','Could not load the model.')));
    el.onload=()=>{if(!job.received)job.done(Error(tr('模型数据缺失','Model data missing.')))};
  });
  active.set(z,job);
  document.head.appendChild(el);
  return job.promise;
}
// Isometric local viewer. Rebase to the object's center for fine parts.
function drawGL(canvas,coords,colors){
  const g=canvas.getContext('webgl',{alpha:true,antialias:true,depth:true,preserveDrawingBuffer:true});
  if(!g)return null;
  const prog=g.createProgram(),buffers=[];
  for(const [kind,source] of [[g.VERTEX_SHADER,'attribute vec3 a,b;varying lowp vec3 rgb;uniform mat3 proj;void main(){rgb=b;gl_Position=vec4(proj*a,1.);}'],[g.FRAGMENT_SHADER,'precision mediump float;varying lowp vec3 rgb;void main(){gl_FragColor=vec4(rgb,1.);}']]){
    const s=g.createShader(kind);g.shaderSource(s,source);g.compileShader(s);
    if(!g.getShaderParameter(s,g.COMPILE_STATUS))throw Error(tr('三维着色器不可用','The 3D shader is unavailable.'));
    g.attachShader(prog,s);g.deleteShader(s);
  }
  g.linkProgram(prog);if(!g.getProgramParameter(prog,g.LINK_STATUS))throw Error(tr('三维视图不可用','The 3D view is unavailable.'));
  g.useProgram(prog);
  for(const [name,data] of [['a',coords],['b',colors]]){
    const buf=g.createBuffer();buffers.push(buf);g.bindBuffer(g.ARRAY_BUFFER,buf);
    g.bufferData(g.ARRAY_BUFFER,data,g.STATIC_DRAW);
    const id=g.getAttribLocation(prog,name);g.enableVertexAttribArray(id);g.vertexAttribPointer(id,3,g.FLOAT,false,0,0);
  }
  const mat=g.getUniformLocation(prog,'proj');g.enable(g.DEPTH_TEST);g.depthFunc(g.LEQUAL);
  return {
    draw:(m)=>{g.viewport(0,0,canvas.width,canvas.height);g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT);g.uniformMatrix3fv(mat,false,m);g.drawArrays(g.TRIANGLES,0,coords.length/3)},
    release:()=>{buffers.forEach(b=>g.deleteBuffer(b));g.deleteProgram(prog);g.getExtension('WEBGL_lose_context')?.loseContext()}
  };
}
function drawCPU(canvas,coords,colors){
  const ctx=canvas.getContext('2d');let im,depth;
  const vertices=new Float32Array(coords.length);
  return {release:()=>{},draw(m){
    const W=canvas.width,H=canvas.height;
    if(!im||im.width!==W||im.height!==H){im=ctx.createImageData(W,H);depth=new Float32Array(W*H)}
    const px=im.data;depth.fill(Infinity);px.fill(0);
    for(let i=0;i<coords.length;i+=3){
      const x=coords[i],y=coords[i+1],z=coords[i+2];
      vertices[i]=(1+x*m[0]+y*m[3]+z*m[6])*W/2;
      vertices[i+1]=(1-x*m[1]-y*m[4]-z*m[7])*H/2;
      vertices[i+2]=x*m[2]+y*m[5]+z*m[8];
    }
    for(let i=0;i<vertices.length;i+=9){
      const a=vertices[i],b=vertices[i+1],z=vertices[i+2],u=vertices[i+3]-a,v=vertices[i+4]-b,r=vertices[i+6]-a,s=vertices[i+7]-b;
      const det=u*s-v*r;if(Math.abs(det)<.0001)continue;
      const l=Math.max(0,Math.floor(a+Math.min(0,u,r))),h=Math.min(W-1,Math.ceil(a+Math.max(0,u,r)));
      const t=Math.max(0,Math.floor(b+Math.min(0,v,s))),bot=Math.min(H-1,Math.ceil(b+Math.max(0,v,s)));
      const dz=vertices[i+5]-z,ez=vertices[i+8]-z,R=Math.round(colors[i]*255),G=Math.round(colors[i+1]*255),B=Math.round(colors[i+2]*255);
      for(let y=t;y<=bot;y++)for(let x=l;x<=h;x++){
        const X=x+.5-a,Y=y+.5-b,g=(s*X-r*Y)/det,j=(u*Y-v*X)/det;
        if(g<0||j<0||g+j>1)continue;
        const at=y*W+x,d=z+g*dz+j*ez;if(d>depth[at])continue;
        depth[at]=d;px[at*4]=R;px[at*4+1]=G;px[at*4+2]=B;px[at*4+3]=255;
      }
    }
    ctx.putImageData(im,0,0);
  }};
}
function mount(root,n){
  n=Number(n);
  let dead=false,render=null,job=0,observer=null,camera=null,canvas;
  const events=[],touch=new Map();
  function on(el,key,cb,options){el.addEventListener(key,cb,options);events.push(()=>el.removeEventListener(key,cb,options))}
  const box=document.createElement('div');
  box.style.cssText='height:100%;width:100%;position:relative;overflow:hidden;isolation:isolate;background:radial-gradient(ellipse at 50% 80%,#e3dfd0 0,#f5f2e8 61%,#eeebdf 100%);border-radius:inherit;color:#173746;';
  const hud=document.createElement('div');hud.style.cssText='position:absolute;inset:0;display:grid;place-items:center;font-size:14px;color:#31515a';
  box.append(hud);root.replaceChildren(box);
  function button(txt,title){
    const b=document.createElement('button');b.type='button';b.textContent=txt;b.title=title;b.setAttribute('aria-label',title);
    b.style.cssText='cursor:pointer;display:inline-flex;align-items:center;justify-content:center;border:1px solid #17374529;border-radius:6px;padding:4px 8px;min-width:30px;height:30px;background:#fffdf7ef;color:#173746;font:600 13px/1 system-ui,sans-serif;box-shadow:0 2px 3px #122b3610;';
    return b;
  }
  function resize(){
    if(!render||!camera||dead)return;
    const ratio=Math.min(2,window.devicePixelRatio||1);
    const W=Math.max(1,Math.round(box.clientWidth*ratio)),H=Math.max(1,Math.round(box.clientHeight*ratio));
    if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H}
    redraw();
  }
  function redraw(){
    if(dead||!render||!camera||job)return;
    job=requestAnimationFrame(()=>{
      job=0;if(dead||!render)return;
      const {a,e,m,z,dims}=camera;
      const ca=Math.cos(m+a),sa=Math.sin(m+a),ce=Math.cos(e),se=Math.sin(e);
      const W=canvas.width,H=canvas.height;
      const [w,d,h]=dims;
      const aw=Math.abs(Math.cos(a)),ad=Math.abs(Math.sin(a));
      const sx=aw*w+ad*d,sy=Math.abs(se)*(ad*w+aw*d)+ce*h;
      const scale=z*Math.min(.82*W/sx,.72*H/sy),X=2*scale/W,Y=2*scale/H,Z=1.8/Math.hypot(w,d,h);
      render.draw(new Float32Array([ca*X,-sa*se*Y,-sa*ce*Z,sa*X,ca*se*Y,ca*ce*Z,0,ce*Y,-se*Z]));
    });
  }
  function start(model){
    if(dead)return;
    const {pos,col,center,dims,yaw}=model;
    const xyz=new Float32Array(pos.length);
    for(let i=0;i<pos.length;i++)xyz[i]=pos[i]-center[i%3];
    function makeCanvas(){
      canvas=document.createElement('canvas');canvas.tabIndex=0;
      canvas.setAttribute('aria-label',tr('展品外观示意，可拖动旋转，方向键调角度，回车复位','3D model. Drag or use the arrow keys to rotate. Press Enter to reset.'));
      canvas.style.cssText='width:100%;height:100%;display:block;position:absolute;inset:0;touch-action:none;cursor:grab;outline-offset:-3px;';
      box.prepend(canvas);
    }
    box.replaceChildren();makeCanvas();
    let gpu;
    try{gpu=drawGL(canvas,xyz,col)}catch(_){canvas.remove();makeCanvas()}
    render=gpu||drawCPU(canvas,xyz,col);
    if(gpu)on(canvas,'webglcontextlost',ev=>{
      ev.preventDefault();
      if(dead)return;
      const old=canvas;makeCanvas();old.remove();
      render=drawCPU(canvas,xyz,col);bind();resize();
    });
    const bar=document.createElement('div'),hint=document.createElement('span'),controls=document.createElement('div');
    bar.style.cssText='display:flex;align-items:center;justify-content:space-between;position:absolute;inset:auto 9px 9px;pointer-events:none;gap:3px';
    hint.style.cssText='display:block;padding:4px;font:500 12px/1.35 system-ui,sans-serif;color:#294850;background:#f8f6ecdb;border-radius:5px';
    hint.textContent=unprinted.has(n)?tr('已略去图版 · 拖动旋转','Image omitted · Drag to rotate'):tr('外观示意 · 拖动旋转','3D model · Drag to rotate');
    controls.style.cssText='display:flex;gap:4px;pointer-events:auto;white-space:nowrap;';
    const minus=button('−',tr('缩小','Zoom out')),plus=button('＋',tr('放大','Zoom in')),home=button(tr('复位','Reset'),tr('恢复视角','Reset view'));
    controls.append(minus,plus,home);bar.append(hint,controls);box.append(bar);
    function reset(){
      camera={a:n===199?.07:-.31,e:n===199?.07:.26,m:yaw,z:1,dims};
      redraw();
    }
    function grow(k){camera.z=Math.min(3,Math.max(.45,camera.z*k));redraw()}
    function move(dx,dy){camera.a-=dx;camera.e=Math.max(-1.55,Math.min(1.55,camera.e+dy));redraw()}
    function dist(){const [[x,y],[a,b]]=[...touch.values()];return Math.max(1,Math.hypot(x-a,y-b))}
    on(minus,'click',()=>grow(1/1.2));on(plus,'click',()=>grow(1.2));on(home,'click',reset);
    function bind(){
      on(canvas,'pointerdown',e=>{
        if(e.button>0)return;
        e.preventDefault();canvas.setPointerCapture(e.pointerId);
        touch.set(e.pointerId,[e.clientX,e.clientY]);canvas.style.cursor='grabbing';
      });
      on(canvas,'pointermove',e=>{
        const point=touch.get(e.pointerId);if(!point)return;
        const scale=touch.size===2?dist():0;
        touch.set(e.pointerId,[e.clientX,e.clientY]);
        if(scale)grow(dist()/scale);else move((e.clientX-point[0])*.012,(e.clientY-point[1])*.012);
      });
      for(const key of ['pointercancel','pointerup','lostpointercapture'])on(canvas,key,e=>{
        touch.delete(e.pointerId);if(!touch.size)canvas.style.cursor='grab';
      });
      on(canvas,'wheel',e=>{e.preventDefault();grow(e.deltaY<0?1.12:1/1.12)},{passive:false});
      on(canvas,'dblclick',reset);
      on(canvas,'keydown',e=>{
        const k=e.key;
        if(k==='Enter')reset();
        else if(k==='+'||k==='=')grow(1.16);
        else if(k==='-')grow(1/1.16);
        else if(k.startsWith('Arrow'))move(k==='ArrowLeft'?-.13:k==='ArrowRight'?.13:0,k==='ArrowUp'?.10:k==='ArrowDown'?-.1:0);
        else return;
        e.preventDefault();e.stopPropagation();
      });
    }
    reset();bind();
    if(window.ResizeObserver){observer=new ResizeObserver(resize);observer.observe(box)}
    on(window,'resize',resize);resize();
  }
  function resolve(){
    hud.textContent=tr('加载展品外观…','Loading model…');
    load(zone(n)).then(list=>start(list[n-end[zone(n)-1]-1])).catch(err=>{
      if(dead)return;
      const b=button((!window.DecompressionStream?tr('请更新浏览器','Update your browser'):tr('点击重试','Try again'))+' ↻',tr('重新加载展品','Reload model'));
      on(b,'click',resolve);hud.replaceChildren(b);box.replaceChildren(hud);
    });
  }
  resolve();
  return ()=>{dead=true;observer?.disconnect();if(job)cancelAnimationFrame(job);events.forEach(f=>f());render?.release();box.remove()};
}
window.MuseumModel={load,receive,mount};
})();
