/* Original two-tone portraits. Each player chooses an avatar independently of their secret role. */
window.SpyAvatars=(()=>{
  'use strict';
  const ink='#110f1e';
  const inks=[
    ['#b095ff','#e1d5ff'], ['#ff9b76','#ffddbf'], ['#55dabb','#c3ffdc'],
    ['#6fb9ff','#cff2ff'], ['#fe86b1','#ffd7ea'], ['#ffc058','#ffefb5'],
    ['#95d4e5','#d7ffff'], ['#a8d968','#e6ffba'], ['#ff7970','#ffd2b8'], ['#d798ff','#f6d8ff']
  ];
  const path=(d,c=ink,o=1)=>'<path d="'+d+'" fill="'+c+'"'+(o===1?'':' opacity="'+o+'"')+'/>';
  const circle=(cx,cy,r,c=ink)=>'<circle cx="'+cx+'" cy="'+cy+'" r="'+r+'" fill="'+c+'"/>';
  // Bottom arc of the coat traces the avatar's circular edge.
  const coat=path('M10 55.24Q13 49 24 46L25 39H39L40 46Q51 49 54 55.24A32 32 0 0 1 10 55.24Z');
  const suit=c=>coat+path('M18 45L33 52 46 45 45 50 35 63H30L18 51Z',c,.76)+
    path('M17 44L24 42 33 63 17 52 21 51ZM47 44L40 42 33 63 47 52 43 51ZM28 48H38L33 55Z')+
    path('M31 53L33 51 35 53 34 56 36 63H30L32 56Z');
  const portraits=[
    // Fedora and raised lapels.
    (a,b)=>coat+
      path('M9 39L31 48 53 35 49 49 17 52ZM15 25L44 20 44 36 31 51 20 44 18 39 13 38 16 34Z')+
      path('M17 33L24 35 22 38 26 41 20 40 14 38Z',a,.4)+
      path('M23 51L53 35 47 42 29 51 41 50 25 61 33 52Z',a,.53)+
      path('M18 9L28 10 38 5 42 7 47 23 14 25Z')+
      path('M16 17L45 13 47 17 15 21Z',a,.56)+
      path('M4 28Q5 24 18 20L47 16Q57 15 60 18 54 24 6 29Z')+
      path('M16 28L22 28 20 33 17 33ZM24 28L39 26 34 33 28 34Z',b)+
      path('M26 28L30 27 33 33 30 33Z','#fff')+
      path('M12 41L20 45 23 51Z',a,.65),
    // A flared bob and upswept cat-eye lenses.
    (a,b)=>coat+
      path('M31 6Q50 5 51 25 52 37 58 41 51 50 39 49L30 51Q18 53 6 43 11 41 11 30 10 8 31 6Z')+
      path('M16 32L19 24 26 19Q28 24 46 27L44 37Q39 49 31 50L23 43Z',a,.48)+
      path('M14 30L23 29Q39 22 40 20L47 26 44 39 35 45 32 49 24 42 21 35Z')+
      path('M18 27Q27 23 28 16 37 23 47 24 34 24 29 21 25 26 18 27ZM15 24Q17 12 30 10 20 14 15 24Z',a,.62)+
      path('M15 26L30 29Q29 36 23 36 20 36 15 26ZM33 29L49 25Q44 36 39 36 34 36 33 29Z',b)+
      path('M19 27L23 28 26 35 23 35ZM36 29L40 28 43 34 40 35Z','#fff')+
      path('M28 40L33 39 36 40 32 42ZM21 45L32 51 43 45 32 56Z',a)+
      path('M40 43L45 48 37 57 42 50 32 56 22 49 25 56 17 48 21 42 32 53Z',a,.5)+
      path('M17 37L19 40 17 44 15 40ZM47 36L49 39 47 43 45 39Z',b),
    // Hood and mirrored visor.
    (a,b)=>coat+
      path('M7 43L13 22Q18 6 32 5 47 6 52 25L57 43 47 54H17Z')+
      path('M10 44L17 23Q21 13 32 9 44 12 49 26L52 39Q45 21 32 20 20 22 14 39L24 48Z',a,.35)+
      path('M32 9L22 16 18 25 32 17 45 23 40 17 46 21Z',a,.4)+
      path('M14 27L50 27 46 36 36 36 32 33 27 36 18 36Z',b)+
      path('M19 27H30L23 36H18L17 33ZM35 27H40L35 33 32 32Z','#fff')+
      path('M20 40L32 36 44 40 32 39ZM11 46L28 54 22 49 33 53 50 44 43 54 28 60Z',a,.7)+
      path('M15 47L33 55 48 47 37 57 41 55 40 63 28 63 27 55Z'),
    // Slicked-back undercut and radio earpiece.
    (a,b)=>suit(a)+
      path('M16 40L12 24 8 19 14 19 11 10 21 13 26 5 37 10 41 5Q54 11 50 25L46 31 49 36 45 38 43 46 34 47 23 43Z')+
      path('M16 15L33 18 23 13 40 16 35 11 47 15 40 21H26L22 33Z',a,.55)+
      path('M24 24L33 22 47 24 45 29 36 27 29 26Z',a,.25)+
      path('M24 27L39 29 35 35 28 34ZM41 29L48 29 46 34 43 34Z',b)+
      path('M27 27L31 28 34 35 31 34Z','#fff')+
      path('M41 34L43 38 46 39 40 40 34 37ZM14 38L17 29 22 29 22 42 17 42Z',a,.64)+
      path('M20 36L24 42 33 42 33 44H23L18 38Z',b)+circle(18,34,5)+circle(18,34,2,b)+circle(33,43,2,b),
    // Beret, side fringe and scarf.
    (a,b)=>coat+
      path('M17 25L44 14Q52 21 51 30L48 39 52 41Q45 50 39 47L35 53 24 48 19 43 18 39 14 37 17 34Z')+
      path('M10 26Q3 21 16 15L30 9 28 6 31 5 34 8Q53 5 55 18L52 22 17 28Z')+
      path('M12 24Q22 21 46 20L40 22 21 26ZM33 24L44 21 39 30Z',a,.62)+
      path('M18 29L22 30 20 35 17 34ZM24 30L38 27 31 35 26 35Z',b)+
      path('M26 30L29 29 32 34 30 35Z','#fff')+
      path('M19 41L22 39 26 40 22 42ZM12 45L21 48 31 46 39 42Q37 52 24 54Z',a)+
      path('M13 44Q31 54 41 41L43 47 30 55 34 60 25 57 20 60 22 54 10 48Z',a,.45)+
      circle(41,32,1.8,b)+path('M41 35L44 40 40 43Z',b),
    // Handlebar moustache and pince-nez.
    (a,b)=>suit(a)+
      path('M15 37Q8 38 11 28L8 21Q12 23 16 19 19 6 32 6 46 6 49 19L55 21 52 29Q56 38 49 37L43 47 32 52 21 47Z')+
      path('M21 18Q24 9 36 10L45 18Q34 14 21 18ZM14 28L21 35 24 46 17 38ZM50 28L43 35 40 46 47 38Z',a,.55)+
      path('M14 22L29 24 29 27ZM50 22L35 24 35 27Z',a)+
      circle(24,31,5.5,b)+circle(40,31,5.5,b)+
      path('M20 28L22 26 27 34 25 36ZM36 28L38 26 43 34 41 36Z','#fff')+
      path('M29 30H35V32H29ZM32 40Q29 36 25 40L16 44 14 41Q16 51 32 43 48 51 50 41L48 44 39 40Q35 36 32 40Z',b)+
      path('M24 50L32 54 40 50V59L32 56 24 59Z',a),
    // Topknot and headphones.
    (a,b)=>coat+circle(36,12,10)+
      path('M15 30Q15 11 32 13 49 12 49 34L43 46 34 50 25 47Z')+
      path('M30 10L38 6 33 12ZM20 25L33 18 43 24 34 23 25 28Z',a,.55)+
      path('M11 33Q11 13 31 12 53 10 53 33L50 35Q50 14 32 16 15 16 15 34Z')+
      path('M8 32L12 28H18L20 43 16 46 9 42ZM56 32L52 28H46L44 43 48 46 55 42Z')+
      path('M11 32L14 30 16 43 13 42ZM53 32L50 30 48 43 51 42Z',a,.7)+
      path('M18 28L31 31 29 37 22 37ZM33 31L46 28 42 37 35 37Z',b)+
      path('M22 30L25 30 28 37 26 37ZM35 31L39 30 41 37 38 37Z','#fff')+
      path('M29 42L36 42 32 44ZM19 48L30 53 24 59 16 51ZM45 48L34 53 40 59 48 51Z',a,.8),
    // Flat cap with sideburns.
    (a,b)=>coat+
      path('M14 24L40 19 44 30 49 37 44 38 43 43 40 48 32 47 21 41 16 39Z')+
      path('M11 28Q5 13 25 8L36 9 47 17 58 26 39 27Z')+
      path('M16 20L22 12 32 10 23 15ZM27 20L34 12 44 20 36 16ZM11 22L45 22 52 25 33 24 29 32 26 26 14 25Z',a,.62)+
      path('M28 29L39 29 36 36 31 36ZM41 29L46 29 45 34 42 35Z',b)+
      path('M30 29H33L36 36 33 36Z','#fff')+
      path('M15 30L21 29 20 38 17 36ZM42 36L46 37 43 38 42 41 37 41ZM24 36L30 40 32 45 26 43Z',a,.46)+
      path('M10 41L17 39 45 52 50 47 49 52 30 59 14 51Z')+
      path('M13 41L39 52 36 56 18 50 27 50Z',a,.72),
    // Curly hair and square sunglasses.
    (a,b)=>suit(a)+circle(19,19,10)+circle(29,14,10)+circle(40,16,10)+circle(48,22,8)+circle(15,28,8)+circle(48,30,7)+
      path('M15 25L47 20 46 39 40 46 31 50 21 46 15 36Z')+
      path('M11 21Q12 12 21 12L19 16ZM24 13Q30 4 38 14L30 11ZM44 15Q52 16 52 23L46 20ZM16 36L23 38 22 43Z',a,.48)+
      path('M12 27L27 28 26 36 16 35ZM31 28L47 26 44 35 33 36ZM24 40L36 40Q31 46 24 40Z',b)+
      path('M17 28H20L24 35H20ZM39 27H43L37 35H34Z','#fff')+
      path('M16 26L26 25 29 27 35 24 43 24 34 26 30 32 28 32 26 27Z',a,.48),
    // Courier with a baseball cap and a ponytail.
    (a,b)=>coat+
      path('M14 21Q13 7 28 6L37 7Q48 10 49 25L52 37 48 39Q49 51 40 49L29 45 24 42 17 36Z')+
      path('M19 24L14 22Q7 24 8 35 8 42 4 44 14 51 18 35L22 32ZM27 22L42 18 60 25 56 27 41 26Z')+
      path('M16 22L29 20 32 14 31 9 36 13 35 19 48 19 51 21 37 21 25 26ZM17 26L12 26 10 39Z',a,.55)+
      path('M23 27L41 29 37 35 29 34ZM43 29L50 29 49 33 45 35Z',b)+
      path('M30 28L34 28 37 35 34 34Z','#fff')+
      path('M22 32L40 39 48 37 35 42 25 37ZM18 45L29 48 39 53 44 51 41 56 29 53 19 51Z',a,.7)+
      circle(20,37,2,b)
  ];
  function face(index){
    const i=Math.max(0,Number(index)|0);
    const [a,b]=inks[(i+3*Math.floor(i/portraits.length))%inks.length];
    const sky=circle(32,32,32,a)+path('M0 32A32 32 0 0 1 58 13.35L3.5 46.55A32 32 0 0 1 0 32Z',b,.52);
    return '<svg class="agent-face" aria-hidden="true" focusable="false" width="100%" height="100%" viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">'+sky+portraits[i%portraits.length](a,b)+'</svg>';
  }
  return Object.freeze({face});
})();
