/* hero.js — Overview hero: pointer tilt and shooting-star effects */
(()=>{const h=document.querySelector('.ov-hero');if(!h)return;const o=h.querySelector('.ov-orb svg');
h.addEventListener('pointermove',e=>{if(e.pointerType==='touch')return;const r=h.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;h.style.setProperty('--hx',x+'px');h.style.setProperty('--hy',y+'px');if(o){o.style.setProperty('--rx',((x/r.width-.5)*14).toFixed(1)+'deg');o.style.setProperty('--ry',((.5-y/r.height)*14).toFixed(1)+'deg')}},{passive:true});
h.addEventListener('pointerleave',()=>{if(o){o.style.setProperty('--rx','0deg');o.style.setProperty('--ry','0deg')}});
if(!matchMedia('(prefers-reduced-motion: reduce)').matches)[8,24,44].forEach((t,i)=>{const s=document.createElement('i');s.className='shoot';s.style.top=t+'%';s.style.animationDelay=(2.5+i*3.4)+'s';s.style.animationDuration=(8+i*2.2)+'s';h.appendChild(s)})})();
