(function(){
  'use strict';

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const header = document.querySelector('[data-header]');
  const progress = document.querySelector('.progress-line');
  const cursor = document.querySelector('.cursor-dot');

  function ready(fn){
    if(document.readyState !== 'loading') fn();
    else document.addEventListener('DOMContentLoaded', fn);
  }

  ready(function(){
    document.body.classList.add('loaded');
    prepareAllTextReveal();
    setupReveal();
    setupScrollState();
    setupCursor();
    setupParallax();
    setupMagneticButtons();
    setupMapDemo();
    setupForm();
    setupYear();
    setupNavClose();
  });

  function prepareAllTextReveal(){
    const selectors = [
      '.navbar .nav-link',
      'main h1', 'main h2', 'main h3', 'main h4',
      'main p', 'main li',
      'main .btn', 'main .eyebrow', 'main .caption', 'main .micro-strip',
      'main .kpi-card small', 'main .kpi-card span',
      'main .mini-title b', 'main .mini-title span',
      'main .dashboard-grid small', 'main .dashboard-grid li',
      'main .analytics-kpis small', 'main .analytics-kpis b',
      'form label', '.site-footer p', '.site-footer a'
    ].join(',');

    document.querySelectorAll(selectors).forEach(function(el){
      if(shouldSkipSplit(el)) return;
      el.classList.add('reveal-text');
      el.setAttribute('data-split', '');
    });

    splitText();
  }

  function shouldSkipSplit(el){
    if(!el || el.dataset.noSplit !== undefined) return true;
    if(el.dataset.count !== undefined || el.querySelector('[data-count]')) return true;
    if(el.closest('.no-split, .site-loader, svg')) return true;
    if(el.matches('input, select, textarea, option')) return true;
    if(!el.textContent || !el.textContent.trim()) return true;
    const txt = el.textContent.trim();
    if(txt.length <= 1) return true;
    return false;
  }

  function splitText(){
    document.querySelectorAll('[data-split]').forEach(function(el){
      if(el.dataset.splitDone || shouldSkipSplit(el)) return;
      const text = el.textContent.trim().replace(/\s+/g,' ');
      el.setAttribute('aria-label', text);
      el.innerHTML = text.split(' ').map(function(word, i){
        const safeIndex = Math.min(i, 24);
        return '<span class="word" style="--i:'+ safeIndex +'">' + escapeHtml(word) + '&nbsp;</span>';
      }).join('');
      el.dataset.splitDone = 'true';
    });
  }

  function setupReveal(){
    const revealTargets = Array.from(document.querySelectorAll('[data-section], .reveal-up, .reveal-left, .reveal-device, .reveal-text, .hero-console-card, .browser-window, .map-app, .analytics-board, .glass-card, .benefit-card, .mini-cards article, .kpi-card, .zone, .map-label, .service-dot'));

    if(prefersReduced || !('IntersectionObserver' in window)){
      revealTargets.forEach(function(el){ el.classList.add('is-visible'); });
      document.querySelectorAll('[data-count]').forEach(countUp);
      return;
    }

    const observer = new IntersectionObserver(function(entries){
      entries.forEach(function(entry){
        if(entry.isIntersecting){
          entry.target.classList.add('is-visible');
          entry.target.querySelectorAll('[data-count]').forEach(countUp);
          if(entry.target.matches('[data-count]')) countUp(entry.target);
          if(entry.target.matches('[data-animate-group]')) animateGroup(entry.target);
        }
      });
    }, {threshold:.14, rootMargin:'0px 0px -7% 0px'});

    revealTargets.forEach(function(el){ observer.observe(el); });
    document.querySelectorAll('[data-animate-group]').forEach(function(el){ observer.observe(el); });
  }

  function animateGroup(group){
    Array.from(group.children).forEach(function(child, index){
      child.style.setProperty('--delay', (index * 0.14) + 's');
      child.classList.add('is-visible');
    });
  }

  function setupScrollState(){
    let ticking = false;
    function update(){
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const ratio = (window.scrollY / max) * 100;
      if(progress) progress.style.width = ratio + '%';
      if(header) header.classList.toggle('is-scrolled', window.scrollY > 18);
      document.documentElement.style.setProperty('--scroll-ratio', (ratio / 100).toFixed(4));
      ticking = false;
    }
    function onScroll(){
      if(!ticking){
        requestAnimationFrame(update);
        ticking = true;
      }
    }
    update();
    window.addEventListener('scroll', onScroll, {passive:true});
  }

  function setupCursor(){
    if(prefersReduced || !cursor) return;
    let raf = null;
    let x = -100, y = -100;
    window.addEventListener('pointermove', function(e){
      x = e.clientX; y = e.clientY;
      if(!raf){
        raf = requestAnimationFrame(function(){
          cursor.style.transform = 'translate3d('+ x +'px,'+ y +'px,0) translate(-50%,-50%)';
          raf = null;
        });
      }
    }, {passive:true});
    document.querySelectorAll('a, button, input, select, textarea').forEach(function(el){
      el.addEventListener('pointerenter', function(){ cursor.classList.add('is-hovering'); });
      el.addEventListener('pointerleave', function(){ cursor.classList.remove('is-hovering'); });
    });
  }

  function setupParallax(){
    if(prefersReduced) return;
    document.querySelectorAll('[data-parallax-wrap]').forEach(function(wrap){
      wrap.addEventListener('pointermove', function(e){
        const rect = wrap.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - .5;
        const y = (e.clientY - rect.top) / rect.height - .5;
        wrap.querySelectorAll('[data-parallax]').forEach(function(el){
          const depth = Number(el.dataset.parallax || 8);
          el.style.transform = 'translate3d('+ (x * depth) +'px,'+ (y * depth) +'px,0) rotateX('+ (-y * 5) +'deg) rotateY('+ (x * 5) +'deg)';
        });
      });
      wrap.addEventListener('pointerleave', function(){
        wrap.querySelectorAll('[data-parallax]').forEach(function(el){ el.style.transform = ''; });
      });
    });
  }

  function setupMagneticButtons(){
    if(prefersReduced) return;
    document.querySelectorAll('.magnetic').forEach(function(btn){
      btn.addEventListener('pointermove', function(e){
        const rect = btn.getBoundingClientRect();
        const x = (e.clientX - rect.left - rect.width / 2) * .16;
        const y = (e.clientY - rect.top - rect.height / 2) * .16;
        btn.style.transform = 'translate('+ x +'px,'+ y +'px)';
      });
      btn.addEventListener('pointerleave', function(){ btn.style.transform = ''; });
    });
  }

  function setupMapDemo(){
    const map = document.querySelector('.map-canvas');
    const label = document.querySelector('[data-zoom-label]');
    const buttons = Array.from(document.querySelectorAll('[data-zone]'));
    const zones = ['food','vip','bar','pickup'];
    let current = 0;
    let timer = null;

    function activate(zone){
      if(!map) return;
      zones.forEach(function(item){ map.classList.remove('zone-' + item); });
      map.classList.add('zone-' + zone);
      buttons.forEach(function(btn){ btn.classList.toggle('active', btn.dataset.zone === zone); });
      if(label){
        const zoomMap = {food:'82%', vip:'92%', bar:'86%', pickup:'78%'};
        label.textContent = zoomMap[zone] || '82%';
      }
      current = Math.max(0, zones.indexOf(zone));
    }

    buttons.forEach(function(btn){
      btn.addEventListener('click', function(){
        activate(btn.dataset.zone);
        restartTimer();
      });
    });

    function restartTimer(){
      if(prefersReduced) return;
      clearInterval(timer);
      timer = setInterval(function(){
        current = (current + 1) % zones.length;
        activate(zones[current]);
      }, 4200);
    }
    activate('food');
    restartTimer();
  }

  function setupForm(){
    document.querySelectorAll('form').forEach(function(form){
      form.addEventListener('submit', function(e){
        e.preventDefault();
        const button = form.querySelector('button[type="submit"]');
        const status = form.querySelector('.form-status');
        if(!button) return;
        const oldText = button.textContent;
        button.disabled = true;
        button.textContent = 'Demo request ready';
        if(status) status.textContent = 'Your demo request has been prepared. Connect this form to your CRM or email endpoint to receive submissions.';
        setTimeout(function(){
          button.disabled = false;
          button.textContent = oldText;
        }, 2600);
      });
    });
  }

  function setupYear(){
    document.querySelectorAll('[data-year]').forEach(function(el){
      el.textContent = new Date().getFullYear();
    });
  }

  function setupNavClose(){
    const collapse = document.querySelector('.navbar-collapse');
    if(!collapse || typeof bootstrap === 'undefined') return;
    const bsCollapse = bootstrap.Collapse.getOrCreateInstance(collapse, {toggle:false});
    collapse.querySelectorAll('a[href^="#"]').forEach(function(link){
      link.addEventListener('click', function(){
        if(window.innerWidth < 992) bsCollapse.hide();
      });
    });
  }

  function countUp(el){
    if(el.dataset.countDone) return;
    el.dataset.countDone = 'true';
    const target = Number(el.dataset.count || 0);
    const prefix = el.dataset.prefix || '';
    const duration = 1650;
    const startTime = performance.now();
    function frame(now){
      const p = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      const value = Math.round(target * eased).toLocaleString('it-IT');
      el.textContent = prefix + value;
      if(p < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  function escapeHtml(str){
    return str.replace(/[&<>'"]/g, function(ch){
      return ({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'})[ch];
    });
  }
})();
