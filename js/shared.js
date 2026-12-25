'use strict';
const {groups,assets,first,last,uncertain,excluded,confirmedAdds,estimated,reduction,bonus,decorations}=wrappedData;
const [both,caleb,yejin]=groups, c=both.calls;
const $=id=>document.getElementById(id);
const fmt=n=>n.toLocaleString('en-US');
const pad=n=>String(n).padStart(2,'0');
const day=t=>new Date(t.slice(0,10)+'T12:00:00Z').toLocaleDateString('en-US',{timeZone:'UTC',month:'long',day:'numeric'});
const hour=h=>(h%12||12)+(h<12?' AM':' PM');
const duration=s=>[Math.floor(s/3600),Math.floor(s/60)%60,s%60].map(pad).join(':');
const pretty=s=>Math.floor(s/3600)+'h '+Math.floor(s%3600/60)+'m';
const emoji=e=>['❤','♥'].includes(e)?e+'\uFE0F':e;
const win=(a,b)=>a===b?'Both':a>b?'Caleb':'예진이';
const image=(key,cls='')=>`<img class="${cls}" src="${assets[key].src}" alt="${assets[key].label}" ${assets[key].motion?'data-motion="'+key+'" title="Play three times · '+assets[key].label+'"':''}>`;
const star=(cls='')=>`<svg class="spark ${cls}" viewBox="0 0 100 100" aria-hidden="true"><path fill="currentColor" d="M50 0C54 38 61 45 100 50C61 55 54 62 50 100C46 62 39 55 0 50C39 45 46 38 50 0"/></svg>`;
const heartPath='M300 551C173 456 9 347 9 196C9 24 199 -25 300 111C401 -25 591 24 591 196C591 347 427 456 300 551Z';
const palette=['#ff96c9','#ff572a','#ba9fff','#d5fa48','#ffe35e','#92d9ff','#ffb5df'];
function rings(colors,shape='heart') {
  return `<svg class="rings" viewBox="0 0 600 600" aria-hidden="true">${colors.map((fill,i)=>{
    const scale=1-i*.118;
    return `<g transform="translate(300 282) scale(${scale}) translate(-300 -282)" fill="${fill}">${shape==='heart'?'<path d="'+heartPath+'"/>':'<circle cx="300" cy="300" r="290"/>'}</g>`;
  }).join('')}</svg>`;
}
const heroColors=['#6324ef','#ff4c22','#ffde46','#ff89c1','#6820ec','#ff5429','#ffdf43'];
const doodles=()=>star('s1')+star('s2')+star('s3')+star('s4')+`<svg class="rays" viewBox="0 0 92 80" fill="none" stroke="currentColor" stroke-width="8" stroke-linecap="round"><path d="M6 55L36 64M26 20L53 47M71 7L73 35"/></svg>`;
const art=(key,colors=heroColors,mode='heart')=>`<div class="art">${rings(colors,mode)}${image(key,'cutout')}${doodles()}</div>`;
const label=t=>`<div class="eyebrow">${t}</div>`;
const line=`<svg class="underline" viewBox="0 0 440 40" preserveAspectRatio="none" aria-hidden="true"><path d="M4 29Q133 -6 430 18Q449 23 431 27Q195 14 10 39Q-2 40 4 29" fill="currentColor"/></svg>`;
const split=(a,b,cls='')=>`<section class="split ${cls}"><div class="copy">${a}</div><div class="visual">${b}</div></section>`;
const compare=(title,a,b)=>`<div class="compare"><strong>${title}</strong><div class="bar"><i style="width:${a*100/(a+b)}%"></i></div><div class="ends"><span>Caleb <b>${fmt(a)}</b></span><span>예진이 <b>${fmt(b)}</b></span></div></div>`;
const headline=(small,h,desc='')=>label(small)+`<h1>${h}</h1>`+(desc?`<p>${desc}</p>`:'');
const leader=(value,caption)=>`<div class="leader"><b>${value}</b><span>${caption}</span></div>`;
const compareTable=(title,rows)=>`<div class="table"><div class="tr head"><span>${title}</span><b>Caleb</b><b>예진이</b></div>${rows.map(([name,fn])=>`<div class="tr"><span>${name}</span>${[caleb,yejin].map(g=>`<b>${fmt(fn(g.calls))}</b>`).join('')}</div>`).join('')}</div>`;
const slides=[];
const slide=(name,color,render)=>slides.push({name,bg:palette[color],render});
