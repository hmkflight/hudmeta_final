import sys,glob; from PIL import Image
# sheet2.py pattern out width cols
fs=sorted(glob.glob(sys.argv[1])); W=int(sys.argv[3]); c=int(sys.argv[4]); ims=[Image.open(f).convert('RGB') for f in fs]; h=max(int(m.height*W/m.width) for m in ims)
s=Image.new('RGB',(W*c+8*(c-1),(h+8)*((len(ims)+c-1)//c)),'#777')
for i,m in enumerate(ims): s.paste(m.resize((W,int(m.height*W/m.width))),((i%c)*(W+8),(i//c)*(h+8)))
s.save(sys.argv[2])
