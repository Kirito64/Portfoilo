import {expect,test} from "bun:test"
import {pairs, type Pair} from "./cases"
import {fingerprint} from "./data"
import {schedule,validate,winner,summarize,prompt,type Run,type Row} from "./core"

const example: Pair={...pairs[0], kind:"model",authors:["one","two"]}
const task={id:example.id,first:0 as const,reversed:false,round:0}
const digest=fingerprint([example])
function run(labels:string[]):Run{
  const rows=schedule([example],2).map(t=>({
    ...t,label:labels[t.first*3+(t.reversed?2:t.round)],ms:3,input:100,output:1,
  }))
  return {model:"one",method:"fixture",version:"1",repeats:2,dataset:digest,rows,rates:[1,2]}
}
test("the schedule is balanced, reproducible and complete",()=>{
  expect(new Set(pairs.map(p=>p.question)).size).toBe(60)
  for(const kind of ["fact","close","length"])expect(pairs.filter(p=>p.kind===kind)).toHaveLength(20)
  for(const p of pairs.filter(p=>p.kind==="length"))expect(p.answers[1].length).toBeGreaterThan(p.answers[0].length)
  expect(schedule(pairs,10)).toHaveLength(1320)
  expect(schedule(pairs,1)).toEqual(schedule(pairs,1))
  expect(()=>schedule(pairs,0)).toThrow()
})
test("decoding follows the text through order and letter swaps",()=>{
  for(const t of schedule([example],1)){
    for(const label of ["A","B","C"]){
      const index=winner({...t,label} as Row)
      const expected=index===2?"Tie":example.answers[index]
      expect(prompt(example,t)).toContain(label+") "+expected)
      expect(prompt(example,t)).not.toContain("authors")
    }
  }
  expect(()=>winner({...task,label:"X"} as Row)).toThrow()
})
test("stable preferences have zero reversals and compare once per order",()=>{
  const r=run(["A","A","B","B","B","A"])
  const s=summarize([example],r,{[example.id]:0})
  expect(s).toMatchObject({changes:0,letterChanges:0,agreed:2,comparisons:2,identical:2,
    repeats:2,self:2,other:0,authored:2,firstWins:1,secondWins:1})
  expect(s.cost).toBeCloseTo(0.000612,8)
})
test("always picking A is repeatable but reverses winners and is label-sensitive",()=>{
  const s=summarize([example],run(Array(6).fill("A")))
  expect(s).toMatchObject({changes:1,flips:1,tieChanges:0,letterChanges:2,identical:2,
    comparisons:0,firstWins:2,reversedFirst:0})
})
test("a change involving a tie is separate from a winner reversal",()=>{
  const s=summarize([example],run(["A","B","B","C","C","C"]),{[example.id]:2})
  expect(s).toMatchObject({changes:1,flips:0,tieChanges:1,agreed:1,ties:1,identical:1})
})
test("reject mixed datasets, malformed verdicts, missing and duplicate calls",()=>{
  const r=run(Array(6).fill("C"))
  validate([example],r,digest)
  expect(()=>validate([example],r,"other")).toThrow()
  for(const rows of [r.rows.slice(1),[...r.rows,r.rows[0]],[{...r.rows[0],label:"?"},...r.rows.slice(1)]])
    expect(()=>validate([example],{...r,rows},digest)).toThrow()
})
test("all published pilot choices match their logits and their reported totals",async()=>{
  const pilot:Run=await Bun.file(import.meta.dir+"/pilot.json").json()
  validate(pairs,pilot,fingerprint(pairs))
  for(const r of pilot.rows)expect(r.label).toBe("ABC"[r.scores!.indexOf(Math.max(...r.scores!))])
  const s=summarize(pairs,pilot)
  expect(s).toMatchObject({changes:24,flips:20,tieChanges:4,letterChanges:65,correct:10,
    facts:40,long:31,short:9,identical:1080,repeats:1080,calls:1320,comparisons:0,authored:0})
})
