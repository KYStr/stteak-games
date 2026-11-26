import * as THREE from './vendor/three.module.js';
// Matrix arithmetic follows Three.js 0.180.0 (MIT; vendor/THREE-LICENSE.txt).
// View-owned rigid rigs have a fixed hierarchy. Prepare in parent-first order;
// numeric elements stay in Float64 storage throughout animation and upload.
class NumericVector3 extends THREE.Vector3 {
  constructor(x=0,y=0,z=0){super();this.values[0]=x;this.values[1]=y;this.values[2]=z;}
  get x(){return this.values[0];} set x(v){if(!this.values)this.values=new Float64Array(3);this.values[0]=v;}
  get y(){return this.values[1];} set y(v){this.values[1]=v;}
  get z(){return this.values[2];} set z(v){this.values[2]=v;}
}
class NumericQuaternion extends THREE.Quaternion {
  constructor(x=0,y=0,z=0,w=1){super();this.values[0]=x;this.values[1]=y;this.values[2]=z;this.values[3]=w;}
  get _x(){return this.values[0];} set _x(v){if(!this.values)this.values=new Float64Array(4);this.values[0]=v;}
  get _y(){return this.values[1];} set _y(v){this.values[1]=v;}
  get _z(){return this.values[2];} set _z(v){this.values[2]=v;}
  get _w(){return this.values[3];} set _w(v){this.values[3]=v;}
}
class NumericEuler extends THREE.Euler {
  constructor(x=0,y=0,z=0,order='XYZ'){super(0,0,0,order);this.values[0]=x;this.values[1]=y;this.values[2]=z;}
  get _x(){return this.values[0];} set _x(v){if(!this.values)this.values=new Float64Array(3);this.values[0]=v;}
  get _y(){return this.values[1];} set _y(v){this.values[1]=v;}
  get _z(){return this.values[2];} set _z(v){this.values[2]=v;}
}
// Install only on source-owned objects, before any mixer binding is activated.
// Public Three methods and Euler/quaternion synchronization use typed backing
// storage. Frame kernels read that storage directly, bypassing numeric accessors.
export function ownVector(vector){return vector instanceof NumericVector3?vector:new NumericVector3(vector.x,vector.y,vector.z);}
export function prepareActorPresentation(actor){
  ownTransforms(actor.group);ownTransforms(actor.contact);ownTransforms(actor.health);ownTransforms(actor.healthFront);
  // Scalar pose/health intermediates stay owned by this actor across frames.
  actor.presentation={numeric:new Float64Array(7),position:actor.group.position.values,rotation:actor.group.rotation.values,contactPosition:actor.contact.position.values,contactScale:actor.contact.scale.values,healthPosition:actor.health.position.values,frontScale:actor.healthFront.scale.values,frontPosition:actor.healthFront.position.values,quaternion:actor.group.quaternion.values,healthQuaternion:actor.health.quaternion.values,healthRotation:actor.health.rotation.values};return actor;
}
export function ownTransforms(object){
  if(object.position instanceof NumericVector3)return object;
  const p=object.position,s=object.scale,r=object.rotation,q=object.quaternion;
  const position=new NumericVector3(p.x,p.y,p.z),scale=new NumericVector3(s.x,s.y,s.z),rotation=new NumericEuler(r._x,r._y,r._z,r._order),quaternion=new NumericQuaternion(q._x,q._y,q._z,q._w);
  Object.defineProperties(object,{position:{value:position},scale:{value:scale},rotation:{value:rotation},quaternion:{value:quaternion}});
  function syncQuaternionFromEuler(){quaternion.setFromEuler(rotation,false);}
  function syncEulerFromQuaternion(){rotation.setFromQuaternion(quaternion,undefined,false);}
  rotation._onChange(syncQuaternionFromEuler);quaternion._onChange(syncEulerFromQuaternion);return object;
}
export function prepareCameraMatrices(camera){
  ownTransforms(camera);
  const names=['matrix','matrixWorld','matrixWorldInverse','projectionMatrix','projectionMatrixInverse'];
  for(let i=0;i<names.length;i++){const matrix=camera[names[i]];if(!(matrix.elements instanceof Float64Array))matrix.elements=new Float64Array(matrix.elements);}
  return camera;
}
export function prepareActorMatrices(root){
  const records=[];
  function visit(node){
    ownTransforms(node);
    node.matrix.elements=new Float64Array(node.matrix.elements);
    node.matrixWorld.elements=new Float64Array(node.matrixWorld.elements);
    records.push({node,position:node.position.values,quaternion:node.quaternion.values,scale:node.scale.values,local:node.matrix.elements,world:node.matrixWorld.elements,parent:node.parent?node.parent.matrixWorld.elements:null});
    for(let i=0;i<node.children.length;i++)visit(node.children[i]);
  }
  visit(root);return records;
}
export function updateActorMatrices(records){
  for(let i=0;i<records.length;i++){
    const r=records[i],node=r.node,m=r.local,w=r.world;
    if(node.matrixAutoUpdate){
      const q=r.quaternion,p=r.position,s=r.scale,x=q[0],y=q[1],z=q[2],qw=q[3],x2=x+x,y2=y+y,z2=z+z;
      const xx=x*x2,xy=x*y2,xz=x*z2,yy=y*y2,yz=y*z2,zz=z*z2,wx=qw*x2,wy=qw*y2,wz=qw*z2,sx=s[0],sy=s[1],sz=s[2];
      // Same operation order as the pinned Matrix4.compose implementation.
      m[0]=(1-(yy+zz))*sx;m[1]=(xy+wz)*sx;m[2]=(xz-wy)*sx;m[3]=0;
      m[4]=(xy-wz)*sy;m[5]=(1-(xx+zz))*sy;m[6]=(yz+wx)*sy;m[7]=0;
      m[8]=(xz+wy)*sz;m[9]=(yz-wx)*sz;m[10]=(1-(xx+yy))*sz;m[11]=0;
      m[12]=p[0];m[13]=p[1];m[14]=p[2];m[15]=1;
    }
    // Equivalent to updateMatrixWorld(true), including manually owned matrices.
    if(node.matrixWorldAutoUpdate===true){
      const a=r.parent;
      if(a===null){for(let k=0;k<16;k++)w[k]=m[k];}
      else{
        const a11=a[0],a12=a[4],a13=a[8],a14=a[12],a21=a[1],a22=a[5],a23=a[9],a24=a[13],a31=a[2],a32=a[6],a33=a[10],a34=a[14],a41=a[3],a42=a[7],a43=a[11],a44=a[15];
        const b11=m[0],b12=m[4],b13=m[8],b14=m[12],b21=m[1],b22=m[5],b23=m[9],b24=m[13],b31=m[2],b32=m[6],b33=m[10],b34=m[14],b41=m[3],b42=m[7],b43=m[11],b44=m[15];
        w[0]=a11*b11+a12*b21+a13*b31+a14*b41;w[4]=a11*b12+a12*b22+a13*b32+a14*b42;w[8]=a11*b13+a12*b23+a13*b33+a14*b43;w[12]=a11*b14+a12*b24+a13*b34+a14*b44;
        w[1]=a21*b11+a22*b21+a23*b31+a24*b41;w[5]=a21*b12+a22*b22+a23*b32+a24*b42;w[9]=a21*b13+a22*b23+a23*b33+a24*b43;w[13]=a21*b14+a22*b24+a23*b34+a24*b44;
        w[2]=a31*b11+a32*b21+a33*b31+a34*b41;w[6]=a31*b12+a32*b22+a33*b32+a34*b42;w[10]=a31*b13+a32*b23+a33*b33+a34*b43;w[14]=a31*b14+a32*b24+a33*b34+a34*b44;
        w[3]=a41*b11+a42*b21+a43*b31+a44*b41;w[7]=a41*b12+a42*b22+a43*b32+a44*b42;w[11]=a41*b13+a42*b23+a43*b33+a44*b43;w[15]=a41*b14+a42*b24+a43*b34+a44*b44;
      }
    }
    node.matrixWorldNeedsUpdate=false;
  }
}

