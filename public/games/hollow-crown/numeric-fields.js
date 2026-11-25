// Prepare source-owned numeric data fields before their first frame. A NaN
// initialization gives integer-valued counters the same double field layout as
// their later fractional updates. Values, descriptors and enumerable save keys
// remain unchanged; arbitrary caller-owned rooms never pass through this helper.
export function ownNumericFields(object,keys){
  for(let i=0;i<keys.length;i++){const key=keys[i];if(!Object.hasOwn(object,key))continue;const value=object[key];if(typeof value==='number'){object[key]=NaN;object[key]=value;}}
  return object;
}
