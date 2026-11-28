import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';

const registryUrl=new URL('./native-floor-registry.json',import.meta.url);
const sourceRoot=new URL('../../',import.meta.url);
const digest=data=>createHash('sha256').update(data).digest('hex');
// SHA-256 of each complete site with recursively sorted object keys (arrays retain order).
// These pins bind the exact site set, source bindings, proof paths/keys/hashes and semantics.
// Updating evidence requires a deliberate contract pin update here as well as in the registry.
const siteContracts={
  "raf-tick-timestamp-store-boundary": "c1e8d39d6c785cde10acd7dd9e6fb82a9008322e1f44b5403b3738109d096ba4",
  "warning-present-native-returns": "0c7e8334aae314a11023cbedffd15c7824c276c00b5b048c323da7d18767d70b",
  "timing-tickFrame-native-return": "23106e83f1bb7524c02004f2c288b086a0ead724ff241c2a37a431b7e7235c15",
  "timing-writeUpdateElapsed-native-return": "9b9ef0f05c564619bcb0a9a8046573cffccb71b4b6dd4a7332a790fff14aefac",
  "timing-writeRenderElapsed-native-return": "058160e9e9a5857ff7b3a25f4911a638fd8d136d8389789546e216e561aa98b3"
};
function canonical(value){
 if(Array.isArray(value))return value.map(canonical);
 if(value&&typeof value==='object')return Object.fromEntries(Object.keys(value).sort().map(k=>[k,canonical(value[k])]));
 return value;
}
const contractHash=site=>digest(JSON.stringify(canonical(site)));
const sourceBindings=site=>[{path:site.path,sha256:site.sourceSha256},...(site.sourceBindings||[])];

// Missing or altered evidence invalidates the entire registry, including present.
export function loadNativeFloorRegistry({url=registryUrl,root=sourceRoot,read=readFileSync}={}){
 const errors=[],sourceHashes={};let registry;
 try{
  registry=JSON.parse(read(url,'utf8'));
  if(registry.version!==1||!Array.isArray(registry.sites)||registry.sites.length!==Object.keys(siteContracts).length)throw Error('Expected exactly the five registered v1 sites');
  const seen=new Set();
  for(const site of registry.sites){
   if(seen.has(site.id)||!Object.hasOwn(siteContracts,site.id)||contractHash(site)!==siteContracts[site.id])throw Error('Unregistered site/path/proof contract');
   seen.add(site.id);
   for(const binding of sourceBindings(site)){
    sourceHashes[binding.path]=digest(read(new URL(binding.path,root)));
    if(sourceHashes[binding.path]!==binding.sha256)throw Error(`Source hash mismatch: ${binding.path}`);
   }
   for(const ref of site.proofRefs){
    const raw=read(new URL(ref.path,url));
    if(digest(raw)!==ref.sha256)throw Error(`Proof hash mismatch: ${ref.key}`);
    const proof=ref.key.split('.').reduce((v,k)=>v?.[k],JSON.parse(raw));
    if(proof===undefined||proof===null||proof==='')throw Error(`Missing proof key: ${ref.key}`);
    if(site.id==='raf-tick-timestamp-store-boundary'&&['criterionMet','completed'].includes(ref.key)&&proof!==true)throw Error('RAF timestamp proof incomplete');
    if(ref.key==='taskA.history'&&(proof.completed!==true||proof.cases?.length!==35))throw Error('History proof incomplete');
    if(ref.key==='taskA.nativeControls'&&(proof.completed!==true||proof.sourceSHA256!==site.sourceSha256))throw Error('Native controls incomplete');
    if(ref.key==='taskA.nativeFloor'&&proof.total!==32)throw Error('Floor proof mismatch');
    if(['proofRender.criterionMet','proofRender.AThreeLeavesAllEstablished'].includes(ref.key)&&proof!==true)throw Error('Timing proof incomplete');
    if(ref.key.startsWith('proofA.perLeafVerdict.')&&proof.meetsRequestedCriterion!==true)throw Error('Timing leaf proof incomplete');
   }
  }
 }catch(error){errors.push(error.message);}
 return {valid:errors.length===0,errors,registry,sourceHashes};
}
export const nativeFloorRegistry=loadNativeFloorRegistry();
function matchesPath(url,path){try{return new URL(url).pathname==='/'+path.replace(/^public\//,'');}catch{return false;}}
function matchingSite(row,context){
 if(!context.valid||row.leafOwner!=='application'||row.category==='event/transition')return;
 // Recheck the whole contract and all source bindings if a caller supplies a modified context.
 const sites=context.registry?.sites;
 if(!Array.isArray(sites)||sites.length!==Object.keys(siteContracts).length||new Set(sites.map(s=>s.id)).size!==sites.length||sites.some(s=>!Object.hasOwn(siteContracts,s.id)||contractHash(s)!==siteContracts[s.id]||sourceBindings(s).some(b=>context.sourceHashes[b.path]!==b.sha256)))return;
 const leaf=row.stack.at(-1),parent=row.stack.at(-2);
 return sites.find(site=>leaf?.function===site.leaf&&matchesPath(leaf.url,site.path)&&parent?.function===site.parent.function&&(site.parent.function==='(root)'?site.parent.path===''&&parent.url===''&&row.stack.length===2:matchesPath(parent.url,site.parent.path)));
}
export function matchesNativeFloor(row,context=nativeFloorRegistry){return !!matchingSite(row,context);}
export function classifyAllocationStack(row,context=nativeFloorRegistry){
 const site=matchingSite(row,context);
 if(site)return {...row,category:'native-return-floor',nativeFloorSite:site.id};
 // An unverified native claim is application work, even if its old category said otherwise.
 if(row.category==='native-return-floor')return {...row,category:'application-hot-loop',nativeFloorSite:undefined};
 return row;
}
