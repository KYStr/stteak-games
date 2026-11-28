// Fixed storage on the frame path; percentile copies happen only on request.
export class FrameTelemetry {
 constructor(){this.samples=new Float64Array(3600);this.writeIndex=0;this.count=0;this.total=0;this.totalCount=0;}
 record(ms){this.samples[this.writeIndex]=ms;this.writeIndex=(this.writeIndex+1)%3600;this.count=Math.min(this.count+1,3600);this.total+=ms;this.totalCount++;}
 metrics(){const sorted=Array.from(this.samples.subarray(0,this.count)).sort((a,b)=>a-b);return {frames:this.count,average:this.totalCount?this.total/this.totalCount:null,p50:sorted[Math.floor(this.count*.5)]||null,p95:sorted[Math.floor(this.count*.95)]||null};}
}
