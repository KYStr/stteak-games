// Prepare source-owned numeric data fields before their first frame. A NaN
// initialization gives integer-valued counters the same double field layout as
// their later fractional updates. Values, descriptors and enumerable save keys
// remain unchanged; arbitrary caller-owned rooms never pass through this helper.
export function ownNumericFields(object,keys){
  for(let i=0;i<keys.length;i++){const key=keys[i];if(!Object.hasOwn(object,key))continue;const value=object[key];if(typeof value==='number'){object[key]=NaN;object[key]=value;}}
  return object;
}

const owners=new WeakMap();
// Install once at owner creation/restore. Enumerable scalar properties remain
// the snapshot/save boundary; frame kernels use the same backing slots directly.
export function ownTypedNumericFields(object,keys){
  const existing=owners.get(object);if(existing)return existing.values;
  const values=new Float64Array(keys.length),words=new Uint16Array(values.buffer),other=new Array(keys.length),numeric=new Uint8Array(keys.length);
  for(let i=0;i<keys.length;i++){
    const key=keys[i];if(!Object.hasOwn(object,key))continue;
    const descriptor=Object.getOwnPropertyDescriptor(object,key);if(!descriptor.configurable)continue;
    const value=object[key];let cached=value;numeric[i]=typeof value==='number'?1:0;
    if(numeric[i])values[i]=value;else other[i]=value;
    const word=i*4;let part0=words[word],part1=words[word+1],part2=words[word+2],part3=words[word+3];
    Object.defineProperty(object,key,{enumerable:descriptor.enumerable,configurable:true,
      // Compare 16-bit words (always tagged small integers) before loading a double. Unchanged public reads
      // (notably vendor opacity/zoom reads) return the existing scalar without
      // materializing a fresh typed-array number. Bit comparisons preserve -0,
      // infinities and NaN; direct slot writes remain visible at this boundary.
      get:function numericFieldGet(){if(!numeric[i])return other[i];if(part0!==words[word]||part1!==words[word+1]||part2!==words[word+2]||part3!==words[word+3]){part0=words[word];part1=words[word+1];part2=words[word+2];part3=words[word+3];cached=values[i];}return cached;},
      set:function numericFieldSet(value){if(typeof value==='number'){values[i]=value;part0=words[word];part1=words[word+1];part2=words[word+2];part3=words[word+3];cached=value;other[i]=undefined;numeric[i]=1;}else{other[i]=value;cached=undefined;numeric[i]=0;}}
    });
  }
  owners.set(object,{values,numeric,words});return values;
}
export function numericStorage(object){return owners.get(object)?.values;}
export function numericWords(object){return owners.get(object)?.words;}
// Source-owned nullable fields can inspect their current installed setter state
// without materializing a fractional public scalar. This is not a validator for
// external objects or replacement descriptors; visibility guards read public fields.
export function numericTypeStorage(object){return owners.get(object)?.numeric;}
