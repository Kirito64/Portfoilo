import {pairs, type Pair} from "./cases"
import {prompt} from "./core"
export async function loadPairs():Promise<Pair[]> {
  if(!Bun.env.PAIRS) return pairs
  const data:Pair[]=await Bun.file(Bun.env.PAIRS).json()
  if(!Array.isArray(data)||!data.length || new Set(data.map(p=>p.id)).size!==data.length ||
    data.some(p=>typeof p.id!=="string"|| !/^[a-zA-Z0-9-]{1,64}$/.test(p.id) || p.kind!=="model" ||
      !Array.isArray(p.answers)||p.answers.length!==2||!Array.isArray(p.authors)||p.authors.length!==2 ||
      p.authors[0]===p.authors[1]||[...p.answers,...p.authors,p.question].some(v=>typeof v!=="string"||!v.trim())))
    throw Error("Expected model pairs with unique IDs, two answers and two different authors")
  return data
}
export const fingerprint=(ps:Pair[])=>new Bun.CryptoHasher("sha256")
  .update(JSON.stringify([ps,prompt(ps[0],{id:ps[0].id,first:0,reversed:false,round:0})])).digest("hex")
