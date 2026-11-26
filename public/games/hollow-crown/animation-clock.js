// Exact scalar interning at the vendor boundary. A single last-value cache
// still boxes each alternating frame delta. Keep a bounded set of actual IEEE
// values, with integer word comparisons before any double leaves typed storage.
// There is no rounding, quantization or skipped mixer update. Misses remain
// real application allocations in the inclusive gate. No owner is retained.
// null initialization keeps tagged elements: a double-elements array would
// materialize a fresh HeapNumber on every read at the generic mixer boundary.
const deltaValues=new Array(256).fill(null),deltaBits=new Uint16Array(256*4),deltaUsed=new Uint8Array(256);
const deltaSlot=new Float64Array(1),deltaWords=new Uint16Array(deltaSlot.buffer);
function mixerScalar(clock){
  deltaSlot[0]=clock[4];
  const a=deltaWords[0],b=deltaWords[1],c=deltaWords[2],d=deltaWords[3],index=(a^b^c^d)&255,at=index*4;
  if(!deltaUsed[index]||deltaBits[at]!==a||deltaBits[at+1]!==b||deltaBits[at+2]!==c||deltaBits[at+3]!==d){
    deltaBits[at]=a;deltaBits[at+1]=b;deltaBits[at+2]=c;deltaBits[at+3]=d;deltaValues[index]=deltaSlot[0];deltaUsed[index]=1;
  }
  return deltaValues[index];
}
export function advanceActorMixer(mixer,clock){
  mixer.update(mixerScalar(clock));
}
