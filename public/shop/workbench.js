const $=id=>document.getElementById(id),C=$('c'),gl=C.getContext('webgl',{antialias:true,alpha:true}),pi=Math.PI,rad=pi/180,{cos,sin}=Math
const names=['Peony','Rose','Tulip','Daisy','Lavender'],pal=[['Coral:fa707d','Blush:ffabb8','Ivory:fff2d8','Burgundy:9d2040'],['Peach:fb935c','Red:d62c40','Pink:fa86aa','Ivory:fff1de','Yellow:ffc146'],['Yellow:ffbd26','Pink:f98ba9','Red:d73146','Purple:a662ce','Ivory:fff6e8'],['White:fff5e5','Pink:fca1b5','Yellow:ffcf54'],['Purple:a767cc','Lilac:d6abea','White:fff8ef']]
const sizes=[.83,.74,.72,.55,.69],radii=[.85,.76,.5,.5,.34],offset=[.83,.58,.67,0,1.08]
const add=(a,b)=>a.map((e,i)=>e+b[i]),mul=(a,b)=>a.map(e=>e*b),sub=(a,b)=>add(a,mul(b,-1)),len=a=>Math.hypot(...a),unit=a=>mul(a,1/(len(a)||1)),cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a],clamp=(x,l,h)=>Math.min(h,Math.max(l,x))
const flowerPos=f=>[f.x,f.y,f.z],axis=f=>[sin(f.lean*rad)*cos(f.tilt*rad),cos(f.lean*rad)*cos(f.tilt*rad),sin(f.tilt*rad)]
let stems=[],green=10,selected=-1,nonce=0,back=[],ahead=[],yaw=0,pitch=.43,zoom=1,spinning=false,timer,drag=null
const active=()=>stems.find(f=>f.id===selected)
function tell(t){$('notice').textContent=t;clearTimeout(timer);timer=setTimeout(()=>$('notice').textContent='',2500)}
function stem(type){return {id:++nonce,type,color:0,x:0,y:4.6,z:0,lean:0,tilt:25,roll:0,cut:0,pin:false}}
function sample(){
 stems=[[0, -0.18, 5.31, -0.14, 0.91, -0.05, 0.88, 0.68], [0, -1.44, 4.44, 0.62, 0.84, -0.67, 0.77, 0.69], [0, 1.39, 4.44, 0.78, 0.83, 0.62, 0.66, 0.78], [1, 0.02, 4.38, 1.57, 0.8, 0.03, 0.58, 1], [2, -0.92, 5.23, 1.09, 0.75, -0.19, 0.98, 0.45], [2, 0.87, 5.11, 1.1, 0.74, 0.29, 1, 0.4], [3, -1.12, 3.98, 1.85, 0.54, -0.34, 0.58, 1], [3, 1.13, 3.96, 2.08, 0.54, 0.31, 0.36, 1], [4, -1.49, 5.28, -0.13, 0.76, -0.54, 1, 0.01], [4, 1.48, 5.36, 0.03, 0.76, 0.49, 1, 0.1], [1, -1.22, 4.8, -1.04, 0.82, -0.61, 0.81, -0.45], [1, 1.29, 4.87, -0.89, 0.82, 0.7, 0.82, -0.46], [3, -0.15, 4.56, -1.76, 0.68, 0.05, 0.73, -1]].map(([type,x,y,z,s,a,b,c],i)=>({...stem(type),x,y,z,lean:Math.atan2(a,b)/rad,tilt:Math.asin(c/Math.hypot(a,b,c))/rad,roll:(i*47)%120-60,cut:.1*sin(i)}));selected=-1
}
function spread(f,others,phase){
 let best=-Infinity,target
 for(let i=0;i<600;i++){
 let a=phase+i*2.39996,r=Math.sqrt(i/599),x=2.8*r*cos(a),y=4.7+1.65*r*sin(a)
 if(y>5.98||y<3.21)continue
 let d=9
 for(let o of others)d=Math.min(d,Math.hypot(x-o.x,y-o.y)-radii[f.type]-radii[o.type])
 let score=-r*3-Math.max(0,.075-d)*15+.41*cos(a*2+phase)+.21*sin(a*3-phase)
 if(f.type===4)score+=Math.abs(x)*.85+.6*(y-4.7)
 if(!others.length)score=-r
 if(score>best){best=score;target={x,y,roll:sin(a)*18}}
 }
 Object.assign(f,target)
}
function place(f,others,phase){if(!stage)return spread(f,others,phase)
 const k=f.type,reach=radii[k],has=others.length
 let best=-Infinity,target
 for(let i=0;i<620;i++){
  let a=phase+i*2.39996,r=Math.sqrt(i/619)*3.22
  let x=r*sin(a),z=r*cos(a),y=4.94-.202*r*r+[.16,.06,.14,-.04,.52][k]+.12*sin(a*3.1)
  if(y<2.63)continue
  let d=10
  for(const o of others)d=Math.min(d,len(sub([x,y,z],flowerPos(o)))-reach-radii[o.type])
  let score=-r-.12*Math.abs(z)+.19*cos(a)+.22*sin(a*3+phase)-Math.max(0,.025-d)*50
  if(has===0)score-=r*6; if(k===4&&has)score-=Math.max(0,1.6-r)*1.5
  if(score>best){best=score;target={x,y,z,lean:x*16,tilt:clamp(z*21+[18,23,5,32,4][k],-65,75),roll:((a/rad)%240)-120}}
 }
 Object.assign(f,target)
 if(!others.length){f.y=k===4?4.65:4.68;f.tilt=[32,42,7,57,2][k]}
}
function arrange(shuffle){
 let locked=stems.filter(f=>f.pin),free=stems.filter(f=>!f.pin)
 if(!free.length){tell('Unpin a stem to rearrange it');return}
 if(shuffle)for(let i=free.length-1;i;i--){let j=Math.floor(Math.random()*(i+1));[free[i],free[j]]=[free[j],free[i]]}
 else free.sort((a,b)=>a.type-b.type)
 let phase=shuffle?Math.random()*pi*2:0
 free.forEach((f,i)=>{place(f,locked,phase+i*1.29);delete f.flat;if(!stage){bench(f);drop(f)}locked.push(f)})
}
function snapshot(){return JSON.stringify({version:2,stage,ribbon,stems,green,selected})}
const fields=[['x','Left / right',-3.4,3.4,.01],['y','Bloom height',2.55,6.6,.01],['z','Depth',-3.4,3.4,.01],['cut','Stem length',-.65,.68,.01],['lean','Side tilt',-90,90,1],['tilt','Forward tilt',-90,90,1],['roll','Rotation',-180,180,1]]
function restore(raw){
 let o=JSON.parse(raw)
 const valid=(x,a,b)=>Number.isFinite(x)&&x>=a&&x<=b
 if(![1,2].includes(o.version)||!Array.isArray(o.stems)||o.stems.length>15||!Number.isInteger(o.green)||!valid(o.green,0,16))throw Error()
 let ids=new Set()
 for(const f of o.stems){
 if(!f||!Number.isSafeInteger(f.id)||f.id<1||f.id>1e8||ids.has(f.id)||!Number.isInteger(f.type)||!valid(f.type,0,4)||!Number.isInteger(f.color)||!valid(f.color,0,pal[f.type].length-1)||typeof f.pin!=='boolean'||fields.some(([key,_,a,b])=>!valid(f[key],a,b)))throw Error()
 if(f.flat&&(!Array.isArray(f.flat)||f.flat.length!==5||f.flat.some((v,i)=>!valid(v,...[[-3.4,3.4],[2.55,6.6],[-3.4,3.4],[-90,90],[-90,90]][i]))))throw Error()
 ids.add(f.id)}
 stage=[0,1,2].includes(o.stage)?o.stage:1;ribbon=[0,1,2,3].includes(o.ribbon)?o.ribbon:0;setStage()
 stems=o.stems;green=o.green;selected=ids.has(o.selected)?o.selected:-1;nonce=Math.max(nonce,...ids)
}
function record(prev){if(!stems.length&&stage){stage=0;setStage()}if(prev!==snapshot()){back.push(prev);if(back.length>90)back.shift();ahead=[]}sync()}
function change(fn){anim=null;let prev=snapshot();fn();record(prev)}
function historyMove(from,to){anim=null;if(!from.length)return;to.push(snapshot());restore(from.pop());sync()}
function addStem(k){
 if(stems.length>=15)return tell('15 stems · Remove one to add another')
 change(()=>{let f=stem(k);place(f,stems,.9*f.id);if(!stage){bench(f);drop(f)}stems.push(f);selected=-1})
}
if(!gl){$('binsBack').onclick=()=>parent.backToBuckets(parent.carryIn||[]);$('tip').textContent='Enable WebGL in your browser to edit this bouquet.';throw Error('WebGL unavailable')}
const prog=gl.createProgram()
function shader(kind,code){let s=gl.createShader(kind);gl.shaderSource(s,code);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));gl.attachShader(prog,s)}
shader(gl.VERTEX_SHADER,`attribute vec3 p,n,a;uniform vec2 angle,scale;uniform mat4 model;uniform mat3 norm;varying vec3 N,A,P;
vec3 rot(vec3 v){vec2 q=cos(angle),r=sin(angle);vec3 w=vec3(q.x*v.x+r.x*v.z,v.y,q.x*v.z-r.x*v.x);return vec3(w.x,q.y*w.y-r.y*w.z,r.y*w.y+q.y*w.z);}
void main(){P=p/14000.;A=a;N=rot(normalize(norm*n));vec3 v=rot((model*vec4(P,1.)).xyz-vec3(0.,3.25,0.));gl_Position=vec4(v.xy*scale,-v.z*.105,1.);}`)
shader(gl.FRAGMENT_SHADER,`precision highp float;varying vec3 N,A,P;uniform vec3 base;uniform float pick,sel;
void main(){if(pick>0.){gl_FragColor=vec4(pick/255.,0.,0.,1.);return;}
vec3 n=normalize(N)*(gl_FrontFacing?1.:-1.),l=normalize(vec3(-.65,.85,.72));
float grain=fract(sin(dot(floor(P*380.),vec3(.23,1.75,3.76)))*4553.)-.5;
float ridge=sin(215.*length(P.xy+vec2(.03*sin(P.y*12.),.05*cos(P.x*7.)))+4.*sin(P.z*13.));
float d=max(0.,dot(n,l)*.78+.22);
float rim=pow(max(0.,1.-n.z),3.);
vec3 light=vec3(.46,.37,.38)+vec3(.91,.9,.86)*d+vec3(.44,.33,.22)*max(0.,dot(n,normalize(vec3(.8,.7,-.5))));
vec3 rgb=base*A*light*(1.+grain*.075+ridge*.021)+A*(.059*pow(max(dot(n,normalize(l+vec3(0,0,1))),0.),10.)+.065*rim)+sel*vec3(.8,.46,.115)*rim;
gl_FragColor=vec4(pow(rgb,vec3(.4545)),1.);}`)
gl.linkProgram(prog);gl.useProgram(prog);gl.enable(gl.DEPTH_TEST);gl.enable(gl.CULL_FACE);gl.disable(gl.DITHER)
const uniforms={},U=s=>uniforms[s]??(uniforms[s]=gl.getUniformLocation(prog,s)),loc=['p','n','a'].map(t=>gl.getAttribLocation(prog,t))
const meshes=source.map(m=>m.map(([p,n,a,f,color])=>{
 let buffers=[p,n,a,f].map((str,i)=>{let bytes=Uint8Array.from(atob(str),c=>c.charCodeAt(0)),b=gl.createBuffer(),t=i===3?gl.ELEMENT_ARRAY_BUFFER:gl.ARRAY_BUFFER;gl.bindBuffer(t,b);gl.bufferData(t,bytes,gl.STATIC_DRAW);return b})
 return {buffers,color,count:atob(f).length/2}
}))
function piece(kind,at,Y,wide,long,spin,color,id=0){
 let X=unit(cross(Y,Math.abs(Y[2])>.99?[0,1,0]:[0,0,1])),Z=cross(X,Y)
 let u=add(mul(X,cos(spin)),mul(Z,-sin(spin))),w=cross(u,Y)
 gl.uniformMatrix4fv(U('model'),false,[...mul(u,wide),0,...mul(Y,long),0,...mul(w,wide),0,...at,1])
 gl.uniformMatrix3fv(U('norm'),false,[...u,...mul(Y,wide/long),...w])
 gl.uniform1f(U('pick'),picking?(id?id*16:255):0);gl.uniform1f(U('sel'),id&&(checking?!stems[id-1].pin:stems[id-1].id===selected)?1:0)
 meshes[kind].forEach(({buffers,count,color:base},j)=>{
  for(let i=0;i<3;i++){gl.bindBuffer(gl.ARRAY_BUFFER,buffers[i]);gl.enableVertexAttribArray(loc[i]);gl.vertexAttribPointer(loc[i],3,[gl.SHORT,gl.BYTE,gl.UNSIGNED_BYTE][i],i!==0,0,0)}
  gl.uniform3fv(U('base'),j===0&&color?color:base)
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,buffers[3]);gl.drawElements(gl.TRIANGLES,count,gl.UNSIGNED_SHORT,0)
 })
}
function stalk(a,b,r,id){let v=sub(b,a);if(len(v)>.001)piece(5,sub(a,mul(unit(v),.025)),unit(v),r,len(v)+.05,0,null,id)}
let anim=null,checking=false
function glide(old){
 if(typeof matchMedia!=='function'||matchMedia('(prefers-reduced-motion: reduce)').matches)return
 let task={old,start:performance.now()};anim=task
 function step(now){
  if(anim!==task)return
  if(now-task.start>=920)anim=null
  draw()
  if(anim)requestAnimationFrame(step)
 }
 requestAnimationFrame(step)
}
function current(f,i){
 if(transition){
 let q={...f},t=transition.progress||0
 let delay=.08+.13*Math.min(1,Math.abs(f.x)/3)+.025*(i%3)
 let a=beat(t,delay,.91+delay*.3)
 for(let k of ['x','y','z','lean','tilt'])q[k]=mix(transition.old[i][k],f[k],a)
 if(transition.oldStage===0||stage===0){
  let lift=Math.sin(pi*a)
  q.y+=lift*.14;q.z+=lift*.29;q.lean+=lift*(i%2?2:-2)
 }
 return q}
 if(!anim||f.pin||picking||anim.old[i]?.id!==f.id)return f
 let t=beat(performance.now()-anim.start,(i%5)*35,780+(i%5)*35)
 const q={...f};for(let key of ['x','y','z','lean','tilt','roll'])q[key]=anim.old[i][key]*(1-t)+t*f[key]
 q.z+=.43*sin(pi*t);q.y+=.12*sin(pi*t)
 return q
}
let picking=false,S=1
function draw(){
 let ratio=C.width/C.height
 S=zoom*Math.min(.246,.255*ratio)
 gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.uniform2f(U('angle'),yaw,pitch);gl.uniform2f(U('scale'),S/ratio,S)
 if(!picking)paper()
 stems.forEach((f,i)=>{
 f=current(f,i);let k=f.type,s=sizes[k],Y=axis(f),a=flowerPos(f),foot=sub(a,mul(Y,offset[k]*s)),tie=[.132*f.x,1.74,.132*f.z],bot=[-.19*f.x,.72-f.cut,-.19*f.z],radius=[.073,.062,.057,.046,.04][k]
 let low=[clamp(f.x-sin(f.lean*rad)*3.35,-3.3,3.3),Math.max(-.35,f.y-3.85-f.cut),.1+.009*i+(drag?.f===f?1:0)]
 bot=lerp(low,bot,bundle);tie=lerp(lerp(low,foot,.37),tie,bundle)
 stalk(bot,tie,radius,i+1);stalk(tie,foot,radius,i+1)
 piece(6,lerp(tie,foot,.22),unit([i%2?.54:-.54,.75,.12]),.71*(1-fold*.98),.94*(1-fold*.98),0,[.15,.24,.058],i+1)
 if(k===4)stalk(foot,add(foot,mul(Y,1.94*s)),.032,i+1)
 let color=f.color?pal[k][f.color].split(':')[1].match(/../g).map(v=>(parseInt(v,16)/255)**2.2):null
 piece(k,foot,Y,s,s,f.roll*rad,color,i+1)
 })
 if(bundle>.01&&stems.length)for(let j=0;j<green;j++){
 let a=j*2.4+.33,r=Math.min(2.46,.64+.145*stems.length)*(.86+.13*cos(4*a)),root=[.22*sin(a),1.77,.22*cos(a)],v=[r*sin(a),1.62+.29*sin(3*a),r*cos(a)]
 piece(6,lerp(root,[v[0]*.26,2.62,v[2]*.26],fold),unit([v[0]*(1-.48*fold),v[1],v[2]*(1-.48*fold)]),1.04*bundle*(1-.45*fold),len(v)*bundle*(1-.37*fold),sin(a*3)*.6,j%2?[.125,.204,.039]:[.208,.295,.061])
 }
}
function hit(x,y){
 let rect=C.getBoundingClientRect(),pixel=new Uint8Array(4)
 picking=true;draw();gl.readPixels(Math.floor((x-rect.left)*C.width/rect.width),C.height-1-Math.floor((y-rect.top)*C.height/rect.height),1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel);picking=false;draw();return stems[Math.round(pixel[0]/16)-1]
}
let stage=0,ribbon=0,fold=0,bundle=0,transition=null,settling=false,raf=0,lastFrame=0,returning=null
const silks=[[.73,.098,.148],[.23,.344,.115],[1,.73,.41],[.38,.179,.44]]
const mix=(a,b,t)=>a*(1-t)+b*t,lerp=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t)),ease=t=>t*t*(3-2*t)
const beat=(t,a,b)=>ease(clamp((t-a)/(b-a),0,1))
const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches
function normalPitch(){return stage?.35:0}
function bench(f){
 f.x=clamp(f.x,-2.74,2.74);f.y=clamp(f.y,2.55,6.04)
 f.lean=clamp(f.x*10,-32,32)
 f.tilt=[55,65,12,76,9][f.type]
 f.z=ground(f)
}
function ground(f){return [.71,.52,.43,.24,.25][f.type]}
let falls=new Map()
function drop(f,height=.85){
 if(stage)return
 if(reduced()){f.z=ground(f);return}
 f.z=ground(f)+height;falls.set(f.id,{vz:0,t:0});settling=true;wake()
}
function settle(dt){
 let moved=false
 for(let f of stems){
  const body=falls.get(f.id)
  if(!body||drag?.f===f)continue
  body.t+=dt;body.vz-=14*dt;f.z+=body.vz*dt
  const r=radii[f.type];let floor=ground(f)
  for(let o of stems){
   if(o===f)continue
   const dx=f.x-o.x,dy=f.y-o.y,d=Math.hypot(dx,dy),contact=(r+radii[o.type])*.91
   if(d>=contact)continue
   if((f.z<o.z&&falls.has(o.id))||(f.z===o.z&&f.id<o.id&&falls.has(o.id)))continue
   let h=o.z+Math.sqrt(Math.max(0,contact**2-d*d))*.76
   if(f.z<h+.085&&d>0){
    let slip=Math.min(.019,(contact-d)*.07)*dt*60
    f.x=clamp(f.x+slip*dx/d,-2.82,2.82);f.y=clamp(f.y+slip*dy/d,2.55,6.12)
   }
   floor=Math.min(3.3,Math.max(floor,h))
  }
  if(f.z<=floor){f.z=floor;body.vz*=-.13;if(Math.abs(body.vz)<.23||body.t>.65){falls.delete(f.id);body.vz=0}}
  if(body.t>1){f.z=floor;falls.delete(f.id)}
  moved=true
 }
 for(const id of falls.keys())if(!stems.some(f=>f.id===id))falls.delete(id)
 if(!falls.size&&settling){settling=false;if(!drag)persist()}
 return moved
}
function persist(){try{localStorage.setItem(key,snapshot())}catch{}}
function wake(){if(!raf)raf=requestAnimationFrame(frame)}
function motion(to){
 if(drag||transition||!stems.length)return
 let prev=snapshot(),old=stems.map(f=>({...f}))
 falls.clear();settling=false;returning=null;anim=null;hideMenus();selected=-1
 const oldStage=stage
 if(to===1&&stage===0){
  for(const f of stems){
   f.flat=[f.x,f.y,f.z,f.lean,f.tilt]
   f.x*=.89;f.y=clamp(4.72+(f.y-4.74)*.79,3.0,5.95)
   f.z=clamp((f.z-ground(f))*.74+(4.7-f.y)*.62,-1.35,1.85)
   f.tilt=clamp(f.tilt*.78+12+f.z*8,-85,85);f.lean=clamp(f.lean+f.x*5,-82,82)
  }
 }else if(to===0){
  for(const f of stems){
   if(f.flat)[f.x,f.y,f.z,f.lean,f.tilt]=f.flat
   else bench(f)
   delete f.flat
  }
 }
 stage=to
 transition={old,prev,oldStage,to,begin:performance.now(),startPitch:pitch,startYaw:yaw,ms:matchMedia('(prefers-reduced-motion: reduce)').matches?1:([1150,oldStage===2?1820:1650,2850][to])}
 document.body.classList.add('moving');sync();wake()
}
function frame(t){
 raf=0
 let dt=clamp((t-lastFrame)/1000,.001,.04);lastFrame=t
 if(transition){
  let q=transition,u=clamp((t-q.begin)/q.ms,0,1),v=ease(u)
  bundle=mix(+!!q.oldStage,+!!stage,beat(u,.02,.86))
  fold=mix(+(q.oldStage===2),+(stage===2),u)
  if(q.oldStage===2||stage===2)pitch=q.startPitch
  yaw=mix(q.startYaw,0,v);pitch=mix(q.startPitch,normalPitch(),v)
  q.v=v;q.progress=u
  if(u>=1){transition=null;document.body.classList.remove('moving');record(q.prev)}
 }
 if(returning){
  let q=returning,u=clamp((t-q.start)/920,0,1)
  yaw=q.yaw*(1-ease(u));pitch=mix(q.pitch,normalPitch(),ease(u))
  if(u>=1)returning=null
 }
 if(settling)for(let i=0;i<3;i++)settle(dt/3)
 draw()
 if(transition||returning||settling)wake()
}
function recenter(){
 if(reduced()||(!yaw&&pitch===normalPitch())){yaw=0;pitch=normalPitch();draw();return}
 returning={start:performance.now()+210,yaw:Math.atan2(sin(yaw),cos(yaw)),pitch};wake()
}
function setStage(){bundle=+!!stage;fold=+(stage===2);yaw=0;pitch=normalPitch();zoom=1;falls.clear();settling=false;returning=transition=null}

