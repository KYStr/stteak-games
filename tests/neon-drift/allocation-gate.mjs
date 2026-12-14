// HeapProfiler points to function entries. Bind the independent StackDump and
// source review to the exact runtime, then check every sampled frame owner.
import {createHash} from 'node:crypto';

const charged=new Set(['continuous','boundedHUD','browserOrThree','browserAudioBinding','browserClockBinding']);
const math=/^(abs|atan|atan2|ceil|cos|exp|floor|max|min|round|sin|sqrt|tan|trunc)$/;
const digest=value=>createHash('sha256').update(value).digest('hex');

export function auditAllocations(registry,generated,map,windows){
  const failures=[],checks=[];
  const check=(ok,message)=>{if(!ok)failures.push(message);};
  check(registry.sha256===digest(generated)&&registry.sources===digest(JSON.stringify(map.sourcesContent)),
    'Allocation review stale: repeat both StackDump traces and mapped source review');
  const {traces,constructions,syntax,sites,native,ceilingBytes,captures}=registry;
  const reviewedKinds=new Set(['test-shim','third-party-internal','serializationEvent','sceneTransition']);
  for(const channel of ['asm','v8']){
    const t=traces[channel];
    check(t.sha256===registry.sha256&&t.mapped>0&&['main','physics','renderer','input','audio'].every(f=>t.files[f+'.js']>0),
      'Missing hot-path StackDump coverage: '+channel);
    // Keep the decoder's direct mappings separate from manual stack review.
    // Neither a missing PC nor a repeated raw line can count as coverage.
    const rows=t.resolved??[], misses=Object.entries(t.decoderMisses??{});
    check(t.mapped+rows.length===t.measured_game&&
      new Set(rows.map(r=>r.rawLine)).size===rows.length&&
      rows.every(r=>Number.isSafeInteger(r.rawLine)&&r.rawLine>0&&r.owner&&r.proof&&
        r.stack?.[0]?.includes('/game.js:')&&reviewedKinds.has(r.kind))&&
      misses.reduce((sum,[,count])=>sum+count,0)===rows.length&&
      misses.every(([reason,count])=>rows.filter(r=>r.reason===reason).length===count),
      'Unclassified or duplicate StackDump records: '+channel);
  }
  check(constructions.length>0&&constructions.every(c=>c.hot===false&&c.guard&&c.ops.length)&&
    syntax.length>0&&syntax.every(c=>c.classification)&&registry.recurringConstructions===0,
    'Recurring or unreviewed application construction');
  check(captures.length===2&&captures.every(n=>Number.isSafeInteger(n)&&n>0)&&
    ceilingBytes===1_179_852&&ceilingBytes===Math.max(...captures)&&registry.captureSeconds===30&&registry.floorBytes===0,
    'Invalid frozen conservative capture basis');
  check(windows.length===4,'Require four complete allocation windows');
  for(const w of windows){
    const row={index:w.index,eventBytes:0,nativeBytes:0,conservativeBytes:0,threeBytes:0,shimBytes:0,owners:{},unclassified:[]};
    checks.push(row);
    for(const sample of [...w.sites,...w.otherSites]){
      if(!charged.has(sample.category))continue;
      const leaf=sample.ancestry.at(-1);
      const loc=sample.ancestry.findLast(f=>f.location)?.location;
      const file=loc?.file.split('/').at(-1),key=file+':'+loc?.line;
      const bytes=sample.bytes;
      if(!leaf.url&&sample.function==='window.requestAnimationFrame'&&leaf.lineNumber===1&&key===registry.frame){
        row.shimBytes+=bytes;continue;
      }
      if(loc?.file.includes('/node_modules/three/')&&registry.vendor.kind==='third-party-internal'&&registry.vendor.stack){
        row.threeBytes+=bytes;continue;
      }
      // Charge even verified native returns and discrete checkpoint/model work.
      row.conservativeBytes+=bytes;
      row.owners[key]=(row.owners[key]||0)+bytes;
      const site=sites[key];
      const api=native[key];
      const numeric=site?.kind==='numeric-write'&&site.expression&&site.stack?.length&&
        site.stack.every(s=>s.expression&&s.hits>0&&s.position.startsWith(file+':'));
      const binding=site?.kind==='native-return'&&api?.api&&api.proof&&Number.isFinite(api.measuredBytes)&&api.measuredBytes>=0;
      // Checkpoint history and installing a different ghost model are bounded
      // events, never a blanket exemption for the calling tick/render function.
      const ancestry=sample.ancestry.filter(f=>f.location)
        .map(f=>f.location.file.split('/').at(-1)+':'+f.location.line);
      const event=registry.events.find(e=>{
        const start=ancestry.indexOf(e.parent);
        return e.guard&&start>=0&&ancestry[start+1]===e.site;
      });
      const mapped=loc?.file.includes('/games/neon-drift/src/')&&
        (leaf.location||(!leaf.url&&math.test(sample.function)));
      if(event){
        row.eventBytes+=bytes;
        (row.events??=[]).push({key,leaf:sample.function,bytes,ancestry,guard:event.guard});
      }
      if(binding&&mapped)row.nativeBytes+=bytes;
      if(!(mapped&&(numeric||binding))&&!event){
        row.unclassified.push({key,leaf:sample.function,bytes});
      }
    }
    check(row.unclassified.length===0,'Unclassified hot sites in window '+w.index+': '+JSON.stringify(row.unclassified));
    // Capture pair uses 30 s; acceptance spans longer drives plus restarts.
    // Charge the entire numerator including restart samples, credit active time only.
    row.bytesPer30s=row.conservativeBytes*30/w.activeSeconds;
    check(Number.isFinite(w.activeSeconds)&&w.activeSeconds>0&&row.bytesPer30s<=ceilingBytes,'Conservative allocation regression in window '+w.index);
  }
  return {failures,checks,ceilingBytes,recurringConstructions:registry.recurringConstructions};
}
