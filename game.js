const $=s=>document.querySelector(s), canvas=$('canvas'), c=canvas.getContext('2d'),modal=$('dialog'),content=$('section')
const names=['Хвойный бор','Снежный пик','Цветущая роща','Оазис','Аметистовые скалы','Древние руины']
const assets={}
for(const t of ['city',0,1,2,3,4,5]){
 const img=new Image()
 img.src=(t==='city'?t:t+3)+'.webp'
 assets[t]=img
}
let offline=false,queued=null
let W,H,a,b,scale=1,u=0,v=0,state,offset=0,front=[],busy=false,view='',selected,guide=false
const time=()=>Date.now()+offset
function resize(){
 W=canvas.clientWidth;H=canvas.clientHeight
 const r=Math.min(devicePixelRatio,2)
 canvas.width=W*r;canvas.height=H*r;c.setTransform(r,0,0,r,0,0)
 zoom(1)
}
function zoom(k){
 scale=Math.max(.43,Math.min(1.65,scale*k))
 a=Math.min(W*.314,H*.235,230)*scale;b=a*.59
}
function focusTile(key){
 follow=false
 const [x,y]=key.split(',').map(Number)
 u=x-y;v=x+y;modal.close()
}
function pos(x,y){return [W/2+(x-y-u)*a,H*.468+(x+y-v)*b]}
function diamond(x,y,k){
 c.beginPath();c.moveTo(x-a*k,y);c.lineTo(x,y-b*k);c.lineTo(x+a*k,y);c.lineTo(x,y+b*k);c.closePath()
}
function pill(x,y,str){
 c.font='600 15px Rubik, Arial';c.textAlign='center';c.textBaseline='middle'
 let w=c.measureText(str).width+36
 c.beginPath();c.roundRect(x-w/2,y-15,w,30,10);c.fillStyle='#24203f';c.fill()
 c.lineWidth=1.6;c.strokeStyle='#ffdb8d';c.stroke();c.fillStyle='#fff1cc';c.fillText(str,x,y+1)
}
function draw(){
 if(!state)return
 track()
 c.clearRect(0,0,W,H)
 c.lineWidth=1.35;c.strokeStyle='#f6dcff42'
 for(let i=Math.floor(u-W/a);i<=u+W/a;i++){
  for(let j=Math.floor(v-H/b);j<=v+H/b;j++){
   if((i+j)%2)continue
   let x=W/2+(i-u)*a,y=H*.468+(j-v)*b
   diamond(x,y,.98);c.stroke()
   c.fillStyle='#6650ac0e';c.fill()
  }
 }
 for(const key of front){
  const [x,y]=pos(...key.split(',').map(Number))
  diamond(x,y,.95)
  c.fillStyle='#fff0c51f';c.fill()
  c.setLineDash([6,6]);c.lineWidth=2;c.strokeStyle='#fff0c5ba';c.stroke();c.setLineDash([])
 }
 const tiles=Object.entries(state.zones).map(([k,z])=>[...pos(...k.split(',').map(Number)),z.type]).sort((l,r)=>l[1]-r[1])
 for(const [x,y,t] of tiles){
  if(x<-a||x>W+a||y<-a||y>H+a)continue
  const w=a*(t==='city'?1.52:1.28),h=w*(t==='city'?.91:1)
  c.save();c.shadowColor='#39226880';c.shadowBlur=22;c.shadowOffsetY=14
  c.drawImage(assets[t],x-w/2,y-h*.57,w,h);c.restore()
  if(t==='city'&&scale>.64)pill(x,y+h*.38,'Аэрис')
 }
 bridges()
 for(const key of front){
  const [x,y]=pos(...key.split(',').map(Number))
  const job=state.jobs[key]
  if(job){pill(x,y-b*.9,'⌛ '+left(job)+' с');continue}
  if(state.p.scope){c.drawImage(assets[city.biome(key)],x-a*.34,y-a*.52,a*.68,a*.68);c.save();c.translate(0,a*.12)}
  let r=Math.min(25,Math.max(14,a*.16))
  c.save();c.translate(x,y)
  c.shadowColor='#ffce62';c.shadowBlur=14+4*Math.sin(Date.now()/460)
  c.beginPath();c.arc(0,0,r,0,7);c.fillStyle='#362952';c.fill()
  c.strokeStyle='#ffe198';c.lineWidth=2.5;c.stroke()
  c.shadowBlur=0;c.lineWidth=4;c.lineCap='round'
  c.beginPath();c.moveTo(-r*.44,0);c.lineTo(r*.44,0);c.moveTo(0,-r*.44);c.lineTo(0,r*.44);c.stroke();c.restore();if(state.p.scope)c.restore()
 }
 runners()
 if(!localStorage.aerisStill)for(let i=1;i<72;i++){
  const x=(W*(i*.618%1)),y=H*((i*.3721)%1),s=1.9+1.6*Math.sin(i+time()/700)
  c.fillStyle='#fffaddcc';c.fillRect(x-s,y,2*s,1.3);c.fillRect(x,y-s,1.3,2*s)
 }
}
const pointers=new Map()
let drag=false,start
function span(){let [p,q]=pointers.values();return Math.hypot(p.x-q.x,p.y-q.y)}
canvas.onpointerdown=e=>{
 canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,e);start=e;drag=pointers.size>1
}
canvas.onpointermove=e=>{
 const p=pointers.get(e.pointerId);if(!p)return
 let d=pointers.size===2?span():0
 pointers.set(e.pointerId,e)
 if(d){zoom(span()/d);return}
 if(Math.hypot(start.x-e.x,start.y-e.y)>5)drag=true
 if(drag){follow=false;u-=(e.x-p.x)/a;v-=(e.y-p.y)/b;draw()}
}
canvas.onpointercancel=e=>pointers.delete(e.pointerId)
canvas.onpointerup=e=>{
 pointers.delete(e.pointerId)
 if(drag||!state)return
 const i=(e.x-W/2)/a+u,j=(e.y-H*.468)/b+v
 const key=[Math.round((j+i)/2),Math.round((j-i)/2)].join()
 if(front.includes(key)||state.zones[key])panel('tile',key)
 else panel('fog')
}
canvas.onwheel=e=>zoom(Math.exp(-e.deltaY*.001))
window.onresize=resize;resize()
function left(job){return Math.max(0,Math.ceil((job.end-time())/1000))}
function suggest(){
 if(offline)return sync()
 if(!state)return sync()
 const key=state.p.active||front[0]
 focusTile(key);panel('tile',key)
}
function updateMap(){
 routes=paths()
 const keys=new Set()
 for(const k in state.zones){
  let [x,y]=k.split(',').map(Number)
  for(const n of [[x+1,y],[x,y+1],[x-1,y],[x,y-1]])if(!state.zones[n])keys.add(n.join())
 }
 front=[...keys]
 $('#level').innerText='Ур. '+(1+Math.floor(state.p.xp/100))
 $('#xp').style.width=state.p.xp%100+'%'
 $('#gold').innerText=state.p.gold
}
async function sync(data={}){
 if(busy){if(data.key||data.visit!==undefined)queued=data;return}
 busy=true
 try{
  let next
  if(solo){
    const saved=localStorage.aerisWorld
    const world=saved?JSON.parse(saved):newWorld()
    const {dirty,result}=play(world,'solo',data,Date.now(),()=> 'solo')
    if(dirty)localStorage.aerisWorld=JSON.stringify(world)
    next=result
  }else{
    const result=await fetch('/api',{method:'POST',signal:AbortSignal.timeout(7000),headers:{'Content-Type':'application/json',Authorization:localStorage.player||''},body:JSON.stringify(data)})
    next=await result.json()
    localStorage.player=next.id
  }
  offset=next.now-Date.now()
  const changed=selected&&state&&(!!next.jobs[selected]!==!!state.jobs[selected]||!!next.zones[selected]!==!!state.zones[selected])
  offline=false;state=next;updateMap()
  if(next.error)show('Экспедиция','<p>'+next.error+'</p>')
  else if(state.p.log.length>Number(localStorage.aerisSeen||0)){
   localStorage.aerisSeen=state.p.log.length
   panel('reward',state.p.log[0].key)
  }else if(data.visit!==undefined){
   if(data.visit===8){follow=true;modal.close()}
   else building(data.visit,'Готово!')
  }else if(data.key){modal.close();follow=true}
  else if(modal.open&&view==='tile'&&changed)panel(view,selected)
  tick()
 }catch(err){offline=true;$('#hint').textContent='Нет связи · повторить';console.error(err)}
 finally{busy=false;if(queued){const action=queued;queued=null;sync(action)}}
}
function tick(){
 if(offline)return
 if(!state)return
 let job=state.jobs[state.p.active]
 $('#hint').textContent=job?'В пути · '+left(job)+' с':'Выберите участок с плюсом'
 if($('#timer')&&state.jobs[selected])$('#timer').textContent=left(state.jobs[selected])+' с'
}
function show(title,html,img=''){
 content.innerHTML=(img?'<img src="'+img+'.webp">':'')+'<h2>'+title+'</h2>'+html
 if(!modal.open)modal.showModal()
}
const btn=(label,fn)=>'<button class="primary" onclick="'+fn+'">'+label+'</button>'
const loot=z=>'<div class="row"><strong><span class="coin"></span> +'+z.gold+'</strong> +'+z.xp+' опыта</div>'
function panel(page,key){
 if(!state)return
 view=page;selected=key;guide=false
 let {p,jobs,zones}=state,z=zones[key],j=jobs[key]
 if(page==='hero')return show('Финн · Ур. '+(1+Math.floor(p.xp/100)),`<p>Следопыт · ${p.active?'В экспедиции':'Готов к походу'}</p><div class="bar"><i style="width:${p.xp%100}%"></i></div><p>${p.xp%100} / 100 опыта до нового уровня</p><div class="row">Монеты<strong>${p.gold}</strong></div><div class="row">Экспедиции<strong>${p.log.length}</strong></div>`+btn(p.active?'К экспедиции':'В путь','suggest()'),'0')
 if(page==='log')return show('Журнал',p.log.length?p.log.map(l=>`<button class="row" onclick="focusTile('${l.key}')"><img src="${l.type+3}.webp"><div>${names[l.type]}<br><small>${l.key} · +${l.xp} опыта</small></div><strong>+${l.gold} 🪙</strong></button>`).join(''):'<p>Здесь появятся ваши открытия и награды.</p>'+btn('В первую экспедицию','suggest()'),'2')
 if(page==='help')return show('Настройки',`<label class="row">Мерцание звёзд<input type="checkbox" ${localStorage.aerisStill?'':'checked'} onchange="localStorage.aerisStill=this.checked?'':'1'"></label><p>Двигайте карту пальцем. Сведите или разведите два пальца для изменения масштаба.</p><p>Нажмите на плюс, чтобы отправить Финна в путь. Чем дальше от Аэриса, тем дольше поход.</p><p>${solo?"На GitHub Pages вы играете в одиночку. Проводник вдвое сокращает время похода.":"На общем сервере можно присоединиться к чужой экспедиции по таймеру. Каждый герой ускоряет разведку и получает полную награду."}</p><p>Прогресс привязан к этому браузеру.</p>`)
 if(page==='fog')return show('Туман войны','<p>Исследуйте соседний с открытой землёй участок, чтобы продвинуться дальше.</p>'+btn('К доступной земле','suggest()'))
 if(page==='reward'){
 const unlocked=city.buildings.filter(([,l])=>l>1+Math.floor((p.xp-p.log[0].xp)/100)&&l<=city.level(p))
 return show('Земля открыта!',(unlocked.length?'<strong>Открыто в городе · '+unlocked.map(t=>t[0]).join(', ')+'</strong>':'')+`<p>${names[z.type]} · ${key}<br>Героев в походе — ${z.count}</p>`+loot(p.log[0])+btn('На карту','focusTile(selected)'),z.type+3)}
 if(z&&key==="0,0")return town()
 if(z)return show(key==='0,0'?'Аэрис':names[z.type],`<p>${key==='0,0'?'Ваш родной город. Отсюда начинаются все экспедиции.':'Координаты '+key+' · Героев в походе — '+z.count}</p><div class="row">Всего открыто земель<strong>${Object.keys(zones).length-1}</strong></div>`+btn('На карту','modal.close()'),key==='0,0'?'city':z.type+3)
 let d=key.split(',').reduce((s,n)=>s+Math.abs(n),0)
 const duration=city.duration(p,d)
 show(j?'Экспедиция':'Неизведанная земля',`<p>Координаты ${key} · Расстояние ${d}</p>
 <div class="row">${j?'В пути героев — '+j.count:'Время в пути'}<strong id="timer">${j?left(j):duration} с</strong></div>`+
 (!j&&!p.active?`<label class="row"><input type="checkbox" ${p.gold<15?'disabled':''} onchange="guide=this.checked;$('#timer').textContent=(guide?${duration/2}:${duration})+' с'">Проводник ×2 <strong>15 🪙</strong></label>`:'')+
 '<p>Награда каждому участнику</p>'+loot({gold:15+5*d,xp:20+5*d+city.bonus(p)})+
 (p.active?btn('К моей экспедиции','focusTile(state.p.active)'):btn(j?'Присоединиться':'Исследовать','sync({key:selected,guide})')),'1')
}
modal.onclick=e=>{const r=modal.getBoundingClientRect();if(e.x<r.left||e.x>r.right||e.y<r.top||e.y>r.bottom)modal.close()}
const solo=document.documentElement.dataset.server!=='yes'
let play,newWorld,city
async function startGame(){
 city=await import("./town.js")
 if(solo)({play,newWorld}=await import('./engine.js'))
 sync()
 setInterval(()=>sync(),1300)
}
startGame()
setInterval(()=>{draw();tick()},65)
function town(){
 if(!state)return
 view='town'
 const p=state.p
 show('Аэрис',`<strong>Ур. ${city.level(p)} · ${p.xp%100}/100 опыта · ${p.gold} 🪙</strong>
 <div class="town">${city.buildings.map(([label,l],i)=>{
 const locked=l>city.level(p)
 return `<button class="${locked?'locked':''}" onclick="building(${i})"><img src="b${i}.webp">${label}${locked?'<span>🔒 '+l+' ур.</span>':''}</button>`
 }).join('')}</div>`)
}
function building(i,receipt=''){
 const p=state.p,[label,l,desc,action,cost]=city.buildings[i],reason=city.lock(p,i)
 const info=[`В казне — ${25*(city.level(p)-(p.claim||0))} монет`,`Походов — ${p.log.length-(p.orders||0)} / 3`,'','',`Опыт — ${p.xp%100} / 100`,`Осколков — ${p.log.length-(p.sold||0)}`][i]
 show(i===4?'Тренировочная площадка':label,`<strong>Ур. ${city.level(p)} · ${p.gold} 🪙</strong><p>${desc}</p>
 ${info||''}<div><strong>${receipt}</strong></div>
 <button class="primary" ${reason?'disabled':''} onclick="this.disabled=true;sync({visit:${i}})">${reason||action+(cost?' · '+cost+' 🪙':'')}</button>
 <button class="back" onclick="town()">← Все здания</button>`,'b'+i)
}
