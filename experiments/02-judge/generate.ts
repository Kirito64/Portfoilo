import {writeFileSync} from "node:fs"
import {pairs} from "./cases"
import {complete} from "./chat"

const [one,two,path]=Bun.argv.slice(2)
if(!one||!two||one===two||!path)throw Error("bun generate.ts model-one model-two answers.json")
if(await Bun.file(path).exists())throw Error("Choose a new file")
const output=[]
const versions=new Map<string,string>()
const authors=[one,two]
for(const {question,id} of pairs) {
  const responses=[]
  for(const author of authors){
    const reply=await complete(author,"Give a learner a clear, accurate answer in up to 60 words. Do not identify yourself.\n"+question,200)
    if(versions.has(author)&&versions.get(author)!==reply.version)throw Error("Generator version changed")
    versions.set(author,reply.version)
    if(versions.size===2 && versions.get(one)===versions.get(two))throw Error("Both generators resolve to the same model")
    responses.push(reply)
  }
  output.push({id,question,kind:"model",authors,answers:responses.map(r=>r.text),
    generation:responses.map(({text,...metadata})=>metadata)})
}
writeFileSync(path,JSON.stringify(output,null,2)+"\n",{flag:"wx"})
console.log(output.length,"model pairs saved to",path)
