import sys,os,glob,subprocess
d,tag,t0,t1,n,crop,scale,outp,cols=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4]),int(sys.argv[5]),sys.argv[6],sys.argv[7],sys.argv[8],int(sys.argv[9])
fs=sorted(glob.glob(f'{d}/{tag}-*.jpg'),key=lambda f:int(f.rsplit('-',1)[1][:-4]))
ts=[int(f.rsplit('-',1)[1][:-4]) for f in fs]
pick=[]
for i in range(n):
    t=t0+(t1-t0)*i/(n-1); j=min(range(len(ts)),key=lambda k:abs(ts[k]-t)); pick.append(j)
w,h,x,y=map(int,crop.split(':')); sw=int(scale); sh=int(h*sw/w)
args=['ffmpeg','-v','error','-y']
for j in pick: args+=['-i',fs[j]]
flt=''.join(f'[{i}]crop={w}:{h}:{x}:{y},scale={sw}:{sh},drawtext=text={ts[j]}:x=4:y=4:fontsize=14:fontcolor=yellow[v{i}];' for i,j in enumerate(pick))
lay='|'.join(f'{(i%cols)*sw}_{(i//cols)*sh}' for i in range(n))
flt+=''.join(f'[v{i}]' for i in range(n))+f'xstack=inputs={n}:layout={lay}:fill=black'
subprocess.run(args+['-filter_complex',flt,'-frames:v','1',outp],check=True)
print(outp,[ts[j] for j in pick])
