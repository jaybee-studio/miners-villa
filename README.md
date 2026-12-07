# Miners Villa

Miners Villa хаус хотхоны сайт: загварын scroll hero, интерактив генплан, 3D хотхон (Three.js), байшин сонгоход задрах дотор тал, дотогш алхдаг 3D, давхрын байгууламж.

Статик сайт. `index.html`-ийг шууд нээнэ эсвэл GitHub Pages дээр байршуулна (Settings → Pages → main / root).

- `index.html` (Luxwood Group сайт); `villa/` — Miners Villa 3D сайт (`villa/index.html`) (Three.js r128-г cdnjs-ээс ачаална)
- `plans.json`: төлөвлөгөөнөөс гаргасан ханын геометр
- `img/`: рендер (цэвэрлэж, 2048px болгон сайжруулсан), төлөвлөгөө, генплан (`map.jpg` 2D, `map.webp` 3D газрын тэкстур)

Генпланы байршил (`HOUSES`) нь `img/map.jpg` дээрх өнгөт блокуудаас тооцоолж гаргасан: 2B 27, 3A 18, 5A/5B блок, 6-р блокууд зөв эргэлттэй.
