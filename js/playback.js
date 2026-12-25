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
      if(bytes.length<(motion.apng?33:motion.loopOffset+2)) throw Error('Incomplete sticker');
    } catch {
      if(playing.get(img)===active) stopSticker(img);
      return;
    }
  } else {
    const source=motion.png||motion.webp;
    bytes=Uint8Array.fromBase64?Uint8Array.fromBase64(source):Uint8Array.from(atob(source),ch=>ch.charCodeAt(0));
  }
  // Phone APNG files already encode three plays.
  if(!motion.apng) new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength).setUint16(motion.loopOffset,cycles,true);
  active.url=URL.createObjectURL(new Blob([bytes],{type:motion.apng?'image/png':'image/webp'}));
  img.onload=()=>{
    // A zero-loop WebP keeps moving until the dance clip ends.
    if(playing.get(img)!==active||cycles===0) return;
    active.timer=setTimeout(()=>stopSticker(img),motion.ms*cycles+100);
  };
  img.onerror=()=>stopSticker(img);
  img.src=active.url;
}
function decorateSlide(root){
  const n=index+1,keys=decorations[n],section=root.querySelector('section');
  if((n===17||n===18)&&section&&!section.dataset.decorated){
    section.dataset.decorated=n;
    const button=section.querySelector('.breakdown');
    button.insertAdjacentHTML('beforebegin','<div class="phoneRow">'+image(n===17?'rabbit-hello':'bear-hello','phoneArt')+'</div>');
    button.previousElementSibling.prepend(button);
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
    const line=copy.querySelector('.onebaby');
    line.insertAdjacentHTML('afterbegin',pictures[0]);
    line.insertAdjacentHTML('beforeend',pictures[1]);
  }else if(n===19){
    section.querySelector('.sleeping img').insertAdjacentHTML('afterend',pictures[0]);
  }else if(n>=26){
    copy.insertAdjacentHTML('afterend',row);
  }else if(n===14){
    const controls=document.createElement('div');
    controls.className='dictionaryControls';
    const tabs=copy.querySelector('.tabs');
    tabs.before(controls);
    controls.append(tabs);
    controls.insertAdjacentHTML('beforeend',row);
  }else if(n===11||n===16){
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
  [1,3,'year-tail'],[4,4,'quiz'],[5,6,'hush-02'],
  [7,9,'until-i-found-you'],[11,11,'dictionary'],[12,14,'jingle'],
  [15,15,'monster'],[16,18,'two-of-us'],[19,20,'sleep'],[21,21,'fooling'],
  [23,23,'geronimo'],[24,25,'kiss-tell'],[26,26,'gentiana'],[27,27,'lemonade'],[28,28,'jane-doe']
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
    if(index===whoPage||index===usagePage){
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
