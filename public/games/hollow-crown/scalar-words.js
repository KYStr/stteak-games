// Prepared word views move IEEE doubles between owned stores without loading
// a tagged JS scalar. All word values fit V8's small-integer representation.
const order=new Uint16Array(new Float64Array([1]).buffer);
const high=order[0]===0x3ff0?0:3;
export function copyNumberWords(source,index,target,to){
  const at=index*4,out=to*4;
  for(let i=0;i<4;i++)target[out+i]=source[at+i];
}
// Same number equality as ===: signed zeros agree; every NaN disagrees,
// including an identical NaN payload. Infinity retains its ordinary equality.
export function sameNumberWords(a,index,b,other){
  const at=index*4,to=other*4,ah=a[at+high],bh=b[to+high];
  if((ah&0x7ff0)===0x7ff0){
    let mantissa=ah&15;for(let i=0;i<4;i++)if(i!==high)mantissa|=a[at+i];
    if(mantissa)return false;
  }
  let same=true,zero=(ah&0x7fff)===0&&(bh&0x7fff)===0;
  for(let i=0;i<4;i++){
    if(a[at+i]!==b[to+i])same=false;
    if(i!==high&&(a[at+i]!==0||b[to+i]!==0))zero=false;
  }
  return same||zero;
}
