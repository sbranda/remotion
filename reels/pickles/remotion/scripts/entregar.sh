#!/bin/bash
# Mezcla final sin saturar y los dos MP4. Uso: scripts/entregar.sh DESTINO   (antes: npm run render → out/base.mp4)
set -e
cd "$(dirname "$0")/.."; D=$1
python3 scripts/medir.py 0.32 0.42 out
# la voz se empareja con un compresor suave; el fondo solo se sube junto con ella; el limitador deja 1,5 dB de aire
ffmpeg -v error -y -i out/voz.wav -i out/fondo.wav -filter_complex "[0]acompressor=threshold=-24dB:ratio=2.5:attack=8:release=160:makeup=1,volume=11dB,pan=stereo|c0=c0|c1=c0[v];[1]volume=8dB[f];[v][f]amix=inputs=2:normalize=0,aresample=192000,alimiter=limit=0.80:attack=4:release=80:level=false,aresample=48000[a]" -map "[a]" -c:a pcm_s24le out/mezcla.wav
ffmpeg -hide_banner -i out/mezcla.wav -af ebur128=peak=true -f null - 2>&1 | grep -E "I:|LRA:|Peak:" | tail -3
[ -z "$D" ] && exit 0
mkdir -p "$D"
A="-c:a aac -b:a 160k -movflags +faststart"
ffmpeg -v error -y -i out/base.mp4 -i out/mezcla.wav -map 0:v -map 1:a -c:v copy $A "$D/pickles.mp4"
for p in 1 2; do ffmpeg -v error -y -i out/base.mp4 -i out/mezcla.wav -map 0:v -map 1:a -c:v libx264 -preset medium -b:v 520k -pass $p -passlogfile out/2p -pix_fmt yuv420p $A $([ $p = 1 ] && echo "-f null /dev/null" || echo "$D/pickles-liviano.mp4"); done
ls -la "$D"
