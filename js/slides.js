
const names=['Together','Caleb','예진이'];
slide('Our year',0,()=>split(
  `<div class="coverHead"><div class="names">CALEB <svg width="24" height="23" viewBox="0 0 600 600"><path d="${heartPath}" fill="currentColor"/></svg> 예진이</div>
  </div>
  <h1>2026<br><span>Wrapped${line}</span></h1>
  <p>Welcome to your 2026 Katalk Wrapped!<br>What a wonderful year it was.<strong>${fmt(both.messages)} messages. ${fmt(c.connected)} calls. One chatroom.</strong>That’s an average of ${(both.messages/365).toFixed(1)} messages and ${(c.connected/365).toFixed(2)} calls per day!</p>`,
  art('4447650-001'),'cover'));
slide('The busiest day',3,()=>split(
  headline('01 / Chat history',`${fmt(both.messages)}<br>messages.`,
    `You showed up on <b>${both.days} days</b>. On ${day(both.busiest[0])} alone, you filled the chat with ${fmt(both.busiest[1])} messages.`)+
    compare('Who sent more?',caleb.messages,yejin.messages),
  `<div class="poster">${image('4447033-021','cutout')}${star('s1')}${star('s2')}<b>ㅋㅋㅋ</b><p>${fmt(both.laughs)} messages with a laugh.<br>${win(caleb.laughs,yejin.laughs)} led with ${fmt(Math.max(caleb.laughs,yejin.laughs))}.</p></div>`));
slide('Hearts & 사랑해',4,()=>split(
  headline('02 / Love language','사랑해.<br>I love you.',`${caleb.hearts>yejin.hearts&&caleb.love>yejin.love?'Caleb sent more hearts and said it in words more often, too.':'Two ways you said the same thing.'}`)+
  compare('Heart emojis',caleb.hearts,yejin.hearts)+compare('Messages saying “I love you”',caleb.love,yejin.love),
  art('4448599-011',['#ff4d29','#ff96c9','#7032ff','#ff5429','#ff96c9','#ffe35e'])));
const whoPage=slides.length;
slide('Who said it?',5,()=>play(3));
const previewPage=slides.length;
slide('Emoji warm-up',4,warmup);
const usagePage=slides.length;
slide('Which got more use?',2,()=>play(usageMode));
const favoritesPage=slides.length;
function emojiRanking(g){
  let rank;
  const rows=g.emoji.map(([e,n],i)=>{
    if(g.emoji[i-1]?.[1]!==n) rank=i+1;
    const tied=rank!==i+1||g.emoji[i+1]?.[1]===n;
    return `<div class="rank"><small>${tied?'T'+rank:String(rank).padStart(2,'0')}</small><span class="emoji">${emoji(e)}</span><b>${fmt(n)}</b></div>`;
  });
  return `<div><h2>${g.name}</h2><div class="emojiList" tabindex="0" role="region" aria-label="${g.name} emoji rankings">${rows.slice(0,5).join('')}<div class="extraEmoji" id="extra-${g.name}" hidden>${rows.slice(5).join('')}</div></div></div>`;
}
function toggleEmojiRanks(btn){
  const open=btn.getAttribute('aria-expanded')!=='true';
  btn.setAttribute('aria-expanded',String(open));
  btn.textContent=open?'Hide the rest ▴':'See the rest ▾';
  document.querySelectorAll('.emojiList').forEach(list=>{
    const extra=list.querySelector('.extraEmoji');
    extra.hidden=!open;
    list.scrollTop=open?extra.offsetTop:0;
  });
}
slide('Favorite emojis',2,()=>split(
  headline('03 / From the keyboard',`<span class="loveTitle">Love is in the air</span><span class="emoji">${emoji(both.emoji[0][0])}</span> took<br>the crown.`,`You typed it <b>${fmt(both.emoji[0][1])} times</b> between you. ${yejin.emoji[0][0]==='🩷'?'예진이 preferred hers in pink.':''}`)+
  leader(fmt(both.typed),'emojis in your messages'),
  `<div class="ranks">${[caleb,yejin].map(emojiRanking).join('')}</div>
   <button id="toggleEmojiRanks" aria-expanded="false" aria-controls="extra-${caleb.name} extra-${yejin.name}">See the rest ▾</button>`));