// Source-owned Object3D transforms use Three's default XYZ Euler/quaternion
// callbacks. Write both representations together, avoiding callback call chains.
export function setEulerAxis(object,axis,values,slot){
  if(!object.rotation.values)ownTransforms(object);const rotation=object.rotation,e=rotation.values,q=object.quaternion.values,value=values[slot];
  if(rotation._order!=='XYZ'){rotation[axis===0?'x':axis===1?'y':'z']=value;return;}
  if(axis===0)e[0]=value;else if(axis===1)e[1]=value;else e[2]=value;
  writeEulerQuaternion(e,q);
}
export function writeEulerQuaternion(e,q){
  const c1=Math.cos(e[0]/2),c2=Math.cos(e[1]/2),c3=Math.cos(e[2]/2),s1=Math.sin(e[0]/2),s2=Math.sin(e[1]/2),s3=Math.sin(e[2]/2);
  q[0]=s1*c2*c3+c1*s2*s3;q[1]=c1*s2*c3-s1*c2*s3;q[2]=c1*c2*s3+s1*s2*c3;q[3]=c1*c2*c3-s1*s2*s3;
}
export function setEuler(object,values,slot){
  const rotation=object.rotation;if(!rotation.values)ownTransforms(object);if(rotation._order!=='XYZ'){object.rotation.set(values[slot],values[slot+1],values[slot+2]);return;}const e=object.rotation.values;
  e[0]=values[slot];e[1]=values[slot+1];e[2]=values[slot+2];writeEulerQuaternion(e,object.quaternion.values);
}
export function copyOrientation(object,source,cache){
  if(!object.quaternion.values)ownTransforms(object);const q=object.quaternion.values,s=source.quaternion.values||source.quaternion,e=object.rotation.values;
  if(q[0]===s[0]&&q[1]===s[1]&&q[2]===s[2]&&q[3]===s[3])return;
  if(!source.quaternion.values||object.rotation._order!=='XYZ'){if(!object.quaternion.equals(source.quaternion))object.quaternion.copy(source.quaternion);return;}
  copyOrientationSlots(q,e,s,cache);
}

