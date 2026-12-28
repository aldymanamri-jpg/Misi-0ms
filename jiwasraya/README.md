# Skandal Jiwasraya (9:16, 25 detik)
Tidak terkait seri Ruang Editor. Judul, teks, dan warna diatur di blok KONFIGURASI `scene.html`; volume musik/SFX di `audio.py` (`BGM`, `SFX`).
```
python3 siapkan_layer.py            # aset/ -> layer/
node render.js frames               # atau: node render.js uji 2.9 14.3  (detik tertentu)
python3 audio.py narasi.wav mix.wav # narasi WAV 44,1 kHz stereo
ffmpeg -framerate 30 -i frames/f_%04d.jpg -i mix.wav -vf "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p" -c:v libx264 -crf 18 -c:a aac -b:a 192k -shortest jiwasraya.mp4
```
