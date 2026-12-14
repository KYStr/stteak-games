import {GHOST_VALUE as G} from './physics.js';
// Write a unit-scale XYZ Euler rotation into an existing matrix. Translation
// stays in its retained slots. Buffer/index arguments avoid scalar boxing at
// the presentation boundary; Three.js still owns world-matrix propagation.
export function writeEulerRotation(out,angles,offset=0){
  const x=angles[offset],y=angles[offset+1],z=angles[offset+2];
  const a=Math.cos(x),b=Math.sin(x),c=Math.cos(y),d=Math.sin(y),e=Math.cos(z),f=Math.sin(z);
  out[0]=c*e;out[4]=-c*f;out[8]=d;
  out[1]=a*f+b*e*d;out[5]=a*e-b*f*d;out[9]=-b*c;
  out[2]=b*f-a*e*d;out[6]=b*e+a*f*d;out[10]=a*c;
}

// Install once per fallback or loaded model, preserving wheel mount translations.
export function prepareVehicleMatrices(model){
  model.matrix.elements=Float64Array.from(model.matrix.elements);
  model.userData.frontWheels=model.userData.wheels.map(wheel=>wheel.name.includes('front'));
  for(const wheel of model.userData.wheels)wheel.matrix.elements=Float64Array.from(wheel.matrix.elements);
}
export function writeGhostMatrices(anchor,model,n,spin,spinIndex,angles){
  if(!model)return;
  anchor.matrixAutoUpdate=model.matrixAutoUpdate=false;
  const e=anchor.matrix.elements;e[12]=n[G.x];e[13]=n[G.y]+.025;e[14]=n[G.z];
  angles[0]=0;angles[1]=n[G.heading];angles[2]=0;writeEulerRotation(e,angles);
  angles[3]=-n[G.pitch];angles[4]=angles[5]=0;writeEulerRotation(model.matrix.elements,angles,3);
  anchor.matrixWorldNeedsUpdate=model.matrixWorldNeedsUpdate=true;
  angles[6]=spin[spinIndex];angles[7]=angles[8]=0;
  // Ghost wheels share spin and have no steering. Copy only the rotation.
  const wheels=model.userData.wheels;
  for(let i=0;i<wheels.length;i++){
    const wheel=wheels[i],matrix=wheel.matrix.elements;
    wheel.matrixAutoUpdate=false;
    if(i===0)writeEulerRotation(matrix,angles,6);
    else{
      const first=wheels[0].matrix.elements;
      for(let j=0;j<11;j++)if(j!==3&&j!==7)matrix[j]=first[j];
    }
    wheel.matrixWorldNeedsUpdate=true;
  }
}