slide('The sushi showdown',1,()=>split(
  headline('04 / An oddly close race','One piece<br>apart.',`Of all the things you could have tied on, it was almost sushi. <b>${win(caleb.sushi,yejin.sushi)} wins by ${Math.abs(yejin.sushi-caleb.sushi)}.</b>`)+
  compare('Sushi emojis',caleb.sushi,yejin.sushi),
  `<div class="art sushi">${rings(['#201224','#ffe35e','#ff96c9','#d5fa48','#201224','#ffe35e'],'circle')}<span class="emoji">🍣</span>${doodles()}</div>`));
registerWords();
slide('Who called first?',5,()=>split(
  headline('05 / Incoming call',`${fmt(c.attempts)}<br>rings.`,`<b>${win(caleb.calls.attempts,yejin.calls.attempts)}</b> reached for the call button more often. You picked up ${Math.round(100*c.connected/c.attempts)}% of the time.`)+
  leader(fmt(c.connected),'calls with a recorded duration')+
  '<button class="breakdown">Call breakdown '+arrow+'</button>',
  compareTable('Started by',[
    ['All attempts',s=>s.attempts],['Voice starts',s=>s.voiceStarts],['Video starts',s=>s.attempts-s.voiceStarts],
    ['Connected',s=>s.connected],['No connection¹',s=>s.attempts-s.connected]
  ])+`<small>¹ Includes cancellations, missed calls and no answers.</small>`));
slide('Longest calls',0,()=>split(
  headline('06 / Still on the line',`${duration(c.longest.length)}`,`Your longest call started on <b>${day(c.longest.start)} at ${c.longest.start.slice(11)}</b>. ${groups[c.longest.caller].name} made the call. Together you logged ${pretty(c.seconds)}, about ${Math.round(c.seconds/86400)} full days.`)+
  `<p class="detail">${c.voiceEnds} calls ended on voice and ${c.connected-c.voiceEnds} on video. ${c.switched} switched from voice to video.</p><button class="breakdown">Call breakdown ${arrow}</button>`,
  compareTable('Started by',[
    ['Longest',s=>duration(s.longest.length)],['Average',s=>duration(s.mean)],['Total time',s=>pretty(s.seconds)],
    ['Voice ends',s=>s.voiceEnds],['Video ends',s=>s.connected-s.voiceEnds],['Switched',s=>s.switched]
  ]),'longest'));
slide('Sleep calls',2,()=>split(
  headline('07 / The night shift',`${c.sleep} possible<br>sleep calls.`,`At least three hours together, with two or more between midnight and 6 AM. Maybe you fell asleep. Maybe the story was just that good.`)+
  compare('Estimated sleep calls by caller',caleb.calls.sleep,yejin.calls.sleep),
  `<div class="chart"><div class="sleeping">${image('4447032-010','cutout')}${star('s1')}${star('s2')}</div>
  <h2>Peak calling hour · ${hour(c.peak)}</h2><div class="bars">${c.hours.map((v,i)=>`<button type="button" aria-label="${hour(i)}, ${v} attempts" data-hour="${i}" style="height:${Math.max(3,v*100/c.hours[c.peak])}%" class="${i===c.peak?'peak':''}"></button>`).join('')}</div>
  <div class="ticks"><span>12 AM</span><span>6 AM</span><span>Noon</span><span>6 PM</span></div><p id="readout"></p></div>`));
const moodLabels={love:'Lovey',happy:'Happy',sad:'Sad',angry:'Angry',baby:'Baby mode',sleep:'Sleepy'};
slide('Sticker moods',3,()=>split(
  headline('08 / KakaoTalk emoticons',`${fmt(both.stickers)}<br>stickers.`,`${fmt(both.distinct)} different designs. Caleb went big on the cuddles. 예진이 sent ${yejin.moods.angry.count} angry stickers, so we’ll let the little rabbit do the talking.`)+
  `<small>Playful guesses from recognizable designs. Only tagged stickers appear in this breakdown.</small>`,
  `<div class="table moods"><div class="tr head"><span>Expression</span><b>Caleb</b><b>예진이</b></div>${Object.entries(moodLabels).map(([k,label])=>`<div class="tr"><span>${image(k==='sleep'?'4449151-009':both.moods[k].top)}${label}</span><b>${fmt(caleb.moods[k].count)}</b><b>${fmt(yejin.moods[k].count)}</b></div>`).join('')}</div>`));
