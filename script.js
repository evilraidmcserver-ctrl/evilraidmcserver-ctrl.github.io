  // ★ Discord 邀請連結，和開放時間（台灣時間）。時間一到，全站按鈕自動生效
  var DISCORD_URL = 'https://dc.evilraid.net/';
  var DISCORD_OPEN = '2026-12-25T18:00:00+08:00';
  (function(){
    var links = document.querySelectorAll('[data-discord]');
    var openAt = new Date(DISCORD_OPEN).getTime();
    function open(){
      links.forEach(function(a){
        a.href = DISCORD_URL; a.target = '_blank'; a.rel = 'noopener';
        if (a.classList.contains('btn')) a.textContent = '加入 Discord';
      });
    }
    function check(){
      var left = openAt - Date.now();
      if (left <= 0) { open(); return; }
      links.forEach(function(a){ if (a.classList.contains('btn')) a.textContent = '今晚 6 點開放'; });
      setTimeout(check, Math.min(left + 200, 30000));
    }
    check();
  })();

  // Nav shadow, progress bar, back-to-top, hero parallax
  var nav = document.getElementById('nav');
  var progress = document.getElementById('progress');
  var toTop = document.getElementById('toTop');
  var heroImg = document.getElementById('heroImg');
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var ticking = false;
  function onScroll(){
    var y = window.scrollY;
    nav.classList.toggle('scrolled', y > 24);
    toTop.classList.toggle('show', y > 640);
    var max = document.documentElement.scrollHeight - window.innerHeight;
    progress.style.width = (max > 0 ? (y / max) * 100 : 0) + '%';
    if (!reduceMotion && heroImg && window.innerWidth > 860 && y < window.innerHeight * 1.2) {
      heroImg.style.transform = 'scale(var(--hero-scale,1.12)) translateY(' + (y * 0.16) + 'px)';
    }
    ticking = false;
  }
  window.addEventListener('scroll', function(){
    if (!ticking) { ticking = true; requestAnimationFrame(onScroll); }
  }, {passive:true});
  onScroll();

  // Card spotlight follows the pointer
  if (window.matchMedia('(hover: hover)').matches) {
    document.querySelectorAll('.card').forEach(function(card){
      card.addEventListener('pointermove', function(e){
        var r = card.getBoundingClientRect();
        card.style.setProperty('--mx', ((e.clientX - r.left) / r.width * 100) + '%');
        card.style.setProperty('--my', ((e.clientY - r.top) / r.height * 100) + '%');
      });
    });
  }

  // Highlight the nav link for the section in view
  var navLinks = document.querySelectorAll('.nav-links a');
  if ('IntersectionObserver' in window) {
    var spy = new IntersectionObserver(function(entries){
      entries.forEach(function(e){
        if (e.isIntersecting) {
          navLinks.forEach(function(a){
            a.classList.toggle('active', a.getAttribute('href') === '#' + e.target.id);
          });
        }
      });
    }, {rootMargin: '-38% 0px -55% 0px'});
    ['gameplay','below','systems','discord'].forEach(function(id){
      var el = document.getElementById(id);
      if (el) spy.observe(el);
    });
  }

  // Reveal on scroll
  var revealEls = document.querySelectorAll('.reveal:not(.in)');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function(entries){
      entries.forEach(function(e){
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, {threshold: 0.12, rootMargin: '0px 0px -40px 0px'});
    revealEls.forEach(function(el){ io.observe(el); });
  } else {
    revealEls.forEach(function(el){ el.classList.add('in'); });
  }

  // 主標題打字機：逐字輸入 → 停留 → 逐字刪除，循環
  (function(){
    var el = document.getElementById('typeText');
    if (!el || reduceMotion) return; // 減少動態時保留完整靜態標題
    // 每個字標記所在行與是否紅字，渲染時還原換行與配色
    var tokens = [];
    '你下線之後，'.split('').forEach(function(ch){ tokens.push({ch:ch, line:0, red:false}); });
    tokens.push({ch:'家', line:1, red:false});
    '照樣會被炸開'.split('').forEach(function(ch){ tokens.push({ch:ch, line:1, red:true}); });

    function render(count){
      var html = '', line = 0, redOpen = false;
      for (var i = 0; i < count; i++) {
        var t = tokens[i];
        if (t.line !== line) { if (redOpen) { html += '</span>'; redOpen = false; } html += '<br>'; line = t.line; }
        if (t.red && !redOpen) { html += '<span class="hl">'; redOpen = true; }
        if (!t.red && redOpen) { html += '</span>'; redOpen = false; }
        html += t.ch;
      }
      if (redOpen) html += '</span>';
      el.innerHTML = html;
    }

    var count = 0, deleting = false;
    function tick(){
      var delay;
      if (!deleting) {
        count++;
        render(count);
        if (count >= tokens.length) { deleting = true; delay = 2600; }  // 打完停留
        else delay = tokens[count - 1].ch === '，' ? 420 : 115 + Math.random() * 95;
      } else {
        count--;
        render(count);
        if (count <= 0) { deleting = false; delay = 650; }               // 刪完停頓再重打
        else delay = 42 + Math.random() * 30;
      }
      setTimeout(tick, delay);
    }
    render(0);
    setTimeout(tick, 450);
  })();

  // FAQ accordion
  document.querySelectorAll('.faq-item').forEach(function(item){
    var btn = item.querySelector('.faq-q');
    var body = item.querySelector('.faq-a');
    btn.addEventListener('click', function(){
      var open = item.classList.toggle('open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      body.style.maxHeight = open ? body.scrollHeight + 'px' : '0px';
    });
  });
