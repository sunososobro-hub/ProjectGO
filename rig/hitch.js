(async()=>{ for(let i=0;i<400&&!(window.__osmRoad&&window.__pgDual.atlasLoaded);i++) await new Promise(r=>setTimeout(r,200));
 await new Promise(r=>setTimeout(r,8000));
 const f=()=>new Promise(r=>requestAnimationFrame(r)); const t=[]; 
 __pgDual.setView(200,10,121,206,8,110); await f(); await f(); const p0=__pg.renderer.info.programs.length; let a=performance.now();
 const P=[[200,121],[120,110],[-100,160],[-180,-250],[150,-270],[200,-100],[240,60],[0,300]];
 for(const [x,z] of P) for(let k=0;k<6;k++){ const r=k/6*6.283; __pgDual.setView(x,11,z,x+Math.cos(r)*10,9.5,z+Math.sin(r)*10); await f(); const b=performance.now(); t.push(b-a); a=b; }
 const s=[...t].sort((x,y)=>x-y); return {programsBefore:p0,programsAfter:__pg.renderer.info.programs.length,median:Math.round(s[s.length>>1]),p95:Math.round(s[Math.floor(s.length*.95)]),max:Math.round(s.at(-1)),worst3:s.slice(-3).map(Math.round)}; })()
