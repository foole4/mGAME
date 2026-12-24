import http from 'node:http'
import {readFileSync,writeFileSync,renameSync,existsSync} from 'node:fs'
import {randomUUID} from 'node:crypto'
import {extname} from 'node:path'

import {newWorld,play} from './docs/engine.js'
const file=process.env.SAVE || 'world.json'
const world=existsSync(file)?JSON.parse(readFileSync(file)):newWorld()

function save(){
  writeFileSync(file+'.tmp',JSON.stringify(world))
  renameSync(file+'.tmp',file)
}
http.createServer(async(req,res)=>{
  try{
    if(req.url==='/api' && req.method==='POST' && req.headers['content-type']==='application/json'){
      let body=''
      for await(const chunk of req){body+=chunk;if(body.length>512) throw Error()}
      const data=JSON.parse(body),now=Date.now()
      const {dirty,result}=play(world,req.headers.authorization,data,now,randomUUID)
      if(dirty) save()
      res.writeHead(200,{'Content-Type':'application/json','Cache-Control':'no-store'})
      res.end(JSON.stringify(result))
      return
    }
    const name=new URL(req.url,'http://localhost').pathname.slice(1)||'index.html'
    if(!/^[a-z0-9.-]+$/.test(name)) throw Error()
    let content=readFileSync('docs/'+name)
    if(name==='index.html')content=content.toString().replace('<html lang="ru">','<html lang="ru" data-server="yes">')
    res.setHeader('Content-Type',({'.svg':'image/svg+xml','.webp':'image/webp','.js':'text/javascript','.css':'text/css','.html':'text/html; charset=utf-8'})[extname(name)]||'application/octet-stream')
    res.end(content)
  }catch{res.writeHead(404);res.end()}
}).listen(Number(process.env.PORT||3000),'0.0.0.0')
