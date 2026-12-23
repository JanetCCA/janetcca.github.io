(function(){
'use strict';
if(document.documentElement.classList.contains('calm'))return;
var top=document.querySelector('.page-top');
if(document.querySelector('.article'))return;
if(!top||(navigator.connection&&navigator.connection.saveData))return;
var rm=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
var loader=document.getElementById('ld');
var loaderReady=!loader||loader.classList.contains('ld--gone');
var dropTimer=0;
window.addEventListener('cca:loader-finished',function(){loaderReady=true;if(started&&!top.classList.contains('alive--off')&&!rm&&!dropTimer){dropTimer=0;drop()}},{once:true});
var P={
mic:'<path d="M12 3a3 3 0 0 0-3 3v5a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3z"/><path d="M6 11a6 6 0 0 0 12 0M12 17v4M9 21h6"/>',
megaphone:'<path d="M3 10v4h3l7 4V6L6 10H3z"/><path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a7.5 7.5 0 0 1 0 11"/>',
chart:'<path d="M4 20V4M4 20h16"/><path d="M8 15l4-4 3 3 5-6"/>',
chat:'<path d="M5 5h14a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1h-8l-5 4v-4H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z"/>',
target:'<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r=".8"/>',
bulb:'<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/>',
book:'<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2V5z"/><path d="M8 7h7"/>',
play:'<circle cx="12" cy="12" r="9"/><path d="M10 8.5l5.5 3.5-5.5 3.5z"/>',
star:'<path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.8 6.8 19.6l1-5.8L3.5 9.7l5.9-.9z"/>',
heart:'<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
mail:'<rect x="3.5" y="5.5" width="17" height="13" rx="2"/><path d="M4 7l8 6 8-6"/>',
calendar:'<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M8 3v4M16 3v4"/>',
pen:'<path d="M4 20l1-4L16 5l3 3L8 19l-4 1z"/><path d="M14 7l3 3"/>'};
var sets={dashboard:['book','play','star','bulb'],work:['megaphone','chart','chat','target'],learn:['book','bulb','play','star'],speaking:['mic','chat','star','calendar'],'case-studies':['chart','target','star','heart'],blog:['pen','book','bulb','chat'],contact:['chat','mail','heart','calendar'],start:['target','star','bulb','play'],resources:['book','bulb','star','pen'],waitlist:['calendar','star','heart','mail'],hub:['star','book','target','bulb']};
var key=location.pathname.split('/')[1]||'';
var names=sets[key]||['star','bulb','heart','chat'];
var T={
dashboard:['Everything for your programmes is in one place.','Pick up any lesson where you left off.','Finish every lesson. You are doing well.','Questions? Ask in the lesson discussion.'],
work:['Speaking, training and advisory, led by Janet Gathuru.','Social media marketing that helps the right people find you.','Not sure which fits? Send an enquiry and we will point you right.','Start with what you want to be known for.'],
learn:['Training for professionals, teams and organisations.','Learn the marketing that makes you discoverable.','Open a programme to see what it covers.','Start with the programme that fits where you are.'],
speaking:['Janet speaks on social media marketing and visibility.','Want Janet at your event? Use the contact page.','Past stages include Rotaract and Rotary chapters.','Tell us your date and we will take it from there.'],
'case-studies':['Real client results, with identities kept private.','Each case study names the service behind the result.','Brands and organisations we have worked with.','Thank you to every client who trusted us.'],
blog:['Written by Janet and contributing writers.','Browse by series to follow one topic.','Ideas on being discoverable, trusted and chosen.','Tap a series tag to see all its articles.'],
contact:['Send an enquiry and we will reply by email.','You can also email us directly.','Thank you for reaching out.','Tell us your date and we will plan around it.'],
start:['Not sure where to begin? You are in the right place.','Pick the offer that matches your goal.','Small, clear steps first.','See what each option includes.'],
resources:['Practical resources for creators and professionals.','Tools to help you be found online.','Pick what helps you most right now.','Written by the CCA team.'],
waitlist:['Join the waitlist to hear when doors open.','Be among the first to know.','Thank you for your interest.','Leave your email and we will tell you first.'],
hub:['Your student space.','Find your materials in one place.','Set your next goal.','Questions? Contact us any time.']};
var tips=T[key]||['Become discoverable, trusted and chosen.','Practical marketing, explained simply.','Built with care in Nairobi.','Questions? We would love to hear from you.'];
var bg=document.createElement('div');bg.className='alive__bg';bg.setAttribute('aria-hidden','true');
bg.innerHTML='<i class="alive__b alive__b1"></i><i class="alive__b alive__b2"></i>';
top.insertBefore(bg,top.firstChild);
var h=top.querySelector('h1');
if(h)h.insertAdjacentHTML('beforeend','<svg class="alive__ul" viewBox="0 0 160 14" aria-hidden="true" focusable="false"><path d="M2 9C28 3 52 12 80 6s56 4 78-2" pathLength="1"/></svg>');
var layer=document.createElement('div');layer.className='alive';layer.setAttribute('aria-hidden','true');
var items=names.map(function(n){var el=document.createElement('span');el.className='alive__i';el.innerHTML='<svg viewBox="0 0 24 24">'+P[n]+'</svg>';layer.appendChild(el);return{el:el,x:0,y:0,vx:0,vy:0,rest:true,drag:false};});
var tip=document.createElement('div');tip.className='alive__tip';layer.appendChild(tip);var tt=0;
function say(i){tip.textContent=tips[i];tip.classList.add('on');var it=items[i],tw=tip.offsetWidth,th=tip.offsetHeight;var x=Math.max(8,Math.min(W-tw-8,it.x+S/2-tw/2));var y=it.y-th-10;if(y<8)y=Math.min(H-th-8,it.y+S+10);tip.style.transform='translate3d('+x.toFixed(0)+'px,'+y.toFixed(0)+'px,0)';clearTimeout(tt);tt=setTimeout(function(){tip.classList.remove('on')},4200)}
top.appendChild(layer);
var W=0,H=0,S=48,G=2000,E=.42,raf=0,last=0,gx=0,tilt=0,docked=false,cling=false,clingS=0,stickV=76,sc=1,homeT=0;
function measure(){S=items[0].el.offsetWidth||48;if(docked){W=document.documentElement.clientWidth;H=window.innerHeight}else{W=top.clientWidth;H=top.clientHeight}}
function fr(){return docked?{left:0,top:0}:top.getBoundingClientRect()}
function vh(){return(S-S*sc)/2}
function xmin(){return docked?2-vh():4}
function xmax(){return docked?W-S*sc-vh()-2:W-S-4}
function slotX(i){var s=S*sc,m=8,g=s*.18+3;var v=i<2?m+i*(s+g):W-m-s-(3-i)*(s+g);return v-vh()}
function floor(){return docked?H-78-S*sc-vh():Math.max(0,H-S-8)}
function stick(){var h=document.querySelector('header');var b=h?h.getBoundingClientRect().bottom:0;return Math.max(0,b)+8}
function place(it){if(cling){var w=Math.sin(performance.now()/65+items.indexOf(it)*1.9);it.el.style.transform='translate3d('+(it.x+top.getBoundingClientRect().left).toFixed(1)+'px,'+stickV.toFixed(1)+'px,0) rotate('+(w*12).toFixed(1)+'deg) scale('+(1+w*.05).toFixed(3)+')';return}var q='';if(it.sq>.02){var a=it.sqa||0;q=' rotate('+a.toFixed(3)+'rad) scale('+(1-.3*it.sq).toFixed(3)+','+(1+.22*it.sq).toFixed(3)+') rotate('+(-a).toFixed(3)+'rad)'}it.el.style.transform='translate3d('+it.x.toFixed(1)+'px,'+it.y.toFixed(1)+'px,0)'+(docked?' scale('+sc.toFixed(3)+')':'')+(it.rot?' rotate('+it.rot.toFixed(3)+'rad)':'')+q}
function layout(){var narrow=W<700;items.forEach(function(it,i){var x=narrow?W*(.40+i*.14)-S/2:W*(.56+i*.1)-S/2;it.x=Math.max(4,Math.min(W-S-4,x));it.y=floor();it.rest=true;place(it);if(rm)it.el.classList.add('on')})}
function wake(){if(!raf){last=performance.now();raf=requestAnimationFrame(step)}}
function rnd(a,b){return a+Math.random()*(b-a)}
function drop(){items.forEach(function(it,i){it.x=rnd(xmin(),Math.max(xmin()+1,xmax()));it.y=-S-rnd(0,200)-i*30;it.vy=rnd(0,120);it.vx=rnd(-1,1)*rnd(60,260)+tilt*340;it.rest=false;it.landed=false;place(it);it.el.classList.add('on')});wake()}
function collide(){var any=false,R=S*sc/2*.96,e=.86,i,k;
for(i=0;i<items.length;i++)for(k=i+1;k<items.length;k++){var a=items[i],b=items[k];if(a.rest&&b.rest&&!a.drag&&!b.drag)continue;
var dx=b.x-a.x,dy=b.y-a.y,d=Math.sqrt(dx*dx+dy*dy)||.01,m=2*R;if(d>=m)continue;
var nx=dx/d,ny=dy/d,ov=m-d,am=a.drag?0:1,bm=b.drag?0:1,tot=am+bm;if(!tot)continue;
a.x-=nx*ov*am/tot;a.y-=ny*ov*am/tot;b.x+=nx*ov*bm/tot;b.y+=ny*ov*bm/tot;
var avx=a.drag?(a.dvx||0):a.vx,avy=a.drag?(a.dvy||0):a.vy,bvx=b.drag?(b.dvx||0):b.vx,bvy=b.drag?(b.dvy||0):b.vy;
var vn=(bvx-avx)*nx+(bvy-avy)*ny;
if(vn<0){var J=-(1+e)*vn;if(!a.drag){a.vx-=nx*J*bm/tot;a.vy-=ny*J*bm/tot}if(!b.drag){b.vx+=nx*J*am/tot;b.vy+=ny*J*am/tot}
var s=Math.min(1,-vn/900);if(s>.12){var ang=Math.atan2(ny,nx);a.sq=Math.max(a.sq||0,s);b.sq=Math.max(b.sq||0,s);a.sqa=b.sqa=ang}}
if(a.rest&&!a.drag){a.rest=false;a.landed=true}if(b.rest&&!b.drag){b.rest=false;b.landed=true}any=true}
return any}
function step(t,man){var dt=Math.min(.033,(t-last)/1000||.016);last=t;var awake=false,fl=floor(),Ee=mar?.6:E;
items.forEach(function(it,idx){if(it.drag||it.rest)return;
if(docked&&it.home&&it.landed){it.vx+=(slotX(it.slot)-it.x)*36*dt;it.vx*=.94}else{it.vx+=gx*dt;if(it.vx>1800)it.vx=1800;else if(it.vx<-1800)it.vx=-1800}
it.vy+=G*gyf*dt;if(it.vy<-1600)it.vy=-1600;if(mar){it.vx*=Math.exp(-.8*dt);it.vy*=Math.exp(-.3*dt);it.rot=(it.rot||0)+it.vx*dt/(S*sc*.5)}it.x+=it.vx*dt;it.y+=it.vy*dt;
if(it.y>fl){it.y=fl;it.landed=true;if(Math.abs(it.vy)>650){it.sq=Math.min(1,Math.abs(it.vy)/1500);it.sqa=Math.PI/2}if(Math.abs(it.vy)>70){it.vy=-it.vy*Ee}else{it.vy=0}it.vx*=(mar?.985:.9)}
if(it.y<0&&it.vy<0){it.y=0;if(Math.abs(it.vy)>650){it.sq=Math.min(1,Math.abs(it.vy)/1500);it.sqa=Math.PI/2}it.vy=Math.abs(it.vy)>70?-it.vy*Ee:0}
if(it.x<xmin()){it.x=xmin();it.vx=-it.vx*Ee}
if(it.x>xmax()){it.x=xmax();it.vx=-it.vx*Ee}
var hm=docked&&it.home&&it.landed;
if(((it.y>=fl-.5&&gyf>.05)||(it.y<=.5&&gyf<-.05))&&it.vy===0&&Math.abs(it.vx)<12&&(!hm||Math.abs(it.x-slotX(it.slot))<1.5)){it.rest=true;it.vx=0;it.y=gyf<-.05?0:fl;if(hm)it.x=slotX(it.slot)}else awake=true;
place(it)});
if(!cling&&collide())awake=true;
items.forEach(function(it){if(!mar&&it.rot){it.rot*=Math.exp(-dt*4);if(Math.abs(it.rot)<.01)it.rot=0;place(it);awake=true}if(it.sq>.02){it.sq*=Math.exp(-dt*9);if(it.sq<=.02)it.sq=0;place(it);awake=true}});
if(items.some(function(i){return i.drag}))awake=true;
if(!man)raf=awake?requestAnimationFrame(step):0}
items.forEach(function(it,idx){var el=it.el,ox=0,oy=0,lx=0,ly=0,lt=0,vx=0,vy=0,sx=0,sy=0,st=0,mv=0;
el.addEventListener('pointerdown',function(e){sx=e.clientX;sy=e.clientY;st=e.timeStamp;mv=0;tip.classList.remove('on');it.drag=true;it.rest=false;it.home=false;var r=fr();ox=e.clientX-r.left-it.x;oy=e.clientY-r.top-it.y;lx=e.clientX;ly=e.clientY;lt=e.timeStamp;vx=vy=0;try{el.setPointerCapture(e.pointerId)}catch(_){}el.classList.add('is-drag');e.preventDefault()});
el.addEventListener('pointermove',function(e){if(!it.drag)return;if(Math.abs(e.clientX-sx)+Math.abs(e.clientY-sy)>7)mv=1;var r=fr();it.x=Math.max(xmin(),Math.min(xmax(),e.clientX-r.left-ox));it.y=Math.max(0,Math.min(H-S,e.clientY-r.top-oy));var dt=(e.timeStamp-lt)/1000;if(dt>0){vx=.6*vx+.4*(e.clientX-lx)/dt;vy=.6*vy+.4*(e.clientY-ly)/dt}lx=e.clientX;ly=e.clientY;lt=e.timeStamp;it.dvx=vx;it.dvy=vy;place(it);wake()});
function up(e){if(!it.drag)return;it.drag=false;it.dvx=it.dvy=0;if(e&&e.type==='pointerup'&&!mv&&e.timeStamp-st<600)say(idx);el.classList.remove('is-drag');if(e&&e.timeStamp-lt>90){vx=vy=0}it.vx=Math.max(-1400,Math.min(1400,vx));it.vy=Math.max(-1400,Math.min(1400,vy));wake()}
el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up)});
items.forEach(function(it,i){it.slot=i;it.landed=true});
measure();layout();
var started=false;
var tiltFlat=true,gotEv=false,gyf=1,vflat=true,mar=false,lvT=0;
function onTilt(e){var g=e.gamma,b=e.beta;if(g==null||b==null)return;gotEv=true;var a=((screen.orientation&&typeof screen.orientation.angle==='number')?screen.orientation.angle:(window.orientation||0));a=((a%360)+360)%360;var rb=b*Math.PI/180,rg=g*Math.PI/180,gxd=Math.sin(rg)*Math.cos(rb),gyd=-Math.sin(rb),sx,sy;if(a===90){sx=-gyd;sy=-gxd}else if(a===180){sx=-gxd;sy=gyd}else if(a===270){sx=gyd;sy=gxd}else{sx=gxd;sy=-gyd}var t=Math.abs(sx)<.07?0:sx-(sx>0?.07:-.07);var target=Math.max(-1,Math.min(1,t*2.6));tilt+=(target-tilt)*.3;if(Math.abs(tilt)<.02)tilt=0;gx=tilt*G*.9;
var tg=Math.max(-1,Math.min(1,sy/.6));gyf+=(tg-gyf)*.2;if(Math.abs(gyf-tg)<.01)gyf=tg;
var lv=Math.abs(tilt)<.06&&sy>.45;
if(!lv){if(lvT){clearTimeout(lvT);lvT=0}tiltFlat=false;vflat=false;mar=true;
if(!cling&&(docked||!top.classList.contains('alive--off'))){items.forEach(function(it){if(!it.drag){it.rest=false;it.home=false}});wake()}}
else if(mar&&!lvT){lvT=setTimeout(function(){lvT=0;mar=false;tiltFlat=true;vflat=true;if(docked&&!cling){items.forEach(function(it){if(!it.drag){it.home=true;it.rest=false}});wake()}},450)}}
function showAsk(ask){if(document.querySelector('.alive__ask'))return;try{if(sessionStorage.getItem('aliveAskNo'))return}catch(_){}
var p=document.createElement('div');p.className='alive__ask';p.setAttribute('role','group');p.setAttribute('aria-label','Tilt to play');
p.innerHTML='<span>Tilt your phone to roll the icons?</span><button type="button" class="alive__ask-y">Yes</button><button type="button" class="alive__ask-n" aria-label="Not now">\u2715</button>';
document.body.appendChild(p);requestAnimationFrame(function(){p.classList.add('on')});
function close(){p.classList.remove('on');setTimeout(function(){if(p.parentNode)p.parentNode.removeChild(p)},300)}
p.querySelector('.alive__ask-y').addEventListener('click',function(){ask();close()});
p.querySelector('.alive__ask-n').addEventListener('click',function(){try{sessionStorage.setItem('aliveAskNo','1')}catch(_){}close()});
setTimeout(close,15000)}
if(!rm&&'DeviceOrientationEvent' in window&&matchMedia('(pointer:coarse)').matches){var DO=window.DeviceOrientationEvent;
if(typeof DO.requestPermission==='function'){var was=false;try{was=sessionStorage.getItem('aliveTilt')==='1'}catch(_){}
if(was)window.addEventListener('deviceorientation',onTilt);
var ask=function(){try{DO.requestPermission().then(function(s){if(s==='granted'){try{sessionStorage.setItem('aliveTilt','1')}catch(_){}window.addEventListener('deviceorientation',onTilt);setTimeout(function(){if(!cling)drop()},150)}}).catch(function(){})}catch(_){}};
setTimeout(function(){if(!gotEv)showAsk(ask)},was?1800:2200)}
else window.addEventListener('deviceorientation',onTilt)}
function vis(v){top.classList.toggle('alive--off',!v);if(docked||cling)return;if(v&&!started){started=true;if(!rm){if(loaderReady)drop();else return}}if(!v&&dropTimer){clearTimeout(dropTimer);dropTimer=0}}
if('IntersectionObserver' in window)new IntersectionObserver(function(e){vis(e[0].isIntersecting)},{threshold:.2}).observe(top);else vis(true);
function clingTick(){if(!cling)return;items.forEach(place);requestAnimationFrame(clingTick)}
function toCling(){cling=true;requestAnimationFrame(clingTick);started=true;stickV=stick();document.body.appendChild(layer);layer.classList.add('alive--fixed','alive--cling');tip.classList.remove('on');clingS=window.scrollY;items.forEach(function(it){it.drag=false;it.rest=true;it.vx=0;it.vy=0;it.el.classList.add('on');place(it)})}
function toBannerQuiet(){cling=false;top.appendChild(layer);layer.classList.remove('alive--fixed','alive--cling');measure();items.forEach(function(it){it.y=floor();it.rest=true;it.vx=0;it.vy=0;place(it)})}
function toDock(fc){var bx=top.getBoundingClientRect().left;if(fc){cling=false;layer.classList.remove('alive--cling')}docked=true;started=true;sc=.82;var pm=[0,1,2,3].sort(function(){return Math.random()-.5});document.body.appendChild(layer);layer.classList.add('alive--fixed');tip.classList.remove('on');measure();items.forEach(function(it,i){it.slot=pm[i];it.landed=false;it.drag=false;it.home=tiltFlat;it.vx=0;it.vy=0;if(rm){it.x=slotX(it.slot);it.y=floor();it.rest=true;it.el.classList.add('on')}else if(fc){it.x=it.x+bx;it.y=stickV;it.vx=rnd(-1,1)*rnd(40,240)+tilt*340;it.vy=rnd(-60,60);it.rest=false;it.el.classList.add('on')}else{it.x=rnd(xmin(),xmax());it.y=-S-rnd(0,200)-i*40;it.vx=rnd(-1,1)*rnd(40,240)+tilt*340;it.rest=false;it.el.classList.add('on')}place(it)});if(!rm)wake()}
function toBanner(){docked=false;started=true;sc=1;top.appendChild(layer);layer.classList.remove('alive--fixed');tip.classList.remove('on');measure();items.forEach(function(it){it.home=false});layout();if(!rm)drop()}
var sT=0;
function onScroll(){if(mar&&docked&&!cling&&!rm){var tn=performance.now();if(tn-last>24){items.forEach(function(it){if(!it.drag&&it.rest){it.rest=false;it.home=false}});if(!last)last=tn;step(tn,true)}}if(sT)return;sT=requestAnimationFrame(function(){sT=0;var r=top.getBoundingClientRect();
if(!rm){var nat=r.top+Math.max(0,top.clientHeight-S-8),sv=stick();stickV=sv;
if(cling){if(nat>=sv)toBannerQuiet();else if(window.scrollY-clingS>150||r.bottom<-20)toDock(true);else items.forEach(place);return}
if(docked){if(nat>=sv+40){toBanner();return}}else{if(nat<sv)toCling();return}}
else{var want=r.bottom<-20;if(want!==docked){if(want)toDock();else toBanner();return}}
if(docked){sc=Math.max(.5,.82-Math.max(0,-r.bottom)/3600);measure();items.forEach(function(it,i){if(it.rest&&!mar){it.y=floor();if(it.home)it.x=slotX(it.slot)}else if(it.y>floor())it.y=floor();place(it)});
if(!homeT)homeT=setTimeout(function(){homeT=0;if(!docked||!tiltFlat)return;items.forEach(function(it){if(!it.drag){it.home=true;it.rest=false}});wake()},500)}})}
window.addEventListener('scroll',onScroll,{passive:true});
window.addEventListener('cca:drop',function(){if(docked)toBanner();else if(cling){toBannerQuiet();drop()}else if(started&&!rm){measure();drop()}});
window.addEventListener('resize',function(){measure();items.forEach(function(it,i){it.x=Math.max(xmin(),Math.min(xmax(),it.x));if(it.rest){it.y=floor();if(docked&&it.home)it.x=slotX(it.slot)}else it.y=Math.min(it.y,floor());place(it)})});
onScroll();
})();