slide('The 찡찡 award',6,()=>split(
  headline('09 / The pout awards',`올해의<br>찡찡왕은<br>${win(caleb.pout,yejin.pout)}!`,`${caleb.pout>yejin.pout?'곰돌이가':'토끼가'} 더 애기였네… 🍼<br>You sent the matching 찡찡 pair ${both.pout} times.`),
  `<div class="duel">${[caleb,yejin].map((g,i)=>`<div>${image(i?'4447033-019':'4447032-019','cutout')}${leader(fmt(g.pout),g.name)}</div>`).join('')}${star('s1')}${star('s2')}</div>`,'pout'));
registerDance();
registerGuests();
const topStart=slides.length;
for(const i of [1,2]) {
  const g=groups[i];
  slide(g.name+' • Top 5 & podium',i===1?4:5,()=>favorites(g));
}
const recapStart=slides.length;
document.querySelector('.recaps').dataset.go=recapStart;
$('games').dataset.go=whoPage;
const themes=[0,3,2];
function cardRows(g,i) {
  return [['Messages',fmt(g.messages)],['Hearts',fmt(g.hearts)],['“I love you”',fmt(g.love)],
   [i?'Calls started':'Connected calls',fmt(i?g.calls.attempts:g.calls.connected)],
   [i?'Time on those calls':'On the phone',pretty(g.calls.seconds)],['Kakao stickers',fmt(g.stickers)]];
}
for(const [i,g] of groups.entries()) {
  slide(names[i]+' • Recap',themes[i],()=>split(
    `<div class="tabs">${names.map((n,j)=>`<button data-go="${recapStart+j}" aria-pressed="${j===i}">${n}</button>`).join('')}</div>`+
    headline('2026 / Your recap',['Our year <br>in chat.','Caleb’s <br>year.','예진이의 <br>한 해.'][i],
    [`Your two most-used emojis were ${both.emoji.slice(0,2).map(([e])=>emoji(e)).join(' and ')}. Even your favorites came as a pair.`,`${fmt(g.calls.attempts)} calls started. ${fmt(g.pout)} little pouts. Somebody likes attention.`,`Queen of the pink heart. ${fmt(g.emoji[0][1])} of them, and a one-piece victory in the sushi showdown.`][i])+
    `<button class="pill" id="save">↓ &nbsp; Save recap</button><button class="again" data-go="0">Replay ↻</button>`,
    `<div class="card">${star('s2')}<div class="cardtitle">${g.name}<span>’26</span></div>
    <div class="rowset">${cardRows(g,i).map(([key,val])=>`<div><span>${key}</span><b>${val}</b></div>`).join('')}</div>
    <div class="picks">${g.top.slice(0,3).map(([key])=>image(key)).join('')}<span class="emoji">${emoji(g.emoji[0][0])}</span></div><small>Top 3 stickers &amp; favorite emoji</small></div>`,'recap'));
}

