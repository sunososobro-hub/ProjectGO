# ab.sh <offroot> <onroot> <offflag> <onflag> <name> <view...>
o=$1; n=$2; a=$3; b=$4; k=$5; shift 5; i=0
for v in "$@"; do bash v.sh $o $a "$v" ${k}_${i}_off.png; bash v.sh $n $b "$v" ${k}_${i}_on.png; i=$((i+1)); done
python3 - $k $i <<'P'
import sys; from PIL import Image
k,n=sys.argv[1],int(sys.argv[2]); W=Image.new('RGB',(1800,560*n))
for i in range(n):
    for j,m in enumerate(('off','on')): W.paste(Image.open(f'{k}_{i}_{m}.png').convert('RGB'),(j*900,i*560))
W.save(k+'.png'); W.resize((1260,392*n)).save(k+'_s.png')
P
