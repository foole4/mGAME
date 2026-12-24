let follow=true,routes={}
const coords=k=>k.split(',').map(Number)
function paths(){
 const queue=['0,0'], prev={'0,0':null},result={}
 for(const key of queue){
  const [x,y]=coords(key)
  for(const n of [[x+1,y],[x,y+1],[x-1,y],[x,y-1]].map(String)){
   if(n in prev)continue
   prev[n]=key
   if(state.zones[n])queue.push(n)
   if(state.jobs[n]){
    const path=[]
    for(let k=n;k;k=prev[k])path.unshift(coords(k))
    result[n]=path
   }
  }
 }
 return result
}
function progress(k){
 const j=state.jobs[k]
 return Math.min(1,Math.max(0,(time()-j.start)/(j.end-j.start)))
}
function point(k){
 const path=routes[k],t=progress(k)*(path.length-1)
 const i=Math.min(Math.floor(t),path.length-2)
 const [x,y]=path[i],[X,Y]=path[i+1]
 return [x+(X-x)*(t-i),y+(Y-y)*(t-i),Math.sign(X-x-Y+y)]
}
function track(){
 const key=state.p.active
 if(follow&&routes[key]){
  const [x,y]=point(key)
  u=x-y;v=x+y
 }
}
function bridge(from,to){
 const [x,y]=pos(...from),[X,Y]=pos(...to)
 if(x<-2*a||x>W+2*a||y<-2*a||y>H+2*a)return
 c.save();c.translate(x,y);c.scale((X-x)/100,(Y-y)/59)
 c.transform(1,.59,-.84,.6,0,0)
 const stone=(from[0]+from[1])%3===1
 for(let i=30;i<72;i+=6){
  c.fillStyle='#372338';c.fillRect(i,-10,6.6,22)
  c.fillStyle=stone?'#a29cbc':i%12?'#ce8747':'#e9ab64';c.fillRect(i,-9,5.2,18)
  c.fillStyle='#ffe2a3';c.fillRect(i,-9,1,18)
 }
 for(let side of [-9,9]){
  for(let i=30;i<=66;i+=18){
   c.fillStyle='#482433';c.fillRect(i-3,side-6,5,11)
   c.fillStyle='#ffcd70';c.fillRect(i-3,side-6,5,3)
  }
  c.fillStyle='#723d30';c.fillRect(30,side,42,1.7)
 }
 c.restore()
}
function bridges(){
 for(const key of Object.keys(routes)){
  const [x,y]=pos(...coords(key))
  c.save()
  c.globalAlpha=.35+progress(key)*.35
  c.filter='grayscale(100%) brightness(1.7)'
  c.drawImage(assets[city.biome(key)],x-a*.55,y-a*.62,a*1.1,a*1.1)
  c.restore()
 }
 for(const key in state.zones){
  const [x,y]=coords(key)
  for(const n of [[x+1,y],[x,y+1]])if(state.zones[n])bridge([x,y],n)
 }
 for(const path of Object.values(routes))bridge(path.at(-2),path.at(-1))
}
function runners(){
 for(const k in routes){
  const [x,y,dir]=point(k),[X,Y]=pos(x,y)
  const phase=time()/82
  const size=Math.max(1.35,Math.min(3,a/64))
  for(let i=Math.min(3,state.jobs[k].count)-1;i>=0;i--){
   c.save();c.translate(X-dir*i*16,Y+5-i*4);c.scale(dir*size,size)
   c.fillStyle='#27163166';c.beginPath();c.ellipse(0,0,7,2,0,0,7);c.fill()
   const step=Math.round(4*Math.sin(phase+i))
   c.translate(0,-Math.abs(step)*.55)
   function box(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
   for(const s of [-1,1]){
    box(s*step/2-2,-6,4,4,'#352346')
    box(s*step-2,-3,5,3,'#562734')
   }
   box(-6,-11,11,7,'#291d37');box(-5,-10,9,5,'#468746')
   box(-8,-11,5,6,'#874530');box(-8,-11,4,2,'#f3bf67')
   box(-step-2,-8,3,3,'#ffb56a')
   box(-9,-12,14,2,'#ce3b36');box(-11,-12+Math.sign(step),4,2,'#ff8052')
   const colors=['#231930',i?'#4354ae':'#245937',i?'#7d96ff':'#83c948','#633137','#ffc186','#fff']
   const hood=['...000000....','..022222200..','.02211112220.','0221133331120','0211333333300','011134434440.','011344444040.','011134444040.','.0113344440..','..00000000...']
   hood.forEach((row,r)=>[...row].forEach((ch,j)=>{if(ch!=='.')box(j-6,r-21,1,1,colors[ch])}))
   c.restore()
  }
 }
}
