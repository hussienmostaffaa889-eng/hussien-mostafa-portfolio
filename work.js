(function(){
  var section = document.getElementById('work');
  if(!section) return;
  var articles = Array.prototype.slice.call(section.querySelectorAll('article.project'));
  if(!articles.length) return;

  var store = document.createElement('div');
  store.className = 'work-store';
  store.hidden = true;
  var grid = document.createElement('div');
  grid.className = 'work-index';

  var modal = document.createElement('div');
  modal.className = 'work-modal';
  modal.hidden = true;
  modal.setAttribute('role', 'dialog');
  modal.setAttribute('aria-modal', 'true');
  var panel = document.createElement('div');
  panel.className = 'work-panel';
  var closeBtn = document.createElement('button');
  closeBtn.type = 'button';
  closeBtn.className = 'work-x';
  closeBtn.setAttribute('aria-label', 'Close case');
  closeBtn.innerHTML = '&times;';
  panel.appendChild(closeBtn);
  modal.appendChild(panel);
  document.body.appendChild(modal);

  var current = null, lastCard = null;

  function text(el){ return el ? el.textContent.replace(/\s+/g, ' ').trim() : ''; }

  articles.forEach(function(a){
    a.classList.remove('zoomer');
    var title = text(a.querySelector('h3'));
    var intro = text(a.querySelector('.project-head + p'));
    var img = a.querySelector('img');
    var vid = a.querySelector('video');
    var src = img ? img.getAttribute('src') : (vid ? vid.getAttribute('poster') : '');

    var card = document.createElement('button');
    card.type = 'button';
    card.className = 'work-card';
    card.setAttribute('aria-haspopup', 'dialog');
    var thumb = document.createElement('span');
    thumb.className = 'work-thumb';
    if(src){
      var t = document.createElement('img');
      t.alt = ''; t.loading = 'lazy'; t.decoding = 'async';
      t.addEventListener('load', function(){ if(t.naturalWidth / t.naturalHeight > 1.5){ thumb.classList.add('wide'); } });
      t.src = src;
      thumb.appendChild(t);
    }
    if(vid){
      var badge = document.createElement('span');
      badge.className = 'work-badge';
      badge.textContent = 'Video';
      thumb.appendChild(badge);
    }
    var body = document.createElement('span');
    body.className = 'work-body';
    var h = document.createElement('span'); h.className = 'work-title'; h.textContent = title;
    var p = document.createElement('span'); p.className = 'work-intro'; p.textContent = intro;
    var more = document.createElement('span'); more.className = 'work-more'; more.textContent = 'View case';
    body.appendChild(h); body.appendChild(p); body.appendChild(more);
    card.appendChild(thumb); card.appendChild(body);
    card.addEventListener('click', function(){ open(a, title, card); });
    grid.appendChild(card);
    store.appendChild(a);
  });

  var h2 = section.querySelector('h2');
  section.appendChild(grid);
  section.appendChild(store);
  section.classList.add('work-js');

  function open(article, title, card){
    if(current) return;
    current = article; lastCard = card;
    panel.appendChild(article);
    modal.setAttribute('aria-label', title);
    modal.hidden = false;
    document.documentElement.classList.add('work-open');
    panel.scrollTop = 0;
    requestAnimationFrame(function(){ modal.classList.add('on'); });
    var v = article.querySelector('video');
    if(v){ try{ v.currentTime = 0; var pr = v.play(); if(pr && pr.catch) pr.catch(function(){}); }catch(e){} }
    closeBtn.focus({preventScroll:true});
  }

  function close(){
    if(!current) return;
    var v = current.querySelector('video');
    if(v){ try{ v.pause(); }catch(e){} }
    store.appendChild(current);
    current = null;
    modal.classList.remove('on');
    modal.hidden = true;
    document.documentElement.classList.remove('work-open');
    if(lastCard) lastCard.focus({preventScroll:true});
  }

  closeBtn.addEventListener('click', close);
  modal.addEventListener('click', function(e){ if(e.target === modal) close(); });
  document.addEventListener('keydown', function(e){
    if(!current) return;
    if(e.key === 'Escape'){ e.preventDefault(); close(); return; }
    if(e.key === 'Tab'){
      var f = panel.querySelectorAll('a[href],button');
      if(!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if(e.shiftKey && document.activeElement === first){ e.preventDefault(); last.focus(); }
      else if(!e.shiftKey && document.activeElement === last){ e.preventDefault(); first.focus(); }
    }
  });
})();
