/* polish.js — Polish and micro-interaction layer */
(function(){
const $$=(s,r=document)=>[...r.querySelectorAll(s)];
/* 1. icon set: richer duotone glyphs + new ones */
const duo=new Set('moon sun clock bed alarm calendar bell lamp coffee sparkles phone utensils image zap droplets book users flame'.split(' '));
const S=(p,w)=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="'+(w||1.9)+'" stroke-linecap="round" stroke-linejoin="round">'+p+'</svg>';
Object.assign(ICONS,{
 moon:S('<path d="M20.2 14.8A8.5 8.5 0 0 1 9.2 3.8a8.5 8.5 0 1 0 11 11Z"/><path d="M17.5 3.5v3M16 5h3" opacity=".7"/>'),
 bed:S('<path d="M3 19V6"/><path d="M3 15h18v4"/><path d="M21 15v-2.5a3 3 0 0 0-3-3h-7V15"/><circle cx="7" cy="11.5" r="2"/>'),
 alarm:S('<circle cx="12" cy="13" r="7.5"/><path d="M12 9v4l2.5 1.5"/><path d="M4.5 4.5 2 7M19.5 4.5 22 7"/>'),
 zap:S('<path d="M13 2 4 14h7l-1 8 9-12h-7l1-8Z"/>'),
 flame:S('<path d="M12 22c4 0 7-3 7-7 0-3.200-2-5.500-3.500-7.500-.4 1.700-1.300 2.800-2.500 3-.2-3.500-1.500-6-4-8 .3 4-4.500 6-4.500 12.500C4.500 19 8 22 12 22Z"/><path d="M12 22c-1.800 0-3-1.200-3-2.800 0-1.700 1.500-2.700 3-4.200 1.500 1.500 3 2.500 3 4.200 0 1.600-1.200 2.800-3 2.800Z" opacity=".6"/>'),
 sparkles:S('<path d="m12 3 1.900 5.600a2 2 0 0 0 1.200 1.200L20.700 12l-5.600 1.900a2 2 0 0 0-1.200 1.200L12 20.700l-1.900-5.600a2 2 0 0 0-1.200-1.200L3.300 12l5.600-1.900a2 2 0 0 0 1.200-1.200L12 3Z"/><path d="M19.500 3v3M18 4.500h3"/>')
});
for(const k of duo) if(ICONS[k]&&!ICONS[k].includes('class="duo"')) ICONS[k]=ICONS[k].replace('<svg ','<svg class="duo" ');
try{hydrateStaticIcons()}catch(e){}
const nav={nI1:'chart',nI2:'book',nI3:'users'};for(const id in nav){const n=document.getElementById(id);if(n)n.innerHTML=ICONS[nav[id]]}

/* 2. logo mark: crescent + orbit + star, gradient on dark tile */
const mark='<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><defs><linearGradient id="nxL" x1="3" y1="3" x2="21" y2="21" gradientUnits="userSpaceOnUse"><stop stop-color="#fff"/><stop offset=".5" stop-color="#29FDBA"/><stop offset="1" stop-color="#8B7CFF"/></linearGradient></defs><g class="nx-orbit"><path d="M3.2 14A9.200 9.200 0 0 0 12 21.200" stroke="url(#nxL)" stroke-width="1.300" stroke-linecap="round" opacity=".65"/><circle cx="3.600" cy="15.500" r="1.100" fill="#29FDBA"/></g><path d="M19 14.600A7.200 7.200 0 0 1 9.400 5a7.200 7.200 0 1 0 9.600 9.600Z" fill="url(#nxL)"/><path d="M17.800 3.200l.7 1.800 1.800.7-1.800.7-.7 1.800-.7-1.800-1.800-.7 1.800-.7z" fill="#fff"/></svg>';
const lg=document.querySelector('.logo');if(lg)lg.innerHTML=mark;
const sp=document.querySelector('.splash-inner-crescent');if(sp)sp.outerHTML=mark.replace('<svg ','<svg class="splash-inner-crescent" ').replace(/nxL/g,'nxS');
document.body.insertAdjacentHTML('beforeend','<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><linearGradient id="nxArc" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#E8EEF2"/><stop offset="1" stop-color="#8B7CFF"/></linearGradient></defs></svg>');

/* 3. decorate dynamic views (re-rendered on every interaction, so idempotent) */
const TONE={alarm:'cy',bed:'vio',zap:'amb',sparkles:'mint',coffee:'amb',lamp:'vio',sun:'amb',rotate:'mint',calendar:'cy',moon:'vio'};
const CHIP={'Hit target':['check','mint'],'Missed it':['x','vio'],'Late Coffee':['coffee','amb'],'Late Meal':['utensils','cy'],'Screen Glow':['phone','vio'],'Morning Sun':['sun','amb']};
const TAG={evening:'vio',morning:'amb',naps:'cy',reset:'mint'};
function deco(){
 $$('.g-ic').forEach(e=>{const i=e.querySelector('[data-icon]');if(i&&!e.dataset.tone)e.dataset.tone=TONE[i.dataset.icon]||'mint'});
 $$('.ov-tile').forEach((e,i)=>{if(!e.dataset.tone)e.dataset.tone=['cy','amb','vio'][i]||'mint'});
 $$('.lc').forEach(e=>{const t=(e.querySelector('.lc-cat')||{}).textContent;if(t){const k=TAG[t.toLowerCase()]||'mint';e.dataset.tone=k;const c=e.querySelector('.lc-ic');if(c)c.dataset.tone=k;const g=e.querySelector('.lc-cat');if(g)g.dataset.tone=k}});
 $$('#v-log button, #v-log .chip').forEach(b=>{if(b.dataset.nx)return;const t=b.textContent.trim().replace(/\s+/g,' '),m=CHIP[t];if(m){b.dataset.nx=1;b.classList.add('nx-chip');b.dataset.tone=m[1];b.insertAdjacentHTML('afterbegin','<span class="ic" aria-hidden="true">'+ICONS[m[0]]+'</span>')}});
 $$('#v-comm .mem').forEach(m=>{const s=m.querySelector('svg'),n=m.querySelector('b');if(s&&n&&!s.querySelector('text')){s.insertAdjacentHTML('beforeend','<text x="40" y="46.500" text-anchor="middle">'+n.textContent.trim()[0]+'</text>')}});
}
let q;const run=()=>{cancelAnimationFrame(q);q=requestAnimationFrame(deco)};
new MutationObserver(run).observe(document.querySelector('.shell'),{childList:true,subtree:true});
deco();
})();
