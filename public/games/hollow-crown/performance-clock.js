// Fixed-arity kernels keep real fractional samples in owner-local typed storage.
// Store the native return before subtraction, so the application arithmetic
// reads two doubles from fixed storage. Native return boxing remains measurable.
export function writePerformanceStart(slots,index){slots[index]=performance.now();}
export function writeUpdateElapsed(slots,ring,words){
 writeUpdateDelta(slots);
 if(words&&ring.words){const at=28,to=ring.cursor*4,target=ring.words;for(let i=0;i<4;i++)target[to+i]=words[at+i];}
 else ring.values[ring.cursor]=slots[7];
 ring.cursor=(ring.cursor+1)%ring.values.length;if(ring.length<ring.values.length)ring.length++;
}
export function writeRenderElapsed(slots,ring,words){
 writeRenderDelta(slots);
 if(words&&ring.words){const at=24,to=ring.cursor*4,target=ring.words;for(let i=0;i<4;i++)target[to+i]=words[at+i];}
 else ring.values[ring.cursor]=slots[6];
 ring.cursor=(ring.cursor+1)%ring.values.length;if(ring.length<ring.values.length)ring.length++;
}
// Finish native clock arithmetic before traversing the ring owner. These
// kernels remain covered by the inclusive sampler (including native returns).
export function writeUpdateDelta(slots){slots[7]=performance.now();slots[7]=slots[7]-slots[6];}
export function writeRenderDelta(slots){slots[6]=performance.now();slots[6]=slots[6]-slots[5];}
