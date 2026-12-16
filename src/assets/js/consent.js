(function(){
var K='cca-consent',PX='1893956688650456',bar;
function g(){try{return localStorage.getItem(K)}catch(e){return null}}
function s(v){try{localStorage.setItem(K,v)}catch(e){}}
function px(){
if(window.fbq)return;
!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');
fbq('init',PX);fbq('track','PageView');
window.addEventListener('message',function(e){var d=e.data,ok=false;try{ok=typeof d==='string'?d.indexOf('Tally.FormSubmitted')>-1:!!(d&&d.event==='Tally.FormSubmitted')}catch(_){}
if(ok&&window.fbq)fbq('track','Lead')});
}
function hide(){if(bar){bar.remove();bar=null}}
function show(){
if(bar)return;
bar=document.createElement('div');bar.className='consent';bar.setAttribute('role','region');bar.setAttribute('aria-label','Cookie notice');
bar.innerHTML='<p>We use cookies to understand how the site is used and, if you agree, to measure our ads. See our <a href="/cookies/">Cookie Policy</a>.</p><div class="consent__btns"><button type="button" class="btn btn--ghost" data-c="no">Decline</button><button type="button" class="btn" data-c="yes">Accept</button></div>';
bar.addEventListener('click',function(e){var c=e.target.getAttribute&&e.target.getAttribute('data-c');if(!c)return;s(c);if(c==='yes')px();hide()});
document.body.appendChild(bar);
}
if(g()==='yes')px();else if(g()!=='no')show();
document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('[data-consent-open]');if(a){e.preventDefault();show()}});
})();
