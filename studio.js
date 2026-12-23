/* Studio ident. Six separately lit cuts form the obsidian ring. */
window.SpyStudio = (() => {
  'use strict';
  let dismiss = null;

  function prism() {
    // Each face has an independent bevel, dark body and light reflecting inside the cut.
    const faces = [
      ['fff7e2','d0bec0','635f73','252733','141722','474d60','131527','f8a18e'],
      ['b78990','45393f','26242c','0a0a11','1b1b26','21232d','060710','894943'],
      ['ffb299','b46150','672626','391b21','0c090f','25212a','2e171c','ff8061'],
      ['ffb29c','ff6d49','943831','37151b','11111b','ce5d49','ff9c76','ffe6c1'],
      ['9e8280','414253','17151e','0c0e18','0b0c14','292b36','585b71','adb4cd'],
      ['ffe8dc','a3abbf','5f687e','202332','262939','353744','11121b','909bb6']
    ];
    const gradients = faces.map(([a,b,c,d,e,f,g,h],i) =>
      `<linearGradient id="osw-a${i}" x2="95%" y2="60%"><stop stop-color="#${a}"/><stop offset=".52" stop-color="#${b}"/><stop offset="1" stop-color="#${c}"/></linearGradient>
       <linearGradient id="osw-b${i}" x1="30%" y1="0%" x2="60%" y2="100%"><stop stop-color="#${c}"/><stop offset=".68" stop-color="#${d}"/><stop offset="1" stop-color="#${e}"/></linearGradient>
       <linearGradient id="osw-c${i}" x1="0%" y1="75%" x2="100%" y2="30%"><stop stop-color="#${g}"/><stop offset=".65" stop-color="#${f}"/><stop offset="1" stop-color="#${h}"/></linearGradient>`
    ).join('');
    const cuts = faces.map(([edge,b,c,d,e,f,g,h],i) =>
      `<g transform="rotate(${i*60} 120 120)">
        <g class="osw-cut" style="--cut-delay:${[90,155,60,130,0,45][i]}ms">
          <path fill="url(#osw-b${i})" d="M120 12 213.53 66 159.84 97 120 74Z"/>
          <path fill="url(#osw-a${i})" d="M120 12 213.53 66 188 68 120 34Z"/>
          <path fill="#${e}" d="M120 34 188 68 135 81Z"/>
          <path fill="url(#osw-c${i})" d="M120 60 160 63 173 89.4 160 97 120 74Z"/>
          <path fill="#${f}" d="M120 34 160 63 120 60Z"/>
          <path fill="#${d}" d="M120 34 188 68 160 63Z" opacity=".8"/>
          <path fill="url(#osw-b${i})" d="M160 63 188 68 173 89.4Z"/>
          <path fill="#${c}" d="M188 68 213.53 66 173 89.4Z" opacity=".55"/>
          <path fill="none" stroke="#${h}" stroke-width=".5" opacity=".6" d="M120 60 160 63 188 68M120 74 159.84 97"/>
          <path fill="none" stroke="#${edge}" stroke-width="1" d="M120 12 213.53 66"/>
          <path fill="#${edge}" d="M120 12 155 32.2 120 14ZM120 34 185 66.5 120 35Z" opacity=".62"/>
        </g>
      </g>`
    ).join('');
    return `<svg class="osw-prism" viewBox="0 0 240 240" aria-hidden="true" focusable="false">
      <defs>${gradients}
        <linearGradient id="osw-gloss" x1="0" x2="100%"><stop stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".8"/><stop offset=".53" stop-color="#ffd9cc" stop-opacity=".6"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
        <clipPath id="osw-bevel"><path clip-rule="evenodd" d="M120 12 213.53 66V174L120 228 26.47 174V66ZM120 74 80.16 97V143L120 166 159.84 143V97Z"/></clipPath>
      </defs>
      ${cuts}
      <g clip-path="url(#osw-bevel)"><path class="osw-gloss" fill="url(#osw-gloss)" d="M-65 -20H20L-60 260H-145Z"/></g>
    </svg>`;
  }

  // A cut-letter wordmark remains sharp on high-density phones without a font request.
  const wordmark = `<svg viewBox="0 0 332 34" class="osw-name" fill="currentColor" fill-rule="evenodd" aria-hidden="true" focusable="false">
    <path d="M0 17C0 7 7 0 19 0S38 7 38 17 31 34 19 34 0 27 0 17ZM7.6 17C7.6 23.8 12.5 27.8 19 27.8S30.4 23.8 30.4 17 25.5 6.2 19 6.2 7.6 10.2 7.6 17Z"/>
    <path d="M51 1H72Q83 1 83 9 83 14 78 16 84 17 84 24 84 33 72 33H51ZM58 7V14H71Q76 14 76 10.5T71 7ZM58 20V27H72Q77 27 77 23.5T72 20Z"/>
    <path d="M95 28 99 23C105 28 121 30 121 24Q121 21 112 20C105 19 96 18 96 10Q96 0 112 0 121 0 128 5L124 10Q118 6 112 6 103 6 103 9 103 12 113 13 129 14 129 23 129 34 112 34 101 34 95 28Z"/>
    <path d="M142 1H149V33H142Z"/>
    <path d="M164 1H180C193 1 200 7 200 17S193 33 180 33H164ZM171 7V27H180Q192.5 27 192.5 17T180 7Z"/>
    <path d="M214 1H221V33H214Z"/>
    <path d="M233 33 250 1H259L276 33H268L254.5 7 241 33ZM246 28 249 22H260L263 28Z"/>
    <path d="M287 33V1H294L324 24V1H331V33H324L294 10V33Z"/>
  </svg>`;

  function play({manual = false} = {}) {
    if (dismiss) dismiss();
    const settings = typeof db === 'object' && db ? db : {};
    const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)');
    const still = settings.motion === false || (reduced && reduced.matches);
    if (!document.body || document.hidden || (still && !manual)) return false;
    const previous = document.activeElement;
    const stage = document.createElement('dialog');
    stage.id = 'osw-intro';
    stage.setAttribute('aria-label','Obsidian Software Works');
    stage.setAttribute('aria-modal','true');
    stage.setAttribute('role','dialog');
    if (still) stage.classList.add('osw-still');
    stage.innerHTML = `<div class="osw-aura" aria-hidden="true"></div>
      <div class="osw-branding" aria-hidden="true">
        <div class="osw-gem">${prism()}<span class="osw-glint"></span><span class="osw-glint osw-sun"></span></div>
        ${wordmark}<div class="osw-byline">Software Works</div>
      </div>
      <button class="osw-skip" type="button" autofocus>${still ? 'Закрыть' : 'Пропустить'}<span aria-hidden="true"></span></button>`;
    document.documentElement.classList.add('osw-presenting');
    document.body.appendChild(stage);
    const skip = stage.querySelector('button');
    let timer;
    function finish() {
      if (dismiss !== finish) return;
      dismiss = null;
      clearTimeout(timer);
      document.removeEventListener('keydown',key,true);
      document.removeEventListener('visibilitychange',visibility);
      window.removeEventListener('pagehide',finish);
      if (reduced && reduced.removeListener) reduced.removeListener(finish);
      if (stage.open && stage.close) stage.close();
      stage.remove();
      document.documentElement.classList.remove('osw-presenting');
      if (previous && previous.isConnected && previous !== document.body && previous.focus) {
        try { previous.focus({preventScroll:true}); } catch (_) { previous.focus(); }
      }
    }
    function key(event) {
      if (event.key === 'Tab' || event.key === 'Escape' || event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        event.stopPropagation();
        if (event.key === 'Tab') skip.focus();
        else finish();
      }
    }
    function visibility() { if (document.hidden) finish(); }
    dismiss = finish;
    stage.addEventListener('click',finish);
    stage.addEventListener('cancel',finish);
    stage.addEventListener('close',finish);
    document.addEventListener('keydown',key,true);
    document.addEventListener('visibilitychange',visibility);
    window.addEventListener('pagehide',finish);
    if (reduced && reduced.addListener) reduced.addListener(finish);
    timer = setTimeout(finish,2300);
    try { stage.showModal(); } catch (_) { stage.setAttribute('open',''); }
    if (document.activeElement !== skip) skip.focus();
    if (manual && settings.sound && typeof feedback === 'function') feedback('intro');
    return true;
  }
  return Object.freeze({play,stop(){if (dismiss) dismiss();}});
})();
