const paths = {
  cube: 'M12 2 3 7v10l9 5 9-5V7L12 2ZM3 7l9 5 9-5m-9 5v10',
  layers: 'm12 3 10 5-10 5L2 8l10-5ZM2 12l10 5 10-5M2 16l10 5 10-5',
  book: 'M12 6Q7 3 2 5v15q5-2 10 1 5-3 10-1V5q-5-2-10 1v15',
  grid: 'M3 3h7v7H3zm11 0h7v7h-7zM3 14h7v7H3zm11 0h7v7h-7z',
  plus: 'M5 12h14M12 5v14',
  minus: 'M5 12h14',
  expand: 'M3 9V4h5m8 0h5v5M3 15v5h5m8 0h5v-5',
  reduce: 'M8 3v6H2m20 0h-6V3M2 15h6v6m8 0v-6h6',
  reset: 'M3 10a9 9 0 1 1 2 8M3 4v6h6',
  close: 'M6 6l12 12M18 6 6 18',
  orbit: 'M5 16.5C3 15.5 1 14.3 1 12c0-3 5-5 11-5s11 2 11 5-5 5-11 5H9m3-3-3 3 3 3',
  drag: 'M7 12V5a1.6 1.6 0 0 1 3.2 0v6-8a1.6 1.6 0 0 1 3.2 0v8-6a1.6 1.6 0 0 1 3.2 0v7-4a1.6 1.6 0 0 1 3.2 0v6q0 8-7.3 8-4 0-6-3l-4-7a1.7 1.7 0 0 1 2.6-2l2 2',
  mouse: 'M5 9a7 7 0 0 1 14 0v6a7 7 0 0 1-14 0ZM12 6v4',
  pan: 'M2 12h20m-3-3 3 3-3 3M5 9l-3 3 3 3M12 2v20m-3-3 3 3 3-3M9 5l3-3 3 3',
  headlight: 'M12 5Q22 5 22 12T12 19Q9 12 12 5ZM2 8l5-2M2 13l5-2M2 18l5-2',
  tail: 'M12 5Q2 5 2 12t10 7q3-7 0-14ZM17 7h5m-5 5h5m-5 5h5',
  brake: 'M5 4q-7 8 0 16M19 4q7 8 0 16M5 12a7 7 0 1 0 14 0 7 7 0 1 0-14 0Zm7-4v5m0 3h.01',
  turnLeft: 'M11 4 2 12l9 8v-5h10V9H11Z',
  turnRight: 'M13 4l9 8-9 8v-5H3V9h10Z',
  hazard: 'M12 3 1.5 21h21L12 3Zm0 7-4 7h8Z',
  exhaust: 'M2 12h4l3 2v5l-3 1H2m3-8v8m7-9c-2-5 5-3 3-8m1 10c2-4 7-1 6-6M13 17h6',
  arrow: 'M5 19 19 5M6 5h13v13',
  right: 'm9 6 6 6-6 6',
  left: 'm15 6-6 6 6 6',
  list: 'M9 5h12M9 12h12M9 19h12M3 5h1m-1 7h1m-1 7h1',
  paint: 'm9 13 9-10a2.2 2.2 0 0 1 3 3L11 16m-2-3c-6-1-3 6-7 7 5 2 11 1 9-4Z',
  prev: 'M5 4h2v16H5zM19 4 8 12l11 8Z',
  next: 'M17 4h2v16h-2zM5 4l11 8-11 8Z',
  play: 'M6 3.8a1 1 0 0 1 1.5-.88L21 11.1a1 1 0 0 1 0 1.8L7.5 21.08a1 1 0 0 1-1.5-.88Z',
  pause: 'M5 4h5v16H5zm9 0h5v16h-5z',
  github:
    'M12 .8a11.5 11.5 0 0 0-3.63 22.41c.57.11.78-.24.78-.55v-2.15c-3.2.7-3.87-1.36-3.87-1.36-.52-1.32-1.28-1.67-1.28-1.67-1.04-.72.08-.7.08-.7 1.16.08 1.76 1.19 1.76 1.19 1.03 1.76 2.69 1.25 3.35.95.1-.74.4-1.25.73-1.54-2.55-.29-5.23-1.28-5.23-5.68 0-1.26.45-2.29 1.18-3.09-.11-.29-.51-1.46.12-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.16-1.18 3.16-1.18.63 1.59.24 2.76.12 3.05.74.8 1.19 1.83 1.19 3.09 0 4.41-2.69 5.38-5.25 5.67.42.36.78 1.06.78 2.13v3.16c0 .31.21.67.79.55A11.5 11.5 0 0 0 12 .8Z',
}
export function icon(name) {
  const filled = ['github', 'prev', 'next', 'pause', 'play'].includes(name)
  return (
    '<svg aria-hidden="true" viewBox="0 0 24 24" fill="' +
    (filled ? 'currentColor' : 'none') +
    '" stroke="' +
    (filled ? 'none' : 'currentColor') +
    '" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="' +
    paths[name] +
    '"/></svg>'
  )
}
document.querySelectorAll('[data-icon]').forEach((o) => (o.outerHTML = icon(o.dataset.icon)))
