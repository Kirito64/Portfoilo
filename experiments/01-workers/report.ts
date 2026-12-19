// bun report.ts pilot.json > results.html
const data = await Bun.file(process.argv[2] ?? import.meta.dir + "/pilot.json").json();
const paired = Boolean(data.host.go);
const metrics = [
	["Batch time", "wallMs", "ms", "From dispatch to the last worker reporting done. Lower is faster."],
	["Throughput", "jobsPerSec", "jobs/s", "Completed ranges per second. The input stays fixed across runs."],
	["Queue p99", "queueMs.p99", "ms", "Time from batch release until a worker starts the range, at the 99th percentile."],
	["Processing p99", "serviceMs.p99", "ms", "Time from starting a range to finishing it, including any time the worker is descheduled."],
	["Completion p99", "completionMs.p99", "ms", "Time from batch release until 99% of the ranges are complete."],
	["CPU time", "cpuMs", "ms", "User and system CPU time accumulated across all threads in this process."],
	["Memory", "rssMiB", "MiB", "Resident process memory sampled at the end of the batch. Peak usage may be higher."],
];
console.log(`<!doctype html>
<html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>When do more workers slow a batch down?</title>
<style>
*{box-sizing:border-box}body{margin:0 auto;max-width:820px;padding:5vw 20px 4em;background:#17191b;color:#eff2f3;font:16px/1.55 system-ui}
h1{font-size:clamp(27px,5vw,43px);line-height:1.13;max-width:23ch;letter-spacing:-.04em;margin:.5em 0}
p,summary{color:#bdc5cb}small,th,td,button{font:13px ui-monospace,monospace;font-variant-numeric:tabular-nums}
small{color:#9cddcd}nav{display:flex;flex-wrap:wrap;gap:6px;margin-top:1.8rem}
button{background:none;border:1px solid #485159;color:#d9e3e7;border-radius:6px;padding:9px;cursor:pointer}
button[aria-pressed=true]{color:#112429;background:#9cddcd;border-color:#9cddcd}
table{border-collapse:collapse;width:100%}th,td{padding:9px 4px;text-align:right}th{color:#bdc5cb}
td{border-top:1px solid #2e353a}th:first-child,td:first-child{text-align:left}
.plot{width:70%;padding:0 10px}.track{height:19px;position:relative}.range,.bar,i{position:absolute;left:0}
.bar{height:19px;background:#325e5d;border-right:2px solid #9cddcd}.range{top:9px;height:1px;background:#fed49e}
i{background:#fed49e;border-radius:50%;top:7px;width:5px;height:5px;transform:translateX(-50%)}
.legend{font-size:14px}.legend b{color:#9cddcd}.legend span{color:#fed49e}
details{margin-top:24px}summary{cursor:pointer}details div{overflow:auto}details td{min-width:66px}
.go .bar{background:#264965;border-color:#92c8fb}.go td:nth-child(2){color:#92c8fb}
.bun td:nth-child(2){color:#9cddcd}.paired .plot{width:55%}.paired .go+.bun td{border-top:0;padding-top:0}
@media(max-width:540px){.paired .plot{width:auto}td,th{font-size:12px;padding:7px 3px}}
</style>
<main>
<small>01 &nbsp; / &nbsp; ${paired ? "GO &amp; BUN" : "CPU PILOT"}</small>
<h1>When do more workers slow a batch down?</h1>
<p id="host"></p>
<nav aria-label="Choose a measurement"></nav>
<p id="explainer" aria-live="polite"></p>
<table class="${paired ? "paired" : ""}"><thead><tr><th>Workers</th>${paired ? "<th>Pool</th>" : ""}<th class="plot"></th><th id="units"></th></tr></thead><tbody id="chart"></tbody></table>
<p class="legend"><b>Bars</b> show medians from zero. <span>Dots</span> show individual runs. The scale resets for each measurement.</p>
<details><summary>Show all runs for this measurement</summary><div><table id="raw"></table></div></details>
${paired ? "<p>Go uses goroutines and Bun uses Web Workers. Matched pairs ran back to back, alternating which runtime went first for each worker count across rounds. Only Go ran above 32 workers.</p>" : ""}
<h2>What changed?</h2>
<p>Each worker claims the next range from a shared counter. The batch is ready all at once. Worker startup and a full warm-up pass are outside the timer. An independent sieve checks each range.</p>
<p>Compare processing p99 with completion p99. Workers can spend longer on an individual range while other ranges spend less time waiting. Each percentile is computed within one batch before taking the median across runs.</p>
</main>
<script>
const data = ${JSON.stringify(data).replaceAll("<", "\\u003c")};
const metrics = ${JSON.stringify(metrics)};
const $ = id => document.getElementById(id);
const num = v => v.toLocaleString('en-US', {maximumFractionDigits:2});
const levels = [...new Set(data.samples.map(s=>s.workers))].sort((a,b)=>a-b);
const {cpu, logicalCpus, bun, go, gomaxprocs} = data.host;
const runtimes = go ? ['go','bun'] : ['bun'];
const label = runtime => runtime==='go' ? 'Go' : 'Bun';
const goInfo = go ? 'Go '+go.replace(/^go/,'')+' (GOMAXPROCS '+gomaxprocs+') · ' : '';
$('host').textContent = cpu+' · '+logicalCpus+' logical CPUs · '+goInfo+'Bun '+bun+' · '+data.rounds+' rounds. Each batch checks '+num(data.jobs*data.size)+' integers in '+num(data.jobs)+' ranges.';
const buttons = metrics.map(([name],idx)=>{
 const b=document.createElement('button'); b.textContent=name;
 b.onclick=()=>show(idx); document.querySelector('nav').append(b); return b;
});
function show(idx){
 const [name,key,unit,desc]=metrics[idx];
 buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===idx)));
 $('explainer').textContent=desc;
 $('units').textContent='Median ('+unit+')';
 const get=r=>key.split('.').reduce((a,k)=>a[k],r);
 const max=Math.max(...data.samples.map(get));
 const pct=v=>100*v/max+'%';
 const rows=levels.flatMap(n=>runtimes.map(rt=>[n,
  data.samples.filter(r=>r.workers===n && (r.runtime||'bun')===rt).map(get),rt
 ]).filter(([,vs])=>vs.length));
 const cells=(n,rt)=>'<tr class="'+rt+'"><td>'+n+'</td>'+(go ? '<td>'+label(rt)+'</td>' : '');
 $('chart').innerHTML=rows.map(([n,values,rt])=>{
  if(values.some(v=>v==null))return cells(n,rt)+'<td colspan="2">Unavailable</td></tr>';
  const sorted=[...values].sort((a,b)=>a-b);
  const mid=sorted[Math.floor(sorted.length/2)];
  return cells(n,rt)+'<td class="plot"><div class="track"><div class="bar" style="width:'+pct(mid)+'"></div><div class="range" style="left:'+pct(sorted[0])+';width:'+pct(sorted.at(-1)-sorted[0])+'"></div>'+
  values.map((v,j)=>'<i title="Round '+(j+1)+' · '+num(v)+' '+unit+'" style="left:'+pct(v)+'"></i>').join('')+
  '</div></td><td>'+num(mid)+'</td></tr>';
 }).join('');
 $('raw').innerHTML='<caption>'+name+' ('+unit+')</caption><tr><th>Workers</th>'+(go?'<th>Pool</th>':'')+rows[0][1].map((_,j)=>'<th>Run '+(j+1)+'</th>').join('')+'</tr>'+
 rows.map(([n,vs,rt])=>cells(n,rt)+vs.map(v=>'<td>'+(v==null?'—':num(v))+'</td>').join('')+'</tr>').join('');
}
show(0);
</script></html>`);
