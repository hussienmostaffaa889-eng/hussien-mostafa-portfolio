(function(){
var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
var c=document.getElementById('stars'),x=c.getContext('2d'),s=[],w,h;
function size(){var d=Math.min(devicePixelRatio||1,2);w=innerWidth;h=innerHeight;c.width=w*d;c.height=h*d;x.setTransform(d,0,0,d,0,0);
 var n=Math.round(w*h/9000);n=Math.min(n,160);s=[];for(var i=0;i<n;i++)s.push({x:Math.random()*w,y:Math.random()*h,r:Math.random()*1.3+.3,p:Math.random()*6.28,v:Math.random()*.02+.005});draw(0)}
function draw(t){x.clearRect(0,0,w,h);for(var i=0;i<s.length;i++){var o=s[i],a=reduce?.8:.5+.5*Math.sin(t*o.v*.1+o.p);x.globalAlpha=.25+.75*a;x.fillStyle='#fff';x.beginPath();x.arc(o.x,o.y,o.r,0,6.28);x.fill()}}
function loop(t){draw(t);requestAnimationFrame(loop)}
addEventListener('resize',size);size();if(!reduce)requestAnimationFrame(loop);
var els=document.querySelectorAll('.reveal');
if('IntersectionObserver' in window){var io=new IntersectionObserver(function(e){e.forEach(function(i){if(i.isIntersecting){i.target.classList.add('in');io.unobserve(i.target)}})},{threshold:.1});els.forEach(function(e){io.observe(e)})}else els.forEach(function(e){e.classList.add('in')});
var zs=document.querySelectorAll('.zoomer');
if(zs.length){
 var reveal=function(e){e.classList.add('zoomed')};
 if('IntersectionObserver' in window){
  var zo=new IntersectionObserver(function(e){e.forEach(function(i){if(i.isIntersecting){reveal(i.target);zo.unobserve(i.target)}})},{threshold:0,rootMargin:'0px 0px -10% 0px'});
  zs.forEach(function(e){zo.observe(e);e.addEventListener('animationend',function(){if(this.className.indexOf('settled')<0)this.className+=' settled'})});
  document.documentElement.setAttribute('data-zoom-ready','1');
  var de=document.documentElement;if((' '+de.className+' ').indexOf(' anim ')<0){for(var k=0;k<zs.length;k++){var q=zs[k].getBoundingClientRect();if(q.top<innerHeight&&q.bottom>0&&zs[k].className.indexOf('zoomed')<0)zs[k].className+=' zoomed settled'}de.className+=' anim'}
  var check=function(){for(var i=0;i<zs.length;i++){var e=zs[i];if(e.className.indexOf('zoomed')<0){var r=e.getBoundingClientRect();if(r.top<innerHeight*.9&&r.bottom>0){reveal(e);zo.unobserve(e)}}}};
  addEventListener('scroll',check,{passive:true});addEventListener('resize',check);
  setTimeout(check,1200);
  setTimeout(function(){for(var i=0;i<zs.length;i++){var e=zs[i];if(e.className.indexOf('zoomed')<0&&e.getBoundingClientRect().top<innerHeight){reveal(e)}}},6000);
 }else zs.forEach(reveal);
}
})();
