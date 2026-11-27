import test from 'node:test';import assert from 'node:assert/strict';
import {inclusiveWindow,isAdditionalHot} from '../../hollow-crown/allocation-classifier.mjs';
test('inclusive fixture covers extracted first-party hot leaves once and preserves events/vendor',()=>{
 const names=['shakeIdle','readActorPose','writeActorPose','typedDistanceWithin','readCandidateRect','readViewport','writeObjectiveCoreScale','presentActorPose','updateHudMeters'];
 const row=(name,bytes,category='other',leafOwner='application')=>({bytes,category,leafOwner,stack:[{function:name,url:leafOwner==='application'?'http://localhost/games/hollow-crown/scene.js':'http://localhost/games/hollow-crown/vendor/three.module.js'}]});
 const hot=names.map((n,i)=>row(n,(i+1)*16)),original=row('warningMaterial',128,'application-hot-loop'),event=row('updateHudMeters',256,'event/transition'),vendor=row('readActorPose',512,'other','library');
 event.stack.unshift({function:'enterRoom',url:'http://localhost/games/hollow-crown/rules.js'});
 for(const s of hot)assert.equal(isAdditionalHot(s),true);for(const s of [original,event,vendor])assert.equal(isAdditionalHot(s),false);
 const result=inclusiveWindow({mode:'fixture',frames:100,applicationHotLoopBytes:128,allocationStacks:[...hot,original,event,vendor]});
 assert.equal(result.originalHotBytes,128);assert.equal(result.additionalHotBytes,720);assert.equal(result.totalHotBytes,848);assert.equal(event.category,'event/transition');assert.equal(result.additionalStacks.length,9);
});

test('clock and extracted action/spark kernels remain covered without native exemptions',()=>{
 for(const name of ['positiveRenderDelta','captureBillboardOrientation','coneSpreadWithin','lineClearTyped','prepareConeSpread','prepareConeAngle','prepareConeTrig','prepareConeArc','prepareConeRadius','writeUpdateDelta','writeRenderDelta','writeTimingSample','prepareShapeDistance','typedCircleHits','typedRingHits','hudHpIndex','toastExpired','writePerformanceStart','writeUpdateElapsed','writeRenderElapsed','prepareHpLabels','invalidateEntry','hudTimeChanged','hudRememberTime','rootAuxClear','rootAuxHas','rootAuxAdd','hudObjectiveCountsChanged','hudEnemyAlive','hudCharging','hudChargeReady','hudLowEnergy','expandTouchBounds','prepareSubstep','copyNativeBounds','copyNumberWords','sameNumberWords','numericWords','pushWords'])assert.equal(isAdditionalHot({leafOwner:'application',category:'other',stack:[{function:name}]}),true,name);
 for(const name of ['writePerformanceNow','actorAction','readSparkAge','writeSparkPose','readBounds','tickFrame','recordUpdateTiming','recordRenderTiming','typedLineHits','typedConeHits','hudHpChanged','hudEnergyChanged','ageEffects','compact','hudHpLabel','hudEnergyLabel','hudPlayerMeter','hudChargeMeter','hudBossMeter','mixerScalar'])assert.equal(isAdditionalHot({leafOwner:'application',category:'other',stack:[{function:name}]}),true,name);
});

test('wave arrival non-event application leaf contributes all 16384 bytes',()=>{
 const leaf={bytes:16384,leafOwner:'application',category:'other',stack:[{function:'advanceWaveArrival'}]};
 const result=inclusiveWindow({mode:'countdown',frames:60,applicationHotLoopBytes:0,allocationStacks:[leaf]});
 assert.equal(result.additionalHotBytes,16384);assert.equal(result.totalHotBytes,16384);
 assert.equal(isAdditionalHot({...leaf,category:'event/transition'}),false);
});
