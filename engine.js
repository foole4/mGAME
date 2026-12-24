import {duration,bonus,biome,visit,stats,equip} from './town.js'
export function newWorld(){
  return {players:{},zones:{'0,0':{type:'city'}},jobs:{}}
}
export function play(world, token, data, now, makeId){
  const {players,zones,jobs}=world
  let dirty=false
function settle(now){
  for(const [key,j] of Object.entries(jobs)){
    if(j.end>now) continue
    const type=biome(key)
    zones[key]={type,count:j.team.length,date:j.end}
    for(const id of j.team){
      const p=players[id]
      const gold=j.gold+stats(p)[0];p.gold+=gold
      const xp=j.xp+bonus(p);p.food=false;p.xp+=xp
      p.active=null
      p.log.unshift({key,type,gold,xp,date:j.end,count:j.team.length,guide:j.guide})
    }
    delete jobs[key]; dirty=true

  }
}
function action(id,{key,guide},now){
  const p=players[id]
  if(p.active) return 'Герой уже в пути'
  if(typeof key!=='string'||! /^-?\d{1,12},-?\d{1,12}$/.test(key)) return 'Неверная цель'
  const [x,y]=key.split(',').map(Number)
  if(key!==[x,y].join()||zones[key]) return 'Земля уже открыта'
  if(![[x+1,y],[x-1,y],[x,y+1],[x,y-1]].some(k=>zones[k])) return 'Сначала откройте соседнюю землю'
  const d=Math.abs(x)+Math.abs(y)
  let j=jobs[key]
  if(!j){
    if(guide && p.gold<15) return 'Недостаточно монет'
    if(guide) p.gold-=15
    j=jobs[key]={start:now,end:now+duration(p,d)*1000,team:[],guide:!!guide,gold:15+5*d,xp:20+5*d}
  }
  const speed=j.team.length+Number(j.guide)
  j.end=now+(j.end-now)*(speed||1)/(speed+1)
  j.team.push(id)
  p.active=key; dirty=true

}

  settle(now)
  let id=token
  if(!Object.hasOwn(players,id)){
    id=makeId()
    players[id]={gold:0,xp:0,log:[],active:null}
    dirty=true
  }
  if(data.equip!==undefined||data.visit!==undefined) dirty=true
  const error=data.equip!==undefined?equip(players[id],data.equip):data.visit!==undefined?visit(players[id],data.visit,jobs,now):data.key!==undefined?action(id,data,now):''
  const active=Object.fromEntries(Object.entries(jobs).map(([k,{team,...j}])=>[k,{...j,count:team.length}]))
  return {dirty, result:{id,now,p:players[id],zones,jobs:active,error}}
}
