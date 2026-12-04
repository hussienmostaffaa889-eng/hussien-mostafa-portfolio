(function(){
  var cfg = window.SITE_CONFIG || {};
  var webhook = String(cfg.supportWebhook || '').trim();
  var col = document.getElementById('chat-col');
  var card = document.getElementById('chat-card');
  var log = document.getElementById('chat-log');
  var form = document.getElementById('chat-form');
  var input = document.getElementById('chat-input');
  var sendBtn = form ? form.querySelector('.chat-send') : null;
  var closeBtn = document.getElementById('chat-close');
  var rail = document.getElementById('chat-rail');
  var openBtn = document.getElementById('chat-open');
  var backdrop = document.getElementById('chat-backdrop');
  var grab = document.getElementById('chat-grab');
  var main = document.querySelector('main');
  if(!col || !log || !card) return;
  var wide = window.matchMedia('(min-width:1180px)');
  var booted = false;
  var history = [];
  var sid = 'chat-' + Math.random().toString(36).slice(2, 10);

  var emailA = document.querySelector('#contact a[href^="mailto:"]');
  var waA = document.querySelector('#contact a[href*="wa.me"]');
  var emailHref = emailA ? emailA.getAttribute('href') : 'mailto:hussienmostaffaa889@gmail.com';
  var emailText = emailA ? emailA.textContent.trim() : 'hussienmostaffaa889@gmail.com';
  var waHref = waA ? waA.getAttribute('href') : 'https://wa.me/201003629275';
  var waText = waA ? waA.textContent.trim() : 'WhatsApp +20 100 362 9275';

  function bubble(text, who){
    var p = document.createElement('p');
    p.className = 'chat-msg ' + (who === 'me' ? 'me' : 'bot');
    p.textContent = text;
    log.appendChild(p);
    log.scrollTop = log.scrollHeight;
    return p;
  }

  function contacts(){
    var wrap = document.createElement('div');
    wrap.className = 'chat-links';
    var a = document.createElement('a');
    a.className = 'btn primary';
    a.href = emailHref;
    a.textContent = emailText;
    var b = document.createElement('a');
    b.className = 'btn';
    b.href = waHref;
    b.target = '_blank';
    b.rel = 'noopener';
    b.textContent = waText;
    wrap.appendChild(a);
    wrap.appendChild(b);
    log.appendChild(wrap);
    log.scrollTop = log.scrollHeight;
  }

  function boot(){
    if(booted) return;
    booted = true;
    if(!webhook){
      bubble("This chat isn't connected to an assistant yet, so nothing here answers for me. Email or WhatsApp is the fastest way to reach me:", 'bot');
      contacts();
      if(form) form.hidden = true;
    } else {
      bubble("Hi. I'm an assistant that answers questions about Hussien's design and automation work. Ask away.", 'bot');
      if(form) form.hidden = false;
    }
  }

  function openSheet(){
    boot();
    col.classList.add('open');
    if(backdrop) backdrop.hidden = false;
    if(webhook && input){ input.focus({preventScroll:true}); }
  }

  function closeSheet(){
    col.classList.remove('open');
    if(backdrop) backdrop.hidden = true;
    card.style.transform = '';
    card.style.transition = '';
  }

  function place(){
    if(wide.matches){
      if(col.parentElement !== main) main.appendChild(col);
    } else {
      if(col.parentElement !== document.body) document.body.appendChild(col);
    }
  }

  function syncMode(){
    closeSheet();
    main.classList.remove('chat-collapsed');
    place();
  }

  function pickText(d){
    if(d == null) return '';
    if(typeof d === 'string') return d.trim();
    if(Array.isArray(d)) return d.length ? pickText(d[0]) : '';
    if(typeof d === 'object'){
      var keys = ['reply','output','text','message','answer','response','content'];
      for(var i = 0; i < keys.length; i++){
        var v = d[keys[i]];
        if(typeof v === 'string' && v.trim()) return v.trim();
        if(v && typeof v === 'object'){ var nested = pickText(v); if(nested) return nested; }
      }
    }
    return '';
  }

  function send(text){
    bubble(text, 'me');
    history.push({role:'user', content:text});
    var pending = bubble('...', 'bot');
    if(input) input.value = '';
    if(input) input.disabled = true;
    if(sendBtn) sendBtn.disabled = true;
    fetch(webhook, {
      method:'POST',
      headers:{'Content-Type':'application/json'},
      body: JSON.stringify({message:text, sessionId:sid, history:history.slice(-10)})
    }).then(function(r){
      if(!r.ok) throw new Error('http ' + r.status);
      return r.json();
    }).then(function(d){
      var t = pickText(d);
      if(!t) throw new Error('empty reply');
      pending.remove();
      bubble(t, 'bot');
      history.push({role:'assistant', content:t});
    }).catch(function(){
      pending.remove();
      bubble("Couldn't reach the assistant just now. Message me on email or WhatsApp and I'll answer there:", 'bot');
      contacts();
    }).then(function(){
      if(input) input.disabled = false;
      if(sendBtn) sendBtn.disabled = false;
    });
  }

  if(form){
    form.addEventListener('submit', function(e){
      e.preventDefault();
      var text = input.value.trim();
      if(!text || !webhook) return;
      send(text);
    });
  }

  if(closeBtn){
    closeBtn.addEventListener('click', function(){
      boot();
      if(wide.matches){ main.classList.add('chat-collapsed'); }
      else { closeSheet(); }
    });
  }
  if(rail){
    rail.addEventListener('click', function(){
      main.classList.remove('chat-collapsed');
      boot();
    });
  }
  if(openBtn){
    openBtn.addEventListener('click', openSheet);
  }
  if(backdrop){
    backdrop.addEventListener('click', closeSheet);
  }
  document.addEventListener('keydown', function(e){
    if(e.key === 'Escape' && !wide.matches && col.classList.contains('open')) closeSheet();
  });

  if(grab){
    var dragging = false, startY = 0, dy = 0;
    grab.addEventListener('pointerdown', function(e){
      dragging = true; startY = e.clientY; dy = 0;
      card.style.transition = 'none';
      try{ grab.setPointerCapture(e.pointerId); }catch(err){}
    });
    grab.addEventListener('pointermove', function(e){
      if(!dragging) return;
      dy = Math.max(0, e.clientY - startY);
      card.style.transform = 'translateY(' + dy + 'px)';
    });
    function endDrag(){
      if(!dragging) return;
      dragging = false;
      card.style.transition = 'transform .28s ease';
      if(dy > 90){
        card.style.transform = '';
        closeSheet();
      } else {
        card.style.transform = 'translateY(0)';
        setTimeout(function(){ card.style.transform = ''; card.style.transition = ''; }, 300);
      }
    }
    grab.addEventListener('pointerup', endDrag);
    grab.addEventListener('pointercancel', endDrag);
  }

  place();
  if(wide.addEventListener) wide.addEventListener('change', syncMode);
  else if(wide.addListener) wide.addListener(syncMode);

  boot();
})();
