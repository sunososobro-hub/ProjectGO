(async()=>{ for(let i=0;i<300&&!(window.__osmRoad&&window.__pgDual.atlasLoaded);i++) await new Promise(r=>setTimeout(r,200));
 const V=JSON.parse(new URLSearchParams(location.search).get('v')); const T=await import('three'); const g=__pg.scene.getObjectByName('osm-road-4d'); const gy=(x,z)=>{const h=new T.Raycaster(new T.Vector3(x,60,z),new T.Vector3(0,-1,0)).intersectObjects(g.children.filter(m=>m.isMesh),false); return h.length?h[0].point.y:null;}; const y0=location.search.includes('abs=1')?0:gy(V[3],V[5])??gy(V[0],V[2])??8; __pgDual.setView(V[0],V[1]+y0,V[2],V[3],V[4]+y0,V[5]);
 document.querySelectorAll('body > *:not(#app)').forEach(e=>e.style.visibility='hidden');
 const f=()=>new Promise(r=>requestAnimationFrame(r)); for(let i=0;i<6;i++) await f();
 const t=[]; let a=performance.now(); for(let i=0;i<+(new URLSearchParams(location.search).get('n')||20);i++){await f(); const b=performance.now(); t.push(b-a); a=b;} t.sort((x,y)=>x-y);
 const s=__pg.perfSnapshot(); return {median:Math.round(t[t.length>>1]),calls:s.calls,tris:s.triangles}; })()
