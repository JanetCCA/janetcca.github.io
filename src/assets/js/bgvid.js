// Slow background loops behind chosen blocks. Loads only near the screen, pauses when away.
(function(){var els=document.querySelectorAll('[data-bgvid]');if(!els.length)return;
var rm=matchMedia('(prefers-reduced-motion: reduce)').matches,sd=navigator.connection&&navigator.connection.saveData,small=matchMedia('(max-width: 700px)').matches;
els.forEach(function(s){var b='/assets/video/bg/'+s.getAttribute('data-bgvid');
var v=document.createElement('video');v.className='bgvid';v.muted=true;v.defaultMuted=true;v.loop=true;v.playsInline=true;v.setAttribute('playsinline','');v.setAttribute('muted','');v.setAttribute('aria-hidden','true');v.setAttribute('tabindex','-1');v.preload='none';v.poster=b+'-poster.jpg?v=8';
var sh=document.createElement('span');sh.className='bgvid-shade';sh.setAttribute('aria-hidden','true');
s.classList.add('has-bgvid','bgvid--'+s.getAttribute('data-bgvid'));s.insertBefore(sh,s.firstChild);s.insertBefore(v,s.firstChild);
if(rm||sd||!('IntersectionObserver' in window))return;var loaded=false;
new IntersectionObserver(function(e){if(e[0].isIntersecting){if(!loaded){v.src=b+(small?'-mobile.mp4?v=8':'-desktop.mp4?v=8');loaded=true}var p=v.play();if(p&&p.catch)p.catch(function(){})}else if(loaded)v.pause()},{rootMargin:'250px 0px'}).observe(s)})})();
