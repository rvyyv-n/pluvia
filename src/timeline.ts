export const chapters=['The Boat','The Koi','The Chrysalis','Glasswing','The Bloom']
export const wrap=(x:number,n=chapters.length)=>((x%n)+n)%n
export function smooth(a:number,b:number,x:number) {
  const t=Math.max(0,Math.min(1,(x-a)/(b-a)))
  return t*t*(3-2*t)
}
export function frame(position:number){
  const p=wrap(position)
  const from=Math.floor(p), to=wrap(from+1)
  const blend=smooth(.16,.84,p-from)
  return {from,to,blend,active:blend<.5?from:to}
}
