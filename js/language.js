const {nicknames,dialect,phrases:pairScores,baby}=bonus.language;
const combined=counts=>counts[0]+counts[1];
const languageHead=title=>`<div class="tr head"><span>${title}</span><b>Caleb</b><b>예진이</b></div>`;
const languageRow=(word,counts)=>`<div class="tr"><span>${word}</span><b>${fmt(counts[0])}</b><b>${fmt(counts[1])}</b></div>`;
let dialectTab=0;
const grouped=[0,0];
// Store only revealed row numbers, separately for each person and tab.
const revealKey=view=>'katalk:2026:nicknameRows:'+view;
const revealed=Array.from({length:4},(_,view)=>{
  try{return Number(localStorage.getItem(revealKey(view)))&62}catch{return 0}
});
function saveReveals(view,mask){
  revealed[view]=mask;
  try{localStorage.setItem(revealKey(view),String(mask))}catch{/* In-memory fallback */}
}
const guessRow=(view,j)=>j===0||(revealed[view]&(1<<j))?'':`class="guessRow" data-row="${j}" aria-label="Reveal row ${j+1}"`;
function registerLanguage() {
  slide('끼국말 사전',3,()=>{
    const page=dialect[dialectTab];
    return split(
      headline('The dictionary for two','끼국말 사전',[
        '핸드폰? 여기선 끼드폰이랑 곰드폰이지. Even your phones got nicknames.',
        'When 행복해 turns into 끼복해 or 곰복해, you already know who’s smiling.',
        'You even found two ways to say “nothing”. 끼무것도. 곰무것도.',
        'You gave ㅈㄹ two versions, too. 끼랄라 gets to sit this one out.'
      ][dialectTab])+tabs(dialect.map(p=>p.label),dialectTab,'dialect')+
      `<small>Tap a pair for counts by sender. Meanings are guesses.</small><button class="morewords" data-morewords>10 more finds · 끼라탕, 곰시락… →</button>`,
      `<div class="phrasebook"><div><b>한국말</b><b>🐰 끼</b><b>🐻 곰</b></div>${page.rows.map(([regular,k,g],j)=>`<button data-pair="${j}"><span>${regular}</span>${[k,g].map(word=>`<span>${word}<b>${combined(pairScores[word])}×</b></span>`).join('')}</button>`).join('')}</div>`,'lingo');
  });
  for(const i of [0,1]) slide(names[i+1]+' • Nicknames',i?4:0,()=>nicknamePage(i));
}
function registerBaby(){
  slide('아가, 아가야, 아가끼',5,()=>split(
      headline('A closer look','아가… <br>토끼?',`“아가” stood on its own as a word in <b>${combined(baby.word)} messages</b>. You wrote “아가끼” or “아가끼야” in <b>${combined(baby.short)}</b>, but never the full “아가 토끼”.`)+
    `<div class="onebaby"><span>Only ${combined(baby.alone)} message was just “아가”.<br>${baby.alone[1]===1?'예진이가 보냈어!':'Caleb이 보냈어!'}</span></div>`,
    `<div class="table">${languageHead('Messages')}${[['아가 alone','alone'],['아가 as a word','word'],['아가야','call'],['아가 + 토끼','rabbit'],['아가 + 끼 / 끼야','short'],['아가 + 곰…','bear']].map(([name,key])=>languageRow(name,baby[key])).join('')}</div><small>Spacing is optional in the pairs. A separate 아가 can also be part of a pair. Rows can overlap.</small>`,'baby'));
}
function nicknameRank(side,mode) {
  const options=nicknames.filter(g=>g.direction===side||g.direction===2);
  const items=options.flatMap(g=>mode?[{group:g.name,label:g.name,n:g.counts[side]}]:
    g.forms.map(f=>({group:g.name,label:f.label,n:f.exact[side]})));
  return items.filter(item=>item.n).sort((a,b)=>b.n-a.n);
}
function nicknamePage(i) {
  const mode=grouped[i],top=nicknameRank(i,mode).slice(0,6),winner=top[0];
  const view=i*2+mode;
  const caption=mode?'Grouped spellings and endings':'Exact words, repeats included';
  const call=i?'토끼가 부르면':'곰이 부르면';
  return split(label(names[i+1]+' → '+names[2-i]+' / Nicknames')+
    `<div class="namehero">${image(i?'4447032-003':'4447033-021','cutout')}<div>${call}<h1>${winner.label}!</h1></div></div>`+
    `<p>${names[i+1]} wrote <b>${winner.label}</b> ${fmt(winner.n)} times${mode?' across its different forms':''}. Can you guess the other five?</p>`+
    tabs(['Exact words','Grouped'],mode,'group'+i)+
    `<div class="nameActions"><button class="nameall" data-allnames="${i}">Explore all names →</button><button class="hideNames" data-hide-names="${view}" title="Hide revealed names in this tab">Hide</button></div>`,
    `<div class="namelist" data-view="${view}">${top.map(({label,n,group},j)=>`<button data-family="${group}" ${guessRow(view,j)}><span>${pad(j+1)}</span><strong>${label}</strong><b>${fmt(n)}</b></button>`).join('')}</div><small>${caption}. Tap to reveal, then tap again for variants.</small>`,'nickpage');
}
function familyBody(g) {
  const other=g.counts.map((n,i)=>n-g.forms.reduce((s,f)=>s+f.exact[i],0));
  return `<div class="familybody">${languageHead('Exact word')}${g.forms.map(f=>languageRow(f.label,f.exact)).join('')}
    ${languageRow('Other endings & forms',other)}${languageRow('Group total',g.counts)}</div>`;
}
function allNames(side) {
  const groupsByUse=[...nicknames].sort((a,b)=>b.counts[side]-a.counts[side]);
  dialog('Our nicknames',`<div class="allnames"><p>Sorted by ${names[side+1]}’s usage. Open a group to compare exact spellings. These are mentions, so some may be about the sender.</p>
    <input type="search" placeholder="Search names · 끼깽, 곰돌, 아가…" aria-label="Search nickname variants">
    <div class="namekey">${languageHead('Name group')}</div>
    ${groupsByUse.map(g=>`<details><summary>${languageRow(g.name,g.counts)}</summary>${familyBody(g)}</details>`).join('')}
    <p class="empty" hidden>No matching nickname.</p></div>`);
  const search=$('content').querySelector('input');
  const panels=$('content').querySelectorAll('details');
  search.oninput=()=>{
    const query=search.value.normalize('NFC').replace(/\s/g,'');
    let n=0;
    panels.forEach((panel,i)=>{
      const g=groupsByUse[i];
      panel.hidden=![g.name,...g.forms.map(f=>f.label)].some(x=>x.replace(/\s/g,'').includes(query));
      if(!panel.hidden) n++;
    });
    $('content').querySelector('.empty').hidden=n>0;
  };
}
function languageClick(btn) {
  if('hideNames' in btn.dataset){
    saveReveals(+btn.dataset.hideNames,0);
    redraw('[data-hide-names]');
    return;
  }
  if(btn.classList.contains('guessRow')){
    const view=+btn.parentElement.dataset.view;
    saveReveals(view,revealed[view]|(1<<btn.dataset.row));
    btn.classList.remove('guessRow');
    btn.removeAttribute('aria-label');
    return;
  }
  const d=btn.dataset;
  if('morewords' in d) {
    const picks=[...bonus.language.discoveries].sort((a,b)=>combined(pairScores[b])-combined(pairScores[a]));
    dialog('More 끼국말',`<div class="notes"><p>From the office to lunch, you found a way to fit 곰, 끼 and even 토 into the day.</p>${languageHead('Messages')}${picks.map(k=>languageRow(k,pairScores[k])).join('')}<p>Includes endings like 곰피스에서 and 끼이비버드야.</p></div>`);
  }
  if('dialect' in d) {dialectTab=+d.dialect;redraw('[data-dialect="'+dialectTab+'"]')}
  if('pair' in d) {
    const [meaning,k,g]=dialect[dialectTab].rows[+d.pair];
    dialog(k+' / '+g,`<div class="notes"><p>Likely meaning · ${meaning}</p>${languageHead('Messages')}${languageRow(k,pairScores[k])}${languageRow(g,pairScores[g])}
      <p>${meaning==='굿모닝'?'Includes spaced greetings.':'Includes words starting with these forms and their endings.'} ${meaning==='ㅈㄹ'?'Sing-song forms like 끼랄라 are excluded.':''}</p></div>`);
  }
  for(const i of [0,1]) if('group'+i in d) {
    grouped[i]=Number(d['group'+i]);redraw('[data-group'+i+'="'+grouped[i]+'"]');
  }
  if(d.family) dialog(d.family+' · Spellings',familyBody(nicknames.find(g=>g.name===d.family)));
  if('allnames' in d) allNames(+d.allnames);
}
