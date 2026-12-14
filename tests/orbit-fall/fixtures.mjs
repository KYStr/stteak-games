import assert from 'node:assert/strict';

// Only for compatibility, challenge unlock and cost tests. Never used by campaign().
export async function unlockFixture(page,{campaignVersion=2,variantVersion=campaignVersion===1?0:2,seed=123,room='room-d1-safe',records={}}={}){
 await page.locator('#boot').waitFor({state:'hidden',timeout:60000});
 await page.evaluate(async({campaignVersion,variantVersion,seed,room,records})=>{
  const rules=await import('./rules.js'),campaign=(await import('./content.js')).getCampaign(campaignVersion),story=rules.createRun('story',{campaignVersion,variantVersion,seed});
  story.tools=['thruster','boots','tether'];story.solvedPuzzles=[...campaign.requiredPuzzleIds];rules.refreshUnlocks(story);story.endings=['beacon'];story.roomId=room;story.challengeRecords=records;
  // An active run can overwrite the fixture when the page reloads.
  if(!document.querySelector('.overlay[data-screen=start]:not([hidden])'))throw new Error('unlockFixture requires the title screen');
  for(const suffix of ['',':pending',':backup'])localStorage.removeItem('stteak:orbit-fall:story'+suffix);
  localStorage.removeItem('stteak:orbit-fall:challenge');localStorage.setItem('stteak:orbit-fall:story',JSON.stringify(story));
 },{campaignVersion,variantVersion,seed,room,records});await page.reload();await page.locator('#continue').waitFor({timeout:60000});
 const loadedRoom=await page.evaluate(()=>window.__orbitDiagnostics.snapshot().roomId);
 assert.equal(loadedRoom,room,'Loaded fixture room must match the requested room');
}
