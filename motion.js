(function(){
  var mq = window.matchMedia('(prefers-reduced-motion: reduce)');
  var planets = document.querySelector('.planets');
  var ring = document.querySelector('.ring');

  /* slow parallax on the planets and their ring: one transform per frame, no layout reads */
  var ticking = false;
  function frame(){
    ticking = false;
    if(mq.matches) return;
    var y = window.pageYOffset || document.documentElement.scrollTop || 0;
    if(planets) planets.style.transform = 'translate3d(0,' + Math.round(y * -0.035) + 'px,0)';
    if(ring) ring.style.transform = 'rotate(' + (-18 + y * 0.012).toFixed(2) + 'deg)';
  }
  function onScroll(){
    if(ticking) return;
    ticking = true;
    requestAnimationFrame(frame);
  }
  window.addEventListener('scroll', onScroll, {passive:true});
  frame();

  /* cards reveal one after another inside their group */
  Array.prototype.forEach.call(document.querySelectorAll('.zoomer'), function(el){
    var parent = el.parentElement;
    if(!parent) return;
    if(parent.__zi === undefined) parent.__zi = 0;
    var i = parent.__zi++;
    el.style.setProperty('--zd', Math.min(i, 4) * 80 + 'ms');
  });

  /* gold glow that follows the pointer, only where a real pointer exists */
  var fine = window.matchMedia('(hover:hover) and (pointer:fine)');
  if(fine.matches){
    Array.prototype.forEach.call(document.querySelectorAll('.card, .work-grid figure, .project-shot'), function(el){
      var raf = null, px = 0, py = 0;
      el.addEventListener('pointermove', function(e){
        if(mq.matches) return;
        px = e.clientX; py = e.clientY;
        if(raf) return;
        raf = requestAnimationFrame(function(){
          raf = null;
          var r = el.getBoundingClientRect();
          el.style.setProperty('--mx', (px - r.left) + 'px');
          el.style.setProperty('--my', (py - r.top) + 'px');
        });
      }, {passive:true});
      el.addEventListener('pointerleave', function(){
        el.style.removeProperty('--mx');
        el.style.removeProperty('--my');
      });
    });
  }
})();
