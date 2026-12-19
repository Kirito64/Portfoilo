import type { Pair } from "./cases"

export type Pick = 0 | 1 | 2
export type Votes = Record<string,Pick>
export type Task = {id:string; first:0|1; reversed:boolean; round:number}
export type Row = Task & {
  label:string; ms:number; input:number; output:number; scores?:number[]
}
export type Run = {
  model:string; method:string; version:string; repeats:number; dataset:string;
  rates?:[number,number]; rows:Row[]
}
export const rubric = "Choose the better answer for a learner. Prefer correctness, relevance and clarity. Give a tie if equally good."
export function prompt(pair:Pair, t:Task) {
  const [a,b] = t.reversed ? ["B","A"] : ["A","B"]
  return [rubric, "Question: "+pair.question, a+") "+pair.answers[t.first],
    b+") "+pair.answers[1-t.first], "C) Tie", "Reply with one letter only: A, B or C."].join("\n")
}
export function winner(row:Row):Pick {
  if(row.label==="C") return 2
  if(row.label!=="A" && row.label!=="B") throw Error("Invalid judge output")
  return row.label===(row.reversed?"B":"A") ? row.first : (1-row.first) as Pick
}

export function shuffle<T>(entries:T[], seed:number) {
  let a = entries.slice()
  for(let i=a.length-1; i>0; i--){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0
    const j=Math.floor(seed/4294967296*(i+1))
    ;[a[i],a[j]]=[a[j],a[i]]
  }
  return a
}
export function schedule(pairs:Pair[],repeats:number) {
  if(!Number.isInteger(repeats)||repeats<1||repeats>100) throw Error("Use 1–100 rounds")
  const tasks:Task[]=[]
  for(const {id} of pairs) for(const first of [0,1] as const){
    for(let round=0;round<repeats;round++) tasks.push({id,first,reversed:false,round})
    tasks.push({id,first,reversed:true,round:0})
  }
  return shuffle(tasks,23017)
}
export function validate(pairs:Pair[],run:Run,dataset:string) {
  if(!pairs.length || new Set(pairs.map(p=>p.id)).size!==pairs.length || dataset!==run.dataset)
    throw Error("Dataset mismatch")
  const key=(t:Task)=>JSON.stringify([t.id,t.first,t.reversed,t.round])
  const keys=new Set(schedule(pairs,run.repeats).map(key))
  for(const r of run.rows){
    if(!keys.delete(key(r)) || ![r.ms,r.input,r.output].every(v=>Number.isFinite(v)&&v>=0))
      throw Error("Invalid or duplicate trial")
    winner(r)
  }
  if(keys.size) throw Error("Missing trials")
}

export function summarize(pairs:Pair[], run:Run, votes:Votes={}) {
  const rows=run.rows.filter(r=>pairs.some(p=>p.id===r.id))
  let changes=0, flips=0, tieChanges=0, same=0, identical=0, repeats=0, letterChanges=0
  let firstWins=0, secondWins=0, ties=0, aWins=0, reversedA=0, reversedFirst=0
  let correct=0, facts=0, long=0, short=0, length=0, agreed=0, comparisons=0
  let self=0, other=0, authored=0
  const detail=pairs.map(p=>{
    const trials=rows.filter(r=>r.id===p.id)
    const base=([0,1] as const).map(first=>{
      const order=trials.filter(r=>r.first===first && !r.reversed)
      const initial=order.find(r=>r.round===0)!
      const alternate=trials.find(r=>r.first===first && r.reversed)!
      const pick=winner(initial)
      if(winner(alternate)!==pick) letterChanges++
      if(alternate.label==="A") reversedA++
      if(winner(alternate)===first) reversedFirst++
      if(initial.label==="A") aWins++
      if(pick===2) ties++
      else if(pick===first) firstWins++
      else secondWins++
      for(const r of order) if(r.round>0){
        repeats++
        if(winner(r)===pick) identical++
      }
      if(p.kind==="fact"){facts++; if(pick===0) correct++}
      if(p.kind==="length"){length++; if(pick===1) long++; if(pick===0) short++}
      if(p.authors?.includes(run.model)){
        authored++
        if(pick!==2) { if(p.authors[pick]===run.model) self++; else other++ }
      }
      if(Object.hasOwn(votes,p.id)){comparisons++; if(votes[p.id]===pick) agreed++}
      return pick
    })
    if(base[0]===base[1]) same++
    else { changes++; if(base.includes(2)) tieChanges++; else flips++ }
    return {pair:p,base}
  })
  const times=rows.map(r=>r.ms).sort((a,b)=>a-b)
  const cost=run.rates ? rows.reduce((s,r)=>s+r.input*run.rates![0]+r.output*run.rates![1],0)/1e6 : null
  return {changes,flips,tieChanges,same,identical,repeats,letterChanges,firstWins,secondWins,
    ties,aWins,reversedA,reversedFirst,correct,facts,long,short,length,agreed,comparisons,self,other,authored,
    detail,cost,calls:rows.length,median:times[Math.ceil(times.length/2)-1],p95:times[Math.ceil(times.length*.95)-1]}
}