export function copyOrientationSlots(q,e,s,cache){
  if(q[0]===s[0]&&q[1]===s[1]&&q[2]===s[2]&&q[3]===s[3])return;
  if(cache&&cache[16]===1&&s[0]===cache[9]&&s[1]===cache[10]&&s[2]===cache[11]&&s[3]===cache[12]){q[0]=cache[9];q[1]=cache[10];q[2]=cache[11];q[3]=cache[12];e[0]=cache[13];e[1]=cache[14];e[2]=cache[15];return;}
  const x=s[0],y=s[1],z=s[2],w=s[3],x2=x+x,y2=y+y,z2=z+z,xx=x*x2,xy=x*y2,xz=x*z2,yy=y*y2,yz=y*z2,zz=z*z2,wx=w*x2,wy=w*y2,wz=w*z2;
  const m11=1-(yy+zz),m12=xy-wz,m13=xz+wy,m22=1-(xx+zz),m23=yz-wx,m32=yz+wx,m33=1-(xx+yy);
  q[0]=x;q[1]=y;q[2]=z;q[3]=w;e[1]=Math.asin(m13< -1?-1:m13>1?1:m13);
  if(Math.abs(m13)<.9999999){e[0]=Math.atan2(-m23,m33);e[2]=Math.atan2(-m12,m11);}else{e[0]=Math.atan2(m32,m22);e[2]=0;}
}

// Default, detached camera: same lookAt normalization, cross products and
// quaternion conversion as pinned Three, using owned numeric work throughout.
export function lookAtCamera(camera,target,work){
  if(!camera.position.values)ownTransforms(camera);const p=camera.position.values,up=camera.up,t=target.values;
  if(camera.parent!==null||up.x!==0||up.y!==1||up.z!==0||camera.rotation._order!=='XYZ'){
    camera.lookAt(target);work[16]=0;return;
  }
  let zx=p[0]-(t?t[0]:target.x),zy=p[1]-(t?t[1]:target.y),zz=p[2]-(t?t[2]:target.z);
  let length=Math.sqrt(zx*zx+zy*zy+zz*zz);if(length===0){camera.lookAt(target);work[16]=0;return;}
  let inverse=1/(length||1);zx*=inverse;zy*=inverse;zz*=inverse;
  let xx=zz-0*zy,xy=0*zx-0*zz,xz=0*zy-zx;
  length=Math.sqrt(xx*xx+xy*xy+xz*xz);if(length===0){camera.lookAt(target);work[16]=0;return;}
  inverse=1/(length||1);xx*=inverse;xy*=inverse;xz*=inverse;
  const yx=zy*xz-zz*xy,yy=zz*xx-zx*xz,yz=zx*xy-zy*xx;
  work[0]=xx;work[1]=xy;work[2]=xz;work[3]=yx;work[4]=yy;work[5]=yz;work[6]=zx;work[7]=zy;work[8]=zz;
  const q=camera.quaternion.values,trace=xx+yy+zz;
  if(trace>0){const s=.5/Math.sqrt(trace+1);q[3]=.25/s;q[0]=(yz-zy)*s;q[1]=(zx-xz)*s;q[2]=(xy-yx)*s;}
  else if(xx>yy&&xx>zz){const s=2*Math.sqrt(1+xx-yy-zz);q[3]=(yz-zy)/s;q[0]=.25*s;q[1]=(yx+xy)/s;q[2]=(zx+xz)/s;}
  else if(yy>zz){const s=2*Math.sqrt(1+yy-xx-zz);q[3]=(zx-xz)/s;q[0]=(yx+xy)/s;q[1]=.25*s;q[2]=(zy+yz)/s;}
  else{const s=2*Math.sqrt(1+zz-xx-yy);q[3]=(xy-yx)/s;q[0]=(zx+xz)/s;q[1]=(zy+yz)/s;q[2]=.25*s;}
  // Canonical Euler values for that exact quaternion, not the input basis.
  const x=q[0],y=q[1],z=q[2],w=q[3],x2=x+x,y2=y+y,z2=z+z,xx2=x*x2,xy2=x*y2,xz2=x*z2,yy2=y*y2,yz2=y*z2,zz2=z*z2,wx=w*x2,wy=w*y2,wz=w*z2;
  const m11=1-(yy2+zz2),m12=xy2-wz,m13=xz2+wy,m22=1-(xx2+zz2),m23=yz2-wx,m32=yz2+wx,m33=1-(xx2+yy2),e=camera.rotation.values;
  e[1]=Math.asin(m13< -1?-1:m13>1?1:m13);
  if(Math.abs(m13)<.9999999){e[0]=Math.atan2(-m23,m33);e[2]=Math.atan2(-m12,m11);}else{e[0]=Math.atan2(m32,m22);e[2]=0;}
  work[9]=q[0];work[10]=q[1];work[11]=q[2];work[12]=q[3];work[13]=e[0];work[14]=e[1];work[15]=e[2];work[16]=1;
}
