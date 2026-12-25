// Each instance gets a fresh WebP timeline, even if the same design is visible twice.
const playing=new Map();
const openingCycles=3;
function stopSticker(img) {
  const active=playing.get(img);
  if(!active) return;
  playing.delete(img);
  clearTimeout(active.timer);
  img.onload=img.onerror=null;
  img.src=assets[img.dataset.motion].src;
  if(active.url) URL.revokeObjectURL(active.url);
}
function stopIn(root) {
  for(const img of playing.keys()) if(root.contains(img)) stopSticker(img);
}
async function playSticker(img,cycles=openingCycles) {
  if(!img) return;
  stopSticker(img);
  const motion=assets[img.dataset.motion].motion;
  const active={cycles};
  playing.set(img,active);
  let bytes;
  if(motion.path){
    try {
      const response=await fetch(motion.path,{cache:'force-cache'});
      if(!response.ok) throw Error('Sticker unavailable');
      bytes=new Uint8Array(await response.arrayBuffer());
      if(playing.get(img)!==active) return;
      if(bytes.length<motion.loopOffset+2) throw Error('Incomplete sticker');
    } catch {
      if(playing.get(img)===active) stopSticker(img);
      return;
    }
  } else {
    bytes=Uint8Array.fromBase64?Uint8Array.fromBase64(motion.webp):Uint8Array.from(atob(motion.webp),ch=>ch.charCodeAt(0));
  }
  new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength).setUint16(motion.loopOffset,cycles,true);
  active.url=URL.createObjectURL(new Blob([bytes],{type:'image/webp'}));
  img.onload=()=>{
    // A zero-loop WebP keeps moving until the dance clip ends.
    if(playing.get(img)!==active||cycles===0) return;
    active.timer=setTimeout(()=>stopSticker(img),motion.ms*cycles+100);
  };
  img.onerror=()=>stopSticker(img);
  img.src=active.url;
}
// The two phone stickers use the same 1280-unit canvas as the supplied artwork.
function phoneSticker(rabbit){
  const fur=rabbit?'#fff':'#ffe6ca',rose=rabbit?'#ffc5ce':'#ffb896';
  const face=rabbit?
    'M413 478 C366 259 554 309 550 413 L550 458 L552 407 C556 292 732 308 691 491 C863 574 868 782 719 839 C630 879 428 871 365 840 C213 765 246 564 413 478Z':
    'M450 460 C477 438 505 419 537 408 Q652 369 777 410 Q827 426 859 456 C967 578 1002 781 810 820 Q637 867 474 815 C299 778 332 567 450 460Z';
  const body=rabbit?
    'M419 806 C355 869 270 1057 443 1093 Q480 1105 533 1091 Q630 1114 685 1078 C744 1054 741 933 682 817Z':
    'M505 776 C438 878 371 1057 555 1080 Q663 1097 723 1080 C850 1065 905 897 796 777Z';
  const feet=rabbit?
    'M446 882 C493 864 563 1026 551 1062 C539 1131 330 1094 346 990 M603 910 C613 983 651 1051 697 1074 C753 1065 766 958 704 889':
    'M542 906 Q569 956 533 1013 Q488 1097 654 1087 C693 1069 677 930 638 921 M810 902 C703 947 636 1079 704 1084 C823 1096 887 994 850 903';
  const hand=rabbit?
    'M426 868 C472 809 567 874 520 932 C476 981 280 1010 320 908 Q328 858 383 841 Q403 837 426 868Z':
    'M491 792 C429 756 408 889 475 921 C538 963 600 891 519 816Z';
  return `<svg class="phoneArt" viewBox="0 0 1280 1280" role="button" tabindex="0" aria-label="Replay ${rabbit?'rabbit':'bear'} on the phone">
    <g fill="${fur}" stroke="#151015" stroke-width="16" stroke-linecap="round" stroke-linejoin="round">
      <path fill="none" d="${rabbit?'M560 900 Q572 1110 860 1110 H1272':'M560 917 Q541 1087 249 1087 H8'}"/>
      <path d="${body}"/><path d="${feet}"/>
      ${rabbit?'':'<circle cx="463" cy="439" r="60"/><circle cx="846" cy="436" r="58"/>'}
      <path d="${face}"/>
      <g stroke="none" fill="${rose}"><circle cx="${rabbit?413:457}" cy="${rabbit?748:704}" r="66"/><circle cx="${rabbit?711:790}" cy="${rabbit?745:704}" r="66"/></g>
      <g fill="#100e10" stroke="none"><circle cx="${rabbit?490:551}" cy="${rabbit?657:609}" r="16"/><circle cx="${rabbit?639:713}" cy="${rabbit?655:613}" r="16"/></g>
      <path fill="#ffa3ab" stroke-width="11" d="${rabbit?'M537 704 Q558 674 585 702 L579 727 H546Z':'M596 645 Q613 654 630 632 Q644 651 674 647 Q663 696 620 683 Q599 678 596 645Z'}"/>
      <g class="receiver">
        <path fill="white" d="${rabbit?'M510 864 C494 782 459 719 575 729 C676 733 629 818 624 876 Q638 943 559 936 Q498 939 510 864Z':'M524 838 L561 740 C590 648 738 700 685 794 L631 893 C601 945 494 905 524 838Z'}"/>
        <path fill="white" d="${rabbit?'M508 897 C521 849 623 857 625 899 C617 949 498 948 508 897Z':'M521 837 C543 772 663 830 631 892 C602 947 502 898 521 837Z'}"/>
        <path d="${hand}"/>
        <path d="${rabbit?'M703 839 C617 766 578 866 642 926 Q677 961 725 1015 Q766 926 703 839Z':'M776 823 Q705 767 661 829 C627 894 756 962 832 871 Q857 789 776 823Z'}"/>
      </g>
    </g></svg>`;
}
function ringPhone(svg){
  const receiver=svg.querySelector('.receiver');
  receiver.getAnimations().forEach(a=>a.cancel());
  receiver.animate([{transform:'none'},{transform:'translateY(-28px) rotate(-5deg)'},{transform:'rotate(4deg)'},{transform:'none'}],{duration:880,iterations:3,easing:'ease-in-out'});
}
function decorateSlide(root){
  const n=index+1,keys=decorations[n],section=root.querySelector('section');
  if((n===17||n===18)&&section&&!section.dataset.decorated){
    section.dataset.decorated=n;
    const button=section.querySelector('.breakdown');
    button.insertAdjacentHTML('beforebegin','<div class="phoneRow">'+phoneSticker(n===17)+'</div>');
    button.previousElementSibling.prepend(button);
    const svg=section.querySelector('.phoneArt');
    svg.onclick=()=>ringPhone(svg);
    svg.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();ringPhone(svg)}};
    ringPhone(svg);
    return;
  }
  if(!keys||!section||section.dataset.decorated) return;
  section.dataset.decorated=n;
  const copy=section.querySelector('.copy');
  const pictures=keys.map(key=>image(key,'accentSticker cutout'));
  const row='<div class="stickerPair">'+pictures.join('')+'</div>';
  if(n===7){
    section.querySelectorAll('.ranks h2').forEach((heading,i)=>heading.insertAdjacentHTML('beforeend',pictures[i]));
  }else if(n===8||n===9){
    const art=section.querySelector('.sushi,.podium');
    art.insertAdjacentHTML('beforeend',row);
  }else if(n===12||n===13){
    const hero=copy.querySelector('.namehero');
    hero.querySelector('img').remove();
    hero.insertAdjacentHTML('afterbegin',pictures[0]);
    hero.insertAdjacentHTML('beforeend',pictures[1]);
  }else if(n===15){
    copy.querySelector('.onebaby').insertAdjacentHTML('beforeend',pictures[0]);
  }else if(n===19){
    section.querySelector('.sleeping img').insertAdjacentHTML('afterend',pictures[0]);
  }else if(n>=26||n===11||n===14||n===16){
    const title=copy.querySelector('h1');
    const group=document.createElement('div');
    group.className='accentHeading';
    title.before(group);
    group.append(title);
    group.insertAdjacentHTML('beforeend',row);
  }else{
    copy.insertAdjacentHTML('beforeend',row);
  }
}
function preparePlayback(root) {
  if(root===$('stage')) decorateSlide(root);
  const replayAll=()=>{
    for(const sticker of root.querySelectorAll('img[data-motion]')){
      if(!sticker.closest('.dancefloor,.morning')) playSticker(sticker);
    }
  };
  for(const img of root.querySelectorAll('img[data-motion]')) {
    if(img.closest('.dancefloor,.morning')) continue;
    const button=img.closest('button');
    if(!button) {
      img.tabIndex=0;
      img.setAttribute('role','button');
      img.setAttribute('aria-label',img.title);
      img.onkeydown=e=>{
        if(e.key==='Enter'||e.key===' ') {e.preventDefault();if(!e.repeat) replayAll()}
      };
      img.onclick=replayAll;
    } else if(button.hasAttribute('data-pick')&&button.disabled) {
      // After a guess the cards become replay controls, never a second guess.
      button.disabled=false;
      button.classList.add('answered');
      button.onclick=replayAll;
    }
    playSticker(img,openingCycles);
  }
  const floor=root.querySelector('.dancefloor,.morning');
  if(floor) prepareMusic(floor);
  if(root===$('stage')) syncSoundtrack();
}
function stickerDetail(key,caption) {
  const canPlay=assets[key].motion;
  dialog(assets[key].label,`<div class="stickerDetail">${image(key)}<strong>${caption}</strong><p>${key}</p>
    ${canPlay?'<button class="pill" id="encore">↻ Replay</button>':'<small>Still preview only</small>'}</div>`);
  if(canPlay) {
    const img=$('content').querySelector('[data-motion]');
    $('encore').onclick=()=>playSticker(img);
  }
}
$('modal').addEventListener('close',()=>stopIn($('content')));
// One-based slide positions. The character-controlled clips run separately.
const trackGroups=[
  [1,3,'year-tail'],[4,4,'quiz'],[5,5,'hush-02'],[6,6,'quiz'],
  [7,9,'until-i-found-you'],[11,11,'dictionary'],[12,14,'jingle'],
  [15,15,'monster'],[16,18,'two-of-us'],[19,20,'sleep'],[21,21,'fooling'],
  [23,24,'kiss-tell'],[25,25,'geronimo'],[26,26,'gentiana'],[27,27,'lemonade'],[28,28,'jane-doe']
];
const trackGroup=n=>Number.isInteger(n)&&trackGroups.find(([first,last])=>first<=n+1&&n+1<=last);
function leaveStage(destination) {
  if(!trackGroup(destination)||trackGroup(index)!==trackGroup(destination)){
    cancelMusicRetry();
    stopSoundtrack();
  }
  stopIn($('stage'));
  const audio=$('song');
  if(audio) audio.pause();
  characterPlay=null;
}
window.addEventListener('pagehide',()=>{
  leaveStage();
  stopIn($('content'));
});
window.addEventListener('pageshow',e=>{
  if(e.persisted) preparePlayback($('stage'));
});
const danceTrack='music/neon-intro.wav';
const morningTrack='music/morning.wav';
let cancelMusicRetry=()=>{};
function retryOnInteraction(play){
  cancelMusicRetry();
  const retry=e=>{
    if(!e.isTrusted||e.target.closest('button,[role="button"]')) return;
    cancelMusicRetry();
    play();
  };
  document.addEventListener('click',retry);
  cancelMusicRetry=()=>document.removeEventListener('click',retry);
}
// This player survives stage replacement and quiz redraws.
const tracks={
  "year-tail": "music/year-tail.mp3",
  "quiz": "music/quiz.mp3",
  "gong": "music/gong.mp3",
  "hush-02": "music/hush-02.mp3",
  "until-i-found-you": "music/until-i-found-you.mp3",
  "dictionary": "music/dictionary.mp3",
  "jingle": "music/jingle.mp3",
  "monster": "music/monster.mp3",
  "two-of-us": "music/two-of-us.mp3",
  "sleep": "music/sleep.mp3",
  "fooling": "music/fooling.mp3",
  "kiss-tell": "music/kiss-tell.mp3",
  "geronimo": "music/geronimo.mp3",
  "gentiana": "music/gentiana.mp3",
  "lemonade": "music/lemonade.mp3",
  "jane-doe": "music/jane-doe.mp3"
};
const soundtrack=new Audio();
let trackName='';
let introVisited=false;
const levels=new Map([[7,75]]);
let characterPlay=null;
const levelKey=()=>trackGroup(index)?.[0]??index+1;
const activePlayer=()=>$('song')||soundtrack;
function updateMusicControls(){
  const audio=activePlayer(),toggle=$('musicToggle');
  const label=audio.paused?'Play music':'Pause music';
  toggle.title=label;
  toggle.setAttribute('aria-label',label);
  toggle.innerHTML=audio.paused?'<svg viewBox="0 0 24 24"><path d="M6 3L21 12 6 21Z"/></svg>':'<svg viewBox="0 0 24 24"><path d="M5 4h5v16H5zm9 0h5v16h-5z"/></svg>';
}
function syncLevel(){
  const value=levels.get(levelKey())??100;
  activePlayer().volume=value/100;
  $('volume').value=value;
  $('volume').title='Volume '+value+'%';
  $('volume').setAttribute('aria-valuetext',value+'%');
}
$('volume').oninput=e=>{
  levels.set(levelKey(),Number(e.target.value));
  syncLevel();
  if($('song')?.muted&&activePlayer().volume>0) $('mute').click();
};
function playCurrent(restart){
  cancelMusicRetry();
  if(characterPlay) return characterPlay(restart);
  if(!trackName) return startTrack(trackGroup(index)[2]);
  if(restart) soundtrack.currentTime=0;
  soundtrack.play().catch(updateMusicControls);
}
$('musicToggle').onclick=()=>activePlayer().paused?playCurrent(false):activePlayer().pause();
$('musicReplay').onclick=()=>playCurrent(true);
soundtrack.onplaying=soundtrack.onpause=soundtrack.onended=updateMusicControls;
function stopSoundtrack(){
  if(!trackName) return;
  cancelMusicRetry();
  soundtrack.pause();
  trackName='';
}
function startTrack(name){
  stopSoundtrack();
  trackName=name;
  soundtrack.loop=name==='quiz';
  soundtrack.src=tracks[name];
  syncLevel();
  const play=()=>soundtrack.play().catch(error=>{
    if(error.name==='NotAllowedError'&&trackName===name&&name!=='gong') retryOnInteraction(play);
    updateMusicControls();
  });
  play();
}
function playGong(){startTrack('gong')}
function syncSoundtrack(){
  const group=trackGroup(index);
  let available=!!$('song')||!!group;
  if(group){
    const name=group[2];
    if(name==='quiz'){
      const i=index===whoPage?3:usageMode;
      const session=sessions[i];
      available=!session.finished&&session.turn<games[i].length;
      if(!available) stopSoundtrack();
      else if(trackName!==name) startTrack(name);
    } else if(name==='year-tail'){
      if(!introVisited) startTrack(name);
      introVisited=true;
    } else if(trackName!==name) startTrack(name);
  }
  $('musicControls').hidden=!available;
  if(available){
    syncLevel();
    updateMusicControls();
  }
}
let musicMuted=false;
function prepareMusic(floor) {
  const audio=$('song'),note=$('musicNote'),toggle=$('mute');
  const morning=floor.classList.contains('morning');
  const dancers=floor.querySelectorAll('img[data-motion]');
  let round=0;
  const setMute=()=>{
    audio.muted=musicMuted;
    toggle.textContent=musicMuted?'Unmute':'Mute';
    toggle.setAttribute('aria-label',musicMuted?'Unmute music':'Mute music');
  };
  // The embedded clip is exactly 20 seconds. Both WebPs share its endpoint,
  // regardless of their different frame rates and cycle lengths.
  const finish=()=>{
    ++round;
    audio.pause();
    stopIn(floor);
    note.textContent='Tap the bear or rabbit to replay.';
  };
  const start=async(restart=true)=>{
    cancelMusicRetry();
    const id=++round;
    stopIn(floor);
    if(restart||audio.ended) audio.currentTime=0;
    note.textContent=morning?'Tap either character to replay.':'Tap either dancer for another 20 seconds.';
    try {
      await audio.play();
      if(id!==round||!floor.isConnected||audio.paused) return;
      for(const img of dancers) playSticker(img,0);
    } catch(error) {
      if(id!==round||!floor.isConnected||error.name==='AbortError') return;
      if(morning&&error.name==='NotAllowedError') retryOnInteraction(start);
      note.textContent=error.name==='NotAllowedError'?'Tap the bear or rabbit to start.':'This browser couldn’t play the song.';
    }
  };
  toggle.onclick=()=>{
    musicMuted=!musicMuted;
    setMute();
  };
  setMute();
  characterPlay=start;
  audio.onplaying=updateMusicControls;
  audio.onpause=()=>{
    if(audio.paused) stopIn(floor);
    updateMusicControls();
  };
  syncLevel();
  audio.onended=()=>{if(audio.ended) finish()};
  if(!audio.src) audio.src=morning?morningTrack:danceTrack;
  for(const img of dancers) {
    img.tabIndex=0;
    img.title=morning?'Replay Good Morning':'Replay both dancers for 20 seconds';
    img.setAttribute('role','button');
    img.setAttribute('aria-label',img.alt+' · '+img.title);
    img.onclick=()=>start();
    img.onkeydown=e=>{
      if(e.key==='Enter'||e.key===' ') {e.preventDefault();if(!e.repeat) start()}
    };
  }
  start();
}
function registerDance() {
  slide('둠칫 둠칫 • Dance-off',2,()=>{
    const gap=Math.abs(caleb.dances-yejin.dances);
    return split(label('Dance-off / Adorable Couple')+
      `<h1>둠칫 둠칫!</h1><h2>${gap?win(caleb.dances,yejin.dances)+' danced more!':'A perfect tie!'}</h2>
      <p>${fmt(both.dances)} dances in one chatroom. ${gap?'That’s '+fmt(gap)+' more '+(caleb.dances>yejin.dances?'bear':'rabbit')+' dances.':''}</p>
      <audio id="song" hidden preload="auto"></audio>
      <button id="mute" type="button">Mute</button>`,
      `<div class="dancefloor">${star('s1')}${star('s3')}
      ${[caleb,yejin].map((g,i)=>`<div class="dancer"><div class="vinyl">${image(i?'4442707-004':'4442708-004','cutout')}</div>${leader(fmt(g.dances),g.name)}</div>`).join('')}</div>
      <small id="musicNote" aria-live="polite"></small>`,'dances');
  });
}
