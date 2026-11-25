// Owner-local state; public age/duration/strength properties remain compatible
// while the frame path reads the typed values without numeric accessor calls.
function shakeAge(){return this.values[0];}
function setShakeAge(value){this.values[0]=value;}
function shakeDuration(){return this.values[1];}
function setShakeDuration(value){this.values[1]=value;}
function shakeStrength(){return this.values[2];}
function setShakeStrength(value){this.values[2]=value;}
export function prepareCameraShake(shake){
 if(shake.values)return shake;
 const values=new Float64Array([shake.age,shake.duration,shake.strength]);
 Object.defineProperties(shake,{values:{value:values},age:{enumerable:true,configurable:true,get:shakeAge,set:setShakeAge},duration:{enumerable:true,configurable:true,get:shakeDuration,set:setShakeDuration},strength:{enumerable:true,configurable:true,get:shakeStrength,set:setShakeStrength}});
 return shake;
}
