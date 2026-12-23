/* One public agent per saved avatar ID. No part of the drawing depends on a role. */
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
      circle(20,37,2,b),
    // Bowler and wire-rimmed spectacles.
    (a,b)=>suit(a)+
      path('M17 25L47 20 48 36 40 44 31 50 22 47 20 40 14 38 18 34Z')+
      path('M7 22Q12 25 16 22C15 0 47 -1 48 22Q52 25 57 21 55 29 32 28 9 29 7 22Z')+
      path('M18 18Q27 16 46 19V22Q32 20 18 22ZM20 16Q21 10 29 9L25 12Z',a,.65)+
      circle(20,33,4,b)+circle(32,33,5.5,b)+path('M23 32H27V34H23ZM37 32L46 29 43 32 37 34Z',b)+
      path('M28 30L31 28 36 35 33 38Z','#fff')+
      path('M43 32L46 31 40 43 31 48 38 40ZM21 42L24 40 30 42 23 43Z',a,.58)+
      path('M23 50L32 54 41 50V60L32 56 23 60Z',a),
    // High silk hat and evening cravat.
    (a,b)=>coat+path('M15 27L48 25 46 39 36 51 27 51 17 42ZM11 41L32 48 53 41 47 52H17Z')+
      path('M16 8Q32 1 48 8L44 24Q52 24 57 22 56 29 32 29 8 29 7 22L20 24Z')+
      path('M19 9L28 7 23 11 24 19H22ZM21 20H43V24H21Z',a,.66)+
      path('M17 30L30 32 28 38H21ZM34 32L47 30 43 38H36Z',b)+
      path('M20 31L23 31 28 38H25ZM36 32H40L43 38H40Z','#fff')+
      path('M25 42L32 45 39 42 32 47ZM17 45L33 52 47 45 38 54 32 62 26 54Z',a,.74)+
      path('M26 50L32 53 38 50 34 56 32 62 30 56Z',b),
    // Baseball cap, radio and boom mic.
    (a,b)=>coat+path('M12 26L44 22 47 33 51 39 46 40 44 49 34 49 27 45 14 41Z')+
      path('M11 28C8 2 41 1 46 19L60 23 53 26 40 24Z')+circle(24,8,2.4)+
      path('M14 23L35 18 45 20 48 21 15 26ZM24 11L30 10 35 17 29 14Z',a,.52)+
      path('M27 29L47 27 45 35 36 37 30 36Z',b)+path('M31 29L36 28 40 36 36 37Z','#fff')+
      path('M10 31H18V38L27 46 42 43V46L26 49 14 40H10Z',a)+
      circle(17,34,8)+circle(17,34,5,a)+circle(17,34,2.5)+circle(41,44,3,b)+
      path('M12 43L25 50 42 54 32 59 20 54 28 54Z',a,.7),
    // Ribbed beanie with a high turned collar.
    (a,b)=>coat+path('M16 24H46L44 41 34 52 22 46 19 41 14 39 17 35Z')+
      path('M15 24Q12 9 28 5 45 2 49 24L52 26 50 31 12 27 12 23Z')+
      path('M15 22Q22 18 48 24L50 28Q24 23 14 26ZM21 18Q22 11 28 8L25 17ZM31 17L33 8 35 18Z',a,.55)+
      path('M16 29L21 30 19 35 16 34ZM23 30H40L35 37H27Z',b)+
      path('M25 30H29L33 37H29Z','#fff')+
      path('M11 39Q27 47 53 37L49 53 25 55 15 48Z')+
      path('M13 41L28 46 51 39 35 50 45 49 24 56 31 50 13 45Z',a,.73)+
      path('M12 24H20V29H12Z',b),
    // Flight helmet and aviator goggles.
    (a,b)=>coat+path('M11 40C7 -7 57 -7 53 40L49 48 38 44 32 50 26 44 15 48Z')+
      path('M15 27Q16 10 31 8L21 16 20 23ZM34 8Q46 10 49 27L43 23 42 16Z',a,.58)+
      path('M9 29H15L18 45H11ZM55 29H49L46 45H53ZM29 8H35L34 21H30Z',a,.86)+
      path('M14 27Q32 19 50 27L46 36 37 37 32 32 27 37 18 36Z',b)+
      path('M16 28L22 26 28 35 24 37ZM33 25L39 26 44 36H39Z','#fff')+
      path('M25 41L32 39 39 41 32 44ZM14 48L20 44 32 51 44 44 50 48 37 60 32 53 27 60Z',a,.76)+
      path('M18 28L30 26 32 29 34 26 46 28 34 28 32 31 30 28Z'),
    // Peaked cap with a metal pin.
    (a,b)=>suit(a)+path('M17 19H47L46 34 49 38 44 39 42 46 33 49 21 42 17 34Z')+
      path('M16 25L7 15 36 4 55 13 46 21 55 27 39 28Z')+
      path('M12 16L35 7 50 13 34 10ZM17 23L46 19V22L18 25ZM19 26L40 28 27 30Z',a,.66)+
      path('M33 14L37 10 42 13 38 18Z',b)+
      path('M25 30L39 31 35 37 28 36ZM41 31L47 30 46 36 43 36Z',b)+
      path('M29 30L33 31 36 36 33 37Z','#fff')+
      path('M17 30L22 29 23 41 18 36ZM31 42L40 41 42 43 35 44ZM14 52L24 47 21 52ZM44 47L50 51 45 51Z',a,.7),
    // Bucket hat and neck gaiter.
    (a,b)=>coat+path('M14 26H50L45 44 32 53 19 44Z')+
      path('M6 32L14 21 19 10Q32 5 45 10L50 21 58 32Q32 25 6 32Z')+
      path('M19 16L43 16 47 21 16 21ZM12 27Q32 21 52 27L31 25Z',a,.58)+
      circle(24,14,1.3,a)+circle(29,13,1.3,a)+
      path('M16 31H30L27 38H21ZM34 31H48L43 38H37Z',b)+
      path('M20 31H24L27 38H24ZM36 31H40L43 38H40Z','#fff')+
      path('M17 44L32 37 47 44 32 41ZM15 48L32 54 48 47 34 58 21 55Z',a,.8)+
      path('M11 31L13 30 20 54ZM53 31L51 30 44 54Z'),
    // Western brim and a folded bandanna.
    (a,b)=>coat+path('M18 22L46 21 47 35 50 38 46 40 44 45 36 50 23 43 18 37Z')+
      path('M4 20Q11 25 18 20L20 9Q22 5 30 10 41 3 43 9L48 21Q54 22 59 16 60 29 39 28L16 29Q6 29 4 20Z')+
      path('M19 19Q32 16 46 19L47 22Q31 20 17 23ZM26 12L33 14 41 9 35 16Z',a,.58)+
      path('M23 30L39 29 35 36 27 36ZM41 29H47V35L43 36Z',b)+
      path('M28 30H32L35 36H31Z','#fff')+
      path('M29 41Q38 36 46 42L37 41ZM16 42L32 50 51 43 31 61 24 50Z',a,.77)+
      path('M24 49L36 53 31 56Z'),
    // Wide tilted brim and a pearl earring.
    (a,b)=>coat+path('M17 23L45 13Q56 24 51 41L56 45Q45 50 39 46L34 52 21 45 17 39 13 38 17 34Z')+
      path('M16 27L15 18Q20 4 38 7L47 18Z')+
      path('M16 21L42 11 46 15 18 25Z',a,.58)+
      path('M3 32C3 23 56 5 58 16 60 22 2 36 3 32Z')+
      path('M16 32L20 32 17 36 15 35ZM22 32L41 25Q32 40 22 32Z',b)+
      path('M26 31L30 29 33 34 29 35Z','#fff')+
      path('M18 41L22 39 27 40 23 43ZM15 46L30 51 42 43 34 56 29 60Z',a,.8)+
      circle(43,34,2,b)+circle(43,40,3,b)+circle(23,16,3.8,a)+circle(25,15,2,b),
    // Snow hood and reflective ski mask.
    (a,b)=>coat+path('M9 44L10 24Q12 6 32 4 51 5 54 25L55 44 42 55 23 55Z')+
      path('M13 24L20 14 31 10 45 16 51 24 44 20 26 18 17 23ZM13 29L10 36 16 42 19 36ZM51 29L54 36 48 42 45 36Z',a,.6)+
      path('M12 26Q32 18 52 26L48 36Q44 41 37 37L32 33 27 37Q21 41 16 36Z',b)+
      path('M16 25L24 23 33 33 28 37ZM32 22L37 23 48 35 43 38Z','#fff')+
      path('M24 43L32 38 40 43 32 47ZM11 42L29 52 29 61 19 54 26 55ZM53 42L35 52 35 61 45 54 38 55Z',a,.8)+
      path('M28 42H36L32 44Z'),
    // High ponytail, angular glasses and a stand-up collar.
    (a,b)=>coat+
      path('M29 15Q19 1 11 14Q6 21 9 32Q10 41 5 43Q19 46 18 29Q17 16 24 22Z')+
      path('M11 33Q7 12 20 12Q11 14 11 33ZM20 16L25 12L27 14L21 19Z',a,.62)+
      path('M18 29Q18 8 36 10Q51 11 51 27L49 32L52 36L48 37L45 45L33 44L25 39ZM15 40L30 44L48 46L41 52L20 50Z')+
      path('M23 27Q25 23 37 19L48 23Q39 18 38 15Q26 20 23 27ZM15 40L37 49L26 52L35 59L20 51Z',a,.6)+
      path('M26 26L42 28Q40 35 33 34ZM44 28L52 26L49 33L46 33Z',b)+
      path('M30 27L34 27L39 33L35 34Z','#fff')+circle(24,36,2.4,b)+path('M39 39L47 38L44 41Z',a),
    // Mohawk and ear studs.
    (a,b)=>suit(a)+
      path('M19 25L14 17L21 18L18 9L25 13L27 3L32 10L37 3L39 11L48 8L44 17L52 16L45 27Z')+
      path('M18 27Q20 15 33 15Q49 15 48 32L52 38L46 39L43 47L34 48L19 39L14 31Z')+
      path('M17 30L23 22L37 21L26 24L21 37ZM28 16L29 10L32 15L37 10L35 16ZM30 38L39 41L45 40L41 44Z',a,.5)+
      path('M24 28L39 30L35 36L28 34ZM41 29L49 27L47 34L43 35Z',b)+
      path('M28 29L32 29L35 35L32 35Z','#fff')+circle(19,38,2,b)+circle(16,34,1.4,b),
    // Full beard and round wire frames.
    (a,b)=>suit(a)+
      path('M14 31Q12 10 29 9L44 5L42 10L50 12L48 30L50 27L49 43L40 53L32 58L21 51L14 41L12 27Z')+
      path('M17 23Q19 14 28 14L41 11L32 17L39 17ZM17 36L22 40L25 49ZM47 36L41 41L39 49Z',a,.54)+
      circle(23,29,6.6,b)+circle(41,29,6.6,b)+
      path('M29 28H35V30H29ZM25 43L32 39L39 43L32 42Z',b)+
      path('M19 25L22 23L27 33L24 35ZM37 25L40 23L45 33L42 35Z','#fff'),
    // Shaved head, mirrored lenses and a radio headset.
    (a,b)=>suit(a)+
      path('M15 31Q14 7 32 7Q50 7 49 31L45 41L36 48H28L20 41Z')+
      path('M9 29Q9 4 32 4Q55 4 55 29H52Q52 7 32 7Q12 7 12 29Z')+
      path('M7 25H15V40H10L7 36ZM49 25H57V36L54 40H49Z')+
      path('M19 23Q19 12 32 11Q23 14 19 23ZM47 31L51 32Q49 45 33 44L33 41Q44 41 47 31Z',a,.68)+
      path('M16 26H30L27 34H20ZM34 26H48L44 34H37Z',b)+circle(33,42,3,b)+
      path('M19 26H23L26 34H22ZM37 26H41L44 34H40Z','#fff'),
    // Tousled hair and a single magnifying lens.
    (a,b)=>coat+
      path('M14 27L5 26L14 18L9 16L23 13L20 7L32 11L40 4L40 12L53 8L49 18L58 17L51 27L47 41L34 49L18 43Z')+
      path('M10 40L30 47L54 39L49 51L29 58L15 51Z')+
      path('M18 21L24 17L21 16L35 16L39 12L37 19L27 23L30 19ZM13 44L32 49L44 46L26 54Z',a,.53)+
      path('M15 26L29 28L26 34L18 34Z',b)+
      circle(40,30,9,a)+circle(40,30,6.6)+circle(40,30,4.4,b)+circle(38,28,2,'#fff')+
      path('M18 27H22L25 34H21Z','#fff')+path('M33 40L29 37L25 40Z',a),
    // Short fringe and side braids.
    (a,b)=>suit(a)+
      path('M14 33Q9 8 32 7Q55 8 50 33L44 40L32 48L20 40Z')+
      circle(13,36,5)+circle(10,43,4)+circle(51,36,5)+circle(54,43,4)+
      path('M18 21L24 14L23 21L31 12L29 21L36 14L42 20L47 21L33 23Z',a,.55)+
      path('M13 25L30 27L26 34H19ZM34 27L51 25L45 34H38Z',b)+
      path('M17 26H21L25 34H21ZM37 27H41L45 34H41Z','#fff')+
      path('M27 39L32 38L37 39L32 42Z',a)+circle(12,40,1.8,b)+circle(52,40,1.8,b),
    // Blunt bob, straight bangs and a square visor.
    (a,b)=>coat+
      path('M8 44L12 20Q16 5 32 5Q49 5 52 20L56 44L42 46L29 52L19 46Z')+
      path('M14 22L18 15L21 12L17 23ZM23 10L31 8L28 22L27 14L22 21ZM43 13L49 22H46ZM13 43L17 30L20 42L24 36L32 47L41 36L44 42L47 32L51 43L44 45L32 52L19 45Z',a,.54)+
      path('M17 25H47L46 33H35L32 30L29 33H18Z',b)+
      path('M21 25H26L22 33H18ZM38 25H43L39 33H34Z','#fff')+
      path('M28 39L36 39L32 41ZM18 48L30 55L24 59ZM46 48L34 55L40 59Z',a),
    // Afro silhouette, large lenses and a bow tie.
    (a,b)=>coat+
      circle(32,23,20)+circle(18,19,11)+circle(46,19,11)+circle(15,29,11)+circle(49,29,11)+
      path('M13 30L22 14H42L51 30L42 44L32 49L22 44Z')+
      path('M10 26Q8 16 19 14Q14 18 10 26ZM18 21Q26 16 32 21Q38 16 46 21L32 19ZM17 34L23 38L32 45L41 38L47 34L42 44L32 49L22 44Z',a,.57)+
      path('M13 24L29 25Q30 36 22 36Q15 36 13 24ZM35 25L51 24Q49 36 42 36Q34 36 35 25Z',b)+
      path('M18 24H22L27 34L24 36ZM37 25H41L46 35L43 36Z','#fff')+
      path('M22 51L32 54L42 51V60L32 56L22 60Z',a),
    // Service android in a suit.
    (a,b)=>suit(a)+
      path('M16 12H48L52 17V37L41 46H23L12 37V17ZM7 23H13V34H7ZM51 23H57V34H51ZM31 6H33V14H31Z')+
      circle(32,6,3)+circle(32,6,1.4,b)+
      path('M16 17H48L42 20H19ZM16 34L24 38V43ZM48 34L40 38V43ZM27 37H37V40H27Z',a,.58)+
      path('M16 23H48V30L45 32H19L16 30Z',b)+
      path('M21 23H27L22 32H17ZM38 23H43L38 32H33Z','#fff')+
      path('M30 23H34V32H30Z'),
    // Mask and binocular night vision.
    (a,b)=>coat+
      path('M11 31Q9 6 32 6Q55 6 53 31L49 43L43 50L32 55L21 50L15 43Z')+
      path('M10 45L32 53L54 45L49 54L32 62L15 54Z')+
      path('M16 19L20 13L44 13L48 19L32 16ZM22 40L32 35L42 40L40 48L32 51L24 48Z',a,.54)+
      circle(20,29,12)+circle(44,29,12)+circle(20,29,8,b)+circle(44,29,8,b)+
      circle(20,29,4.5)+circle(44,29,4.5)+circle(18,27,2,'#fff')+circle(42,27,2,'#fff')+
      path('M26 41H29V46H26ZM31 40H33V47H31ZM35 41H38V46H35Z')
  ];
  function face(index){
    const i=Number.isInteger(index)&&index>=0&&index<portraits.length?index:0;
    const [a,b]=inks[(i+3*Math.floor(i/inks.length))%inks.length];
    const sky=circle(32,32,32,a)+path('M0 32A32 32 0 0 1 58 13.35L3.5 46.55A32 32 0 0 1 0 32Z',b,.52);
    return '<svg class="agent-face" aria-hidden="true" focusable="false" width="100%" height="100%" viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">'+sky+portraits[i](a,b)+'</svg>';
  }
  return Object.freeze({face});
})();
