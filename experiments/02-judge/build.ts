import {loadPairs,fingerprint} from "./data"
import {validate,type Run} from "./core"
import {resolve} from "node:path"

const pairs=await loadPairs()
const dataset=fingerprint(pairs)
const files=Bun.argv.slice(2)
const runs:Run[]=[]
for(const file of files.length?files:["pilot.json"]){
  const run=await Bun.file(file).json()
  validate(pairs,run,dataset)
  runs.push(run)
}
const bundle=await Bun.build({entrypoints:["app.tsx"],target:"browser",format:"iife",minify:true,
  define:{"process.env.NODE_ENV":JSON.stringify("production")}})
if(!bundle.success) throw new AggregateError(bundle.logs)
const script=(await bundle.outputs[0].text()).replace(/<\/script/gi,"<\\/script")
let css=await Bun.file("style.css").text()
for(const name of ["literata","jetbrains-mono"]){
  const file=resolve("../../node_modules/@fontsource-variable",name,"files",name+"-latin-wght-normal.woff2")
  const data=Buffer.from(await Bun.file(file).arrayBuffer()).toString("base64")
  css+="@font-face{font-family:"+name+";font-display:swap;src:url(data:font/woff2;base64,"+data+") format('woff2')}"
}
for(const review of [true,false]){
  const json=JSON.stringify({pairs,runs,dataset,review}).replaceAll("<","\\u003c")
  const html='<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+
    (review?'Blind review':'Judge results')+' · Experiment 02</title><style>'+css+'</style><body><div id="app"></div><script type="application/json" id="data">'+json+'</script><script>'+script+'</script></body></html>'
  await Bun.write((Bun.env.OUT_DIR||".")+"/"+(review?"review":"results")+".html",html)
}