let cache=''
function grid(k,m,n,fn){
 const ps=[],ns=[],cs=[],idx=[],b=m+1
 for(let j=0;j<=n;j++)for(let i=0;i<=m;i++)ps.push(fn(i/m,j/n))
 for(let j=0;j<=n;j++)for(let i=0;i<=m;i++){
  let h=j*b+i,dx=sub(ps[h+(i<m)],ps[h-(i>0)]),dy=sub(ps[h+b*(j<n)],ps[h-b*(j>0)])
  ns.push(...mul(unit(cross(dx,dy)),126))
  let a=k===7?(i===2||i===m-2||j===2||j===n-2?185:247-7*cos(i*.35)):251
  cs.push(a,a,a)
  if(i<m&&j<n)idx.push(h,h+1,h+b,h+b,h+1,h+b+1)
 }
 const mesh=(meshes[k]??=[{buffers:[0,1,2,3].map(()=>gl.createBuffer()),count:idx.length}])[0]
 ;[new Int16Array(ps.flat().map(x=>Math.round(x*14000/3))),new Int8Array(ns),new Uint8Array(cs),new Uint16Array(idx)].forEach((a,i)=>{
 let t=i===3?gl.ELEMENT_ARRAY_BUFFER:gl.ARRAY_BUFFER;gl.bindBuffer(t,mesh.buffers[i]);gl.bufferData(t,new Uint8Array(a.buffer),gl.DYNAMIC_DRAW)})
}
function paper(){
 let stamp=bundle+'/'+Math.min(.65,fold)
 if(cache!==stamp){
 cache=stamp
 grid(7,68,38,(u,v)=>{
 let s=2*u-1,t=s*3.52,y=.95+v*(2.42+1.4*(1-Math.abs(s))+.14*sin(6*s)),r=.49+Math.max(0,y-1.74)*.86+Math.max(0,1.74-y)*.42+.033*s
 let edge=Math.abs(s),delay=(s>0?.20:.055)*edge+.045*v*edge
 let a=beat(fold,delay,.395+delay),arc=sin(pi*a)
 let pos=lerp([s*3.53,.03+6.44*v,-.06-1.96*bundle+.08*s**8],[r*sin(t),y,-r*cos(t)],a)
 pos[0]+=s*arc*.73
 pos[2]+=arc*edge*1.3
 pos[1]+=.19*arc*edge
 return pos
 })
 }
 function show(k,color){piece(k,[0,0,0],[0,1,0],3,3,0,color)}
 gl.disable(gl.CULL_FACE)
 show(7,[.995,.765,.477])
 if(fold>.58){
 if(!meshes[8]){
 grid(8,64,1,(u,v)=>{let r=.6+.054*Math.abs(v-.4);return [r*sin(2*pi*u),1.63+.21*v,r*cos(2*pi*u)]})
 for(let i of [-1,1]){
 grid(i===1?9:10,48,8,(u,v)=>{
 let t=u*2*pi,r=.39+.105*(v-.5)
 return [i*(.4-r*cos(t)),1.76+.18*(1-cos(t))+.18*sin(t)+.11*(v-.5)*sin(t),.72+.09*sin(t)+.038*sin(pi*v)]
 })
 grid(i===1?11:12,8,24,(u,v)=>[i*(.48*v+.19*(u-.5)),1.74-v*(.85+.12*i-.13*Math.abs(2*u-1)),.74+.19*v+.024*sin(u*pi)])
 }
 grid(13,24,18,(u,v)=>[.16*cos(u*2*pi)*sin(pi*v),1.74-.14*cos(pi*v),.79+.14*sin(u*2*pi)*sin(pi*v)])
 }
 let band=beat(fold,.58,.785)
 meshes[8][0].count=6*Math.round(64*band)
 show(8,silks[ribbon])
 for(let k of [11,12,9,10,13]){
  let start=[.775,.811,.73,.745,.711][k-9]
  let q=beat(fold,start,k===13?.84:start+.167)
  if(q<.001)continue
  let sway=sin(pi*q),tail=k===11||k===12
  let width=q+(tail?.08:.043)*sway, height=q+(tail?-.11:.05)*sway
  piece(k,[0,1.74*(1-height),.75*(1-width)+sway*.07],[0,1,0],3*width,3*height,0,silks[ribbon])
 }
 }
 gl.enable(gl.CULL_FACE)
}

