// The countdown lives inside each person's existing story slide.
let favoriteStep=0;
const completedFavorites=new Set();
const summaryStep=6;
const isFavorites=n=>n===topStart||n===topStart+1;
const ranking=g=>g.top.concat(g.rest);
const place=(g,i)=>{
  const list=ranking(g);
  return list.findIndex(([,count])=>count===list[i][1])+1;
};
function toggleRest(button,g){
  const list=$('moreStickers'),stage=$('stage');
  const open=list.hidden;
  if(open&&!list.childElementCount){
    const rows=ranking(g);
    list.innerHTML=g.rest.map(([key,count],j)=>{
      const i=j+g.top.length,rank=place(g,i);
      const tied=rank<i+1||rows[i+1]?.[1]===count;
      const {src,label}=assets[key];
      return `<button data-sticker="${key}">
        <b class="restRank">${tied?'T':'#'}${rank}</b>
        <img src="${src}" loading="lazy" alt="">
        <span>${label}<small>${key}</small></span><b>${fmt(count)}×</b>
      </button>`;
    }).join('');
  }
  list.hidden=!open;
  button.setAttribute('aria-expanded',String(open));
  button.textContent=open?'Hide the rest ▴':'See the rest ▾';
  list.scrollTop=0;
  stage.scrollTop=open?stage.scrollHeight:0;
}
const crown=`<svg class="goldCrown" viewBox="0 0 120 76" aria-hidden="true"><path fill="#ffe044" stroke="currentColor" stroke-width="5" stroke-linejoin="round" d="M16 66 6 11 39 34 60 4 81 34 114 11 104 66Z"/><path d="M17 55H103" stroke="currentColor" stroke-width="5"/><path fill="currentColor" d="M60 24 68 36 60 48 52 36Z"/></svg>`;
const stageNames={
  '4442708-002':'뽀뽀 한 번 더!',
  '4447032-019':'찡찡 타임',
  '4447033-019':'찡찡 타임',
  '4447033-016':'지쳐따…',
  '4442708-004':'둠칫 둠칫!',
  '4447032-001':'쪽! 보고 싶어',
  '4447032-003':'꼬옥 안아줘!',
  '4448598-011':'하트가 뿅!',
  '4447033-018':'눈물이 뚝뚝',
  '4447033-001':'쪽! 사랑해',
  '4442707-004':'둠칫 둠칫!',
  '4447033-021':'으하하핫!'
};
function favoriteColor(n,base) {
  if(!isFavorites(n)||!favoriteStep||favoriteStep===summaryStep) return base;
  const colors=n===topStart?[6,2,5,3,0]:[0,3,2,4,6];
  return palette[colors[favoriteStep-1]];
}
function favoriteAnnouncement(n) {
  if(!isFavorites(n)) return '';
  if(!favoriteStep) return 'Countdown intro';
  if(favoriteStep===summaryStep) return 'Top ten summary';
  const g=groups[n-topStart+1];
  return 'Number '+(6-favoriteStep)+', '+g.top[5-favoriteStep][1]+' sends';
}
function moveStory(delta) {
  const next=favoriteStep+delta;
  if(isFavorites(index)&&favoriteStep!==summaryStep&&next>=0&&next<=summaryStep) {
    show(index,next);
    return;
  }
  show(index+delta);
}
function favorites(g) {
  if(favoriteStep===summaryStep) return winners(g);
  if(!favoriteStep) {
    const total=g.top.slice(0,5).reduce((sum,[,n])=>sum+n,0);
    return split(label(g.name+' / Emoticon awards')+
      `<h1>Here are your<br>top 5<br>emoticons!</h1>
       <p>Out of ${g.distinct} designs, these five made ${fmt(total)} appearances in your chat.</p>
       <div class="revealNav"><button class="pill" data-favorite="1">Reveal #5 ${arrow}</button></div>`,
      `<div class="topPoster" aria-hidden="true">${rings(['#1a101d','#ff532e','#ff96c9','#6820ec','#d5fa48'],'circle')}<b>5</b>${crown}${doodles()}</div>`,
      'reveal intro5');
  }
  const rank=6-favoriteStep;
  const [key,count]=g.top[rank-1],pack=assets[key].label;
  const tied=g.top[rank]?.[1]===count;
  const margin=count-g.top[rank][1];
  const line=rank===1?`The winner by ${fmt(margin)} sends!`:
    tied?'Two stickers tied for this spot!':pack;
  return split(label(g.name+' / Top 5 emoticons')+
    `<h1>${rank===1?'#1!':'#'+rank}</h1>
     <h2 lang="ko">${stageNames[key]||pack}</h2>
     <p><b>${fmt(count)} sends</b> · ${line}</p>
     <div class="revealNav"><button class="revealBack" data-favorite="${favoriteStep-1}" aria-label="${rank===5?'Back to intro':'Back to number '+(rank+1)}">${arrow}</button>
     <button class="pill" data-favorite="${favoriteStep+1}">${rank===1?'See the podium':'Reveal #'+(rank-1)} ${arrow}</button></div>`,
     `<div class="winnerArt">${rings(rank===1?['#1a101d','#ffe35e','#ff572a','#ffe35e','#fff7de']:['#1a101d','#fff7de','#6324ef','#fff7de','#ff96c9'],rank===1?'heart':'circle')}${image(key,'cutout')}${doodles()}${rank===1?crown:''}</div>`,
     'reveal focus5'+(rank===1?' firstPlace':''));
}
function winners(g) {
  const tile=i=>{
    const [key,count]=g.top[i],rank=place(g,i);
    const tied=ranking(g).some(([,n],j)=>j!==i&&n===count);
    const num=(tied?'T':'')+rank;
    const caption=`${tied?'Tied for rank':'Rank'} ${rank}, ${assets[key].label}, ${count} sends`;
    if(i<3) return `<button class="stand place${rank}" data-sticker="${key}" aria-label="${caption}">${i===0?crown:''}${image(key)}<span><b>${num}</b>${fmt(count)}×</span></button>`;
    return `<button data-sticker="${key}" aria-label="${caption}"><span>${num}</span>${image(key)}<b>${fmt(count)}×</b></button>`;
  };
  return `<section class="leaderboard">
    <h1>${g.name}’s top 10</h1>
    <p>${fmt(g.stickers)} sends · ${g.distinct} designs · Tap to replay${g.top.some(([,n],i)=>g.top[i+1]?.[1]===n)?' · T = tied':''}</p>
    <div class="rostrum">${[1,0,2].map(tile).join('')}</div>
    <div class="runners">${g.top.slice(3).map((_,j)=>tile(j+3)).join('')}</div>
    <div class="awardsEnd"><button id="toggleRest" aria-expanded="false" aria-controls="moreStickers">See the rest ▾</button>
    <button id="showMonths" aria-haspopup="dialog"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 2v6m10-6v6M3 11h18M7 16h4"/></svg>Show by month</button>
    <button data-favorite="0">See again ↻</button></div>
    <div id="moreStickers" hidden role="region" aria-label="${g.name}’s remaining ${g.rest.length} stickers"></div>
  </section>`;
}
function showMonths(g){
  const months=g.monthly;
  dialog(g.name+' · 2026',`<div class="monthView">
    <div class="monthStrip" role="region" aria-label="Monthly top stickers" tabindex="0">
      ${months.map(({month,keys,count,total},i)=>`<div class="monthSheet" style="--sheet:${palette[[4,5,3,0,6,2][i%6]]}">
        <h3>${month}</h3>
        <div class="monthPics">${keys.map(k=>image(k,'cutout')).join('')}</div>
        <strong>${count?fmt(count)+'×'+(keys.length>1?' each · tied':''):'No matches'}</strong>
        <small>${fmt(total)} stickers this month</small>
      </div>`).join('')}
    </div>
    <div class="monthNav"><button aria-label="Previous month">←</button><b aria-live="polite"></b><button aria-label="Next month">→</button></div>
    <div class="monthJump">${months.map(({month},i)=>`<button aria-label="${month}" data-month="${i}">${month.slice(0,3)}</button>`).join('')}</div>
    <small>Estimates based on scan dates and adjusted counts.</small></div>`);
  const strip=document.querySelector('.monthStrip'),nav=document.querySelector('.monthNav');
  const jumps=[...document.querySelectorAll('[data-month]')];
  let active=-1;
  function refresh(){
    if(!strip.clientWidth||!$('modal').open) return;
    const i=Math.max(0,Math.min(11,Math.round(strip.scrollLeft/strip.clientWidth)));
    if(active===i) return;
    if(active>=0) stopIn(strip.children[active]);
    active=i;
    preparePlayback(strip.children[i]);
    nav.firstElementChild.disabled=i===0;
    nav.lastElementChild.disabled=i===11;
    nav.querySelector('b').textContent=months[i].month+' · '+pad(i+1)+' / 12';
    jumps.forEach((btn,j)=>btn.setAttribute('aria-pressed',i===j));
  }
  const go=i=>strip.scrollTo({left:i*strip.clientWidth,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
  jumps.forEach((btn,i)=>btn.onclick=()=>go(i));
  nav.firstElementChild.onclick=()=>go(active-1);
  nav.lastElementChild.onclick=()=>go(active+1);
  strip.parentElement.onkeydown=e=>{
    if(['ArrowLeft','ArrowRight'].includes(e.key)){
      e.preventDefault();go(active+(e.key==='ArrowRight'?1:-1));
    }
  };
  strip.onscroll=refresh;
  strip.focus({preventScroll:true});
  refresh();
}
