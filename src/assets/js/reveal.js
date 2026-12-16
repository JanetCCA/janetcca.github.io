(function(){
  var reduce=window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if(reduce||!("IntersectionObserver" in window))return;
  var sel=".proof-card,.panel,.series-card,.ladder__stage,.topic,.facts,.author,.cca-block,.prose>h2,.prose>table,.post-list>li,.sec,.founder,.learn-rec";
  var els=[].slice.call(document.querySelectorAll(sel));
  document.documentElement.classList.add("js-reveal");
  var seen=new Map();
  els.forEach(function(el){
    var p=el.parentNode,n=seen.get(p)||0;seen.set(p,n+1);
    el.classList.add("reveal");el.style.transitionDelay=(n%4)*90+"ms";
  });
  function count(el){
    var m=/^(\+?)(\d[\d,]*\.?\d*)(.*)$/.exec(el.textContent.trim());
    if(!m)return;
    var raw=m[2],dec=(raw.split(".")[1]||"").length,target=parseFloat(raw.replace(/,/g,""));
    if(!isFinite(target)||target<10)return;
    var t0=null,dur=1100;
    function fmt(v){var s=v.toFixed(dec);var parts=s.split(".");if(raw.indexOf(",")>-1)parts[0]=parts[0].replace(/\B(?=(\d{3})+(?!\d))/g,",");return parts.join(".");}
    function step(t){if(!t0)t0=t;var k=Math.min(1,(t-t0)/dur),e=1-Math.pow(1-k,3);el.textContent=m[1]+fmt(target*e)+m[3];if(k<1)requestAnimationFrame(step);}
    requestAnimationFrame(step);
  }
  var io=new IntersectionObserver(function(es){
    es.forEach(function(e){
      if(!e.isIntersecting)return;
      e.target.classList.add("in");io.unobserve(e.target);
      var v=e.target.querySelector&&e.target.querySelector(".proof-card__v");if(v)count(v);
    });
  },{rootMargin:"0px 0px -8% 0px",threshold:0.08});
  els.forEach(function(el){io.observe(el);});
})();
