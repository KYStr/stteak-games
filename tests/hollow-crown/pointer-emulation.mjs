// Every override belongs to a single owned target. Clear native
// touch state before detaching, including on an assertion/navigation failure.
export async function pointerEmulation(page,touch){
  const session=await page.context().newCDPSession(page);
  const apply=async()=>{
    await session.send('Emulation.setTouchEmulationEnabled',touch?{enabled:true,maxTouchPoints:1}:{enabled:false});
  };
  const clear=async()=>{
    try{await session.send('Emulation.setTouchEmulationEnabled',{enabled:false});}finally{await session.detach();}
  };
  try{await apply();return {apply,clear};}catch(error){await clear().catch(()=>{});throw error;}
}
