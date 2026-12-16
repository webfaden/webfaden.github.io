// A bundle of cubic curves, drawn once at the resolution of the display.
const threads = document.querySelector('#threads');
for (let i = 0; i < 32; i++) {
  const t = i / 31;
  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  path.setAttribute('d', [
    'M 12 178',
    `C 120 ${193 - t*136} ${115+t*23} ${5+t*47} 204 ${72+t*98}`,
    `S ${314-t*52} ${318-t*135} ${404-t*52} ${157-t*60}`,
    `C ${494-t*52} ${-4+t*15} ${285-t*67} ${-21+t*86} ${285-t*67} ${115+t*31}`,
    `S ${458-t*68} ${259-t*60} 550 73`
  ].join(' '));
  threads.append(path);
}
