// Runs in the page at each viewport, phase and pointer modality.
export function observeSmallHud(){
 const rect=el=>{const r=el.getBoundingClientRect();return {left:r.left,right:r.right,top:r.top,bottom:r.bottom,width:r.width,height:r.height};};
 const visible=el=>{for(let n=el;n;n=n.parentElement){const s=getComputedStyle(n);if(n.hidden||s.display==='none'||s.visibility!=='visible'||Number(s.opacity)===0)return false;}return el.getClientRects().length>0;};
 const color=text=>{const v=text.match(/[\d.]+/g).map(Number);return [v[0],v[1],v[2],v[3]??1];};
 const mix=(a,b)=>a.slice(0,3).map((v,i)=>v*a[3]+b[i]*(1-a[3]));
 const lum=c=>c.map(n=>{n/=255;return n<=.04045?n/12.92:((n+.055)/1.055)**2.4;}).reduce((n,v,i)=>n+v*[.2126,.7152,.0722][i],0);
 const intersects=(a,b)=>a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top;
 const labels=['#energy-text','#move-stick span','#aim-stick span'].map(selector=>{
  const el=document.querySelector(selector),surface=selector==='#energy-text'?el.parentElement:el,style=getComputedStyle(surface),fg=color(getComputedStyle(el).color),bg=color(style.backgroundColor);
  let opacity=1;for(let n=el;n;n=n.parentElement)opacity*=Number(getComputedStyle(n).opacity);
  const ratios=[[255,255,255],[173,170,164],[0,0,0]].map(under=>{
   const backdrop=mix(bg,under),ink=mix(fg,backdrop),a=lum(mix([...ink,opacity],under)),b=lum(mix([...backdrop,opacity],under));return (Math.max(a,b)+.05)/(Math.min(a,b)+.05);
  });
  const box=rect(el),nub=el.closest('.stick')?.querySelector('i'),nubOverlap=!!nub&&intersects(box,rect(nub));
  return {selector,visible:visible(el),box,opacity,background:bg,ratios,nubOverlap,badgeAboveNub:!!nub&&Number(style.zIndex)>(Number(getComputedStyle(nub).zIndex)||0)};
 });
 const footer=document.querySelector('#build-label'),footerVisible=visible(footer),footerBox=rect(footer);
 const actions=['#guard small','#attack small','#evade small'].map(selector=>{const el=document.querySelector(selector);return {selector,visible:visible(el),box:rect(el)};});
 return {viewport:{width:innerWidth,height:innerHeight},phase:hollowCrownDiagnostics.snapshot().run?.phase,labels,footer:{visible:footerVisible,box:footerBox},actions,footerOverlaps:actions.filter(a=>footerVisible&&a.visible&&intersects(a.box,footerBox)).map(a=>a.selector)};
}
