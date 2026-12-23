// Cookie choice. Google Analytics, Contentsquare and the Meta Pixel load only after Accept.
// No choice yet, or Decline: none of them is requested at all.
// The choice is shared with the masterclass checkout through one cookie on our own domain.
(function(){
"use strict";
var me=document.currentScript||{getAttribute:function(){return null}};
var GA=me.getAttribute('data-ga'),CS=me.getAttribute('data-cs'),PX='1893956688650456';
var NAME='cca_consent',KEY='cca-consent-2',OLD='cca-consent',ROOT='confidentcreatoracademy.com';
var bar,running=false,host=location.hostname;
var onRoot=host===ROOT||host.slice(-ROOT.length-1)==='.'+ROOT;
// Pages that show a person's own details are never measured by Google Analytics or Contentsquare.
var PRIVATE=/^\/(account|dashboard|studio|certificate|verify)\//.test(location.pathname);

function read(){
  var m=document.cookie.match(/(?:^|; )cca_consent=(yes|no)/);if(m)return m[1];
  try{var v=localStorage.getItem(KEY);if(v==='yes'||v==='no')return v;
  // An earlier Decline still counts. An earlier Accept is asked again, because that notice did not name Contentsquare.
  if(localStorage.getItem(OLD)==='no')return 'no'}catch(e){}
  return null;
}
function save(v){
  document.cookie=NAME+'='+v+'; path=/; max-age=15552000; SameSite=Lax'+(onRoot?'; domain=.'+ROOT:'')+(location.protocol==='https:'?'; Secure':'');
  try{localStorage.setItem(KEY,v);localStorage.removeItem(OLD)}catch(e){}
}
function clearCookies(){
  document.cookie.split('; ').forEach(function(c){
    var n=c.split('=')[0];if(!/^(_ga|_gid|_gat|_cs_|_fbp|_fbc)/.test(n))return;
    ['','; domain='+host,'; domain=.'+host,'; domain=.'+ROOT].forEach(function(d){document.cookie=n+'=; path=/; max-age=0'+d});
  });
}
function add(src){var t=document.createElement('script');t.async=true;t.src=src;document.head.appendChild(t)}
function ga(){
  if(!GA||PRIVATE||window.gtag)return;
  window.dataLayer=window.dataLayer||[];window.gtag=function(){window.dataLayer.push(arguments)};
  var cfg={},r=document.referrer;
  // A certificate code can sit in the address of the page before this one: leave it out.
  if(r.indexOf(location.origin+'/')===0&&r.indexOf('?')>-1)cfg.page_referrer=r.split('?')[0];
  window.gtag('js',new Date());window.gtag('config',GA,cfg);
  add('https://www.googletagmanager.com/gtag/js?id='+GA);
  window.dispatchEvent(new Event('cca:measuring'));
}
function cs(){if(CS&&!PRIVATE)add(CS)}
function px(){
if(window.fbq)return;
!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');
fbq('init',PX);fbq('track','PageView');
window.addEventListener('message',function(e){var d=e.data,ok=false;try{ok=typeof d==='string'?d.indexOf('Tally.FormSubmitted')>-1:!!(d&&d.event==='Tally.FormSubmitted')}catch(_){}
if(ok&&window.fbq)fbq('track','Lead')});
}
function start(){if(running)return;running=true;ga();cs();px()}
function choose(v){
  save(v);hide();
  if(v==='yes'){start();return}
  if(GA)window['ga-disable-'+GA]=true;
  clearCookies();
  if(running)location.reload(); // the only sure way to stop tools that are already running on this page
}
function hide(){if(bar){bar.remove();bar=null}}
function show(){
if(bar)return;
var now=read();
bar=document.createElement('div');bar.className='consent';bar.setAttribute('role','region');bar.setAttribute('aria-label','Cookie notice');
bar.innerHTML='<p>May we use cookies to see how the site is used (Google Analytics and Contentsquare) and to measure our ads (Meta)? None of these run unless you accept. See our <a href="/cookies/">Cookie Policy</a>.'+(now?' <b>Your choice now: '+(now==='yes'?'accepted':'declined')+'.</b>':'')+'</p><div class="consent__btns"><button type="button" class="btn btn--ghost" data-c="no">Decline</button><button type="button" class="btn" data-c="yes">Accept</button></div>';
bar.addEventListener('click',function(e){var c=e.target.getAttribute&&e.target.getAttribute('data-c');if(c)choose(c)});
document.body.appendChild(bar);
}
var answer=read();
if(answer==='yes')start();else if(answer==='no')clearCookies();else show();
document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('[data-consent-open]');if(a){e.preventDefault();show()}});
})();
