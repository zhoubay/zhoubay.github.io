/* Tiny unlit triangle renderer. World units are metres, Z is up. Supports a
   CPU depth buffer on devices without hardware WebGL. No network imports. */
(function(){
'use strict';
const dot=(v,x,y,z)=>x*v[0]+y*v[1]+z*v[2];
function renderer(canvas){
 let gl=null;
 try { gl=canvas.getContext('webgl',{alpha:false,antialias:true,depth:true,preserveDrawingBuffer:false}); }catch(e){}
 const ctx=gl?null:canvas.getContext('2d',{alpha:false}), camera={}, gpu={};
 let image,pixels,depth,W=0,H=0;
 if(gl){
  const vs='attribute vec3 p,c;attribute vec2 t;varying highp vec2 uv;varying vec3 col;uniform vec3 eye,rt,up,fd;void main(){vec3 v=p-eye;float d=dot(v,fd);gl_Position=vec4(dot(v,rt),dot(v,up),1.001*d-.08,d);uv=t;col=c;}';
  const fs='precision mediump float;varying highp vec2 uv;varying vec3 col;uniform sampler2D pic;void main(){vec3 rgb=col;if(uv.x>=0.)rgb*=texture2D(pic,uv).rgb;gl_FragColor=vec4(rgb,1.);}';
  const program=gl.createProgram();
  for(const [type,s] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){
   const shader=gl.createShader(type);gl.shaderSource(shader,s);gl.compileShader(shader);
   if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(shader));
   gl.attachShader(program,shader);gl.deleteShader(shader)
  }
  gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  for(const key of ['eye','rt','up','fd'])gpu[key]=gl.getUniformLocation(program,key);
  for(const [key,n,offset] of [['p',3,0],['c',3,12],['t',2,24]]){
   const at=gl.getAttribLocation(program,key);gl.enableVertexAttribArray(at);gpu[key]={at,n,offset};
  }
  gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.clearColor(.83,.845,.824,1);
  gpu.white=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,gpu.white);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,1,1,0,gl.RGB,gl.UNSIGNED_BYTE,new Uint8Array([255,255,255]));
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
 }
 function mesh(points,atlas){
  const v=points instanceof Float32Array?points:Float32Array.from(points),m={count:v.length/8};
  if(gl){
   m.vbo=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,m.vbo);gl.bufferData(gl.ARRAY_BUFFER,v,gl.STATIC_DRAW);
   if(atlas){
    m.tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,m.tex);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,atlas);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    const pow=!(atlas.width&(atlas.width-1))&&!(atlas.height&(atlas.height-1));
    if(pow){gl.generateMipmap(gl.TEXTURE_2D);const ext=gl.getExtension('EXT_texture_filter_anisotropic');if(ext)gl.texParameterf(gl.TEXTURE_2D,ext.TEXTURE_MAX_ANISOTROPY_EXT,4)}
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,pow?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR);
   }
  }else{
   m.v=v;
   if(atlas){m.tw=atlas.width;m.th=atlas.height;m.data=atlas.getContext('2d').getImageData(0,0,m.tw,m.th).data}
  }
  return m
 }
 function release(m){if(gl&&m){gl.deleteBuffer(m.vbo);if(m.tex)gl.deleteTexture(m.tex)}}
 function setup(cam,move){
  const [x,y,z,a,b]=cam,ca=Math.cos(a),sa=Math.sin(a),cb=Math.cos(b),sb=Math.sin(b);
  let w=canvas.clientWidth||innerWidth,h=canvas.clientHeight||innerHeight;
  const aspect=w/h,scale=Math.min(devicePixelRatio||1,Math.sqrt((gl?3400000:move?220000:1060000)/(w*h)));
  w=Math.round(w*scale);h=Math.round(h*scale);
  if(W!==w||H!==h){
   W=canvas.width=w;H=canvas.height=h;
   if(gl)gl.viewport(0,0,W,H);
   else {image=ctx.createImageData(W,H);pixels=new Uint32Array(image.data.buffer);depth=new Float32Array(W*H)}
  }
  const half=cam[5]||Math.min(1.27,Math.max(.60,aspect*.596)),sy=1/half,sx=sy*aspect;
  camera.eye=cam.slice(0,3);camera.rt=[ca*sy,-sa*sy,0];camera.up=[-sa*sb*sx,-ca*sb*sx,cb*sx];camera.fd=[sa*cb,ca*cb,sb];
  camera.ray=(X,Y)=>camera.fd.map((k,i)=>k+X*camera.rt[i]/(sy*sy)+Y*camera.up[i]/(sx*sx));
  camera.project=p=>{let xx=p[0]-x,yy=p[1]-y,zz=p[2]-z,d=dot(camera.fd,xx,yy,zz);return d<=.04?null:[dot(camera.rt,xx,yy,zz)/d,dot(camera.up,xx,yy,zz)/d,d]};
 }
 function draw(cam,groups,moving){
  setup(cam,moving);
  if(gl){
   gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
   for(const key of ['eye','rt','up','fd'])gl.uniform3fv(gpu[key],camera[key]);
   for(const m of groups){
    if(!m||!m.count)continue;
    gl.bindBuffer(gl.ARRAY_BUFFER,m.vbo);
    for(const fmt of [gpu.p,gpu.c,gpu.t])gl.vertexAttribPointer(fmt.at,fmt.n,gl.FLOAT,false,32,fmt.offset);
    gl.bindTexture(gl.TEXTURE_2D,m.tex||gpu.white);
    gl.drawArrays(gl.TRIANGLES,0,m.count);
   }
  }else{
   depth.fill(0);pixels.fill(0xffd2d8d4);
   for(const m of groups)if(m&&m.count)software(m);
   ctx.putImageData(image,0,0)
  }
 }
 const tmp=[new Float64Array(6),new Float64Array(6),new Float64Array(6)];
 function software(m){
  const {eye,rt,up,fd}=camera,v=m.v;
  for(let i=0;i<v.length;i+=24){
   let reject=63,cross=false;
   for(let j=0;j<3;j++){
    const s=i+j*8,x=v[s]-eye[0],y=v[s+1]-eye[1],z=v[s+2]-eye[2],p=tmp[j];
    const u=p[0]=dot(rt,x,y,z),q=p[1]=dot(up,x,y,z),d=p[2]=dot(fd,x,y,z);
    p[3]=v[s+6];p[4]=v[s+7];
    if(d<.04)cross=true;
    reject&=(d<.04?1:0)|(u < -d?2:0)|(u>d?4:0)|(q < -d?8:0)|(q>d?16:0)|(d>80?32:0);
   }
   if(reject)continue;
   let list=tmp;
   if(cross){
    list=[];
    for(let j=0;j<3;j++){
     const a=tmp[(j+2)%3],b=tmp[j];
     if((a[2]<.04)!=(b[2]<.04)){
      const f=(.04-a[2])/(b[2]-a[2]);list.push(a.map((k,q)=>k+f*(b[q]-k)))
     }
     if(b[2]>=.04)list.push(b);
    }
   }
   for(let j=0;j<list.length;j++){
    const p=list[j],r=1/p[2];
    p[0]=(1+p[0]*r)*W/2;p[1]=(1-p[1]*r)*H/2;p[2]=r;p[3]*=r;p[4]*=r;
   }
   for(let j=2;j<list.length;j++)tri(m,list[0],list[j-1],list[j],v[i+3],v[i+4],v[i+5],v[i+6]>=0)
  }
 }
 function tri(m,a,b,c,r,g,blue,tex){
  const x=a[0],y=a[1],dx=b[0]-x,dy=b[1]-y,ex=c[0]-x,ey=c[1]-y,det=dx*ey-dy*ex;
  if(Math.abs(det)<.001)return;
  const x0=Math.max(0,Math.ceil(Math.min(x,b[0],c[0])-.5)),x1=Math.min(W-1,Math.floor(Math.max(x,b[0],c[0])-.5));
  const y0=Math.max(0,Math.ceil(Math.min(y,b[1],c[1])-.5)),y1=Math.min(H-1,Math.floor(Math.max(y,b[1],c[1])-.5));
  const ux=ey/det,uy=-ex/det,vx=-dy/det,vy=dx/det;
  const col=0xff000000|(r*255|0)|((g*255|0)<<8)|((blue*255|0)<<16);
  for(let py=y0;py<=y1;py++){
   let u=(x0+.5-x)*ux+(py+.5-y)*uy,v=(x0+.5-x)*vx+(py+.5-y)*vy,off=py*W+x0;
   for(let px=x0;px<=x1;px++,off++,u+=ux,v+=vx){
    if(u<-.000001||v<-.000001||u+v>1.000001)continue;
    const w=1-u-v,iv=a[2]*w+b[2]*u+c[2]*v;
    if(iv<depth[off]-.00000001)continue;
    depth[off]=iv;
    if(!tex){pixels[off]=col;continue}
    const tx=Math.max(0,Math.min(m.tw-1,((a[3]*w+b[3]*u+c[3]*v)*m.tw/iv)|0));
    const ty=Math.max(0,Math.min(m.th-1,((a[4]*w+b[4]*u+c[4]*v)*m.th/iv)|0));
    const n=(tx+ty*m.tw)*4;
    pixels[off]=0xff000000|m.data[n]|(m.data[n+1]<<8)|(m.data[n+2]<<16)
   }
  }
 }
 return {mesh,release,draw,camera,hardware:!!gl}
}
window.MuseumRenderer=renderer;
})();
