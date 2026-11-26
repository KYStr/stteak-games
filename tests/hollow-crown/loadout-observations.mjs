// Page-side measurement: use the final painted chip colors, including alpha.
export function observeLoadout(){
 const rect=el=>{const r=el.getBoundingClientRect();return {left:r.left,right:r.right,top:r.top,bottom:r.bottom,width:r.width,height:r.height};};
 const rgba=text=>{const n=text.match(/[\d.]+/g).map(Number);return [n[0],n[1],n[2],n[3]??1];};
 const composite=(c,b)=>c.slice(0,3).map((v,i)=>v*c[3]+b[i]*(1-c[3]));
 const luminance=c=>c.map(n=>{const v=n/255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4;}).reduce((n,v,i)=>n+v*[.2126,.7152,.0722][i],0);
 const intersects=(a,b)=>a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top;
 const visible=el=>{const s=getComputedStyle(el);return !el.hidden&&s.display!=='none'&&s.visibility==='visible';};
 const root=document.getElementById('loadout'),touch=document.getElementById('touch-controls');
 const controls=visible(touch)?['move-stick','aim-stick','guard','attack','evade'].map(id=>({id,...rect(document.getElementById(id))})):[];
 const chips=Array.from(root.querySelectorAll('.chip'),el=>{const style=getComputedStyle(el),foreground=rgba(style.color),background=rgba(style.backgroundColor),box=rect(el);return {text:el.textContent,box,contrasts:[[255,255,255],[173,170,164]].map(under=>{const bg=composite(background,under),fg=composite(foreground,bg),a=luminance(bg),b=luminance(fg);return (Math.max(a,b)+.05)/(Math.min(a,b)+.05);}),intersections:controls.filter(c=>intersects(box,c)).map(c=>c.id)};});
 return {touchHidden:touch.hidden,pointer:{coarse:matchMedia('(pointer: coarse)').matches,fine:matchMedia('(pointer: fine)').matches,maxTouchPoints:navigator.maxTouchPoints},visible:visible(root),box:rect(root),chips,controls,overflow:document.documentElement.scrollWidth>innerWidth,viewport:{width:innerWidth,height:innerHeight}};
}
