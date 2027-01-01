(async()=>{ for(let i=0;i<400&&!(window.__osmRoad&&window.__pgDual.atlasLoaded);i++) await new Promise(r=>setTimeout(r,200));
 await new Promise(r=>setTimeout(r,1500)); const T=await import('three'); const g=__pg.scene.getObjectByName('street-props'); const b=g.getObjectByName('props-bench'); const m=new T.Matrix4(),p=new T.Vector3(),q=new T.Quaternion(),s=new T.Vector3(); const L=[];
 for(let i=0;i<b.count;i++){b.getMatrixAt(i,m);m.decompose(p,q,s);L.push([p.x,p.y,p.z,new T.Euler().setFromQuaternion(q).y].map(v=>+v.toFixed(2)));}
 return {L,names:g.children.map(c=>c.name+(c.visible?'':' (hidden)'))}; })()
