import {ownTypedNumericFields} from './numeric-fields.js';
// Fixed windows and hysteresis: room/phase transitions never reset resolution.
function insertionSort(ordered,work){
  // Carry the insertion value in owner-local storage across comparisons/stores.
  for(let i=1;i<120;i++){work[3]=ordered[i];let j=i-1;while(j>=0&&ordered[j]>work[3]){ordered[j+1]=ordered[j];j--;}ordered[j+1]=work[3];}
}
function trimmedMean(ordered,work){work[4]=0;for(let i=0;i<108;i++)work[4]+=ordered[i];work[0]=work[4]/108;}
export class RenderBudget {
  constructor(software=false){
    this.software=software;this.scale=1;this.sampleCount=0;this.frames=0;this.underWindows=0;
    // Scalar properties remain the compatibility/inspection boundary; hot work
    // reads and writes scale/count/frames/recovery windows directly in slots.
    this.slots=ownTypedNumericFields(this,['scale','sampleCount','frames','underWindows']);
    this.samples=new Float64Array(120);this.ordered=new Float64Array(120);
    this.work=new Float64Array(6); // mean, sample, next, insertion value, sum, floor
  }
  record(ms,index){
    const slots=this.slots,work=this.work;
    if(index===undefined)index=-1;
    if(index>=0)work[1]=ms[index]*1000;else{if(typeof ms!=='number')return false;work[1]=ms;}
    if(work[1]-work[1]!==0||work[1]<=0||work[1]>1000)return false;
    slots[2]++;this.samples[slots[1]++]=work[1];if(slots[1]<120)return false;
    const ordered=this.ordered;for(let i=0;i<120;i++)ordered[i]=this.samples[i];insertionSort(ordered,work);trimmedMean(ordered,work);slots[1]=0;
    work[2]=slots[0];work[5]=this.software?.8:.65;
    if(work[0]>39){slots[3]=0;work[2]=slots[0]-.1;if(work[2]<work[5])work[2]=work[5];}
    else if(work[0]<23){if(++slots[3]>=2){work[2]=slots[0]+.05;if(work[2]>1)work[2]=1;slots[3]=0;}}
    else slots[3]=0;
    if(Math.abs(work[2]-slots[0])<.001)return false;slots[0]=Math.round(work[2]*100)/100;return true;
  }
  reset(){const slots=this.slots;slots[1]=0;slots[2]=0;slots[3]=0;}
}
