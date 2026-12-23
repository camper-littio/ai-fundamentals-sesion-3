# strip.sh <tag> <desde_ms> <hasta_ms> <n> <salida>: hoja de contacto del área de la arena
tag=$1; a=$2; z=$3; n=$4; o=$5
fs=$(ls f-$tag-*.jpg | sort); sel=""
for i in $(seq 0 $((n-1))); do t=$((a+(z-a)*i/(n-1))); best=$(for f in $fs; do v=${f#f-$tag-}; v=${v%.jpg}; v=$((10#$v)); d=$((v>t?v-t:t-v)); echo "$d $f"; done | sort -n | head -1 | cut -d' ' -f2); sel="$sel $best"; done
args=""; flt=""; k=0; for f in $sel; do args="$args -i $f"; v=${f#f-$tag-}; v=${v%.jpg}; flt="$flt[$k]crop=1720:560:100:60,scale=860:280,drawtext=text=$((10#$v)):x=6:y=6:fontsize=20:fontcolor=yellow[v$k];"; k=$((k+1)); done
lay=""; for i in $(seq 0 $((n-1))); do lay="$lay|$(( (i%3)*860 ))_$(( (i/3)*280 ))"; done
ins=""; for i in $(seq 0 $((n-1))); do ins="$ins[v$i]"; done
ffmpeg -v error -y $args -filter_complex "$flt${ins}xstack=inputs=$n:layout=${lay#|}:fill=black" -frames:v 1 $o
