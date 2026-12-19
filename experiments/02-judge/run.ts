import {complete} from "./chat"
import {loadPairs,fingerprint} from "./data"
import {prompt,schedule,validate,type Run} from "./core"
import {writeFileSync} from "node:fs"

const [mode,path]=Bun.argv.slice(2)
if(!path || !["local","remote"].includes(mode)) throw Error("bun run.ts local|remote output.json")
if(await Bun.file(path).exists()) throw Error("Choose a new file")
const pairs=await loadPairs()
const repeats=Number(Bun.env.REPEATS??(mode==="local"?10:1))
const tasks=schedule(pairs,repeats)
const prompts=tasks.map(t=>prompt(pairs.find(p=>p.id===t.id)!,t))
let source
if(mode==="local"){
  const p=Bun.spawn([Bun.env.PYTHON||"python3","-IB",import.meta.dir+"/local.py"],{
    stdin:new Blob([JSON.stringify(prompts)]), stdout:"pipe", stderr:"inherit",
    env:{...Bun.env, HF_HUB_OFFLINE:"1",TOKENIZERS_PARALLELISM:"false"},
  })
  const result=await new Response(p.stdout).text()
  if(await p.exited) throw Error("Local inference failed")
  source=JSON.parse(result)
} else {
  const {JUDGE_MODEL:model,JUDGE_RATES:prices}=Bun.env
  if(!model) throw Error("Set JUDGE_MODEL")
  const rates=prices?.split(",").map(Number)
  if(rates && (rates.length!==2||rates.some(r=>!Number.isFinite(r)||r<0))) throw Error("Set two nonnegative rates per million tokens")
  const rows=[]
  let version
  for(const message of prompts){
    const {text:label,version:actual,ms,input,output}=await complete(model,message,8)
    if(!["A","B","C"].includes(label)) throw Error("Invalid judge verdict")
    if(version && version!==actual) throw Error("Judge changed during run")
    version=actual
    rows.push({ms,label,input,output})
  }
  source={model,version:version||model,method:"Chat completions · temperature 0",rates,rows}
}
if(source.rows.length!==tasks.length) throw Error("Wrong number of outputs")
const run:Run={...source,dataset:fingerprint(pairs),repeats,rows:tasks.map((t,i)=>({...t,...source.rows[i]}))}
validate(pairs,run,fingerprint(pairs))
writeFileSync(path,JSON.stringify(run,null,0)+"\n",{flag:"wx"})
console.log(run.model,run.rows.length,"verdicts saved to",path)
