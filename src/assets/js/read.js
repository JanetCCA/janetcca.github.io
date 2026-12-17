// Reading buddy: a progress line under the menu with a little paper plane and a friendly countdown.
(function(){var a=document.querySelector('.article .prose,.article,.legal');var h=document.querySelector('.site-head');if(!a||!h)return;
var words=(a.innerText||'').trim().split(/\s+/).length;if(words<250)return;var mins=Math.max(1,Math.round(words/220));
var rm=matchMedia('(prefers-reduced-motion: reduce)').matches;
var r=document.createElement('div');r.className='rp';r.setAttribute('aria-hidden','true');
r.innerHTML='<div class="rp__track"></div><div class="rp__bar"></div><div class="rp__tip"><svg viewBox="0 0 24 24" width="26" height="26"><path d="M2 11.5 21.5 3 15 21l-3.6-7.4z" fill="currentColor"/><path d="M11.4 13.6 21.5 3" stroke="var(--paper,#fdf6f0)" stroke-width="1.3" fill="none"/></svg></div><div class="rp__lbl"></div>';
h.appendChild(r);var bar=r.querySelector('.rp__bar'),tip=r.querySelector('.rp__tip'),lbl=r.querySelector('.rp__lbl');
var t=0,lastY=scrollY,last='',tilt=0,done=false;
function msg(p){if(p>=.985)return'You made it! \uD83C\uDF89';if(p>=.45&&p<=.55)return'Halfway there! \u2728';var left=Math.ceil(mins*(1-p));if(p<.12)return"Let's go! "+mins+' min read';if(left<=1)return'Almost there\u2026';return left+' min to go'}
function u(){t=0;var x=a.getBoundingClientRect(),span=a.offsetHeight-innerHeight*.55,p=Math.max(0,Math.min(1,-(x.top-h.offsetHeight)/(span>0?span:1)));
var w=r.offsetWidth;bar.style.transform='scaleX('+p+')';var px=p*w;tip.style.transform='translateX('+px+'px) rotate('+tilt+'deg)';
var lw=lbl.offsetWidth,lx=Math.max(8,Math.min(w-lw-8,px-lw/2));lbl.style.transform='translateX('+lx+'px)';
var m=msg(p);if(m!==last){last=m;lbl.textContent=m;if(!rm){lbl.classList.remove('pop');void lbl.offsetWidth;lbl.classList.add('pop')}}
r.classList.toggle('is-on',p>.01);if(p>=.985&&!done){done=true;r.classList.add('is-done')}else if(p<.95&&done){done=false;r.classList.remove('is-done')}}
addEventListener('scroll',function(){var dy=scrollY-lastY;lastY=scrollY;tilt=rm?0:Math.max(-18,Math.min(18,dy*.6));if(!t){t=1;requestAnimationFrame(u)}clearTimeout(r._s);r._s=setTimeout(function(){tilt=0;u()},160)},{passive:true});
addEventListener('resize',u);u()})();
