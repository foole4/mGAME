import test from 'node:test'
import assert from 'node:assert/strict'
import {newWorld,play} from './docs/engine.js'

test('Shared exploration rewards each participant once',()=>{
 const world=newWorld()
 const run=(id,now,data={})=>play(world,id,data,now,()=>id).result
 assert.ok(run('a',0,{key:'2,0'}).error)
 assert.equal(run('a',0,{key:'1,0'}).jobs['1,0'].end,12000)
 assert.equal(run('b',2000,{key:'1,0'}).jobs['1,0'].end,7000)
 for(const id of ['a','b']){
   assert.equal(run(id,7001).p.gold,20)
   assert.equal(run(id,7002).p.log.length,1)
 }
 assert.equal(run('a',8000,{key:'2,0',guide:true}).jobs['2,0'].end,17000)
})

test('City gates, purchases and portal',()=>{
 const world=newWorld()
 const run=(data={},t=0)=>play(world,'solo',data,t,()=> 'solo').result
 const p=run().p
 assert.ok(run({visit:3}).error)
 run({visit:0})
 assert.equal(p.gold,25)
 assert.ok(run({visit:0}).error)
 p.xp=500;p.gold=500
 for(const visit of [2,3,4,6,7])assert.ok(!run({visit}).error)
 assert.equal(run({key:'1,0'}).jobs['1,0'].end,9000)
 run({visit:8})
 run({},1001)
 assert.equal(p.log[0].xp,75)
 assert.equal(p.food,false)
 assert.equal(p.active,null)
})

test('Gear ownership, swapping, bonuses and Eva',()=>{
 const w=newWorld(),run=(data={},t=0)=>play(w,'a',data,t,()=> 'a').result
 const p=run().p
 assert.ok(run({equip:1}).error)
 run({equip:0})
 run({key:'1,0'})
 assert.ok(run({equip:0}).error)
 run({},12000)
 assert.equal(p.xp,29)
 run({equip:1})
 assert.equal(p.gear[2],1)
 run({equip:1})
 assert.equal(p.gear[2],undefined)
 p.xp=400
 assert.equal(run({key:'2,0'},12000).jobs['2,0'].end,29000)
})
