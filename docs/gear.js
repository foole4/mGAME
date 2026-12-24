export const slots=['В руке','Голова','Обувь','Плащ','Амулет','Рюкзак']
export const effects=['монет','опыта','% к скорости']
export const items=[
 ['🧭','Компас разведчика',0,1,4],
 ['🥾','Походные ботинки',2,2,10],
 ['🎒','Сумка следопыта',5,0,4],
 ['🪶','Плащ ветра',3,2,8],
 ['🧢','Шапка картографа',1,1,6],
 ['🍀','Клевер удачи',4,0,6],
 ['🔭','Подзорная труба',0,0,9],
 ['🪄','Жезл рассвета',0,1,12],
 ['🪽','Крылатые сапоги',2,2,18],
 ['👑','Венец знатока',1,1,14],
 ['💎','Звезда Аэриса',4,2,12],
 ['🛡️','Мантия хранителя',3,0,10],
 ['🧰','Ларец мастера',5,0,12]
]
export function stats(p){
 const values=[0,0,p.xp>=400?10:0]
 for(const id of Object.values(p.gear||{})){
  const [,,,stat,n]=items[id]
  values[stat]+=n
 }
 return values
}
export function equip(p,id){
 if(p.active)return 'Менять снаряжение можно после похода'
 if(!Number.isInteger(id)||!items[id]||id>p.log.length)return 'Предмет недоступен'
 const slot=items[id][2]
 p.gear??={}
 if(p.gear[slot]===id)delete p.gear[slot]
 else p.gear[slot]=id
}
