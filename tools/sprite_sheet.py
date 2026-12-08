# tools/sprite_sheet.py tools/sprite-specs/<patent>.json  (run from the repo root; needs opencv-python-headless)
# Cuts a patent sheet into per-body transparent PNG sprites for a LINKAGE_MODELS `sprites` list.
# spec: {img, seg_gap, prefix, outdir, bodies:[{name, body, regions:[ids], grow, lines:[[x1,y1,x2,y2,...,w]], circles:[[cx,cy,r,w]], polys:[[[x,y],...]], minus_polys:[...]}]}
# bodies listed in priority order; whatever ink is left goes to the frame sprite
import sys,json,cv2,numpy as np
S=json.load(open(sys.argv[1]))
img=cv2.imread(S['img'],cv2.IMREAD_GRAYSCALE);ink=(img<128).astype(np.uint8);H,W=ink.shape
g=S.get('seg_gap',1);k=cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*g+1,2*g+1))
sealed=cv2.dilate(ink,k) if g else ink
n,lab,st,cen=cv2.connectedComponentsWithStats((1-sealed).astype(np.uint8),connectivity=4)
left=ink.copy();out=[];taken=[];bg=int(np.argmax(st[1:,4])+1);ov=cv2.cvtColor(img,cv2.COLOR_GRAY2BGR)
cols=[(0,0,255),(0,150,0),(255,0,0),(0,140,255),(200,0,200),(0,180,180),(120,60,0)]
def save(mask,name,body,ci,fill=None):
  ys,xs=np.where(mask|(fill if fill is not None else 0))
  if len(xs)==0: print('EMPTY',name);return
  x0,y0,x1,y1=xs.min(),ys.min(),xs.max()+1,ys.max()+1
  a=(mask[y0:y1,x0:x1]>0)
  rgba=np.zeros((y1-y0,x1-x0,4),np.uint8)
  if fill is not None:
    f=fill[y0:y1,x0:x1]>0;rgba[f]=(255,255,255,255)
  rgba[a]=(17,17,17,255)
  fn=f"{S['outdir']}/{S['prefix']}-{name}.png";cv2.imwrite(fn,rgba,[cv2.IMWRITE_PNG_COMPRESSION,9])
  out.append({'src':fn.split('mtb-patent-atlas/')[-1],'at':[int(x0),int(y0),int(x1-x0),int(y1-y0)],**({'body':body} if body else {})})
  ov[mask>0]=cols[ci%len(cols)]
if S.get('labels'):
  L=S['labels'];lm=np.zeros((H,W),np.uint8);bw,bh=L.get('box',[90,60])
  for (x,y) in L['nums']: cv2.rectangle(lm,(int(x-bw/2),int(y-bh/2)),(int(x+bw/2),int(y+bh/2)),1,-1)
  thick=cv2.dilate(cv2.erode(ink,np.ones((4,4),np.uint8)),np.ones((6,6),np.uint8));thin=ink&(1-thick)
  ls=cv2.HoughLinesP(thin*255,1,np.pi/720,60,minLineLength=L.get('minlen',80),maxLineGap=12)
  near=lambda x,y:any(abs(x-a)<bw/2+40 and abs(y-b)<bh/2+40 for a,b in L['nums'])
  k_=0
  for l in (np.array(ls).reshape(-1,4) if ls is not None else []):
    x1,y1,x2,y2=[int(v) for v in l]
    if near(x1,y1) or near(x2,y2): cv2.line(lm,(x1,y1),(x2,y2),1,7);k_+=1
  for P in L.get('lines',[]):
    p=np.array(P[:-1],np.int32).reshape(-1,2);cv2.polylines(lm,[p],False,1,int(P[-1]))
  for P in L.get('minus_polys',[]): cv2.fillPoly(lm,[np.array(P,np.int32)],0)
  print('leaders',k_,file=sys.stderr)
  sel=left&lm;left=left&(1-lm);save(sel,'labels',None,5)
for i,b in enumerate(S['bodies']):
  m=np.zeros((H,W),np.uint8)
  if b.get('regions'):
    r=np.isin(lab,b['regions']).astype(np.uint8)
    gr=b.get('grow',g+3);m|=cv2.dilate(r,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*gr+1,2*gr+1)))
  for L in b.get('lines',[]):
    w=L[-1];p=np.array(L[:-1],np.int32).reshape(-1,2);cv2.polylines(m,[p],False,1,int(w))
  for c in b.get('circles',[]):
    cv2.circle(m,(int(c[0]),int(c[1])),int(c[2]),1,int(c[3]))
  for P in b.get('polys',[]): cv2.fillPoly(m,[np.array(P,np.int32)],1)
  for P in b.get('minus_polys',[]): cv2.fillPoly(m,[np.array(P,np.int32)],0)
  for L in b.get('minus_lines',[]):
    w=L[-1];p=np.array(L[:-1],np.int32).reshape(-1,2);cv2.polylines(m,[p],False,0,int(w))
  if b.get('wheel_regions'):
    cx,cy,R=b['wheel_regions'];yy,xx=np.mgrid[0:H,0:W]
    ids=[j for j in range(1,n) if not np.isin(j,taken) and (cen[j][0]-cx)**2+(cen[j][1]-cy)**2<R*R and j!=bg]
    m|=np.isin(lab,ids).astype(np.uint8)
  fill=None
  if b.get('regions') and b.get('fill',True):
    fill=np.isin(lab,b['regions']).astype(np.uint8);fill=cv2.dilate(fill,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*g+3,2*g+3)))
  taken+=b.get('regions',[])
  if b.get('minus_hough'):
    cand=(left&m)*255;ls=cv2.HoughLinesP(cand.astype(np.uint8),1,np.pi/720,80,minLineLength=b["minus_hough"],maxLineGap=25)
    for l in (ls if ls is not None else []):
      x1,y1,x2,y2=[int(v) for v in np.array(l).ravel()[:4]];cv2.line(m,(x1,y1),(x2,y2),0,9)
    print('hough lines',0 if ls is None else len(ls),file=sys.stderr)
  sel=left&m;left=left&(1-m);save(sel,b['name'],b['body'],i,fill)
for L in S.get('frame_patch',[]): # redraw a frame edge the sheet hides behind a moving part (a straight tube edge only)
  p=np.array(L[:-1],np.int32).reshape(-1,2);cv2.polylines(left,[p],False,1,int(L[-1]))
ff=None
if S.get('frame_fill'):
  ff=cv2.dilate(np.isin(lab,S['frame_fill']).astype(np.uint8),cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*g+3,2*g+3)))
save(left,'frame',None,6,ff)
cv2.imwrite(S['outdir_check'],cv2.resize(ov,None,fx=S.get('check_scale',0.5),fy=S.get('check_scale',0.5)))
print(json.dumps(out))
