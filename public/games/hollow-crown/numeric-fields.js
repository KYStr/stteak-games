// Prepare source-owned numeric data fields before their first frame. A NaN
// initialization gives integer-valued counters the same double field layout as
// their later fractional updates. Values, descriptors and enumerable save keys
// remain unchanged; arbitrary caller-owned rooms never pass through this helper.
export function ownNumericFields(object,keys){
  for(let i=0;i<keys.length;i++){const key=keys[i];if(!Object.hasOwn(object,key))continue;const value=object[key];if(typeof value==='number'){object[key]=NaN;object[key]=value;}}
  return object;
}

const owners=new WeakMap();
// Accessors belong to a slot index, not an expedition entity. Reusing them
// avoids fresh closure pairs and accessor shapes on every spawn/restore. The
// weak owner table is the only route to a particular entity's numeric stores.
const accessors=[];
function fieldDescriptor(index){
  if(accessors[index])return accessors[index];
  const word=index*4;
  return accessors[index]={
    get:function numericFieldGet(){
      const owner=owners.get(this),{numeric,other,words,previous,cached,values}=owner;
      if(!numeric[index])return other[index];
      if(previous[word]!==words[word]||previous[word+1]!==words[word+1]||previous[word+2]!==words[word+2]||previous[word+3]!==words[word+3]){
        for(let i=0;i<4;i++)previous[word+i]=words[word+i];cached[index]=values[index];
      }
      return cached[index];
    },
    set:function numericFieldSet(value){
      const {numeric,other,words,previous,cached,values}=owners.get(this);
      if(typeof value==='number'){
        values[index]=value;for(let i=0;i<4;i++)previous[word+i]=words[word+i];
        cached[index]=value;other[index]=undefined;numeric[index]=1;
      }else{other[index]=value;cached[index]=undefined;numeric[index]=0;}
    }
  };
}
// Install once at owner creation/restore. Enumerable scalar properties remain
// the snapshot/save boundary; frame kernels use the same backing slots directly.
export function ownTypedNumericFields(object,keys){
  const existing=owners.get(object);if(existing)return existing.values;
  // Explicit undefined entries keep the scalar cache as tagged elements: a
  // double-elements array would box a fresh number even on unchanged reads.
  const values=new Float64Array(keys.length),words=new Uint16Array(values.buffer),previous=new Uint16Array(words.length),cached=new Array(keys.length+1).fill(undefined),other=new Array(keys.length),numeric=new Uint8Array(keys.length);
  owners.set(object,{values,numeric,words,previous,cached,other});
  for(let i=0;i<keys.length;i++){
    const key=keys[i];if(!Object.hasOwn(object,key))continue;
    const descriptor=Object.getOwnPropertyDescriptor(object,key);if(!descriptor.configurable)continue;
    const value=object[key];cached[i]=value;numeric[i]=typeof value==='number'?1:0;
    if(numeric[i])values[i]=value;else other[i]=value;
    const word=i*4;for(let part=0;part<4;part++)previous[word+part]=words[word+part];
    const accessor=fieldDescriptor(i);
    Object.defineProperty(object,key,{enumerable:descriptor.enumerable,configurable:true,
      // Compare 16-bit words (always tagged small integers) before loading a double. Unchanged public reads
      // (notably vendor opacity/zoom reads) return the existing scalar without
      // materializing a fresh typed-array number. Bit comparisons preserve -0,
      // infinities and NaN; direct slot writes remain visible at this boundary.
      get:accessor.get,set:accessor.set
    });
  }
  return values;
}
export function numericStorage(object){return owners.get(object)?.values;}
export function numericWords(object){return owners.get(object)?.words;}
// Source-owned nullable fields can inspect their current installed setter state
// without materializing a fractional public scalar. This is not a validator for
// external objects or replacement descriptors; visibility guards read public fields.
export function numericTypeStorage(object){return owners.get(object)?.numeric;}
