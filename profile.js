const fullButton=document.querySelector('#full')
function refreshScreen(){
 const active=!!(document.fullscreenElement||document.webkitFullscreenElement)
 fullButton.setAttribute('aria-label',active?'Выйти из полноэкранного режима':'На весь экран')
 fullButton.title=fullButton.ariaLabel
 fullButton.innerHTML='<svg viewBox="0 0 24 24"><path d="'+(active?'M3 8h5V3m8 0v5h5M3 16h5v5m8 0v-5h5':'M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6')+'"/></svg>'
}
fullButton.onclick=async()=>{
 const root=document.documentElement
 try{
  if(document.fullscreenElement||document.webkitFullscreenElement)await (document.exitFullscreen||document.webkitExitFullscreen).call(document)
  else await (root.requestFullscreen||root.webkitRequestFullscreen).call(root)
 }catch{
  show('На весь экран','<p>Браузер не разрешил полноэкранный режим. Откройте игру в отдельной вкладке. На iPhone выберите «Поделиться» → «На экран Домой» и запустите игру с иконки.</p>')
 }
}
for(const event of ['fullscreenchange','webkitfullscreenchange'])document.addEventListener(event,refreshScreen)
refreshScreen()
function effect(id){
 const [,,,s,n]=city.items[id]
 return '+'+n+' '+city.effects[s]
}
function profile(){
 const p=state.p,gear=p.gear||{},[coins,xp,speed]=city.stats(p)
 const bag=city.items.flatMap((item,i)=>i<=p.log.length&&gear[item[2]]!==i?[i]:[])
 const tile=(id,label)=>`<button onclick="${id==null?'emptySlot('+city.slots.indexOf(label)+')':'itemInfo('+id+')'}"><b>${city.items[id]?.[0]||'＋'}</b>${label}<small>${id==null?'Пусто':effect(id)}</small></button>`
 show('Финн · Ур. '+city.level(p),`<div class="summary"><img src="0.webp"><div>Следопыт · ${p.xp%100}/100 опыта<div class="bar"><i style="width:${p.xp%100}%"></i></div><small>${p.log.length} походов · ${p.gold} 🪙</small></div></div>
 <div class="attributes"><div>Скорость<strong>+${speed}%</strong></div><div>Добыча<strong>+${coins} 🪙</strong></div><div>Знания<strong>+${xp+(p.study?15:0)} опыта</strong></div></div>
 ${p.boots?'<small>Кузница · −20% времени</small>':''}
 <h3>Экипировка</h3><div class="gear">${city.slots.map((label,i)=>tile(gear[i],label)).join('')}</div>
 <h3>Инвентарь · ${bag.length}</h3>
 <div class="gear">${bag.map(i=>tile(i,city.items[i][1])).join('')}</div>
 <small>Осколки × ${p.log.length-(p.sold||0)} · Паёк × ${+!!p.food}</small>
 <button class="row" onclick="eva()"><img src="eva.webp">Ева · ${p.xp>=400?'Совет помощницы':'🔒 с 5 уровня'} ›</button>`+btn(p.active?'К экспедиции':'В путь','suggest()'))
 modal.scrollTop=0
}
function emptySlot(slot){
 const id=city.items.findIndex(t=>t[2]===slot)
 if(id<=state.p.log.length)return itemInfo(id)
 show(city.slots[slot],'<p>Первый предмет для этого слота появится после похода № '+id+'.</p>'+btn('К герою','profile()'))
}
function itemInfo(id){
 const p=state.p,[icon,name,slot]=city.items[id],worn=p.gear?.[slot]===id
 show(name,`<div style="font-size:58px">${icon}</div><p>${city.slots[slot]} · <strong>${effect(id)}</strong><br>Эффект действует в каждом походе.</p>`+
 (p.active?'Вернитесь из похода для смены экипировки':btn(worn?'Снять':p.gear?.[slot]!=null?'Заменить':'Надеть','sync({equip:'+id+'})'))+'<button class="back" onclick="profile()">← Герой</button>')
}
function eva(){
 const p=state.p
 if(p.xp<400)return show('Ева','<p>Привет! Я Ева. Я присоединюсь на 5 уровне. Осталось набрать '+(400-p.xp)+' опыта.</p>'+btn('К герою','profile()'),'eva')
 const free=city.items.findIndex((t,i)=>i<=p.log.length&&p.gear?.[t[2]]==null)
 const tips=[]
 if(p.active)tips.push(['Мы идём к острову '+p.active+'. Покажу маршрут!','К походу','follow=true;modal.close()'])
 if(!p.active&&free>=0)tips.push(['Свободен слот «'+city.slots[city.items[free][2]]+'». Надень предмет «'+city.items[free][1]+'», чтобы получить '+effect(free)+'.','Посмотреть предмет','itemInfo('+free+')'])
 for(const i of [1,0,3,6,5])if(!city.lock(p,i))tips.push([city.buildings[i][2],city.buildings[i][0],'building('+i+')'])
 if(!p.active)tips.push(['До нового уровня ещё '+(100-p.xp%100)+' опыта. Я нашла доступный участок.','Показать','suggest()'])
 show('Ева · Помощница','<strong>Я ускоряю походы на 10%!</strong>'+tips.slice(0,2).map(([tip,label,fn])=>'<p>'+tip+'</p>'+btn(label,fn)).join(''),'eva')
}