let giftPosition=null;
slide('Present',0,()=>`<iframe title="Present" src="present.html${giftPosition===null?'':'?opened='+giftPosition}" allow="autoplay; fullscreen" style="width:100%;border:0"></iframe>`);
let index=0;
const arrow=`<svg width="25" height="25" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12H20M13 5L20 12L13 19"/></svg>`;
$('prev').innerHTML=$('next').innerHTML=arrow;
$('progress').innerHTML=slides.map(({name},i)=>`<button data-go="${i}" title="${name}" aria-label="${name}"></button>`).join('');
function selectHour(h) {
  $('readout').textContent=hour(h)+' · '+c.hours[h]+' calls started · '+caleb.calls.hours[h]+' Caleb / '+yejin.calls.hours[h]+' 예진이';
  document.querySelectorAll('[data-hour]').forEach((el,i)=>el.classList.toggle('picked',i===h));
}
function show(n,step=completedFavorites.has(n)?summaryStep:0) {
  if(n<0||n>=slides.length) return;
  if(n===usagePage) usageMode=0;
  leaveStage(n);
  if($('modal').open) $('modal').close();
  index=n;
  favoriteStep=step;
  if(isFavorites(n)&&step===summaryStep) completedFavorites.add(n);
  const s=slides[n];
  document.body.style.setProperty('--bg',favoriteColor(n,s.bg));
  $('stage').innerHTML=s.render();
  const morning=!!$('stage').querySelector('.morning');
  try {
    const h=parent.history;
    if(!!h.state?.wrappedMorning!==morning) h.replaceState({...h.state,wrappedMorning:morning},'');
  } catch { /* Some file viewers isolate the story frame. */ }
  preparePlayback($('stage'));
  $('stage').scrollTop=0;
  $('counter').innerHTML=`${pad(n+1)} <span>/ ${slides.length}</span><span class="sr"> ${s.name} ${favoriteAnnouncement(n)}</span>`;
  $('prev').disabled=n===0;
  $('next').disabled=n===slides.length-1;
  [...$('progress').children].forEach((el,i)=>{
    el.setAttribute('aria-current',i===n?'step':'false');
    el.className=i<=n?'filled':'';
  });
  if($('readout')) selectHour(c.peak);
  if($('save')) $('save').onclick=()=>saveCard(n-recapStart);
}
function dialog(title,content) {
  $('dialogTitle').textContent=title;
  $('content').innerHTML=content;
  if(!$('content').querySelector('.monthStrip')) preparePlayback($('content'));
  $('modal').showModal();
}
$('chapters').onclick=()=>dialog('All slides',`<div class="chapters">${slides.map(({name,bg},i)=>`<button data-go="${i}" aria-current="${i===index?'step':'false'}"><span style="background:${bg}">${pad(i+1)}</span>${name}</button>`).join('')}</div>`);
$('info').onclick=()=>dialog('About the counts',`<div class="notes">
  <h3>Chat export · ${day(first)} – ${day(last)}, 2026</h3>
  <p>Message counts include all sender entries, including call events, media and sticker placeholders. Dates and times use the clock printed in the export. A chat day has at least one entry.</p>
  <h3>Words &amp; emoji</h3>
  <p>Nickname rankings count written forms, including repeats. We selected likely nicknames for each direction. The sender is known, but a mention can refer to someone else or to the sender. Exact counts use whole Hangul words. Groups combine spelling variants, calls, selected particles and attached 우리. Longer forms take priority. 끼깽 includes compounds and 꺵 variants. The full list shows both writers.</p>
  <p>끼국말 counts each matching message once per expression. We look for the expression at the start of a Hangul word, including longer endings, and allow spacing for 모닝. We separate 끼랄 from 끼랄라. The everyday Korean readings are guesses.</p>
  <p>Our dictionary and games count each message containing a selected Korean phrase once per phrase, ignoring spaces. Longer words can match too. Same-minute matches count each shared short Korean message once per clock minute, allowing 2–12 Hangul syllables or ㅋ, ㅎ, ㅠ, ㅜ and ignoring spaces and . ! ? ~</p>
  <p>Guest stickers come from outside the seven paired Bearzzing and Rabbitzzing collections. The separate Working Out Bear counts as a guest. Sticker games use individual designs. Game scores stay in this window until you reload.</p>
  <p>We count each typed emoji, grouping presentation variants. Hearts include heart symbols and heart hands, excluding faces and stickers. Names are excluded. Love counts are messages matching common 사랑해, 사랑한다, love you, luv u and ILY variants. Laughs use ㅋㅋ, ㅎㅎ, LOL and haha variants. Phrase matches are approximate.</p>
  <h3>Calls</h3>
  <p>Each start counts once for its sender. Times use only calls with an end duration. A switch from voice to video counts once, under video for the ending mode. Durations are hours, minutes and seconds. Sleep calls are estimates of at least three hours with at least two between midnight and 6 AM.</p>
  <h3>Live sticker scan · January 2 – December 22, 2026</h3>
  <p>Dance totals count the matching Adorable Couple #004 bear and rabbit stickers. Each send counts once. Animated stickers normally play three times when a slide opens. Each visit to the dance slide starts a 20-second round of Neon and Beyond. Tap either dancer to replay both. Leaving the slide stops the music.</p>
  <p>We started with ${fmt(both.stickers+reduction-confirmedAdds-estimated)} scan matches, added ${confirmedAdds} manually confirmed sends and ${estimated} estimates for 예진이, then reduced Caleb’s top six by ${reduction} in total. The adjusted estimate is ${fmt(both.stickers)} stickers. We left out ${uncertain} uncertain and ${excluded} excluded detections.</p>
  <p>We hand-tagged recognizable designs by expression. ${fmt(Object.values(both.moods).reduce((n,m)=>n+m.count,0))} uses received one tag each. The 찡찡 award counts just the matching Squishy Love #019 designs. The awards are just for fun.</p></div>`);
