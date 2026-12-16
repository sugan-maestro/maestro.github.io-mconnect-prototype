(function(){
var d=document,root=d.documentElement,q=function(s,c){return [].slice.call((c||d).querySelectorAll(s));};
var reduced=matchMedia('(prefers-reduced-motion: reduce)').matches,fine=matchMedia('(hover: hover) and (pointer: fine)').matches;
var hdr=d.getElementById('hdr');
/* header glass and progress line run for everyone; the line is information, not decoration */
var bar=d.createElement('div');bar.className='sprog';bar.setAttribute('aria-hidden','true');if(hdr)hdr.appendChild(bar);
var ticking=false,hero3d=null;
function onScroll(){if(ticking)return;ticking=true;requestAnimationFrame(function(){ticking=false;
  var y=window.scrollY,h=root.scrollHeight-innerHeight;
  bar.style.setProperty('--p',h>0?Math.min(1,y/h):0);
  if(hdr)hdr.classList.toggle('scrolled',y>8);
  if(hero3d){var p=Math.min(1,y/420),a=hero3d.base;hero3d.el.style.setProperty('--hx',(a*(1-p)).toFixed(2)+'deg');hero3d.el.style.setProperty('--hy',(-a*.5*(1-p)).toFixed(2)+'deg');}
});}
addEventListener('scroll',onScroll,{passive:true});
if(reduced||!('IntersectionObserver' in window)){q('.fi').forEach(function(e){e.classList.add('in')});onScroll();return;}
root.classList.add('mo');

/* 1. kinetic headings: split into words (the HTML source keeps plain text for search engines) */
function split(el){var i=0;(function walk(n){[].slice.call(n.childNodes).forEach(function(c){
  if(c.nodeType===3){var f=d.createDocumentFragment();c.textContent.split(/(\s+)|(?<=[-\u2010\u2013\u2014\/])(?=\S)/).forEach(function(p){if(!p)return;
    if(/^\s+$/.test(p)){f.appendChild(d.createTextNode(p));return;}
    var o=d.createElement('span'),s=d.createElement('span');o.className='w';s.textContent=p;s.style.setProperty('--i',i++);o.appendChild(s);f.appendChild(o);});
    n.replaceChild(f,c);}
  else if(c.nodeType===1&&!/^(BR|SVG|IMG|svg)$/.test(c.tagName))walk(c);});})(el);el.classList.add('kt');}
q('main h1:not(.seo):not(.sr), .display, main h2:not(.sr), .band h2').forEach(function(h){if(!h.closest('.prose, .art, article, .legal, .dpanel'))split(h);});

/* 2. hero enters on load */
q('.hero .wrap > *:not(h1):not(.hv):not(.hero-g):not(.hero-pad), .hero .hv > div > *:not(h1):not(.display), .hero .hv > figure, .hero .hero-g > * > *:not(h1)').forEach(function(e,i){
  if(e.closest('.kt'))return;e.classList.add('hrv');e.style.setProperty('--d',(0.04+i*0.05).toFixed(2)+'s');e.classList.remove('fi');});

/* 3. hero screen: 3D view that flattens as you scroll */
var hf=d.querySelector('.hero .hv .frame, .hero .frame');
if(hf){hf.classList.add('tilt3d');hero3d={el:hf,base:innerWidth<768?4:7};}

/* 4. staggered cards */
var CARDS='.fcard,.lcard,.ccard,.pcard,.qa,.incl>li,.steps>li,.fact,.logos>*,.kf,.plant,.trust-g>*';
q(CARDS).forEach(function(c){if(c.closest('.dpanel'))return;
  var sib=[].slice.call(c.parentNode.children).filter(function(x){return x.matches(CARDS)});
  c.style.setProperty('--i',sib.indexOf(c));c.classList.add('st');
  var f=c.parentNode.closest('.fi');if(f)f.classList.add('has-st');
  q('.ic svg, :scope > svg, .top svg',c).forEach(function(s){if(s.getAttribute('fill')!=='none'&&!s.getAttribute('stroke'))return;
    q('path,circle,rect,line,polyline,polygon,ellipse',s).forEach(function(p){p.setAttribute('pathLength','1')});s.classList.add('draw');});
  if(fine&&/fcard|lcard|ccard|pcard|qa/.test(c.className))c.classList.add('sp');});

/* 5. screens and photos wipe in (not the hero, which has its own entrance) */
q('main .frame, main figure.ph, main .shot').forEach(function(f){if(f.closest('.hero')||f.closest('.reel'))return;f.classList.add('wipe');});

/* 6. reveal on scroll */
var io=new IntersectionObserver(function(es){es.forEach(function(e){if(!e.isIntersecting)return;var t=e.target;t.classList.add('in');io.unobserve(t);
  if(t.classList.contains('st'))setTimeout(function(){t.classList.remove('st')},Math.min(+t.style.getPropertyValue('--i')||0,6)*70+900);
  if(t.matches('.stats b,[data-count]'))count(t);});},{rootMargin:'0px 0px -8% 0px'});
q('.fi, .kt, .st, .rule, .band, .wipe, .stats b, [data-count]').forEach(function(e){io.observe(e)});

q('.stats b,[data-count]').forEach(function(el){el.dataset.final=el.textContent;el.textContent=el.textContent.replace(/\d[\d,]*/,'0');});
/* 7. numbers count up to their printed value */
function count(el){var m=(el.dataset.final||el.textContent).match(/^(\D*)(\d[\d,]*)(.*)$/);if(!m)return;var end=+m[2].replace(/,/g,''),t0=null,dur=900;
  function step(t){if(!t0)t0=t;var k=Math.min(1,(t-t0)/dur),v=Math.round(end*(1-Math.pow(1-k,3)));el.textContent=m[1]+v.toLocaleString('en-IN')+m[3];if(k<1)requestAnimationFrame(step);}
  requestAnimationFrame(step);}

/* 8. hover tilt and spotlight (mouse only) */
if(fine){q('.sp').forEach(function(c){
  c.addEventListener('pointermove',function(e){if(c.classList.contains('st'))return;var r=c.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;
    c.style.setProperty('--mx',x+'px');c.style.setProperty('--my',y+'px');c.classList.add('tilting');
    c.style.transform='perspective(900px) rotateX('+((.5-y/r.height)*3).toFixed(2)+'deg) rotateY('+((x/r.width-.5)*3.5).toFixed(2)+'deg) translateY(-2px)';});
  c.addEventListener('pointerleave',function(){c.classList.remove('tilting');c.style.transform='';c.style.setProperty('--mx','-400px');});});}
onScroll();
})();
