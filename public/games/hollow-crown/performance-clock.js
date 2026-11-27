// Fixed-arity kernels keep real fractional samples in owner-local typed storage.
// Store the native return before subtraction, so the application arithmetic
// reads two doubles from fixed storage. Native return boxing remains measurable.
export function writePerformanceStart(slots,index){slots[index]=performance.now();}
export function writeUpdateElapsed(slots,ring,words){
 slots[7]=performance.now();slots[7]-=slots[6];
 if(words&&ring.words){const at=28,to=ring.cursor*4,target=ring.words;for(let i=0;i<4;i++)target[to+i]=words[at+i];}
 else ring.values[ring.cursor]=slots[7];
 ring.cursor=(ring.cursor+1)%ring.values.length;if(ring.length<ring.values.length)ring.length++;
}
export function writeRenderElapsed(slots,ring,words){
 slots[6]=performance.now();slots[6]-=slots[5];
 if(words&&ring.words){const at=24,to=ring.cursor*4,target=ring.words;for(let i=0;i<4;i++)target[to+i]=words[at+i];}
 else ring.values[ring.cursor]=slots[6];
 ring.cursor=(ring.cursor+1)%ring.values.length;if(ring.length<ring.values.length)ring.length++;
}
// End native clock/arithmetic work before touching the ring owner. No rounded
// or synthetic timestamps cross this boundary.
export function writeUpdateDelta(slots){slots[7]=performance.now();slots[7]-=slots[6];}
export function writeRenderDelta(slots){slots[6]=performance.now();slots[6]-=slots[5];}
export function writeTimingSample(slots,index,ring,words){
 // Production owners prepare both word views once. Copy the native delta's
 // exact IEEE payload without materializing a tagged double in orchestration.
 if(words&&ring.words){const at=index*4,to=ring.cursor*4,target=ring.words;for(let i=0;i<4;i++)target[to+i]=words[at+i];}
 else ring.values[ring.cursor]=slots[index];
}
