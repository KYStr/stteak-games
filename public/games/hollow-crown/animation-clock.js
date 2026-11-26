// Keep the pinned mixer progressing once for every actor presentation, even
// when its root pose is unchanged. V8 boxes a typed-slot read passed to the large
// vendor update method. Retain that scalar in a context slot and share it among
// actors using the same delta. No actor, clock or animation state is retained.
// Vendor update/action allocations remain covered by inclusive allocation gates.
let mixerDelta=NaN;
export function advanceActorMixer(mixer,clock){
  if(mixerDelta!==clock[4]||mixerDelta===0&&1/mixerDelta!==1/clock[4])mixerDelta=clock[4];
  mixer.update(mixerDelta);
}
