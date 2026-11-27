export const additionalHot=new Set(['enemyAlive','advanceFrameClock','recordUpdateTiming','presentationClock','advanceRunClock','typedShapeHits','readBounds','deathVisible','readRenderDelta','advanceMotionClock','recordRenderTiming','writePerformanceNow','advanceActorMixer','prepareCameraShake','shakeAge','setShakeAge','shakeDuration','setShakeDuration','shakeStrength','setShakeStrength','prepareCameraMatrices','isCssSpace','blank','tickFrame','projectMotionSlots','copyOrientationSlots','ownNumericFields','ownTypedNumericFields','numericStorage','numericFieldGet','numericFieldSet','fieldDescriptor','updatePresentation','updateSceneMotion','insertionSort','trimmedMean','still','rayResult','updateLiveRun','advanceFrame','renderFrame','minimumRadius','boundsFor','pointSegmentSq','pointSegmentWithin','pointBoxWithin','pointBoxSq','projectCueBounds','projectCueTransform','projectMotionPoint','sourceId','syncQuaternionFromEuler','syncEulerFromQuaternion','NumericVector3','NumericQuaternion','NumericEuler','setEuler','writeEulerQuaternion','withinNubRadius','animateActorFrame','lookAtCamera','ownTransforms','ownVector','prepareActorPresentation','get x','get y','get z','set x','set y','set z','get _x','get _y','get _z','get _w','set _x','set _y','set _z','set _w','setEulerAxis','copyOrientation','aimPlayer','blockedAt','lineClearActors','prepareActorBatches','prepareActorMatrices','updateActorMatrices','prepareUploadRange','retainUploadRange','stepFromClock','stepRun','pushFrom','hudWidth','removeWarning','boundsChanged','colliderBounds','circleBoundsOverlap','zeroTransitions','emptyAttribute','auxiliaryKind','maskStyleOkay','meterStyle','nubStyle','segmentBox','uploadRange','scratch','matrixOkay','sameMatrix','warningMaterial','stampCurrent','plain','shown','effectsOkay','noInline','validRect','overlap','unite']);
// Keep extracted kernels and DOM/submission boundaries in the inclusive gate.
for(const name of ['updateObjectiveMarkerPose','hudReadNumbers','hudWriteWidth','hudDue','overlayThrottled','submitFrame'])additionalHot.add(name);

for(const name of ['shakeIdle','readActorPose','writeActorPose','typedDistanceWithin','readCandidateRect','readViewport','writeObjectiveCoreScale','presentActorPose','updateHudMeters','trimmedEquals','projectCandidateRect','writeWarningPose','numericTypeStorage'])additionalHot.add(name);
export function isAdditionalHot(stack){return stack.leafOwner==='application'&&stack.category!=='event/transition'&&stack.category!=='application-hot-loop'&&additionalHot.has(stack.stack.at(-1)?.function);}
export function inclusiveWindow(w){const extra=w.allocationStacks.filter(isAdditionalHot),additionalHotBytes=extra.reduce((n,s)=>n+s.bytes,0);return {mode:w.mode,frames:w.frames,originalHotBytes:w.applicationHotLoopBytes,additionalHotBytes,additionalStacks:extra,totalHotBytes:w.applicationHotLoopBytes+additionalHotBytes,allApplicationBytes:w.allocationStacks.filter(s=>s.leafOwner==='application').reduce((n,s)=>n+s.bytes,0)};}

for(const name of ['actorAction','readSparkAge','writeSparkPose'])additionalHot.add(name);
for(const name of ['hudHpLabel','hudEnergyLabel','hudPlayerMeter','hudChargeMeter','hudBossMeter','mixerScalar'])additionalHot.add(name);

for(const name of ['hudHpChanged','hudEnergyChanged','ageEffects','compact'])additionalHot.add(name);
for(const name of ['typedLineHits','typedConeHits'])additionalHot.add(name);
for(const name of ['prepareSubstep','copyNativeBounds'])additionalHot.add(name);
for(const name of ['copyNumberWords','sameNumberWords','numericWords','pushWords'])additionalHot.add(name);

for(const name of ['hudObjectiveCountsChanged','hudEnemyAlive','hudCharging','hudChargeReady','hudLowEnergy','expandTouchBounds'])additionalHot.add(name);

for(const name of ['hudTimeChanged','hudRememberTime','rootAuxClear','rootAuxHas','rootAuxAdd'])additionalHot.add(name);

for(const name of ['advanceWaveArrival','writePerformanceStart','writeUpdateElapsed','writeRenderElapsed','prepareHpLabels','invalidateEntry'])additionalHot.add(name);

// Every new numeric kernel remains inside inclusive application coverage.
for(const name of ['writeUpdateDelta','writeRenderDelta','writeTimingSample','prepareShapeDistance','typedCircleHits','typedRingHits'])additionalHot.add(name);
for(const name of ['hudHpIndex','toastExpired'])additionalHot.add(name);

for(const name of ['prepareConeAngle','prepareConeTrig','prepareConeArc','prepareConeRadius','prepareConeSpread'])additionalHot.add(name);

// Typed actor LOS retains every sampled leaf in the inclusive release gate.
additionalHot.add('lineClearTyped');

// Extraction must never remove new kernels from inclusive coverage.
for(const name of ['positiveRenderDelta','captureBillboardOrientation','coneSpreadWithin'])additionalHot.add(name);