$('close').onclick=()=>$('modal').close();
const letterOverlay=$('letterOverlay');
function openLetter(){
  if(letterOverlay.open) return;
  letterOverlay.innerHTML='<iframe title="Christmas letter" src="christmas.html#letter" allow="autoplay"></iframe>';
  letterOverlay.showModal();
}
$('letterButton').onclick=openLetter;
letterOverlay.onclose=()=>{
  letterOverlay.replaceChildren();
  $('letterButton').focus({preventScroll:true});
};
window.addEventListener('message',e=>{
  const present=$('stage').querySelector('iframe');
  if(present&&e.source===present.contentWindow&&e.data==='gift:letter') openLetter();
  if(present&&e.source===present.contentWindow&&e.data?.type==='gift:position'){
    giftPosition=Number.isFinite(e.data.position)?e.data.position:null;
  }
  if(letterOverlay.open&&e.source===letterOverlay.firstElementChild?.contentWindow&&e.data==='letter:closed') letterOverlay.close();
});
$('modal').onclick=e=>{if(e.target===$('modal')) $('modal').close()};
$('prev').onclick=()=>show(index-1);
$('next').onclick=()=>show(index+1);
document.addEventListener('click',e=>{
  const btn=e.target.closest('button');
  if(!btn) return;
  const {go,sticker,hour}=btn.dataset;
  if(btn.id==='toggleRest') return toggleRest(btn,groups[index-topStart+1]);
  if(btn.id==='toggleEmojiRanks') return toggleEmojiRanks(btn);
  if(btn.id==='showMonths') return showMonths(groups[index-topStart+1]);
  if(btn.dataset.favorite!==undefined) {
    const step=Number(btn.dataset.favorite),forward=step>favoriteStep;
    show(index,step);
    if(e.detail===0) {
      const stage=$('stage');
      (stage.querySelector(forward?'.revealNav .pill':'.revealBack')||stage.querySelector('[data-favorite]'))?.focus({preventScroll:true});
    }
    return;
  }
  bonusClick(btn);
  languageClick(btn);
  if(btn.classList.contains('breakdown')) callDetails();
  if(go!==undefined) show(+go);
  if(hour!==undefined) selectHour(+hour);
  if(sticker) {
    const group=groups[index-topStart+1];
    const rows=ranking(group),rank=rows.findIndex(([key])=>key===sticker);
    const count=rows[rank][1];
    stickerDetail(sticker,`${group.name} · #${place(group,rank)} · ${count} ${count===1?'use':'uses'}`);
  }
});
function callDetails() {
  const pureVideo=s=>s.seconds-s.voiceTime-s.switchedTime;
  dialog('Call breakdown',`<div class="notes">
    <h3>Who called whom?</h3>
    <p>Caleb called 예진이 ${fmt(caleb.calls.attempts)} times. 예진이 called Caleb ${fmt(yejin.calls.attempts)} times. Their busiest hours were ${hour(caleb.calls.peak)} and ${hour(yejin.calls.peak)}, respectively.</p>
    ${compareTable('Started by',[
      ['Connected',s=>s.connected],['Cancelled',s=>s.cancelled],['Missed',s=>s.missed],['No answer',s=>s.noAnswer]
    ])}
    <h3>Where the hours went</h3>
    <p>${fmt(c.voiceStarts)} voice starts and ${fmt(c.attempts-c.voiceStarts)} video starts. Across completed calls, you spent ${pretty(c.voiceTime)} on voice-only calls and ${pretty(pureVideo(c))} on video-only calls. The ${c.switched} calls that switched modes took another ${pretty(c.switchedTime)}.</p>
    ${compareTable('Started by',[
      ['Voice only',s=>pretty(s.voiceTime)],['Video only',s=>pretty(pureVideo(s))],['Switched',s=>pretty(s.switchedTime)],
      ['Longest date',s=>day(s.longest.start)],['Peak hour',s=>hour(s.peak)]
    ])}
    <small>Times use the export clock. Mixed calls are kept separate because the log doesn’t say when you switched. Totals omit leftover seconds.</small>
  </div>`);
}
document.addEventListener('keydown',e=>{
  if($('modal').open||letterOverlay.open||e.target===$('volume')||e.altKey||e.metaKey||e.ctrlKey) return;
  if(e.key==='ArrowRight'||e.key==='ArrowLeft') {
    e.preventDefault();moveStory(e.key==='ArrowRight'?1:-1);
  } else if(e.key==='Home'||e.key==='End') {
    e.preventDefault();show(e.key==='Home'?0:slides.length-1);
  }
});
let start;
$('stage').addEventListener('touchstart',e=>{start=e.touches.length===1&&!e.target.closest('#moreStickers,.emojiList')?e.touches[0]:null},{passive:true});
$('stage').addEventListener('touchend',e=>{
  if(!start) return;
  const dx=e.changedTouches[0].clientX-start.clientX,dy=e.changedTouches[0].clientY-start.clientY;
  if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(dy)*1.6) moveStory(dx<0?1:-1);
  start=null;
},{passive:true});

