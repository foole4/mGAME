import {stats} from './gear.js'
export * from './gear.js'
export const buildings=[
 ['Ратуша',1,'Получайте 25 монет за каждый новый уровень героя.','Забрать казну',0],
 ['Таверна',1,'Заказ гильдии — завершите три экспедиции и получите 40 монет. Заказы повторяются.','Получить 40 монет',0],
 ['Магазин',2,'Дорожный паёк принесёт 35 дополнительного опыта в следующей экспедиции.','Купить паёк',15],
 ['Кузница',2,'Лёгкие подковы для сапог сокращают время новых походов на 20% навсегда.','Улучшить сапоги',60],
 ['Площадка',3,'Тренировка даёт 30 опыта. Доступна один раз после каждого похода.','Тренироваться',20],
 ['Рынок',3,'Каждое открытие приносит осколок. Скупщик платит 50 монет за три.','Продать 3 осколка',0],
 ['Академия',4,'Изучите картографию. Каждая экспедиция принесёт ещё 15 опыта.','Изучить',100],
 ['Обсерватория',5,'Телескоп покажет на карте, что скрыто за туманом на соседних участках.','Настроить телескоп',80],
 ['Портал',6,'Перенеситесь к цели текущей экспедиции. Весь отряд закончит разведку через секунду.','Открыть портал',30]
]
export const level=p=>1+Math.floor(p.xp/100)
export const duration=(p,d)=>Math.ceil((6+6*d)*(p.boots?.8:1)/(1+stats(p)[2]/100))
export const bonus=p=>(p.food?35:0)+(p.study?15:0)+stats(p)[1]
export function biome(key){
 let h=2166136261
 for(const ch of key)h=Math.imul(h^ch.charCodeAt(0),16777619)
 return (h>>>0)%6
}
export function lock(p,i){
 const n=p.log.length
 if(level(p)<buildings[i][1])return 'Нужен уровень '+buildings[i][1]
 return [p.claim===level(p)&&'Казна получена',n-(p.orders||0)<3&&'Нужно ещё походов — '+(3-n+(p.orders||0)),p.food&&'Паёк в рюкзаке',p.boots&&'Сапоги улучшены',p.trained===n&&'Завершите поход',n-(p.sold||0)<3&&'Мало осколков',p.study&&'Картография изучена',p.scope&&'Телескоп работает',!p.active&&'Начните поход'][i]||(p.gold<buildings[i][4]?'Недостаточно монет':'')
}
export function visit(p,i,jobs,now){
 if(!Number.isInteger(i)||!buildings[i])return 'Нет здания'
 const reason=lock(p,i)
 if(reason)return reason
 if(i===8&&jobs[p.active].end-now<=1000)return "Вы уже у цели"
 p.gold-=buildings[i][4]
 switch(i){
 case 0:p.gold+=25*(level(p)-(p.claim||0));p.claim=level(p);break
 case 1:p.gold+=40;p.orders=(p.orders||0)+3;break
 case 2:p.food=true;break
 case 3:p.boots=true;break
 case 4:p.xp+=30;p.trained=p.log.length;break
 case 5:p.gold+=50;p.sold=(p.sold||0)+3;break
 case 6:p.study=true;break
 case 7:p.scope=true;break
 case 8:{
  const j=jobs[p.active]
  if(j.end-now<=1000)return 'Вы уже у цели'
  j.end=now+1000
 }
 }
}
