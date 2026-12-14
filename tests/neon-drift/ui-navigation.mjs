import assert from 'node:assert/strict';
// Keep the phase check and existing UI handlers in one browser task: an
// asynchronous blur/frame-gap pause cannot turn a navigation toggle into Resume.
export async function returnToGarage(page){
  await page.evaluate(()=>{
    const phase=()=>window.neonDrift.snapshot({renderer:false}).phase;
    if(phase()==='running')document.querySelector('#pause-button').click();
    if(phase()!=='menu'){
      const button=document.querySelector('#modal[open] [data-action="garage"]');
      if(!button)throw new Error('Expected an open Garage action');
      button.click();
    }
  });
  assert.equal(await page.evaluate(()=>neonDrift.snapshot({renderer:false}).phase),'menu');
}

// On coarse-pointer hosts the default touch assist already holds throttle.
// Select manual pedals through the real settings UI before testing keyboard,
// idle or gamepad input, so a press and a release are distinct control edges.
export async function manualPedals(page){
  const manual=await page.evaluate(()=>{
    document.querySelector('#settings-button').click();
    const toggle=document.querySelector('[data-setting="touchControls"]');
    if(toggle.checked)toggle.click();
    document.querySelector('#close-modal').click();
    return !document.body.classList.contains('touch');
  });
  assert.equal(manual,true,'Manual input needs touch auto-throttle disengaged');
}
