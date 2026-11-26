// Keep the native double return inside a small typed-store kernel. Callers pass
// storage, never a boxed timestamp; update and render still sample independently.
export function writePerformanceNow(slots,index,start=-1){if(start<0)slots[index]=performance.now();else slots[index]=performance.now()-slots[start];}
