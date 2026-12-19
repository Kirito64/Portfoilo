// Only used by explicit remote runs and the two-author generator.
export async function complete(model:string,message:string,maxTokens:number) {
  const {JUDGE_URL:url,JUDGE_KEY:key}=Bun.env
  if(!url||!model) throw Error("Set JUDGE_URL and a model ID")
  const endpoint=new URL(url)
  if(endpoint.protocol!=="https:" && !(endpoint.protocol==="http:" && ["localhost","127.0.0.1","[::1]"].includes(endpoint.hostname)))
    throw Error("Use HTTPS or loopback")
  const t=performance.now()
  const res=await fetch(endpoint,{method:"POST", redirect:"error",signal:AbortSignal.timeout(60000),
    headers:{"Content-Type":"application/json",...(key?{Authorization:"Bearer "+key}:{})},
    body:JSON.stringify({model,messages:[{role:"user",content:message}],temperature:0,max_tokens:maxTokens})})
  if(!res.ok) throw Error("Chat HTTP status "+res.status)
  const body=await res.json()
  const ms=performance.now()-t
  const text=body.choices?.[0]?.message?.content?.trim()
  if(!text||body.choices[0].finish_reason==="length") throw Error("Empty or truncated response")
  const input=body.usage?.prompt_tokens,output=body.usage?.completion_tokens
  if(![input,output].every(n=>Number.isInteger(n)&&n>=0)) throw Error("Endpoint must return token usage")
  return {text,ms,input,output,version:body.model||model}
}
