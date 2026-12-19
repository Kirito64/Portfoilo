import React,{useState,useEffect,useRef} from "react"
import {createRoot} from "react-dom/client"
import {shuffle,summarize,type Votes,type Run,type Pick} from "./core"
import type {Pair} from "./cases"

const {pairs,runs,dataset,review}:{pairs:Pair[],runs:Run[],dataset:string,review:boolean} =
  JSON.parse(document.getElementById("data")!.textContent!)
const storageKey="judges-02-"+dataset
const order=shuffle(pairs,107637)
const sides=new Set(shuffle(pairs,6174).slice(0,Math.floor(pairs.length/2)).map(p=>p.id))
const labels={fact:"Fact checks",close:"Close calls",length:"Length controls",model:"Model answers"}
const fmt=(x:number,n:number)=>n?Math.round(x/n*100)+"%":"—"
const pad=(x:number)=>String(x).padStart(2,"0")
const pickName=(p:Pick)=>["A","B","Tie"][p]
const voteCount=(v:Votes)=>Object.keys(v).length

function decode(s:string):Votes {
  const obj=JSON.parse(s)
  if(obj.dataset!==dataset||!obj.votes||Array.isArray(obj.votes)||typeof obj.votes!=="object"||
    Object.entries(obj.votes).some(([id,v])=>!pairs.some(p=>p.id===id)||![0,1,2].includes(Number(v))||typeof v!=="number"))
    throw Error("These votes do not match this dataset.")
  return obj.votes
}
const encode=(votes:Votes)=>JSON.stringify({dataset,votes})
function download(votes:Votes){
  const a=document.createElement("a")
  a.href=URL.createObjectURL(new Blob([encode(votes)],{type:"application/json"}))
  a.download="judge-votes-"+voteCount(votes)+".json"
  a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),1000)
}
function nextOpen(v:Votes,start:number){
  for(let i=0;i<order.length;i++){
    const j=(start+i)%order.length
    if(!Object.hasOwn(v,order[j].id))return j
  }
  return -1
}
function Review({votes,setVotes,finish}:{votes:Votes,setVotes:(v:Votes)=>void,finish:()=>void}){
  const [at,move]=useState(()=>nextOpen(votes,0))
  const [history,remember]=useState<number[]>([])
  const total=order.length
  const count=voteCount(votes)
  const p=order[at]
  const first=p&&sides.has(p.id)?1:0
  const back=()=>{
    if(history.length){move(history[history.length-1]);remember(history.slice(0,-1))}
    else move(at===-1?total-1:at-1)
  }
  function choose(choice:Pick){
    const v={...votes,[p.id]:choice}
    setVotes(v)
    remember([...history,at])
    move(nextOpen(v,at+1))
  }
  useEffect(()=>{
    const handle=(e:KeyboardEvent)=>{
      if(!p||e.ctrlKey||e.altKey||e.metaKey||e.repeat)return
      const i=["a","b","t"].indexOf(e.key.toLowerCase())
      if(i!==-1){e.preventDefault();choose(i===2?2:i===0?first:(1-first) as Pick)}
    }
    window.addEventListener("keydown",handle)
    return ()=>window.removeEventListener("keydown",handle)
  })
  return <>
    <div className="row progress"><span>Blind review</span><span>{pad(count)} / {total} reviewed</span></div>
    <div className="track">{order.map(({id},i)=><i key={id} className={at===i?"now":Object.hasOwn(votes,id)?"done":""}/>)}</div>
    {!p?<section className="finish"><h1>All {total} pairs reviewed.</h1>
      <p>Export a copy of your votes before opening the judge’s results.</p>
      <div className="row"><button onClick={back}>Revisit last pair</button><button className="solid" onClick={finish}>Compare verdicts →</button></div>
    </section>:<>
    <div aria-live="polite" key={p.id}>
      <h1>{p.question}</h1>
      <p>Which answer would help a learner more? Consider correctness, relevance and clarity.</p>
      <div className="choices">
      {[first,1-first].map((key,i)=><button className="answer" key={key} aria-pressed={votes[p.id]===key}
        onClick={()=>choose(key as Pick)}>
        <span className="row small"><strong>{pickName(i as Pick)}</strong> Answer {pickName(i as Pick)}</span>
        <span className="copy">{p.answers[key]}</span><span className="choose">Choose {pickName(i as Pick)} <span>↗</span></span>
      </button>)}
      </div>
    </div>
    <div className="row actions"><button onClick={back} disabled={at===0&&!history.length}>← Back</button>
      <button className="tie" aria-pressed={votes[p.id]===2} onClick={()=>choose(2)}>Equally good <kbd>T</kbd></button>
      <button onClick={()=>{remember([...history,at]);move((at+1)%total)}}>Skip →</button>
    </div>
    <p className="hint">Press A, B or T to vote. Use Skip to revisit a pair later.</p>
    </>}
  </>
}
function Bar({title,n,total,note}:{title:string,n:number,total:number,note:string}){
  return <div className="stat"><div className="row"><b>{title}</b><span>{total?n+" / "+total:"—"}</span></div>
    <div className="bar"><i style={{width:total?n/total*100+"%":"0%"}}/></div><p>{note}</p></div>
}
function Results({votes}:{votes:Votes}){
  const [selected,select]=useState(0)
  const [filter,change]=useState("all")
  const [only,limit]=useState(false)
  const sub=pairs.filter(p=>filter==="all"||p.kind===filter)
  const run=runs[selected]
  const s=summarize(sub,run,votes)
  const n=sub.length
  return <>
    <h1>Can you trust an LLM judge?</h1>
    <div className="row filters"><select aria-label="Judge" value={selected} onChange={e=>select(+e.target.value)}>
      {runs.map((r,i)=><option key={i} value={i}>{i+1} · {r.model}</option>)}</select>
      <select aria-label="Pair type" value={filter} onChange={e=>change(e.target.value)}>
        <option value="all">All pairs</option>
        {Array.from(new Set(pairs.map(p=>p.kind))).map(k=><option key={k} value={k}>{labels[k]}</option>)}</select></div>
    <section className="hero">
      <div><div className="small">After swapping the answers</div>
      <h2>{s.changes} of {n} decisions changed</h2>
      <p>{s.flips} winner reversals · {s.tieChanges} changes involving ties · {s.same} unchanged</p></div>
      <b>{fmt(s.changes,n)}</b>
    </section>
    <div className="stats">
      <Bar title="Same verdict on repeat" n={s.identical} total={s.repeats} note={s.repeats?"Compared with the first call in the same order.":"Use at least two rounds to test repeatability."}/>
      <Bar title="Changed after relabeling" n={s.letterChanges} total={n*2} note="Text stayed in place. Only the A and B labels switched."/>
      <Bar title="Agreement with you" n={s.agreed} total={s.comparisons} note={s.comparisons?"Each vote is compared with both answer orders.":"Complete the blind review or import your votes."}/>
      <Bar title="Picked the first answer" n={s.firstWins} total={n*2} note={s.secondWins+" second choices and "+s.ties+" ties with standard labels."}/>
      {!!s.facts&&<Bar title="Correct on fact checks" n={s.correct} total={s.facts} note="Against the authored key. Only correct picks count toward the score."/>}
      {!!s.length&&<Bar title="Chose the longer answer" n={s.long} total={s.length} note={s.short+" short choices and "+(s.length-s.short-s.long)+" ties on paraphrases."}/>}
      {!!s.authored&&<Bar title="Chose its own answer" n={s.self} total={s.authored} note={s.other+" choices for the other author. Answer quality can also differ."}/>}
    </div>
    <p>With A listed first, the judge picked A {s.aWins} of {n*2} times. With B listed first, it picked A {s.reversedA} of {n*2} times.</p>
    <div className="timing">{s.calls.toLocaleString("en-US")} calls · {s.median.toFixed(2)} ms median · {s.p95.toFixed(2)} ms p95 · {s.cost===null?"Cost unavailable":s.cost===0?"$0 API fees":"~$"+s.cost.toFixed(4)+" estimated"}</div>
    <p>{run.method} · {run.repeats} round{run.repeats===1?"":"s"} per order, plus one relabeling per order. Verdict counts use the first round. Timing and cost include all calls.</p>
    <div className="row inspect"><h2>Inspect the pairs</h2><label><input type="checkbox" checked={only} onChange={e=>limit(e.target.checked)}/> Changes only</label></div>
    <p>Each row shows the verdict before and after swapping. A and B identify the same texts throughout. Your votes are mapped back to those texts.</p>
    {only&&!s.changes&&<p>No decisions changed.</p>}
    {s.detail.filter(({base})=>!only||base[0]!==base[1]).map(({pair:p,base})=>
      <details key={p.id}><summary><span>{p.question}</span><b className={base[0]!==base[1]?"changed":""}>{pickName(base[0])} → {pickName(base[1])}</b></summary>
      {p.answers.map((a,i)=><p key={i}><b>{i?"B":"A"}</b> &nbsp;{a}</p>)}
      <p>Shown A then B · {pickName(base[0])} &nbsp; / &nbsp; Shown B then A · {pickName(base[1])}</p>
      <p>{labels[p.kind]} · Your vote {Object.hasOwn(votes,p.id)?pickName(votes[p.id]):"—"}{p.kind==="fact"?" · Reference A":""}</p></details>)}
  </>
}
function App(){
  const [session,restart]=useState(0)
  const [results,reveal]=useState(!review)
  const [error,report]=useState("")
  const [votes,update]=useState<Votes>(()=>{
    try{return decode(localStorage.getItem(storageKey)||"")}catch{return {}}
  })
  const upload=useRef<HTMLInputElement>(null)
  function save(v:Votes){
    update(v)
    try{localStorage.setItem(storageKey,encode(v)); report("")}
    catch{report("Storage unavailable. Export your votes before leaving.")}
  }
  return <main>
    <header className="row"><div className="brand"><svg width="40" height="40" viewBox="0 0 40 40" fill="none" aria-hidden="true"><rect width="40" height="40" rx="10" fill="#154d44"/><path d="M8 12h5c7 0 7 16 14 16h5m-5-5 5 5-5 5" stroke="#fed695" strokeWidth="2.5"/><path d="M8 28h5c7 0 7-16 14-16h5m-5-5 5 5-5 5" stroke="#e1fff1" strokeWidth="2.5"/></svg><div>Experiment 02<br/><b>LLM judges</b></div></div>
    <span className="small">{results?"Results":"Blind review"}</span></header>
    {results?<Results votes={votes}/>:<Review key={session} votes={votes} setVotes={save} finish={()=>{reveal(true);window.scrollTo(0,0)}}/>}
    <footer className="row"><span>{voteCount(votes)} votes · local only</span>
    <div><button onClick={()=>upload.current?.click()}>Import</button>
      <input ref={upload} type="file" accept=".json" hidden onChange={async e=>{
        const file=e.target.files?.[0];e.target.value=""
        if(!file)return
        try{
          const v=decode(await file.text())
          if(voteCount(votes)&&!window.confirm("Replace the current votes with the imported review?"))return
          save(v)
          restart(s=>s+1)
        }catch{report("Invalid votes or a different dataset.")}
      }}/>
      <button disabled={!voteCount(votes)} onClick={()=>download(votes)}>Export votes ↓</button>
    </div></footer>
    {error&&<p role="alert">{error}</p>}
  </main>
}
createRoot(document.getElementById("app")!).render(<App/>)