const key='florist-bench-v1'
function hideMenus(){$('menu').hidden=$('saveMenu').hidden=true}
function leave(){selected=-1;$('adjustments').hidden=true;hideMenus();sync()}
function sync(){
 $('binsBack').disabled=!!transition
 if(parent!==window&&!parent.carryIn)try{localStorage.setItem('shop.bunch',JSON.stringify(stems.map(f=>f.type)))}catch{}
 const f=active(),n=stems.length,p=stems.filter(s=>s.pin).length
 if(!n&&stage){stage=0;setStage()}
 $('advance').disabled=!n;$('advance').textContent=['Gather bouquet','Wrap & tie','Take a Polaroid'][stage]
 $('backstage').hidden=!stage;$('backstage').textContent=stage===1?'Lay flat':'Untie'
 Array.from($('swatchbar').children).forEach((b,i)=>b.className=ribbon===i?'active':'')
 $('count').textContent=n+' / 15 stems'+(p?' · '+p+' pinned':'')
 $('sel').innerHTML='<option value="-1">Find a flower…</option>'+stems.map((s,i)=>'<option value="'+s.id+'">'+(i+1)+' · '+names[s.type]+(s.pin?' (pinned)':'')+'</option>').join('')
 $('sel').value=selected;$('sel').hidden=!n;$('edit').hidden=!f;$('empty').hidden=!!n;$('tip').hidden=!!f||!n
 if(!f)$('adjustments').hidden=true
 $('undo').disabled=!back.length;$('redo2').disabled=$('redo').disabled=!ahead.length
 $('arrange').disabled=!n||n===p;$('shuffle').disabled=n<2;$('unpin').disabled=!p
 $('shuffle').textContent=p&&p===n?'All pinned':'Shuffle'
 $('photo').disabled=!n;$('leaves').textContent=green;$('minus').disabled=!green;$('plus').disabled=green===16
 $('tip').textContent=stage===2?'Drag to adjust · Click a flower to edit':stage?'Fine-tune your bouquet · Drag the background to turn':'Drag to arrange · Click a flower to edit'
 names.forEach((_,i)=>{let qty=stems.filter(t=>t.type===i).length;$('qty'+i).textContent=qty||'';$('add'+i).hidden=!qty;$('add'+i).disabled=false})
 if(f){
 $('flower').textContent=names[f.type];$('pin').textContent=f.pin?'Unpin':'Pin';$('pin').className=f.pin?'active':''
 $('colors').innerHTML=''
 pal[f.type].forEach((s,i)=>{const [name,hex]=s.split(':'),b=document.createElement('button');b.title=name;b.setAttribute('aria-label',name);b.setAttribute('aria-pressed',f.color===i);b.className=f.color===i?'chosen':'';b.style.background='#'+hex;b.onclick=()=>change(()=>f.color=i);$('colors').append(b)})
 updateFields()
 }
 try{localStorage.setItem(key,snapshot());$('status').textContent='Draft saved on this device. Download an editable copy to keep it.'}catch{$('status').textContent='Save an editable copy to keep your work.'}
 draw()
}
function thumbs(){
 C.width=C.height=144;gl.viewport(0,0,144,144)
 names.forEach((name,i)=>{
 gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
 gl.uniform2f(U('angle'),0,0);let s=[.93,.94,1.22,1.01,.85][i];gl.uniform2f(U('scale'),s,s)
 let v=[0,cos([.99,1.26,.23,1.35,.04][i]),sin([.99,1.26,.23,1.35,.04][i])]
 piece(i,sub([0,3.25,0],mul(v,offset[i])),v,1,1,i===4?.13:0)
 let b=document.createElement('button');b.id='add'+i;b.innerHTML='<img alt="" src="'+C.toDataURL()+'">'+name+'<b id="qty'+i+'"></b>';b.setAttribute('aria-label','Add '+name);b.title='Add '+name.toLowerCase()
 b.title='Select '+name;b.setAttribute('aria-label',b.title);b.style.cursor='pointer'
 b.onclick=()=>{let group=stems.filter(f=>f.type===i);selected=group[(group.indexOf(active())+1)%group.length].id;sync()}
 $('rack').append(b)
 })
}
function toggleMenu(id){let show=$(id).hidden;hideMenus();$('adjustments').hidden=true;$(id).hidden=!show}
$('finish').onclick=()=>toggleMenu('saveMenu')
$('moreMenu').onclick=()=>toggleMenu('menu')
$('closeAdj').onclick=()=>$('adjustments').hidden=true
$('adjust').onclick=()=>$('adjustments').hidden=!$('adjustments').hidden
$('done').onclick=leave
$('unpin').onclick=()=>{change(()=>stems.forEach(f=>f.pin=false));hideMenus()}
$('shuffle').onclick=()=>{
 checking=false;pauseSpin();hideMenus()
 let p=stems.filter(f=>f.pin).length
 if(p===stems.length)return tell('Tap a flower to unpin it')
 const old=stems.map(f=>({...f}));change(()=>{selected=-1;arrange(true);glide(old)})
 tell(p?'Shuffled '+(stems.length-p)+' · '+p+' stayed pinned':'Shuffled · Undo to go back')
}
$('shuffle').onmouseleave=()=>{checking=false;draw()};$('shuffle').onmouseenter=()=>{checking=true;draw();if(stems.length>1){let n=stems.filter(f=>!f.pin).length;tell(n?'Shuffle '+n+' free '+(n===1?'stem':'stems'):'Tap a flower to unpin it')}}
$('redo2').onclick=()=>{historyMove(ahead,back);hideMenus()}
document.addEventListener('pointerdown',e=>{if(!e.target.closest('header'))hideMenus();if(!e.target.closest('#edit,#adjustments'))$('adjustments').hidden=true})
function updateFields(){const f=active();if(!f)return
 fields.forEach(([key,,, ,step])=>{$('v'+key).value=f[key];$('o'+key).textContent=step===1?Math.round(f[key])+'°':key==='cut'?Math.round(100+f.cut*45)+'%':f[key].toFixed(2)})
}
let before=null
for(let [key,label,min,max,step] of fields){
 let el=document.createElement('label');el.innerHTML=label+'<output id="o'+key+'"></output><input type="range" id="v'+key+'" min="'+min+'" max="'+max+'" step="'+step+'">'
 $('ranges').append(el)
 let input=$('v'+key)
 input.oninput=()=>{before??=snapshot();active()[key]=Number(input.value);delete active().flat;active().pin=true;updateFields();draw()}
 input.onchange=()=>{if(before){let p=before;before=null;record(p)}}
}
$('sel').onchange=()=>{hideMenus();selected=+$('sel').value;sync()}
$('pin').onclick=()=>change(()=>active().pin=!active().pin)
$('remove').onclick=()=>change(()=>{let i=stems.indexOf(active());stems.splice(i,1);selected=-1})
$('arrange').onclick=()=>{hideMenus();change(()=>arrange(false))}

