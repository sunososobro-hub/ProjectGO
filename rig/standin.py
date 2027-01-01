# Stand-in city for sandbox tests: terrain from roads.json heights, plain boxes from buildings-aabb.json. NOT the real map.
import json,struct,base64,numpy as np
T='/home/claude/w/ProjectGO/tst/'
r=json.load(open(T+'roads.json')); a=json.load(open(T+'buildings-aabb.json'))
C=r['modelCenter']; Y=r['modelMinY']; nx,nz=r['nx'],r['nz']
cov=np.unpackbits(np.frombuffer(base64.b64decode(r['coverage']),np.uint8),bitorder='little')[:nx*nz].astype(bool)
h=np.full(nx*nz,np.nan); h[cov]=np.frombuffer(base64.b64decode(r['heights']),'<u2')[:cov.sum()]*r['heightScale']; h=h.reshape(nz,nx)
print('road height',np.nanmin(h),np.nanmedian(h),np.nanmax(h))
s=5; H=np.full((nz//s,nx//s),np.nan)
for z in range(nz//s):
    for x in range(nx//s):
        c=h[z*s:z*s+s,x*s:x*s+s]
        if np.isfinite(c).any(): H[z,x]=np.nanmin(c)
H=np.where(H>14,np.nan,H)
while np.isnan(H).any():
    p=np.pad(H,1,constant_values=np.nan); n=np.stack([p[:-2,1:-1],p[2:,1:-1],p[1:-1,:-2],p[1:-1,2:]])
    with np.errstate(all='ignore'):
        import warnings; warnings.simplefilter('ignore'); m=np.nanmean(n,0)
    H=np.where(np.isnan(H),m,H)
H-=0.1; H[0,0]=0
gz,gx=H.shape
X=r['originX']+(np.arange(gx)/(gx-1))*nx*r['cell']; Z=r['originZ']+(np.arange(gz)/(gz-1))*nz*r['cell']
P=np.array([[X[i],H[j,i],Z[j]] for j in range(gz) for i in range(gx)],np.float32)+np.array([C['x'],Y,C['z']],np.float32)
I=[]
for j in range(gz-1):
    for i in range(gx-1):
        q=j*gx+i; I+=[q,q+gx,q+1,q+1,q+gx,q+gx+1]
def glb(out,meshes):
    b=b'';acc=[];bv=[];ms=[];nodes=[]
    def add(arr,ty,ct,tgt):
        nonlocal b
        bv.append(dict(buffer=0,byteOffset=len(b),byteLength=arr.nbytes,target=tgt)); d=dict(bufferView=len(bv)-1,componentType=ct,count=len(arr),type=ty)
        if ty=='VEC3': d.update(min=arr.min(0).tolist(),max=arr.max(0).tolist())
        b+=arr.tobytes(); b+=b'\0'*(-len(b)%4); acc.append(d); return len(acc)-1
    for name,p,n,i,uv in meshes:
        at=dict(POSITION=add(p.astype('<f4'),'VEC3',5126,34962),NORMAL=add(n.astype('<f4'),'VEC3',5126,34962),TEXCOORD_0=add(uv.astype('<f4'),'VEC2',5126,34962))
        ms.append(dict(name=name,primitives=[dict(attributes=at,indices=add(np.array(i,'<u4').reshape(-1),'SCALAR',5125,34963),material=0)])); nodes.append(dict(name=name,mesh=len(ms)-1))
    j=json.dumps(dict(asset=dict(version='2.0'),scene=0,scenes=[dict(nodes=list(range(len(nodes))))],nodes=nodes,meshes=ms,accessors=acc,bufferViews=bv,buffers=[dict(byteLength=len(b))],materials=[dict(name='Standin',pbrMetallicRoughness=dict(baseColorFactor=[.62,.61,.58,1],metallicFactor=0,roughnessFactor=1))])).encode()
    j+=b' '*(-len(j)%4)
    open(out,'wb').write(struct.pack('<4sII',b'glTF',2,28+len(j)+len(b))+struct.pack('<I4s',len(j),b'JSON')+j+struct.pack('<I4s',len(b),b'BIN\0')+b)
glb('terrain-only.glb',[('T35250174000106E11',P,np.tile([0,1,0],(len(P),1)),I,P[:,[0,2]]/20)])
F=[((1,0,0),(0,1,0),(0,0,1)),((-1,0,0),(0,0,1),(0,1,0)),((0,1,0),(0,0,1),(1,0,0)),((0,-1,0),(1,0,0),(0,0,1)),((0,0,1),(1,0,0),(0,1,0)),((0,0,-1),(0,1,0),(1,0,0))]
M=[]
for k,x in enumerate(a['boxes']):
    lo,hi=np.array(x[:3]),np.array(x[3:]); lo[1]=min(lo[1],2)
    if hi[0]-lo[0]>75 or hi[2]-lo[2]>75: continue
    c=(lo+hi)/2+np.array([C['x'],Y,C['z']]); e=(hi-lo)/2*0.8; p=[];n=[];i=[]
    for f,u,v in F:
        f,u,v=map(np.array,(f,u,v)); q=len(p)
        for s1,s2 in((-1,-1),(1,-1),(1,1),(-1,1)): p.append(c+e*(f+s1*u+s2*v)); n.append(f)
        i+=[q,q+1,q+2,q,q+2,q+3]
    M.append((f'B{k}',np.array(p),np.array(n),i,np.zeros((24,2))))
glb('atlas.glb',M); print(len(M),'boxes')
