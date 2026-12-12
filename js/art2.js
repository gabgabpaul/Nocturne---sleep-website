/* art2.js — Second art/illustration layer */
(function(){
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const V=(vb,b)=>'<svg viewBox="'+vb+'" aria-hidden="true">'+b+'</svg>';
const moon=(x,y,r,c)=>'<path d="M'+x+' '+y+'a'+r+' '+r+' 0 1 0 '+r*1.1+' '+r*1.5+'A'+r*.8+' '+r*.8+' 0 0 1 '+x+' '+y+'Z" fill="'+(c||'#FFC727')+'"/>';
const ART={
spl:V('0 0 400 150','<g fill="#FFF4DC"><circle cx="40" cy="30" r="1.8"/><circle cx="110" cy="62" r="1.4"/><circle cx="190" cy="22" r="2"/><circle cx="270" cy="52" r="1.5"/><circle cx="350" cy="26" r="1.8"/><circle cx="318" cy="84" r="1.2"/></g><path d="M0 110q70-34 150-12t140-14 110 8v58H0Z" fill="#141B3D"/><path d="M0 128q90-26 180-8t220-6v36H0Z" fill="#1E2A5A"/>'),
pro:V('0 0 120 84','<path d="M18 6h30l8 22H10Z" fill="#E8628F"/><rect x="31" y="28" width="5" height="26" fill="#F2A65A"/><rect x="20" y="52" width="28" height="8" rx="4" fill="#FFC727"/><rect x="64" y="38" width="44" height="26" rx="6" fill="#2B3A67"/><text x="86" y="57" text-anchor="middle" font-family="JetBrains Mono,monospace" font-size="13" font-weight="700" fill="#FF5C5C">3:00</text><path d="M72 14a9 9 0 0 1 17-3 7 7 0 0 1 11 6 6 6 0 0 1-3 8H72a6 6 0 0 1 0-11Z" fill="#8B7CFF"/><path d="M76 28l-2 5M85 28l-2 5M94 28l-2 5" stroke="#29FDBA" stroke-width="2.4" stroke-linecap="round"/><rect x="6" y="66" width="108" height="5" rx="2.5" fill="#1E2A5A"/>'),
b0:V('0 0 64 64','<circle cx="32" cy="32" r="29" fill="#2B3A67" stroke="#F2A65A" stroke-width="3"/><path d="M18 14l5 8h18l5-8v14H18Z" fill="#FFF4DC"/><ellipse cx="32" cy="40" rx="15" ry="15" fill="#FFF4DC"/><circle cx="26" cy="34" r="5" fill="#2B3A67"/><circle cx="38" cy="34" r="5" fill="#2B3A67"/><circle cx="26" cy="34" r="2" fill="#FFC727"/><circle cx="38" cy="34" r="2" fill="#FFC727"/><path d="M29 40h6l-3 5Z" fill="#F2A65A"/>'),
b1:V('0 0 64 64','<circle cx="32" cy="32" r="29" fill="#2B3A67" stroke="#8B7CFF" stroke-width="3"/><path d="M14 42a18 18 0 0 1 36 0Z" fill="#F2A65A"/><path d="M8 42h48v6H8Z" fill="#8B7CFF"/>'+moon(40,12,6)+'<circle cx="18" cy="18" r="1.6" fill="#FFF4DC"/>'),
b2:V('0 0 64 64','<circle cx="32" cy="32" r="29" fill="#2B3A67" stroke="#29FDBA" stroke-width="3"/><path d="M10 34q5-14 11 0t11 0 11 0 11 0" stroke="#29FDBA" stroke-width="3.5" stroke-linecap="round" fill="none"/><circle cx="32" cy="34" r="6" fill="#FFF4DC" stroke="#2B3A67" stroke-width="2"/><path d="M32 12v6M32 50v-6" stroke="#8B7CFF" stroke-width="3" stroke-linecap="round"/>'),
b3:V('0 0 64 64','<circle cx="32" cy="32" r="29" fill="#2B3A67" stroke="#FFC727" stroke-width="3"/><circle cx="32" cy="28" r="9" fill="#FFC727"/><path d="M32 10v4M14 28h4M46 28h4M19 15l3 3M45 15l-3 3" stroke="#FFC727" stroke-width="3" stroke-linecap="round"/><path d="M32 40v13M24 46q8 8 16 0M27 43h10" stroke="#FFF4DC" stroke-width="3" stroke-linecap="round" fill="none"/>'),
b4:V('0 0 64 64','<defs><linearGradient id="nbg" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#FFC727"/><stop offset="1" stop-color="#F2A65A"/></linearGradient></defs><circle cx="32" cy="32" r="29" fill="#2B3A67" stroke="url(#nbg)" stroke-width="3.5"/><path d="M16 22l6 6 10-12 10 12 6-6-3 16H19Z" fill="url(#nbg)"/><rect x="19" y="40" width="26" height="5" rx="2" fill="#FFC727"/><g fill="#FFF4DC"><circle cx="20" cy="52" r="1.6"/><circle cx="32" cy="54" r="1.6"/><circle cx="44" cy="52" r="1.6"/></g>'),
chair:V('0 0 64 64','<rect x="14" y="14" width="36" height="26" rx="10" fill="#8B7CFF"/><rect x="8" y="30" width="48" height="16" rx="8" fill="#F2A65A"/><rect x="18" y="26" width="28" height="12" rx="6" fill="#FFF4DC"/><path d="M16 46l-2 12M48 46l2 12" stroke="#2B3A67" stroke-width="4" stroke-linecap="round"/><path d="M44 4h7l-7 8h7M54 12h5l-5 6h5" stroke="#29FDBA" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" fill="none"/>'),
plane:V('0 0 120 64','<path d="M10 52Q60-12 110 52" stroke="#8B7CFF" stroke-width="2.5" stroke-dasharray="2 6" stroke-linecap="round" fill="none"/>'+moon(10,34,9)+'<circle cx="104" cy="44" r="8" fill="#FFC727"/><path d="M104 28v4M118 44h-4M114 32l-3 3" stroke="#FFC727" stroke-width="2.6" stroke-linecap="round"/><path d="M52 24l18-6 6 4-12 6 4 12-4 2-8-12-8 4-2-4Z" fill="#FFF4DC" transform="rotate(18 60 28)"/>'),
cyc:V('0 0 120 48','<path d="M4 34q14-28 28 0t28 0 28 0 28 0" stroke="#29FDBA" stroke-width="3.5" stroke-linecap="round" fill="none"/><path d="M4 40h112" stroke="#2B3A67" stroke-width="2"/>'+moon(96,6,7)+'<circle cx="32" cy="34" r="4" fill="#FFF4DC"/><circle cx="88" cy="34" r="4" fill="#FFF4DC"/>'),
burst:V('0 0 160 160','<g fill="#FFC727"><path d="M80 14l8 24 24 2-19 15 7 24-20-14-20 14 7-24-19-15 24-2Z"/></g><g fill="#29FDBA"><circle cx="24" cy="40" r="5"/><circle cx="140" cy="52" r="4"/><circle cx="130" cy="124" r="5"/></g><g fill="#F2A65A"><circle cx="30" cy="120" r="4"/><circle cx="82" cy="148" r="3"/></g><g fill="#8B7CFF"><rect x="110" y="16" width="8" height="8" rx="2" transform="rotate(20 114 20)"/><rect x="40" y="76" width="7" height="7" rx="2" transform="rotate(-20 43 80)"/></g>'),
rain:V('0 0 24 24','<path d="M7 14a4.500 4.500 0 0 1 1-8.800A5.500 5.500 0 0 1 18.500 7 3.800 3.800 0 0 1 18 14Z" fill="#8B7CFF"/><path d="M8 17l-1 3M12 17l-1 3M16 17l-1 3" stroke="#29FDBA" stroke-width="1.800" stroke-linecap="round"/>'),
brown:V('0 0 24 24','<path d="M2 12q2.500-8 5 0t5 0 5 0 5 0" stroke="#F2A65A" stroke-width="2.400" stroke-linecap="round" fill="none"/><path d="M2 18q2.500-6 5 0t5 0 5 0 5 0" stroke="#F2A65A" stroke-width="2" stroke-linecap="round" fill="none" opacity=".55"/>'),
sunm:V('0 0 24 24','<circle cx="12" cy="12" r="5" fill="#FFC727"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2" stroke="#FFC727" stroke-width="2" stroke-linecap="round"/>'),
moonm:V('0 0 24 24','<path d="M18 15A8 8 0 0 1 9 5a8 8 0 1 0 9 10Z" fill="#8B7CFF"/>'),
};
const CAT={Students:V('0 0 40 40','<path d="M4 12l16-7 16 7-16 7Z" fill="#8B7CFF"/><path d="M10 17v8q10 6 20 0v-8" fill="#2B3A67" stroke="#8B7CFF" stroke-width="2"/><path d="M34 14v10" stroke="#FFC727" stroke-width="2.4" stroke-linecap="round"/>'),
'Shift Work':V('0 0 40 40','<circle cx="20" cy="20" r="15" fill="#2B3A67"/><path d="M20 5a15 15 0 0 1 0 30Z" fill="#FFC727"/>'+moon(9,12,4,'#FFF4DC')),
'Early Birds':V('0 0 40 40','<circle cx="20" cy="26" r="9" fill="#FFC727"/><path d="M20 10v4M7 26h4M29 26h4M10 16l3 3M30 16l-3 3" stroke="#FFC727" stroke-width="2.400" stroke-linecap="round"/><path d="M2 34h36" stroke="#8B7CFF" stroke-width="3" stroke-linecap="round"/>'),
'Power Nappers':V('0 0 40 40','<rect x="4" y="16" width="30" height="18" rx="8" fill="#FFF4DC"/><path d="M12 26q2 2 4 0M22 26q2 2 4 0" stroke="#2B3A67" stroke-width="2" stroke-linecap="round" fill="none"/><path d="M28 4h6l-6 7h6" stroke="#29FDBA" stroke-width="2.400" stroke-linecap="round" stroke-linejoin="round" fill="none"/>')};
const RK=['Night Owl','Dusk Seeker','Cycle Tuner','Daylight Anchored','Sleep Architect'];
const css=`.nx-spl{position:absolute;left:0;right:0;bottom:0;width:100%;height:34vh;z-index:0;pointer-events:none;opacity:.95}.nx-spl svg{width:100%;height:100%;display:block}#splash-screen>*:not(.nx-spl){position:relative;z-index:1}
.nx-pro{float:right;width:96px;margin:0 0 6px 12px}.nx-pro svg,.nx-pm svg{display:block;width:100%}.nx-pm{display:none;width:150px;margin:0 auto 10px}.mo.biz .nx-pm{display:block}
.nx-bd{width:56px!important;height:56px!important;flex:none;animation:none!important;color:inherit!important}.nx-bd svg{width:100%;height:100%;display:block}
.mem>.nx-cat{width:40px;height:40px;margin-left:auto;flex:none;opacity:.95}.nx-cat svg{width:100%;height:100%;display:block}
.nx-wz{display:flex;justify-content:center;margin:6px 0 2px}.nx-wz svg{height:76px;width:auto;display:block}
.nx-bu{position:fixed;inset:0;display:grid;place-items:center;pointer-events:none;z-index:99}.nx-bu svg{width:180px;height:180px;animation:nxBu 1.3s cubic-bezier(.2,.9,.3,1.2) forwards}@keyframes nxBu{0%{transform:scale(.3) rotate(-12deg);opacity:0}30%{opacity:1;transform:scale(1.05) rotate(0)}100%{transform:scale(1.25);opacity:0}}
@media(prefers-reduced-motion:reduce){.nx-bu svg{animation:none;opacity:0}}
.nx-fl2{display:inline-block;vertical-align:-.1em;margin-right:6px;color:#FFC727;transform-origin:50% 100%}.nx-fl2.off{color:#7C8B9E;opacity:.6}.nx-fl2 svg{width:100%;height:100%;display:block}
[data-sn] .nx-sn{display:inline-block;width:16px;height:16px;vertical-align:-3px;margin-right:5px}.nx-sn svg{width:100%;height:100%;display:block}
.nx-sm{position:absolute;top:50%;width:18px;height:18px;margin:-9px 0 0 -9px;z-index:3;pointer-events:none;filter:drop-shadow(0 0 6px rgba(255,199,39,.45))}.nx-sm svg{width:100%;height:100%;display:block}`;
const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
const put=(el,cls,html,where)=>{const d=document.createElement('div');d.className=cls;d.innerHTML=html;el.insertAdjacentElement(where||'beforeend',d);return d};
/* one-time pieces */
const sp=$('#splash-screen');if(sp&&!$('.nx-spl',sp))put(sp,'nx-spl',ART.spl,'afterbegin');
const ov=$('.ov-pro > div');if(ov&&!$('.nx-pro',ov)){const h=$('h3',ov);if(h)put(h,'nx-pro',ART.pro,'beforebegin')}
const mb=$('#moB');if(mb&&!$('.nx-pm')){const d=put(mb,'nx-pm',ART.pro,'beforebegin')}
let lastM=null,tm;
const minOf=v=>typeof v==='number'?v:null;
function deco2(){
 /* rank badge */
 const h=$('#v-comm .mem h3');if(h){const m=/Lvl\s*(\d+)/.exec(h.textContent),ic=h.closest('.mem').querySelector('.ic');if(m&&ic){const i=Math.min(4,Math.max(0,+m[1]-1));if(ic.dataset.nxb!==String(i)){ic.dataset.nxb=i;ic.classList.add('nx-bd');ic.removeAttribute('style');ic.innerHTML=ART['b'+i];ic.setAttribute('role','img');ic.setAttribute('aria-label','Rank badge: '+RK[i])}}}
 /* community category glyphs */
 $$('#v-comm .pc.mem').forEach(c=>{if(c.querySelector('.nx-cat')||c.querySelector('h3'))return;const t=c.textContent;for(const k in CAT)if(t.includes(k)){const d=document.createElement('span');d.className='nx-cat';d.setAttribute('aria-hidden','true');d.innerHTML=CAT[k];c.appendChild(d);break}});
 /* wizard art */
 const g=typeof S!=='undefined'?S.goal:null,wa={wake:'#wk',bed:'#bd',nap:'chair',reset:'plane'};
 const ga={wake:'wake',bed:'bed'};
 const s2=$('#s2Lead'),s3=$('#s3Lead');
 if(s2&&g){let d=$('.nx-wz[data-s="2"]');if(!d)d=put(s2,'nx-wz','','afterend'),d.dataset.s='2';if(d.dataset.g!==g){d.dataset.g=g;d.setAttribute('aria-hidden','true');const src=$('[data-goal="'+g+'"] .g-ic svg');d.innerHTML=g==='nap'?ART.chair:g==='reset'?ART.plane:src?src.outerHTML:''}}
 if(s3&&!$('.nx-wz[data-s="3"]')){const d=put(s3,'nx-wz',ART.cyc,'afterend');d.dataset.s='3';d.setAttribute('aria-hidden','true')}
 /* sound icons */
 $$('[data-sn]').forEach(b=>{if(b.querySelector('.nx-sn')||b.dataset.sn==='off')return;const k=ART[b.dataset.sn];if(k){const s=document.createElement('span');s.className='nx-sn';s.setAttribute('aria-hidden','true');s.innerHTML=k;b.insertAdjacentElement('afterbegin',s)}});
 /* streak flame */
 const st1=$('#v-log .stats .pc b.num');if(st1&&typeof ICONS!=='undefined'){const n=parseInt(st1.textContent,10)||0;let f=st1.querySelector('.nx-fl2');if(!f){f=document.createElement('span');f.setAttribute('aria-hidden','true');f.innerHTML=ICONS.flame;st1.insertAdjacentElement('afterbegin',f)}f.className='nx-fl2'+(n?'':' off');const z=Math.round(16+Math.min(n,14)*1.4);f.style.width=f.style.height=z+'px'}
 /* sky markers */
 const sk=$('#ovSky');if(sk&&typeof SOL!=='undefined'&&SOL&&SOL.length>1){const key=SOL[0]+'|'+SOL[1];if(sk.dataset.nxs!==key){$$('.nx-sm',sk).forEach(e=>e.remove());[[SOL[0],ART.sunm],[SOL[1],ART.moonm]].forEach(([m,a])=>{const d=document.createElement('span');d.className='nx-sm';d.style.left=(((m%1440)+1440)%1440/1440*100)+'%';d.innerHTML=a;sk.appendChild(d)});sk.dataset.nxs=key}}
 /* mastery burst */
 const lp=$('#v-learn .pc p');if(lp){const m=/^(\d+)\s+of/.exec(lp.textContent);if(m){const n=+m[1];if(lastM!==null&&n>lastM&&!matchMedia('(prefers-reduced-motion: reduce)').matches){const b=put(document.body,'nx-bu',ART.burst);b.setAttribute('aria-hidden','true');setTimeout(()=>b.remove(),1400)}lastM=n}}
}
const run=()=>{cancelAnimationFrame(tm);tm=requestAnimationFrame(()=>{try{deco2()}catch(e){}})};
new MutationObserver(run).observe(document.body,{childList:true,subtree:true});
run();
})();