$('undo').onclick=()=>historyMove(back,ahead);$('redo').onclick=()=>historyMove(ahead,back)
$('fresh').onclick=()=>{change(()=>{hideMenus();stems=[];selected=-1;green=4});view(.43)}
$('minus').onclick=()=>change(()=>green--);$('plus').onclick=()=>change(()=>green++)
$('save').onclick=()=>{let a=document.createElement('a');hideMenus();a.download='Corner-Florist-'+new Date().toISOString().slice(0,10)+'.json';a.href=URL.createObjectURL(new Blob([snapshot()],{type:'application/json'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000)}
$('open').onclick=()=>{hideMenus();$('file').click()}
$('file').onchange=async e=>{let file=e.target.files[0];if(!file)return;e.target.value='';try{if(file.size>100000)throw Error();let raw=await file.text();change(()=>restore(raw));view(.43);tell('Bouquet opened')}catch{tell('Choose a saved bouquet .json file')}}
function pauseSpin(){}
function view(){yaw=0;pitch=normalPitch();zoom=1;draw()}
$('fit').onclick=view
function magnify(n){zoom=clamp(zoom*n,.48,2.6);draw()}
$('less').onclick=()=>magnify(.88);$('more').onclick=()=>magnify(1/.88)
C.onwheel=e=>{e.preventDefault();magnify(Math.exp(-e.deltaY*.0015))}
function startDrag(e,k){
 if(drag||transition||e.button>0)return
 anim=null;checking=false;returning=null
 e.currentTarget.setPointerCapture(e.pointerId)
 let old=snapshot(),f=k!=null||e.shiftKey?null:hit(e.clientX,e.clientY)
 drag={id:e.pointerId,x:e.clientX,y:e.clientY,f,start:f&&flowerPos(f),old,yaw,pitch,k}
 if(k==null){selected=f?f.id:-1;sync()}
}
function overTray(e){
 let r=$('tray').getBoundingClientRect()
 return e.clientY>=r.top&&e.clientX>=r.left&&e.clientX<=r.left+r.width
}
function moveDrag(e){
 if(!drag||drag.id!==e.pointerId)return
 const d=drag,dx=e.clientX-d.x,dy=e.clientY-d.y
 if(!d.moved&&Math.hypot(dx,dy)<4)return
 if(!d.moved){
 document.body.classList.add('dragging')
 if(d.k!=null){
 if(stems.length>=15)return endDrag(e)
 d.f=stem(d.k);stems.push(d.f);if(!stage)bench(d.f)
 let r=C.getBoundingClientRect()
 d.start=[0,3.25,stage?1.4:1];d.x=r.left+r.width/2;d.y=r.top+r.height/2
 }
 d.moved=true;selected=-1
 $('drop').hidden=!d.f
 }
 if(!d.f){yaw=clamp(d.yaw+dx*.009,stage?-pi:-.46,stage?pi:.46);pitch=clamp(d.pitch+dy*.009,stage?-.6:-.46,stage?1.5:.46);draw();return}
 $('drop').className=overTray(e)?'hot':''
 let right=[cos(yaw),0,sin(yaw)],up=[sin(yaw)*sin(pitch),cos(pitch),-cos(yaw)*sin(pitch)]
 let p=add(d.start,mul(add(mul(right,e.clientX-d.x),mul(up,d.y-e.clientY)),2/(S*C.clientHeight)))
 let f=d.f
 f.x=clamp(p[0],-3,3);f.y=clamp(p[1],d.k!=null?-.35:2.55,6.2);f.z=stage?clamp(p[2],-3,3):2.35
 if(d.k!=null)f.lean=f.x*12
 delete f.flat;draw()
}
function endDrag(e){
 if(!drag||drag.id!==e.pointerId)return
 let d=drag;drag=null
 document.body.classList.remove('dragging')
 if(e.type==='pointercancel'||e.type==='lostpointercapture'){restore(d.old);sync();return}
 if(!d.moved){if(d.k!=null)addStem(d.k);recenter();return}
 if(d.f){
 if(overTray(e)){stems.splice(stems.indexOf(d.f),1)}
 else {d.f.y=Math.max(2.55,d.f.y);if(!stage)drop(d.f,Math.max(.55,d.f.z-ground(d.f)))}
 record(d.old)
 }else sync()
 recenter()
}
function wire(b,k){b.onpointerdown=e=>startDrag(e,k);b.onpointermove=moveDrag;b.onpointerup=b.onpointercancel=b.onlostpointercapture=endDrag}
wire(C,null)
$('advance').onclick=()=>stage===2?$('photo').click():motion(stage+1)
$('backstage').onclick=()=>motion(stage-1)
;['#c34655','#77894f','#f6d39d','#956ca6'].forEach((c,i)=>{
 let b=document.createElement('button');b.style.background=c;b.title=['Cranberry','Sage','Champagne','Lilac'][i];b.setAttribute('aria-label',b.title+' ribbon');b.onclick=()=>change(()=>ribbon=i);$('swatchbar').append(b)
})

window.onkeydown=e=>{if(drag||transition||before)return;if(e.key==='Escape')leave();if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){e.preventDefault();$(e.shiftKey?'redo':'undo').click()}}
function size(){const d=Math.min(2,devicePixelRatio||1);C.width=Math.max(1,Math.round(C.clientWidth*d));C.height=Math.max(1,Math.round(C.clientHeight*d));gl.viewport(0,0,C.width,C.height);draw()}
thumbs();try{restore(localStorage.getItem(key))}catch{setStage()}
function receiveBunch(list){
 if(!list)return
 let counts=names.map((_,k)=>list.filter(v=>v===k).length)
 let old=snapshot()
 let retained=stems.filter(f=>counts[f.type]-->0)
 let missing=[...list]
 retained.forEach(f=>missing.splice(missing.indexOf(f.type),1))
 if(retained.length!==stems.length||missing.length){
 stems=retained;anim=null;falls.clear();settling=false
 if(!stems.length){stage=0;setStage()}
 for(let k of missing){
 let f=stem(k);place(f,stems,.9*f.id);if(!stage){bench(f);drop(f)}stems.push(f)
 }
 selected=-1;back=[];ahead=[]
 }
 parent.carryIn=null;size();sync()
}
if(parent!==window)receiveBunch(parent.carryIn)
new ResizeObserver(size).observe(C);size();sync()
$('photo').onclick=()=>{
 pauseSpin()
 if(!stems.length)return tell('Add a flower first')
 anim=null;let id=selected,w=C.width,h=C.height
 try{
 selected=-1;C.width=1600;C.height=1600;gl.viewport(0,0,1600,1600);draw()
 let pic=document.createElement('canvas');pic.width=1740;pic.height=1850;const ctx=pic.getContext('2d')
 ctx.fillStyle='#fff9ec';ctx.fillRect(0,0,1740,1850)
 let bg=ctx.createRadialGradient(870,700,40,870,800,1160);bg.addColorStop(0,'#fff7de');bg.addColorStop(1,'#ddb98b');ctx.fillStyle=bg;ctx.fillRect(70,70,1600,1600);ctx.drawImage(C,70,70)
 ctx.fillStyle='#5a432e';ctx.font='italic 63px Georgia';ctx.textAlign='center';ctx.fillText(new Date().toLocaleDateString(undefined,{month:'long',day:'numeric',year:'numeric'}),870,1788)
 let mini=document.createElement("canvas");mini.width=348;mini.height=370;mini.getContext("2d").drawImage(pic,0,0,348,370);parent.savePrint(mini.toDataURL("image/jpeg",.86))
 pic.toBlob(blob=>{if(!blob)return tell('Photo export failed');let a=document.createElement('a');hideMenus();a.download='My-bouquet.png';a.href=URL.createObjectURL(blob);a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000)})
 }finally{selected=id;C.width=w;C.height=h;size()}
}

