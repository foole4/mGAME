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
