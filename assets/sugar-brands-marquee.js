/* ELVEN sugar brand marquee: continuous, draggable with mouse and touch. */
(function () {
  'use strict';

  function initSugarBrandMarquees() {
    var viewports = document.querySelectorAll('#sugar-brands .partner-grid');
    viewports.forEach(setupMarquee);
  }

  function setupMarquee(viewport) {
    if (viewport.dataset.sugarMarqueeReady === 'true') return;

    var cards = Array.prototype.slice.call(viewport.children).filter(function (item) {
      return item.classList && item.classList.contains('partner-logo--brand');
    });
    if (cards.length < 2) return;

    viewport.dataset.sugarMarqueeReady = 'true';
    viewport.classList.add('sugar-brands-marquee');
    viewport.setAttribute('role', 'region');
    viewport.setAttribute('aria-roledescription', 'carousel');
    viewport.setAttribute('aria-label', 'برندهای شکر؛ برای جابه‌جایی از کلیدهای جهت‌نما استفاده کنید یا ردیف را بکشید.');
    viewport.setAttribute('tabindex', '0');

    var track = document.createElement('div');
    track.className = 'sugar-brands-track';

    var group = document.createElement('div');
    group.className = 'sugar-brands-group';
    group.setAttribute('role', 'group');
    group.setAttribute('aria-label', 'فهرست برندهای شکر');
    group.append.apply(group, cards);

    var clone = group.cloneNode(true);
    clone.classList.add('sugar-brands-group--clone');
    clone.setAttribute('aria-hidden', 'true');
    clone.querySelectorAll('img').forEach(function (img) {
      img.setAttribute('alt', '');
      img.setAttribute('aria-hidden', 'true');
      img.draggable = false;
    });

    track.append(group, clone);
    viewport.replaceChildren(track);

    var hint = document.createElement('p');
    hint.className = 'sugar-brands-hint';
    hint.textContent = 'برای دیدن همه برندها، ردیف را با ماوس یا انگشت به چپ و راست بکشید.';
    viewport.insertAdjacentElement('afterend', hint);

    var groupWidth = 0;
    var offset = 0;
    var lastFrame = 0;
    var frameId = 0;
    var dragging = false;
    var pointerId = null;
    var lastX = 0;
    var lastMoveTime = 0;
    var velocity = 0;
    var hovering = false;
    var focused = false;
    var inView = true;
    var reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var autoSpeed = 34; // pixels per second

    function measure() {
      var width = group.getBoundingClientRect().width;
      if (width > 0) {
        groupWidth = width;
        offset = ((offset % groupWidth) + groupWidth) % groupWidth;
        render();
      }
    }

    function render() {
      if (!groupWidth) return;
      offset = ((offset % groupWidth) + groupWidth) % groupWidth;
      track.style.transform = 'translate3d(' + (-offset).toFixed(2) + 'px,0,0)';
    }

    function animate(now) {
      if (!document.documentElement.contains(viewport)) {
        cancelAnimationFrame(frameId);
        return;
      }

      if (!lastFrame) lastFrame = now;
      var delta = Math.min((now - lastFrame) / 1000, 0.05);
      lastFrame = now;

      if (groupWidth && inView && !dragging) {
        if (Math.abs(velocity) > 10) {
          offset += velocity * delta;
          velocity *= Math.exp(-delta / 0.42);
        } else {
          velocity = 0;
          if (!hovering && !focused && !reducedMotion) {
            offset += autoSpeed * delta;
          }
        }
        render();
      } else if (reducedMotion) {
        velocity = 0;
      }

      frameId = requestAnimationFrame(animate);
    }

    function finishDrag(event) {
      if (!dragging || (event && pointerId !== null && event.pointerId !== pointerId)) return;
      dragging = false;
      viewport.classList.remove('is-dragging');
      if (event && pointerId !== null && viewport.hasPointerCapture && viewport.hasPointerCapture(pointerId)) {
        try { viewport.releasePointerCapture(pointerId); } catch (_) {}
      }
      pointerId = null;
      lastFrame = 0;
    }

    viewport.addEventListener('pointerdown', function (event) {
      if (event.pointerType === 'mouse' && event.button !== 0) return;
      dragging = true;
      pointerId = event.pointerId;
      lastX = event.clientX;
      lastMoveTime = event.timeStamp || performance.now();
      velocity = 0;
      viewport.classList.add('is-dragging');
      if (viewport.setPointerCapture) {
        try { viewport.setPointerCapture(pointerId); } catch (_) {}
      }
    });

    viewport.addEventListener('pointermove', function (event) {
      if (!dragging || event.pointerId !== pointerId) return;
      var now = event.timeStamp || performance.now();
      var deltaX = event.clientX - lastX;
      var deltaTime = Math.max(8, now - lastMoveTime);
      if (Math.abs(deltaX) > 0) {
        offset -= deltaX;
        velocity = Math.max(-1000, Math.min(1000, (-deltaX / deltaTime) * 1000));
        render();
      }
      lastX = event.clientX;
      lastMoveTime = now;
    });

    viewport.addEventListener('pointerup', finishDrag);
    viewport.addEventListener('pointercancel', finishDrag);
    viewport.addEventListener('lostpointercapture', function () {
      if (dragging) finishDrag();
    });

    viewport.addEventListener('mouseenter', function () { hovering = true; });
    viewport.addEventListener('mouseleave', function () { hovering = false; });
    viewport.addEventListener('focusin', function () { focused = true; });
    viewport.addEventListener('focusout', function (event) {
      if (!viewport.contains(event.relatedTarget)) focused = false;
    });

    viewport.addEventListener('keydown', function (event) {
      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        offset += 110;
        velocity = 0;
        render();
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        offset -= 110;
        velocity = 0;
        render();
      } else if (event.key === 'Home') {
        event.preventDefault();
        offset = 0;
        velocity = 0;
        render();
      }
    });

    if ('IntersectionObserver' in window) {
      var observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.target === viewport) inView = entry.isIntersecting;
          if (!inView) lastFrame = 0;
        });
      }, { threshold: 0.05 });
      observer.observe(viewport);
    }

    if ('ResizeObserver' in window) {
      var resizeObserver = new ResizeObserver(measure);
      resizeObserver.observe(group);
      resizeObserver.observe(viewport);
    } else {
      window.addEventListener('resize', measure, { passive: true });
    }

    group.querySelectorAll('img').forEach(function (img) {
      if (!img.complete) img.addEventListener('load', measure, { once: true });
    });

    measure();
    frameId = requestAnimationFrame(animate);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initSugarBrandMarquees, { once: true });
  } else {
    initSugarBrandMarquees();
  }
})();