async function saveCard(i) {
  const button=$('save'),g=groups[i];
  button.disabled=true;
  try {
    const imgs=await Promise.all(g.top.slice(0,3).map(async ([key])=>{
      const img=new Image();img.src=assets[key].src;await img.decode();return img;
    }));
    await document.fonts.ready;
    const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');
    canvas.width=1080;canvas.height=1350;
    const bg=palette[themes[i]], ink='#1b1020';
    ctx.fillStyle=bg;ctx.fillRect(0,0,1080,1350);
    const draw=(text,x,y,size,font='700 @px Space',right=false,color=ink)=>{
      ctx.fillStyle=color;
      ctx.font=font.replace('@',size)+', "Malgun Gothic", sans-serif';
      ctx.textAlign=right?'right':'left';
      ctx.fillText(text,x,y,940);
    };
    draw('Katalk Wrapped',60,82,42,'@px Archivo');
    draw('2026',1020,82,48,'@px Archivo',true);
    draw(g.name,53,222,120,'@px Archivo');
    ctx.fillStyle=ink;ctx.beginPath();ctx.roundRect(52,275,976,637,55);ctx.fill();
    cardRows(g,i).forEach(([label,val],j)=>{
      const y=365+j*98;
      draw(label,100,y,42,'500 @px Space',false,'#fff9ef');
      draw(val,974,y,56,'@px Archivo',true,bg);
    });
    draw('Top stickers',60,993,44);draw('Top emoji',1018,993,44,undefined,true);
    imgs.forEach((img,j)=>ctx.drawImage(img,50+j*230,1020,214,214));
    draw(emoji(g.emoji[0][0]),990,1195,166,'@px "Segoe UI Emoji"',true);
    draw('2026  /  Chat through Dec 20  •  Sticker scan through Dec 22',60,1302,30);
    const link=document.createElement('a');
    link.download='Katalk-Wrapped-2026-'+names[i]+'.png';
    link.href=canvas.toDataURL('image/png');
    document.body.append(link);link.click();link.remove();
  } catch {
    dialog('Couldn’t save the card','Open the standalone Wrapped file in your browser and try again.');
  } finally { button.disabled=false; }
}
let openingPage=0;
try {
  if(parent.performance.getEntriesByType('navigation')[0]?.type==='reload'&&parent.history.state?.wrappedMorning)
    openingPage=9;
} catch { /* Start on the cover if the parent is isolated. */ }
const requestedSlide=Number(new URLSearchParams(location.search).get('slide'));
if(Number.isInteger(requestedSlide)&&requestedSlide>=1&&requestedSlide<=slides.length) openingPage=requestedSlide-1;
show(openingPage);

