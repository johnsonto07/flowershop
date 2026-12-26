
const $=s=>document.getElementById(s),frame=document.querySelector('iframe')
let mode=0,inside=false,loaded=false
function light(){
 let now=new Date(),h=now.getHours()+now.getMinutes()/60
 let points=[[0,1],[5,1],[7,.24],[9,.08],[12,0],[16,0],[18,.51],[20,1],[24,1]]
 let i=points.findIndex(p=>p[0]>h),[a,b]=points[i-1],[c,d]=points[i]
 let night=mode?[0,.15,0,.55,1][mode]:b+(h-a)/(c-a)*(d-b)
 $('shade').style.opacity=night
 $('glow').style.opacity=night
 $('insideLight').style.opacity=night*.52
 $('cab').style.filter='blur(.24cqw) brightness('+(1-night*.42)+')'
 $('now').textContent=(night>.6?'☾  ':'☀  ')+(mode?labels[mode]:now.toLocaleTimeString([],{hour:'numeric',minute:'2-digit'}))+'  ▾'
 Array.from($('periods').children).forEach((e,j)=>e.setAttribute('aria-pressed',j===mode))
}
const labels=['Local time','Morning','Afternoon','Dusk','Night']
function menu(open){$('periods').hidden=!open;$('now').setAttribute('aria-expanded',open)}
labels.forEach((t,j)=>{let e=document.createElement('button');e.textContent=t;e.onclick=()=>{mode=j;light();menu(false)};$('periods').append(e)})
$('now').onclick=()=>menu($('periods').hidden)
$('now').title='Preview the light'
document.addEventListener('pointerdown',e=>{if(!e.target.closest('#clock'))menu(false)})
light();setInterval(light,30000)
for(let i=0;i<10;i++){let f=document.createElement('i');f.style.left=(i*37%85)+'%';f.style.animationDuration=(13+i*.9)+'s';f.style.animationDelay=(-i*5.6)+'s';$('dust').append(f)}
let ctx
function bell(){
 try{ctx??=new AudioContext();ctx.resume()
 for(let [hz,delay,amp] of [[1180,0,.035],[2363,0,.006],[1585,.14,.021]]){
 let o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime+delay
 o.frequency.value=hz;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(amp,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+1.35);o.connect(g).connect(ctx.destination);o.start(t);o.stop(t+1.4)}
 }catch{}
}
function walk(v){
 inside=v;menu(false);$('world').classList.toggle('in',v)
 $('outside').inert=v;$('inside').inert=!v;$('exit').hidden=!v;$('clock').hidden=v
 $('cab').style.animationPlayState=v?'paused':'running'
 if(v)bell()
}
$('door').onclick=$('enter').onclick=()=>walk(true)
$('exit').onclick=()=>walk(false)
function studio(show){
 frame.hidden=!show;$('world').inert=show
 if(show&&!loaded){loaded=true;frame.src='bench.html'}
 if(show)frame.focus();else $('pick').focus()
}
const flowers=['Peony','Rose','Tulip','Daisy','Lavender'],bounds=[[9,4,27,40,17,22],[36,2,27,42,43,22],[63,3,27,41,81,19],[22,44,28,51,33,57],[50,43,28,52,63,52]]
let picks=[],historyP=[];window.carryIn=null
try{
 let saved=JSON.parse(localStorage.getItem('shop.bunch'))
 if(!saved)saved=JSON.parse(localStorage.getItem('florist-bench-v1'))?.stems.map(f=>f.type)
 if(Array.isArray(saved)&&saved.length<=15&&saved.every(n=>Number.isInteger(n)&&n>=0&&n<5))picks=saved
}catch{}
function keep(){try{localStorage.setItem('shop.bunch',JSON.stringify(picks))}catch{}}
function choose(v){
 $('market').hidden=!v;$('world').inert=v
 if(v)paint();else $('pick').focus()
}
function paint(){
 keep()
 $('total').textContent=picks.length+' / 15'
 $('carry').disabled=!picks.length;$('undoPick').disabled=!historyP.length
 $('hint').textContent=picks.length===15?'Basket full':picks.length?'Tap a basket flower to return it':'Pick a stem from any bucket'
 $('basket').replaceChildren()
 if(!picks.length)$('basket').textContent='Your basket is empty'
 flowers.forEach((name,i)=>{
 let n=picks.filter(k=>k===i).length
 $('bin'+i).firstChild.textContent=n||''
 $('bin'+i).disabled=picks.length===15
 if(!n)return
 let b=document.createElement('button'),[,,,,x,y]=bounds[i]
 b.style.background='url(bins.png) '+((x-4)/.92)+'% '+((y-7)/.86)+'% / 1250% auto'
 b.innerHTML='<span>'+n+'</span>';b.title='Return one '+name.toLowerCase();b.setAttribute('aria-label',b.title)
 b.onclick=()=>{historyP.push([...picks]);picks.splice(picks.lastIndexOf(i),1);paint()}
 $('basket').append(b)
 })
}
flowers.forEach((name,i)=>{
 let b=document.createElement('button'),[x,y,w,h]=bounds[i]
 b.id='bin'+i;b.innerHTML='<b></b>';b.setAttribute('aria-label','Pick '+name);b.title='Pick '+name.toLowerCase()
 b.style.cssText='left:'+x+'%;top:'+y+'%;width:'+w+'%;height:'+h+'%'
 b.onclick=()=>{
 if(picks.length>=15)return
 historyP.push([...picks]);picks.push(i);paint()
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return
 let dest=Array.from($('basket').children).find(k=>k.title.endsWith(name.toLowerCase())),a=b.getBoundingClientRect(),d=dest.getBoundingClientRect()
 let ghost=document.createElement('div');ghost.style.cssText='pointer-events:none;position:fixed;z-index:12;width:49px;height:49px;border-radius:50%;box-shadow:0 4px 12px #381b1280;left:'+d.left+'px;top:'+d.top+'px;background:'+dest.style.background
 document.body.append(ghost)
 ghost.animate([{transform:'translate('+(a.left+a.width*.48-d.left-24)+'px,'+(a.top+a.height*.34-d.top-24)+'px) scale(1.45)'},{transform:'translate(0,0) scale(.84)'}],{duration:540,easing:'cubic-bezier(.24,.01,.23,1)'}).onfinish=()=>ghost.remove()
 }
 $('shelf').append(b)
})
$('undoPick').onclick=()=>{if(historyP.length){picks=historyP.pop();paint()}}
$('toShop').onclick=()=>choose(false)
$('carry').onclick=()=>{
 if(!picks.length)return
 carryIn=[...picks];historyP=[];choose(false);studio(true)
 if(frame.contentWindow.receiveBunch)frame.contentWindow.receiveBunch(carryIn)
}
function backToBuckets(types){
 picks=types;keep();studio(false);choose(true)
}
$('bench').onclick=$('pick').onclick=()=>choose(true)

let prints=[]
try{prints=JSON.parse(localStorage.getItem('shop.photos')||'[]')}catch{}
function savePrint(data){
 prints.unshift(data);prints.length=Math.min(12,prints.length)
 try{localStorage.setItem('shop.photos',JSON.stringify(prints))}catch{}
}
$('calendar').onclick=()=>{
 $('photos').replaceChildren()
 for(let data of prints){let img=new Image();img.src=data;img.alt='Saved bouquet';$('photos').append(img)}
 $('album').showModal()
}
document.onkeydown=e=>{if(e.key==='Escape'&&!$('album').open){if(!frame.hidden)return;if(!$("market").hidden)choose(false);else if(inside)walk(false);else menu(false)}}
