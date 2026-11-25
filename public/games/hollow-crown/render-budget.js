// Fixed windows and hysteresis: room/phase transitions never reset resolution.
function insertionSort(ordered){
  for(let i=1;i<120;i++){const value=ordered[i];let j=i-1;while(j>=0&&ordered[j]>value){ordered[j+1]=ordered[j];j--;}ordered[j+1]=value;}
}
function trimmedMean(ordered,out){let sum=0;for(let i=0;i<108;i++)sum+=ordered[i];out[0]=sum/108;}
export class RenderBudget {
  constructor(software=false){this.software=software;this.scale=1;this.samples=new Float64Array(120);this.sampleCount=0;this.ordered=new Float64Array(120);this.frames=0;this.underWindows=0;this.work=new Float64Array(3);}
  record(ms,index){
    if(index===undefined)index=-1;
    if(index>=0)this.work[1]=ms[index]*1000;else{if(typeof ms!=='number')return false;this.work[1]=ms;}
    if(this.work[1]-this.work[1]!==0||this.work[1]<=0||this.work[1]>1000)return false;
    this.frames++;this.samples[this.sampleCount++]=this.work[1];if(this.sampleCount<120)return false;
    const ordered=this.ordered;for(let i=0;i<120;i++)ordered[i]=this.samples[i];insertionSort(ordered);trimmedMean(ordered,this.work);this.sampleCount=0;
    this.work[2]=this.scale;const floor=this.software?.8:.65;
    if(this.work[0]>39){this.underWindows=0;this.work[2]=this.scale-.1;if(this.work[2]<floor)this.work[2]=floor;}
    else if(this.work[0]<23){if(++this.underWindows>=2){this.work[2]=this.scale+.05;if(this.work[2]>1)this.work[2]=1;this.underWindows=0;}}
    else this.underWindows=0;
    if(Math.abs(this.work[2]-this.scale)<.001)return false;this.scale=Math.round(this.work[2]*100)/100;return true;
  }
  reset(){this.sampleCount=0;this.frames=0;this.underWindows=0;}
}
