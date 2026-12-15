import {writeFileSync,mkdirSync,readFileSync} from 'node:fs'
const root='https://yang1313905-cyber.github.io/rift-lab/'
const api='https://rift-lab-alaric-126.smokyether1.chatgpt.site/api/rank?v=2&m='
async function read(url){
 const r=await fetch(url,{signal:AbortSignal.timeout(24000),headers:{'Accept':'application/json','Cache-Control':'no-cache'}})
 if(!r.ok)throw Error('Snapshot HTTP '+r.status)
 return r.json()
}
const valid=rows=>Array.isArray(rows)&&rows.length<=100&&rows.every(x=>typeof x.name==='string'&&x.name.length<=12&&Number.isSafeInteger(x.score)&&x.score>=0)
const old=await read(root+'ranks.json?ts='+Date.now()).catch(()=>null)
const boards=await Promise.all([0,1,2,3].map(async i=>{
 for(let j=0;j<3;j++){
  try{
   const rows=await read(api+i)
   if(!valid(rows))throw Error('Invalid rows')
   return {at:Date.now(),rows:rows.map(({name,score})=>({name,score}))}
  }catch(err){console.warn('Mode',i,err.message)}
 }
 if(valid(old?.boards?.[i]?.rows))return old.boards[i]
 throw Error('Unavailable leaderboard '+i)
}))
const changed=boards.some((b,i)=>JSON.stringify(b.rows)!==JSON.stringify(old?.boards?.[i]?.rows))
console.log('Board sizes',boards.map(x=>x.rows.length),'changed',changed)
mkdirSync('public',{recursive:true})
for(const f of ['index.html','sw.js','.nojekyll'])writeFileSync('public/'+f,readFileSync(f))
writeFileSync('public/ranks.json',JSON.stringify({boards}))
if(process.env.GITHUB_OUTPUT)writeFileSync(process.env.GITHUB_OUTPUT,'deploy='+(changed||process.env.GITHUB_EVENT_NAME!=='schedule'||Date.now()-(old?.boards[0]?.at||0)>21600000)+'\n',{flag:'a'})
