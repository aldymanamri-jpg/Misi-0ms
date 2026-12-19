set -e
T=/tmp/claude-0/s/629346312669/scratchpad/tt
F=/usr/share/fonts/opentype/inter/Inter-ExtraBold.otf
ENC="-c:v libx264 -preset medium -crf 19 -pix_fmt yuv420p -r 30 -c:a aac -b:a 160k -ar 44100 -ac 2"
VF="scale=1080:1920:flags=lanczos,eq=saturation=1.2:contrast=1.05,fps=30"
cut(){ ffmpeg -v error -y -ss $2 -to $3 -i $T/$1.mp4 -vf "$VF" -af "aresample=44100" $ENC $4; }
# #3 Sampah
cut 7698266152350371073 0 20 s3a.mp4; cut 7698266152350371073 70 81 s3b.mp4
# #2 Botol
cut 7704608425182776577 0 21 s2a.mp4; cut 7704608425182776577 76 89.5 s2b.mp4
# #1 Magnet
cut 7689792031002070293 18 30 s1a.mp4; cut 7689792031002070293 73 89.5 s1b.mp4
for s in 3 2 1; do printf "file s${s}a.mp4\nfile s${s}b.mp4\n" > l$s.txt; ffmpeg -v error -y -f concat -i l$s.txt -c copy raw$s.mp4; done
# overlay
txt(){ echo "drawtext=fontfile=$F:text='$1':fontsize=$2:fontcolor=$3:borderw=$4:bordercolor=$5:x=$6:y=$7"; }
TITLE="$(txt '3 TANTANGAN LOGIKA' 84 0xE5141B 7 0xFFD400 '(w-text_w)/2' 150),$(txt 'PALING VIRAL' 104 0xE5141B 8 0xFFD400 '(w-text_w)/2' 250)"
item(){ # n label active
  if [ "$3" = 1 ]; then c=0xFFD400; else c=white; fi
  y=$((1250 + ($1-1)*90)); txt "$1. $2" 64 $c 5 black 60 $y; }
for s in 3 2 1; do
  L=""; [ $s -le 1 ] && L="$L,$(item 1 'Magnet' $([ $s = 1 ] && echo 1))"
  [ $s -le 2 ] && L="$L,$(item 2 'Bola' $([ $s = 2 ] && echo 1))"
  L="$L,$(item 3 'Sampah' $([ $s = 3 ] && echo 1))"
  ffmpeg -v error -y -i raw$s.mp4 -vf "$TITLE$L" $ENC seg$s.mp4
done
# transition: 0.3s black + whoosh
ffmpeg -v error -y -f lavfi -i color=black:s=1080x1920:r=30:d=0.3 -f lavfi -i "anoisesrc=d=0.3:c=pink:a=0.6,highpass=f=800,lowpass=f=6000,afade=t=in:d=0.12,afade=t=out:st=0.12:d=0.18,aformat=channel_layouts=stereo" $ENC -shortest blk.mp4
printf "file seg3.mp4\nfile blk.mp4\nfile seg2.mp4\nfile blk.mp4\nfile seg1.mp4\n" > all.txt
ffmpeg -v error -y -f concat -i all.txt -c:v copy -af loudnorm=I=-14:TP=-1.5 -c:a aac -b:a 160k -ar 44100 final.mp4
ffprobe -v error -show_entries format=duration -show_entries stream=width,height -of compact final.mp4

# --- SFX lucu (ElevenLabs), file di ../sfx: nama:detik:volume ---
# cd edit && S=../sfx
# LIST="huh:11.3:2.0 trombone:24.2:1.3 tada:48.0:2.2 huh:49.6:2.0 airhorn:55.8:3.5 kaching:62.3:2.0 boing:75.5:2.0 tada:84.6:2.2 airhorn:86.4:3.5 kaching:89.0:2.0"
# Tiap SFX: aresample=44100,aformat=stereo,volume=V,adelay=ms ; lalu amix=normalize=0:duration=first,alimiter=limit=0.9
