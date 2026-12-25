const {guests,races,dictionary,sharedMornings,sync,games}=bonus;
const keyword=k=>dictionary.flatMap(d=>d.rows).find(row=>row[0]===k);
const mentions=k=>keyword(k).slice(1).reduce((a,b)=>a+b);
const tabs=(labels,chosen,attr)=>`<div class="tabs">${labels.map((n,j)=>`<button data-${attr}="${j}" aria-pressed="${j===chosen}">${n}</button>`).join('')}</div>`;
let topic=0,race=0,guestFilter=0;
function registerWords() {
  slide('Neck and neck!',3,()=>{
    const [e,a,b]=races[race],delta=Math.abs(a-b);
    return split(
      headline('Photo finish','Neck and<br>neck!',delta===0?`You both sent ${emoji(e)} exactly ${a} times. ${e==='👀'?'Nobody blinked.':'A perfect tie.'}`:`${win(a,b)} wins by ${delta===1?'a single emoji. That was close.':delta+'.'}`)+
      `<div class="racePicker">${races.map(([icon],j)=>`<button data-race="${j}" class="emoji" aria-pressed="${j===race}" aria-label="Compare ${icon}">${emoji(icon)}</button>`).join('')}</div><small>Pick an emoji to see who won.</small>`,
      `<div class="podium">${star('s1')}${star('s2')}<div class="emoji">${emoji(e)}</div><div>${leader(a,'Caleb')}<b>${delta?'vs':'='}</b>${leader(b,'예진이')}</div></div>`,'racing');
  });
  slide('곰모닝 & 끼모닝',4,()=>split(
    label('The morning ritual')+
    `<h1 class="morningTitle"><span>곰모닝!</span><span>끼모닝!</span></h1>
    <p>“굿모닝” showed up in just ${mentions('굿모닝')} message. You had two greetings of your own, and both turned up on <b>${sharedMornings} of the same days.</b></p>`+
    leader(fmt(mentions('곰모닝')+mentions('끼모닝')),'matches for your two greetings')+
    '<audio id="song" hidden preload="auto"></audio><div class="morningMusic"><button id="mute">Mute</button><small id="musicNote" aria-live="polite"></small></div>',
    `<div class="greetingCounts morning">${['곰모닝','끼모닝'].map((k,i)=>`<strong>${k} <b>${mentions(k)}×</b>${image(i?'4447033-021':'4442708-004','cutout')}</strong>`).join('')}${star('s1')}${star('s3')}</div>`,'greetings'));
  registerLanguage();
  slide('Our dictionary',5,()=>{
    const d=dictionary[topic];
    return split(
      headline('28 little phrases','Our <br>dictionary.',[
        `“곰돌이” appeared in ${mentions('곰돌이')} messages. ${keyword('곰돌이')[2]} of them were from 예진이.`,
        `Caleb asked “잘 잤” a lot. 예진이 mentioned “졸려” ${keyword('졸려')[2]} times. Those two might be related.`,
        `Even the chicken count was close. Caleb mentioned 치킨 in ${keyword('치킨')[1]} messages and 예진이 in ${keyword('치킨')[2]}.`,
        `You two put “헤헤” in ${fmt(mentions('헤헤'))} messages. That’s a lot of giggling.`
      ][topic])+tabs(dictionary.map(d=>d.name),topic,'topic'),
      `<div class="table words"><div class="tr head"><span>Messages</span><b>Caleb</b><b>예진이</b></div>${d.rows.map(([k,a,b])=>`<div class="tr"><span>${k}</span><b class="${a>b?'more':''}">${fmt(a)}</b><b class="${b>a?'more':''}">${fmt(b)}</b></div>`).join('')}</div><small>Messages containing each phrase, ignoring spaces.</small>`,'lexicon');
  });
  registerBaby();
  slide('Same brain',2,()=>split(
    headline('In sync','Same brain.<br>Same minute.',`${sync.total} times, you both sent the same short Korean message in the same minute. Sometimes it was “ㅋㅋㅋ”. Sometimes it was “곰돌곰돌”.`)+
    `<small>One match per phrase per minute. Repeating each other counts, too.</small>`,
    `<div class="echoes">${sync.examples.map(([k,n],i)=>`<div><span>${k}</span><b>${n}×</b></div>`).join('')}${star('s1')}${star('s3')}</div>`,'same'));
}
const sumGuest=(list,field)=>list.reduce((n,g)=>n+(field?g[field]:g.a+g.b),0);
function registerGuests() {
  slide('너 뉘구야!!!',0,()=>{
    const count=sumGuest(guests);
    const bear=sumGuest(guests.filter(g=>g.pack==='4406530'));
    const filtered=guests.filter(g=>guestFilter===0||(guestFilter===1?g.a:g.b));
    const tally=g=>guestFilter===0?g.a+g.b:guestFilter===1?g.a:g.b;
    return split(
      headline('Special guests','너 뉘구야!!!',`Only <b>${count} of ${fmt(both.stickers)}</b> sticker sends came from outside the Zzing couple packs. Working Out Bear made ${bear} appearances. Even the 녹초 rabbit showed up ${sumGuest(guests.filter(g=>g.key==='2211148-031'))} times!`)+
      tabs(['All · '+count,'Caleb · '+sumGuest(guests,'a'),'예진이 · '+sumGuest(guests,'b')],guestFilter,'filter')+
      `<small>${filtered.length} designs · Tap a sticker for its pack and counts.</small>`,
      `<div class="guestgrid ${filtered.length<6?'few':''}">${filtered.map(g=>`<button data-guest="${g.key}" aria-label="${g.label}, ${tally(g)} sends">${image(g.key)}<b>${tally(g)}×</b></button>`).join('')}</div>`,'guests');
  });
}
function guestDetails(key) {
  const g=guests.find(g=>g.key===key);
  stickerDetail(key,`Caleb ${g.a} · 예진이 ${g.b}`);
}
const gameNames=['Together','Caleb','예진이','Who said it?'];
let usageMode=0;
const sessions=games.map(()=>({turn:0,answers:[]}));
function correct(r) {return r.values[0]===r.values[1]?2:r.values[0]>r.values[1]?0:1}
function gameScore(i) {
  return sessions[i].answers.filter((a,j)=>a===correct(games[i][j])).length;
}
function token(kind,key) {
  if(kind==='sticker') return image(key);
  if(kind==='emoji') return `<span class="emoji">${emoji(key)}</span>`;
  return `<strong>${key}</strong>`;
}
function warmup() {
  const strip=(title,rows,kind)=>`<div class="previewStrip"><h2>${title}</h2><div>${rows.map(([key,n])=>
    `<div>${token(kind,key)}<b>${fmt(n)}×</b></div>`).join('')}</div></div>`;
  return split(headline('Emoji warm-up','No words<br>needed.',
    `You typed <b>${fmt(both.typed)} emojis</b> and sent <b>${fmt(both.stickers)} stickers</b>. Can you guess what else is there?`),
    strip('From the keyboard',bonus.preview.emoji,'emoji')+strip('From KakaoTalk',bonus.preview.stickers,'sticker'),'warmup');
}
function play(i) {
  const {turn,answers}=sessions[i],deck=games[i],score=gameScore(i),r=deck[turn];
  const nav=i===3?'':tabs(gameNames.slice(0,3),i,'game');
  if(!r) {
    const next=i===3?'Emoji warm-up':'Favorite emojis';
    return split(nav+headline('Final score / '+gameNames[i],score+' / '+deck.length,score===deck.length?'All correct. Were you taking notes?':score>=6?'You know this chat pretty well.':'Good thing you kept the receipts.')+
      `<div class="finish"><button class="pill" data-go="${i===3?previewPage:favoritesPage}">${next} →</button><button data-reset>Play again ↻</button></div>`,
      `<div class="results">${deck.map((q,j)=>`<button data-review="${j}"><span>${pad(j+1)}</span><b>${q.kind==='who'?q.a:q.kind==='word'?'Phrase':q.kind==='emoji'?'Emoji':'Sticker'}${typeof q.b==='number'?' · O/U':''}</b><strong>${correct(q)===answers[j]?'✓':'×'}</strong></button>`).join('')}</div><small>Tap a round to review the counts.</small>`,'quiz');
  }
  const who=r.kind==='who',threshold=typeof r.b==='number',used=answers[turn],revealed=used!==undefined;
  const choices=who?names.slice(1):threshold?['Over','Under']:[r.a,r.b];
  const title=who?'Who said<br>it more?':threshold?'Over or<br>under?':'Which got<br>more use?';
  const unit=who||r.kind==='word'?'messages':r.kind==='sticker'?'sticker sends':'emojis';
  const subject=['Both of you','Caleb','예진이'][i];
  const prompt=who?`Which of you sent more messages containing this phrase?`:threshold?
    `${subject} · Was this ${r.kind} sent more or less than <b>${r.b}</b> times?`:
    `<b>${subject}</b> · ${r.kind==='word'?'Which phrase appeared in more messages?':'Pick the more popular '+r.kind+'.'}`;
  const answer=correct(r);
  const feedback=answer===2?'It’s a tie!':used===answer?'You got it!':'Surprise!';
  const margin=Math.abs(r.values[0]-r.values[1]);
  const outcome=threshold?`${r.values[0]} ${unit} · ${choices[answer]} ${r.b}`:
    margin===1?'Just one apart!':`${margin} ${unit} apart`;
  const buttons=choices.map((v,j)=>{
    const card=`<button data-pick="${j}" class="pick ${revealed?(answer===j?'won':used===j?'lost':''):''}" ${revealed?'disabled':''} aria-label="${r.kind==='sticker'&&!threshold?assets[v].label+' '+v:v}">${token(who||threshold?'word':r.kind,v)}${revealed&&!threshold?`<b>${fmt(r.values[j])}${answer===j?' ✓':''}</b>`:''}</button>`;
    if(!who) return card;
    return `<div class="whoCard">${card}${image(r.stickers[j],"quizSticker")}</div>`;
  }).join('');
  return split(nav+(who?'<strong class="popQuiz">POP QUIZ!</strong>':'')+label(`${who?'Who said it':'Over / Under'} · ${pad(turn+1)} / ${deck.length} · ${score} right`)+`<h1>${title}</h1><p>${prompt}</p>`,
    `<div class="arena ${who||threshold?'compact':''}">${who||threshold?`<div class="target">${token(r.kind,r.a)}</div>`:''}
      <div class="choose${who?' whoChoices':''}">${buttons}</div>
      <div class="response" aria-live="polite">${revealed?
        `<div><b>${feedback}</b> ${outcome}</div><button class="pill" data-advance>${turn+1===deck.length?'See score':'Next round'} →</button>`:
        '<span>Tap your guess to reveal the counts.</span>'}</div></div>`,'quiz');
}
function redraw(focus) {
  stopIn($('stage'));
  $('stage').innerHTML=slides[index].render();
  preparePlayback($('stage'));
  const s=$('stage').querySelector('section');
  s.style.animation='none';
  if(focus) s.querySelector(focus)?.focus({preventScroll:true});
}
function bonusClick(btn) {
  const d=btn.dataset;
  for(const [prop,set] of [['race',n=>race=n],['topic',n=>topic=n],['filter',n=>guestFilter=n]]) {
    if(prop in d) {set(+d[prop]);redraw('[data-'+prop+'="'+d[prop]+'"]');return}
  }
  if(d.guest) return guestDetails(d.guest);
  if(index!==usagePage&&index!==whoPage) return;
  if(index===usagePage&&'game' in d) {
    usageMode=Number(d.game);
    redraw('[data-game="'+usageMode+'"]');
    return;
  }
  const i=index===whoPage?3:usageMode,s=sessions[i];
  if('pick' in d&&s.turn===s.answers.length&&games[i][s.turn]) {
    s.answers.push(Number(d.pick));
    redraw('[data-advance]');
  } else if('advance' in d&&s.turn<s.answers.length) {
    s.turn++;
    redraw('[data-pick]');
    if(s.turn===games[i].length&&!s.finished){
      s.finished=true;
      playGong();
    }
  } else if('reset' in d) {
    sessions[i]={turn:0,answers:[]};redraw('[data-pick]');
  } else if('review' in d) {
    s.turn=Number(d.review);
    redraw('[data-advance]');
  }
}

