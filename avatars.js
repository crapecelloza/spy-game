/* Each public seat gets a distinct symbol. IDs stay stable across rounds. */
window.SpyAvatars=(()=>{
  'use strict';
  const circle=(cx,cy,r)=>`<circle cx="${cx}" cy="${cy}" r="${r}"/>`;
  const path=d=>`<path d="${d}"/>`;
  // 24-unit symbols centred on a 36-unit disk.
  const symbols=[
    // Star, crescent, lightning, ringed planet, mountains, flame.
    ['#ffe19a',path('M12 2.4 15 8.7 22 9.6 16.9 14.5 18.1 21.3 12 18 5.9 21.3 7.1 14.5 2 9.6 9 8.7Z')],
    ['#c5b5ff',path('M21 13.1A9.3 9.3 0 1 1 10.9 3a7.9 7.9 0 0 0 10.1 10.1Z')],
    ['#b2e8ff',path('M14.4 1.8 4 13.5h7.1l-1.6 8.7L20 10.1h-7.2Z')],
    ['#ffb5a0',circle(12,12,7.3)+path('M5.2 12.2C.2 16.2-.5 20.8 12.9 14.3 25.9 8 23.3 5.5 17 6.7')],
    ['#b6e4c6',path('M1.8 19 9 4.5 16.3 19ZM12.3 11.1l3.8-4.9 6.2 12.8h-6M6.2 10.4l2.7 1.8 2.9-1.9')],
    ['#ffb5cc',path('M10 2.3C16 5.8 14.5 9.8 17.4 10.5q1.2-.9 1.6-2.1C23.8 18 16 21.7 12 21.7S1.9 18 4.3 11.1C5.4 8.2 8.5 7.6 10 2.3ZM9.7 21C7.2 17.7 11 15.4 11.6 13.5q5.5 3.8 2.7 7.5')],
    // Headphones, cloud, anchor, heart, leaf, cube.
    ['#a1e2db',path('M3 16v-4a9 9 0 0 1 18 0v4M3 14q0-1.5 1.5-1.5H7V20H5.5Q3 20 3 17.5ZM21 14q0-1.5-1.5-1.5H17V20h1.5q2.5 0 2.5-2.5Z')],
    ['#cad4ff',path('M6.6 18.4a4.8 4.8 0 0 1-1.1-9.5 6.6 6.6 0 0 1 12.7 1.1 4.2 4.2 0 0 1-.2 8.4Z')],
    ['#ffc699',circle(12,4.8,2.4)+path('M12 7.3v14M8.2 10.9h7.6M3 14q1.8 6.3 9 7.3Q19.2 20.3 21 14M3 17.7V14h3m12 0h3v3.7')],
    ['#ffadc1',path('M12 20.8C9.9 18.8 2.3 14 2.3 9.3A5.3 5.3 0 0 1 12 6.2a5.3 5.3 0 0 1 9.7 3.1c0 4.7-7.6 9.5-9.7 11.5Z')],
    ['#c9e8a7',path('M5.2 17.5C1.3 4.6 13 7.2 20.3 3.1 21.8 17.1 15.8 22.8 5.2 17.5ZM3 21l11.5-10.3')],
    ['#d9b8fa',path('M12 2.1 21 7v10l-9 4.9L3 17V7ZM3 7l9 5 9-5M12 12v9.9')],
    // Camera, sailboat, gem, sun, music, cup.
    ['#ffe7b5',path('M5 7h2l2-3h6l2 3h2q3 0 3 3v6.8q0 3-3 3H5q-3 0-3-3V10q0-3 3-3Z')+circle(12,13,3.8)],
    ['#9fd9f8',path('M11 13V2.7L3.8 13ZM15 6v7h5ZM2 16.6h20l-4 4.3H6Z')],
    ['#f3b4eb',path('M6 4h12l4 6-10 11L2 10ZM2 10h20M12 4l-4 6 4 11 4-11Z')],
    ['#ffd68a',circle(12,12,5)+path('M12 1.5V4m0 16v2.5M1.5 12H4m16 0h2.5M4.6 4.6l1.8 1.8m11.2 11.2 1.8 1.8M4.6 19.4l1.8-1.8M17.6 6.4l1.8-1.8')],
    ['#a7e6cd',path('M9 17.6V5.8l11-2.6V15')+circle(6.2,17.6,2.8)+circle(17.2,15,2.8)],
    ['#f7bfa9',path('M3.3 8.5h13.9v6a5.8 5.8 0 0 1-5.8 5.8H9.1a5.8 5.8 0 0 1-5.8-5.8ZM17.2 10h1.2a3.3 3.3 0 0 1 0 6.6h-1.5M6 3v1.7M10.3 3v1.7M14.6 3v1.7')],
    // Umbrella, key, paper plane, crown, tulip, gift.
    ['#cbbcf5',path('M2.4 12.2a9.6 9.6 0 1 1 19.2 0Q19 10.6 16.8 12.2q-2.4-1.6-4.8 0-2.4-1.6-4.8 0-2.4-1.6-4.8 0ZM12 12.2v6.5a2.6 2.6 0 0 0 5.2 0')],
    ['#fae895',circle(8,8,5.2)+path('M11.8 11.8 21 21M15.3 15.3l3-3m.2 6.2 3-3')],
    ['#9fe0f0',path('M2 10 21.3 2.7 14 22l-3.1-8.9ZM10.9 13.1l7.7-7.7')],
    ['#efbbde',path('M2 6.6l5.2 4.8L12 3.5l4.8 7.9L22 6.6l-2.3 10H4.3ZM5.4 20.2h13.2')],
    ['#bde9b6',path('M5.5 4.3 9 6.7 12 2.5l3 4.2 3.5-2.4v4.4a6.5 6.5 0 0 1-13 0ZM12 15.3V22M12 22q-5-.2-7.5-4.2M12 22q5-.2 7.5-4.2')],
    ['#ffbeaf',path('M2.8 8h18.4v4H2.8ZM4.3 12v8.8h15.4V12M12 8v12.8M12 8C4.3 8 4.2 2.4 7.9 2.4Q11 2.4 12 8C19.7 8 19.8 2.4 16.1 2.4Q13 2.4 12 8Z')],
    // Compass, flag, bell, waves, hourglass, balloon.
    ['#abd3fd',circle(12,12,9.3)+path('M16.4 7.6 14 14l-6.4 2.4L10 10Z')],
    ['#ffb7bb',path('M5 21.4V4.2c5.8-4 9 3.5 15-.3v9.2c-6 3.8-9.2-3.7-15 .3')],
    ['#fdd99d',path('M4 17q2-2.6 2-6v-1a6 6 0 0 1 12 0v1q0 3.4 2 6ZM10.1 20.3a2.2 2.2 0 0 0 3.8 0M12 4V2.2')],
    ['#b6e4ed',path('M2 7q3.3-3.2 6.7 0t6.6 0t6.7 0M2 12q3.3-3.2 6.7 0t6.6 0t6.7 0M2 17q3.3-3.2 6.7 0t6.6 0t6.7 0')],
    ['#dcb9ef',path('M5 2.8h14M5 21.2h14M6 3v1.3q0 3.8 6 7.7-6 3.9-6 7.7V21M18 3v1.3q0 3.8-6 7.7 6 3.9 6 7.7V21M7 7h10')],
    ['#a7e3be',path('M12 16.9c-9-3.3-8-14.6 0-14.6s9 11.3 0 14.6ZM12 17c-2.6 2.7 2.6 3 .1 5.1M9 8q0-1.8 1.8-2.1')]
  ];
  function face(id){
    const index=Number.isInteger(id)&&id>=0?id%symbols.length:0;
    const [color,symbol]=symbols[index];
    return `<svg class="agent-face" aria-hidden="true" focusable="false" width="100%" height="100%" viewBox="0 0 36 36" xmlns="http://www.w3.org/2000/svg"><circle cx="18" cy="18" r="18" fill="${color}"/><g transform="translate(6 6)" fill="none" stroke="#1b2030" stroke-width="2.05" stroke-linecap="round" stroke-linejoin="round">${symbol}</g></svg>`;
  }
  return Object.freeze({face});
})();
