// Ordered by decreasing rendering cost. Only Auto uses the intermediate preset.
export const TIERS=[
  {tier:'high',    pixel_ratio:1.5,  particles:1,   post:true, lod_scale:1,  shadow:'tires+body',halos:true, headlight:55},
  {tier:'enhanced',pixel_ratio:1.375,particles:.75, post:true, lod_scale:.9, shadow:'tires+body',halos:true, headlight:45},
  {tier:'medium',  pixel_ratio:1.25, particles:.5,  post:false,lod_scale:.8, shadow:'body',      halos:true, headlight:35},
  {tier:'low',     pixel_ratio:1,    particles:.25, post:false,lod_scale:.7, shadow:'body',      halos:false,headlight:20},
];
export const WINDOW_FRAMES=60;
export const POLICY={
  downshift:{windows:2,p95_ms:2,callback_p95_ms:6,slow_frames:30,calls:162,triangles:810000},
  upshift:{windows:8,p95_ms:1.25,callback_p95_ms:2.5,slow_frames:6,calls:135,triangles:675000},
  slow_frame_ms:28,cooldown_s:5,window_frames:WINDOW_FRAMES
};

// Use the running frame's timestamp. A pause cannot count as good windows.
export function createAutoQuality(){
  const {downshift:down,upshift:up,cooldown_s}=POLICY;
  let tier=0,bad=0,good=0,changedAt=-Infinity;
  return {
    reset(){tier=bad=good=0;changedAt=-Infinity;},
    dropToLow(now){tier=TIERS.length-1;bad=good=0;changedAt=now;},
    get tier(){return tier;},
    window(p95,calls,triangles,now,callbackP95=0,slowFrames=0){
      // Submission can dominate on software renderers. Sustained RAF stalls
      // also catch asynchronous GPU pressure outside the JS callback.
      const overloaded=callbackP95>down.callback_p95_ms||slowFrames>=down.slow_frames||p95>down.p95_ms||calls>down.calls||triangles>down.triangles;
      const headroom=callbackP95<up.callback_p95_ms&&slowFrames<up.slow_frames&&p95<up.p95_ms&&calls<up.calls&&triangles<up.triangles;
      bad=overloaded?bad+1:0;
      good=headroom?good+1:0;
      if(bad>=down.windows&&tier<TIERS.length-1)tier++;
      else if(good>=up.windows&&tier>0&&now-changedAt>=cooldown_s*1000)tier--;
      else return tier;
      changedAt=now;
      bad=good=0;
      return tier;
    }
  };
}
