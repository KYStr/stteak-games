import {probeRecorderQuality} from './recorder-quality-probe.mjs';
import {writeFile} from 'node:fs/promises';
import {allocationMapper} from './allocation-attribution.mjs';
import {sampleAllocations} from './browser-instrumentation.mjs';

// Isolate double-property storage, typed storage, performance.now and the exact
// Typed OM bridge used by positionLabel. Change work per RAF, keep frame cadence
// fixed. These are diagnostic application samples, never an engine reclassification
// or a waiver for the shipped game's recurring gate.
export async function probeNativeMechanisms(browser,{ready,watch,output}) {
 // Exact current recorder and adaptive-quality mechanisms are mandatory.
 // Generic storage probes remain optional diagnostics and cannot waive sites.
 const exact=await probeRecorderQuality(browser,{output});
 if(process.env.AETHERWAKE_GENERIC_PROBES!=='1')return exact;
 const context=await browser.newContext({viewport:{width:1280,height:720}});
 try {
  const page=await context.newPage();watch(page);await ready(page);await page.click('#start');
  await page.route('**/qa-native-probe.js',route=>route.fulfill({contentType:'application/javascript',body:`
   const box={value:0},buffer=new Float64Array(1),el=document.createElement('div');document.body.append(el);
   const x=CSS.px(0),y=CSS.px(0),transform=new CSSTransformValue([new CSSTranslate(x,y)]);
   function numericStorage(n){for(let i=0;i<n;i++)box.value=box.value*.99+.125;}
   function typedStorage(n){for(let i=0;i<n;i++)buffer[0]=buffer[0]*.99+.125;}
   function clockBridge(n){for(let i=0;i<n;i++)buffer[0]=performance.now();}
   function typedOMBridge(n){for(let i=0;i<n;i++){x.value=i;y.value=i;el.attributeStyleMap.set('transform',transform);}}
   window.nativeProbe={kind:'typedStorage',iterations:1,operations:0,functions:{numericStorage,typedStorage,clockBridge,typedOMBridge}};
   function probeFrame(){const p=nativeProbe;p.functions[p.kind](p.iterations);p.operations+=p.iterations;requestAnimationFrame(probeFrame);}requestAnimationFrame(probeFrame);
  `}));
  await page.addScriptTag({url:new URL('qa-native-probe.js',page.url()).href});
  const cdp=await context.newCDPSession(page),map=await allocationMapper(output,{testOnlySources:['qa-native-probe.js']}),windows=[];
  for(const kind of ['numericStorage','typedStorage','clockBridge','typedOMBridge'])for(const iterations of [1,64]) {
   await page.evaluate(({kind,iterations})=>Object.assign(nativeProbe,{kind,iterations,operations:0}),{kind,iterations});
   await page.waitForTimeout(30000);
   const before=await page.evaluate(()=>nativeProbe.operations);
   const sample=map(await sampleAllocations(cdp,page,15000));
   const operations=(await page.evaluate(()=>nativeProbe.operations))-before;
   windows.push({kind,iterations,operations,...sample});
   await writeFile(`${output}/native-mechanism-probe.json`,JSON.stringify(windows));
  }
  return windows;
 } finally {await context.close();}
}
