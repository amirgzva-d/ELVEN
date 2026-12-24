/* ELVEN UI polish v1 — existing menus/cards remain authoritative. */
(function(){
'use strict';
function init(){
  var header=document.querySelector('#siteHeader, .site-header');
  var nav=document.getElementById('siteNav')||document.getElementById('primaryNav');
  var toggle=document.getElementById('menuToggle')||(header&&header.querySelector('[data-menu]'));
  if(nav&&toggle){
    if(!toggle.hasAttribute('type'))toggle.setAttribute('type','button');
    if(!toggle.hasAttribute('aria-controls')&&nav.id)toggle.setAttribute('aria-controls',nav.id);
    function isOpen(){return nav.classList.contains('is-open')||nav.classList.contains('mobile-open')}
    function sync(){var open=isOpen();toggle.setAttribute('aria-expanded',String(open));toggle.setAttribute('aria-label',open?'بستن منو':'باز کردن منو')}
    function close(){if(!isOpen())return;nav.classList.remove('is-open','mobile-open');sync()}
    sync();
    document.addEventListener('click',function(event){
      var target=event.target;
      if(!(target instanceof Element))return;
      if(toggle.contains(target)){sync();return}
      if(nav.contains(target)){if(target.closest('a'))close();return}
      if(isOpen())close();
    });
    document.addEventListener('keydown',function(event){
      if(event.key==='Escape'&&isOpen()){close();toggle.focus({preventScroll:true})}
    });
    window.addEventListener('resize',function(){
      if(isOpen()&&getComputedStyle(toggle).display==='none')close();
    },{passive:true});
  }
  document.addEventListener('keydown',function(event){
    if(!['ArrowLeft','ArrowRight','Home','End'].includes(event.key))return;
    var target=event.target;
    if(!(target instanceof Element))return;
    var tab=target.closest('button.tab-btn,button.pd-tab');
    if(!tab||!tab.parentElement)return;
    var tabs=Array.from(tab.parentElement.querySelectorAll('button.tab-btn,button.pd-tab')).filter(function(item){return !item.disabled&&item.offsetParent!==null});
    if(tabs.length<2)return;
    var current=tabs.indexOf(tab);if(current===-1)return;
    var next;
    if(event.key==='Home')next=0;
    else if(event.key==='End')next=tabs.length-1;
    else{
      var rtl=getComputedStyle(tab).direction==='rtl';
      var backwards=event.key===(rtl?'ArrowRight':'ArrowLeft');
      next=(current+(backwards?-1:1)+tabs.length)%tabs.length;
    }
    event.preventDefault();tabs[next].focus({preventScroll:true});tabs[next].click();
  });
  document.querySelectorAll('.partner-logo img,.brand-card img').forEach(function(img){
    if(!img.hasAttribute('decoding'))img.setAttribute('decoding','async');
    if(!img.hasAttribute('loading'))img.setAttribute('loading','lazy');
  });
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});
else init();
})();


/* ELVEN SMART IMAGE FIT v2 — scoped, dynamically updated product imagery. */
(function(){
'use strict';
var bgSel='.category-card:not(.category-card--featured) .category-image:not(.featured-slider):not(.combined-ingredient-image), .category-card .combined-ingredient-image > span, .product-card .product-image';
var imgSel='.canned-type-card .canned-type-photo > img, .brand-product-card .brand-product-image > img';
function bgFit(el){
 if(!el||el.classList.contains('elven-card-bg-fit'))return;
 var background=getComputedStyle(el).backgroundImage;
 if(!background||background==='none')return;
 var match=background.match(/url\((?:"[^"]*"|'[^']*'|[^)]*)\)/i);
 if(!match)return;
 el.style.setProperty('--elven-card-fit-image',match[0]);
 el.classList.add('elven-card-bg-fit');
}
function photoFit(img){
 if(!(img instanceof HTMLImageElement))return;
 var box=img.parentElement;
 if(!box||!box.matches('.canned-type-card .canned-type-photo, .brand-product-card .brand-product-image'))return;
 var src=img.currentSrc||img.getAttribute('src');
 if(!src)return;
 box.style.setProperty('--elven-card-fit-image','url('+JSON.stringify(src)+')');
 box.classList.add('elven-card-photo-fit');
}
function apply(root){
 if(!(root instanceof Element||root instanceof Document))return;
 if(root instanceof Element){
   if(root.matches(bgSel))bgFit(root);
   if(root.matches(imgSel))photoFit(root);
 }
 root.querySelectorAll(bgSel).forEach(bgFit);
 root.querySelectorAll(imgSel).forEach(photoFit);
}
function init(){
 apply(document);
 new MutationObserver(function(records){
   records.forEach(function(m){
     if(m.type==='attributes'){
       if(m.target instanceof HTMLImageElement)photoFit(m.target);
     }else m.addedNodes.forEach(function(node){if(node.nodeType===1)apply(node)});
   });
 }).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['src','srcset']});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});
else init();
})();


/* ELVEN mobile reference footer — independent of existing desktop footer. */
(function(){
  'use strict';
  var phoneIcon='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.7 19.7 0 0 1-8.6-3.1 19.4 19.4 0 0 1-6-6A19.7 19.7 0 0 1 2.1 4.1 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7l.5 3a2 2 0 0 1-.6 1.7L7 10.3a16 16 0 0 0 6.7 6.7l1.9-2a2 2 0 0 1 1.7-.6l3 .5a2 2 0 0 1 1.7 1.8z"/></svg>';
  var mailIcon='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m2 6 10 7 10-7"/></svg>';
  var pinIcon='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M19 10c0 5.1-7 11.2-7 11.2S5 15.1 5 10a7 7 0 1 1 14 0Z"/><circle cx="12" cy="10" r="2.1" fill="currentColor" stroke="none"/></svg>';
  var arrowIcon='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m14 18-6-6 6-6"/></svg>';
  var brandIcon='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3c-3 4-6 7-6 11a6 6 0 0 0 12 0c0-4-3-7-6-11z"/><path d="M12 21V11"/><path d="M9 14l3-3 3 3"/></svg>';
  function init(){
    document.querySelectorAll('footer.site-footer, footer.site-foot.contact-page-expanded-footer, footer.catalog-contact-footer').forEach(function(footer){
      if(footer.classList.contains('has-elven-mobile-reference-footer'))return;
      var panel=document.createElement('section');
      panel.className='elven-mobile-reference-footer';
      panel.setAttribute('dir','rtl');
      panel.setAttribute('aria-label','اطلاعات و راه‌های ارتباطی شرکت');
      panel.innerHTML=[
        '<div class="elven-mobile-reference-brand">',
          '<div class="elven-mobile-reference-identity"><span class="elven-mobile-reference-brand-icon">'+brandIcon+'</span>',
          '<span class="elven-mobile-reference-brand-name"><strong>بازرگانی مهاجر</strong><small>MOHAJER TRADING GROUP</small></span></div>',
          '<p>تأمین و صادرات انواع مواد غذایی ایرانی<br>با کیفیت برای بازارهای جهانی</p>',
        '</div>',
        '<nav class="elven-mobile-reference-links" aria-label="صفحات اصلی سایت">',
          '<a href="index.html"><span>صفحه اصلی</span>'+arrowIcon+'</a>',
          '<a href="index.html#products"><span>محصولات</span>'+arrowIcon+'</a>',
          '<a href="about.html"><span>درباره ما</span>'+arrowIcon+'</a>',
          '<a href="contact.html"><span>تماس با ما</span>'+arrowIcon+'</a>',
        '</nav>',
        '<address class="elven-mobile-reference-contact">',
          '<a class="elven-mobile-person-contact" href="https://wa.me/989153028367" target="_blank" rel="noopener noreferrer" aria-label="پیام در واتساپ به محمد مهاجری، +98 915 302 8367">'+
            '<span class="elven-mobile-person-details"><strong>محمد مهاجری</strong><bdi dir="ltr">+98 915 302 8367</bdi></span>'+"<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path fill=\"currentColor\" d=\"M20.52 3.48A11.8 11.8 0 0 0 12.13 0C5.55 0 .2 5.35.2 11.93c0 2.1.55 4.16 1.6 5.98L.1 24l6.25-1.64a11.9 11.9 0 0 0 5.78 1.48h.01c6.58 0 11.93-5.35 11.93-11.93 0-3.19-1.24-6.19-3.55-8.43ZM12.14 21.8h-.01a9.9 9.9 0 0 1-5.04-1.38l-.36-.21-3.72.98.99-3.63-.23-.37a9.85 9.85 0 0 1-1.52-5.26c0-5.48 4.46-9.94 9.95-9.94 2.66 0 5.16 1.04 7.04 2.92a9.9 9.9 0 0 1 2.91 7.04c0 5.49-4.46 9.95-9.95 9.95Zm5.46-7.45c-.3-.15-1.77-.87-2.04-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.95 1.17-.17.2-.35.22-.65.07-.3-.15-1.27-.47-2.42-1.5-.9-.8-1.5-1.78-1.68-2.08-.17-.3-.02-.47.13-.62.14-.14.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.8.37-.27.3-1.05 1.02-1.05 2.5s1.07 2.9 1.22 3.1c.15.2 2.1 3.23 5.12 4.53.72.31 1.28.5 1.71.64.72.23 1.37.2 1.89.12.57-.09 1.77-.72 2.02-1.42.25-.7.25-1.3.17-1.42-.08-.12-.27-.2-.57-.35Z\"/></svg>"+'</a>',
          '<a class="elven-mobile-person-contact" href="https://wa.me/989155551965" target="_blank" rel="noopener noreferrer" aria-label="پیام در واتساپ به علیرضا تهرانی، +98 915 555 1965">'+
            '<span class="elven-mobile-person-details"><strong>علیرضا تهرانی</strong><bdi dir="ltr">+98 915 555 1965</bdi></span>'+"<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path fill=\"currentColor\" d=\"M20.52 3.48A11.8 11.8 0 0 0 12.13 0C5.55 0 .2 5.35.2 11.93c0 2.1.55 4.16 1.6 5.98L.1 24l6.25-1.64a11.9 11.9 0 0 0 5.78 1.48h.01c6.58 0 11.93-5.35 11.93-11.93 0-3.19-1.24-6.19-3.55-8.43ZM12.14 21.8h-.01a9.9 9.9 0 0 1-5.04-1.38l-.36-.21-3.72.98.99-3.63-.23-.37a9.85 9.85 0 0 1-1.52-5.26c0-5.48 4.46-9.94 9.95-9.94 2.66 0 5.16 1.04 7.04 2.92a9.9 9.9 0 0 1 2.91 7.04c0 5.49-4.46 9.95-9.95 9.95Zm5.46-7.45c-.3-.15-1.77-.87-2.04-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.95 1.17-.17.2-.35.22-.65.07-.3-.15-1.27-.47-2.42-1.5-.9-.8-1.5-1.78-1.68-2.08-.17-.3-.02-.47.13-.62.14-.14.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.8.37-.27.3-1.05 1.02-1.05 2.5s1.07 2.9 1.22 3.1c.15.2 2.1 3.23 5.12 4.53.72.31 1.28.5 1.71.64.72.23 1.37.2 1.89.12.57-.09 1.77-.72 2.02-1.42.25-.7.25-1.3.17-1.42-.08-.12-.27-.2-.57-.35Z\"/></svg>"+'</a>',
          '<a class="elven-mobile-meta-contact elven-mobile-landline" href="tel:+985137057126"><span class="elven-mobile-meta-icon">'+phoneIcon+'</span><span class="elven-mobile-meta-copy"><small>تلفن ثابت</small><bdi dir="ltr">+98 513 705 7126</bdi></span></a>',
          '<a class="elven-mobile-meta-contact elven-mobile-email" href="mailto:info@mohajer-food.com"><span class="elven-mobile-meta-icon">'+mailIcon+'</span><span class="elven-mobile-meta-copy"><small>ایمیل</small><bdi dir="ltr">info@mohajer-food.com</bdi></span></a>',
        '</address>',
        '<div class="elven-mobile-reference-social" aria-label="شبکه‌های اجتماعی"></div>',
        '<div class="elven-mobile-reference-address"><span class="elven-mobile-address-icon">'+pinIcon+'</span><span class="elven-mobile-address-copy"><small>نشانی دفتر مرکزی</small><bdi>مشهد، میدان جانباز، پاژ اداری ۲، طبقه ۳، واحد ۳۱۳</bdi></span></div>',
        '<div class="elven-mobile-reference-bottom">',
          '<div class="elven-mobile-reference-world"><span>صادرات به سراسر جهان</span></div>',
          '<small>© ۱۴۰۵ بازرگانی مهاجر — تمامی حقوق محفوظ است.</small>',
        '</div>'
      ].join('');
      var originalSocial=footer.querySelector('.footer-social-links');
      var container=panel.querySelector('.elven-mobile-reference-social');
      if(originalSocial){
        var mobileSocial=document.createElement('div');
        mobileSocial.className='footer-social-links';
        mobileSocial.setAttribute('role','group');
        mobileSocial.setAttribute('aria-label','شبکه‌های اجتماعی');

        var whatsappIcon='<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M20.1 11.7a8.1 8.1 0 0 1-12 7.1L4 20l1.2-4A8.1 8.1 0 1 1 20.1 11.7Z"/><path d="M9 8.3c.2-.4.4-.4.7-.4h.5c.2 0 .4.1.5.4l.8 1.8c.1.2.1.4-.1.6l-.6.7c-.2.2-.2.4 0 .6.5.9 1.3 1.6 2.2 2.1.2.1.4.1.6-.1l.8-.9c.2-.2.4-.2.6-.1l1.7.8c.3.1.4.3.4.5 0 .5-.3 1.2-.8 1.5-.5.4-1.1.6-1.8.5-1.1-.2-2.4-.8-3.7-2-1.1-1-2-2.3-2.2-3.4-.2-.9.1-1.7.4-2.1Z"/></svg>';
        var instagramIcon='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/></svg>';
        var linkedinIcon='<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="5" cy="4.7" r="1.6" fill="currentColor"/><rect x="3.3" y="9.3" width="3.4" height="11.7" rx=".45" fill="currentColor"/><path d="M10.4 21V9.3h3.4v1.55c.7-1.07 1.8-1.65 3.35-1.65 2.55 0 3.65 1.5 3.65 4.2V21h-3.55v-6.92c0-1.28-.34-1.9-1.44-1.9-1.18 0-2.01.85-2.01 2.3V21z" fill="currentColor"/></svg>';

        var whatsappPrimary=document.createElement('a');
        whatsappPrimary.className='footer-social-link footer-social-link--whatsapp footer-social-link--whatsapp-primary';
        whatsappPrimary.href='https://wa.me/989153028367';
        whatsappPrimary.target='_blank';
        whatsappPrimary.rel='noopener noreferrer';
        whatsappPrimary.setAttribute('aria-label','واتساپ محمد مهاجری');
        whatsappPrimary.title='واتساپ محمد مهاجری';
        whatsappPrimary.innerHTML=whatsappIcon;

        var whatsappSecondary=document.createElement('a');
        whatsappSecondary.className='footer-social-link footer-social-link--whatsapp footer-social-link--whatsapp-secondary';
        whatsappSecondary.href='https://wa.me/989155551965';
        whatsappSecondary.target='_blank';
        whatsappSecondary.rel='noopener noreferrer';
        whatsappSecondary.setAttribute('aria-label','واتساپ علیرضا تهرانی');
        whatsappSecondary.title='واتساپ علیرضا تهرانی';
        whatsappSecondary.innerHTML=whatsappIcon;

        var instagramLink=document.createElement('a');
        instagramLink.className='footer-social-link footer-social-link--instagram';
        instagramLink.href='https://www.instagram.com/mohajer_trading_group?dlrf=NXNwN2F2NjR3enRj';
        instagramLink.target='_blank';
        instagramLink.rel='noopener noreferrer';
        instagramLink.setAttribute('aria-label','صفحه اینستاگرام بازرگانی مهاجر');
        instagramLink.title='اینستاگرام';
        instagramLink.innerHTML=instagramIcon;

        var linkedinLink=document.createElement('span');
        linkedinLink.className='footer-social-link footer-social-link--linkedin';
        linkedinLink.setAttribute('role','img');
        linkedinLink.setAttribute('aria-label','لینکدین؛ آدرس رسمی هنوز ثبت نشده');
        linkedinLink.title='لینکدین — آدرس رسمی مورد نیاز';
        linkedinLink.innerHTML=linkedinIcon;

        /* DOM order is reversed by the RTL flex row to match the reference:
           Instagram, LinkedIn, WhatsApp, WhatsApp from left to right. */
        mobileSocial.appendChild(whatsappPrimary);
        mobileSocial.appendChild(whatsappSecondary);
        mobileSocial.appendChild(linkedinLink);
        mobileSocial.appendChild(instagramLink);
        container.appendChild(mobileSocial);
      } else container.remove();
      footer.appendChild(panel);
      footer.classList.add('has-elven-mobile-reference-footer');
    });
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});
  else init();
})();


/* DESKTOP PRODUCT HERO FADE ZOOM ALIGNMENT — 90% TO 99%
   Only activates below 100% desktop zoom on product pages. At 100% and on
   mobile, the existing hero image, fade, layout and all other styles remain
   unchanged. The fade is re-anchored to the actual rendered background image. */
(function () {
  "use strict";
  if (window.__elvenProductHeroZoomFixV1) return;
  window.__elvenProductHeroZoomFixV1 = true;

  if (!/(?:^|\/)(?:[^/]+-product|product)\.html$/i.test(window.location.pathname)) return;

  var BASE_KEY = "elven-product-hero-base-dpr-v2";
  var PROFILE_PREFIX = "elven-product-hero-fade-profile-v1:";
  var STYLE_ID = "elven-product-hero-zoom-fade-style-v1";
  var BASE_DPRS = [1, 1.25, 1.5, 1.75, 2, 2.25, 2.5, 3, 3.5, 4];
  var INFERRED_ZOOMS = [0.90, 0.95, 0.99];
  var runNumber = 0;
  var timer = 0;

  function safeGet(store, key) {
    try { return store.getItem(key); } catch (_) { return null; }
  }

  function safeSet(store, key, value) {
    try { store.setItem(key, value); } catch (_) {}
  }

  function inferBaseDpr(dpr) {
    var candidates = [];
    BASE_DPRS.forEach(function (base) {
      INFERRED_ZOOMS.forEach(function (zoom) {
        if (Math.abs(dpr - base * zoom) <= 0.012) {
          candidates.push({ base: base, zoom: zoom });
        }
      });
    });
    if (!candidates.length) return null;
    candidates.sort(function (a, b) {
      if (a.zoom !== b.zoom) return a.zoom - b.zoom;
      return Math.abs(dpr - a.base * a.zoom) - Math.abs(dpr - b.base * b.zoom);
    });
    return candidates[0].base;
  }

  function getBaseDpr() {
    var stored = parseFloat(safeGet(window.sessionStorage, BASE_KEY) || "");
    if (stored > 0) return stored;
    var dpr = window.devicePixelRatio || 1;
    var inferred = inferBaseDpr(dpr);
    var base = inferred || dpr;
    safeSet(window.sessionStorage, BASE_KEY, String(base));
    return base;
  }

  var baseDpr = getBaseDpr();

  function uses100PercentBaseline(hero) {
    var path = window.location.pathname;
    return /(?:^|\\/)(?:glucose-starch|milk-powder)-product\\.html$/i.test(path) &&
      hero && hero.classList &&
      (hero.classList.contains("ingredient-hero") ||
       hero.classList.contains("elven-category-hero"));
  }

  function splitTopLevel(value) {
    var result = [];
    var depth = 0;
    var quote = "";
    var start = 0;
    for (var i = 0; i < value.length; i++) {
      var ch = value.charAt(i);
      if (quote) {
        if (ch === quote && value.charAt(i - 1) !== "\\") quote = "";
        continue;
      }
      if (ch === "\"" || ch === "'") { quote = ch; continue; }
      if (ch === "(") depth++;
      else if (ch === ")") depth = Math.max(0, depth - 1);
      else if (ch === "," && depth === 0) {
        result.push(value.slice(start, i).trim());
        start = i + 1;
      }
    }
    result.push(value.slice(start).trim());
    return result.filter(Boolean);
  }

  function parseHorizontalGradient(value) {
    var text = String(value || "");
    var start = text.toLowerCase().indexOf("linear-gradient(");
    if (start < 0) return null;
    var open = text.indexOf("(", start);
    var depth = 0;
    var end = -1;
    for (var i = open; i < text.length; i++) {
      if (text.charAt(i) === "(") depth++;
      else if (text.charAt(i) === ")") {
        depth--;
        if (depth === 0) { end = i; break; }
      }
    }
    if (end < 0) return null;
    var inside = text.slice(open + 1, end);
    var comma = inside.indexOf(",");
    if (comma < 0) return null;
    var direction = inside.slice(0, comma).trim().toLowerCase();
    if (direction !== "90deg" && direction !== "to right") return null;
    var stopText = inside.slice(comma + 1);
    var regex = /(rgba?\([^)]*\)|#[0-9a-fA-F]{3,8}|[a-zA-Z]+)\s+(-?\d+(?:\.\d+)?%)/g;
    var stops = [];
    var match;
    while ((match = regex.exec(stopText)) !== null) {
      stops.push({ color: match[1], position: parseFloat(match[2]) });
    }
    return stops.length >= 2 ? stops : null;
  }

  function getLastLayer(value) {
    var layers = splitTopLevel(String(value || ""));
    return layers.length ? layers[layers.length - 1] : "";
  }

  function getImageUrl(backgroundImage) {
    var regex = /url\((?:"([^"]+)"|'([^']+)'|([^)]*))\)/g;
    var urls = [];
    var match;
    while ((match = regex.exec(String(backgroundImage || ""))) !== null) {
      urls.push((match[1] || match[2] || match[3] || "").trim());
    }
    return urls.length ? urls[urls.length - 1] : "";
  }

  function loadImage(url) {
    return new Promise(function (resolve) {
      var image = new Image();
      var finished = false;
      var done = function (value) {
        if (finished) return;
        finished = true;
        resolve(value);
      };
      image.onload = function () { done(image.naturalWidth && image.naturalHeight ? image : null); };
      image.onerror = function () { done(null); };
      image.src = url;
      if (image.complete && image.naturalWidth && image.naturalHeight) done(image);
    });
  }

  function parseLength(value, reference) {
    if (!value || value === "auto") return null;
    if (/%$/.test(value)) return reference * parseFloat(value) / 100;
    if (/px$/.test(value)) return parseFloat(value);
    var number = parseFloat(value);
    return isFinite(number) ? number : null;
  }

  function positionPercent(value) {
    value = String(value || "50%").toLowerCase();
    if (value === "left") return 0;
    if (value === "center") return 50;
    if (value === "right") return 100;
    if (/%$/.test(value)) return parseFloat(value);
    return 50;
  }

  async function getBackgroundImageLayout(hero) {
    var style = window.getComputedStyle(hero);
    var url = getImageUrl(style.backgroundImage);
    if (!url) return null;

    var image;
    try { image = await loadImage(new URL(url, document.baseURI).href); }
    catch (_) { return null; }
    if (!image) return null;

    var rect = hero.getBoundingClientRect();
    var boxWidth = rect.width;
    var boxHeight = rect.height;
    if (!boxWidth || !boxHeight) return null;

    var size = getLastLayer(style.backgroundSize || "auto");
    var tokens = size.split(/\s+/);
    var imageWidth = image.naturalWidth;

    if (tokens[0] === "cover" || tokens[0] === "contain") {
      var scaleX = boxWidth / image.naturalWidth;
      var scaleY = boxHeight / image.naturalHeight;
      var scale = tokens[0] === "cover" ? Math.max(scaleX, scaleY) : Math.min(scaleX, scaleY);
      imageWidth = image.naturalWidth * scale;
    } else if (tokens[0] === "auto" && tokens[1]) {
      var requestedHeight = parseLength(tokens[1], boxHeight);
      if (requestedHeight !== null) imageWidth = image.naturalWidth * requestedHeight / image.naturalHeight;
    } else if (tokens[0] && tokens[0] !== "auto") {
      var requestedWidth = parseLength(tokens[0], boxWidth);
      if (requestedWidth !== null) imageWidth = requestedWidth;
      if (tokens[1] && tokens[1] !== "auto") {
        var requestedImageHeight = parseLength(tokens[1], boxHeight);
        if (requestedImageHeight !== null) imageWidth = image.naturalWidth * requestedImageHeight / image.naturalHeight;
      }
    }

    var position = getLastLayer(style.backgroundPosition || "0% 50%");
    var xToken = position.split(/\s+/)[0] || "50%";
    var xPercent = positionPercent(xToken);
    var imageLeft = (boxWidth - imageWidth) * xPercent / 100;

    return {
      width: imageWidth,
      left: imageLeft,
      containerWidth: boxWidth,
      naturalWidth: image.naturalWidth,
      naturalHeight: image.naturalHeight
    };
  }

  async function buildProfile(hero, zoom) {
    var pseudo = window.getComputedStyle(hero, "::after");
    var stops = parseHorizontalGradient(pseudo.backgroundImage);
    if (!stops) return null;

    var layout = await getBackgroundImageLayout(hero);
    if (!layout || !layout.width) return null;

    var mapWidth = layout.containerWidth;
    var mapImageWidth = layout.width;
    var mapImageLeft = layout.left;

    /* These two hero images must retain the 100%-zoom fade geometry even when
       the page is first opened at 90%. Their desktop photo is sized by height,
       so reconstruct the 100%-zoom hero box before mapping the gradient. */
    if (uses100PercentBaseline(hero) && zoom >= 0.90 && zoom < 0.999 &&
        layout.naturalWidth && layout.naturalHeight) {
      var baselineZoom = zoom;
      var baselineViewportHeight = window.innerHeight * baselineZoom;
      var baselineHeroHeight = Math.max(545, Math.min(690, baselineViewportHeight - 188));
      var baselineImageWidth = layout.naturalWidth * baselineHeroHeight / layout.naturalHeight;
      var position = getLastLayer(window.getComputedStyle(hero).backgroundPosition || "0% 50%");
      var xToken = position.split(/\\s+/)[0] || "50%";
      var xPercent = positionPercent(xToken);

      mapWidth = layout.containerWidth * baselineZoom;
      mapImageWidth = baselineImageWidth;
      mapImageLeft = (mapWidth - mapImageWidth) * xPercent / 100;
    }

    var localStops = stops.map(function (stop) {
      var absoluteX = mapWidth * stop.position / 100;
      return {
        color: stop.color,
        position: ((absoluteX - mapImageLeft) / mapImageWidth) * 100
      };
    });

    return { stops: localStops };
  }

  function profileKey(hero, index) {
    var identity = hero.id || hero.className || String(index);
    if (uses100PercentBaseline(hero)) {
      var image = getImageUrl(window.getComputedStyle(hero).backgroundImage);
      var gradient = window.getComputedStyle(hero, "::after").backgroundImage || "";
      return "elven-product-hero-fade-profile-v2:" +
        window.location.pathname + "|" + identity + "|" +
        encodeURIComponent(image + "|" + gradient);
    }
    return PROFILE_PREFIX + window.location.pathname + "|" + identity;
  }

  function readProfile(hero, index) {
    var raw = safeGet(window.localStorage, profileKey(hero, index));
    if (!raw) return null;
    try {
      var parsed = JSON.parse(raw);
      return parsed && Array.isArray(parsed.stops) && parsed.stops.length >= 2 ? parsed : null;
    } catch (_) {
      return null;
    }
  }

  function writeProfile(hero, index, profile) {
    if (!profile) return;
    try { safeSet(window.localStorage, profileKey(hero, index), JSON.stringify(profile)); }
    catch (_) {}
  }

  function ensureZoomStyle() {
    if (document.getElementById(STYLE_ID)) return;
    var style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent =
      "@media (min-width:851px){" +
      "body.elven-product-hero-zoom-active .elven-product-hero-zoom-target::after{" +
      "top:0!important;bottom:auto!important;left:var(--elven-hero-fade-left)!important;" +
      "right:auto!important;width:var(--elven-hero-fade-width)!important;height:100%!important;" +
      "background:var(--elven-hero-fade-gradient)!important;" +
      "}" +
      "}";
    document.head.appendChild(style);
  }

  function clearZoomFix(heroes) {
    document.body.classList.remove("elven-product-hero-zoom-active");
    heroes.forEach(function (hero) {
      hero.classList.remove("elven-product-hero-zoom-target");
      hero.style.removeProperty("--elven-hero-fade-left");
      hero.style.removeProperty("--elven-hero-fade-width");
      hero.style.removeProperty("--elven-hero-fade-gradient");
    });
  }

  async function refresh() {
    var thisRun = ++runNumber;
    var heroes = Array.prototype.slice.call(document.querySelectorAll(".hero"));
    if (!heroes.length) return;

    var isDesktop = window.matchMedia("(min-width: 851px)").matches;
    var zoom = (window.devicePixelRatio || baseDpr) / baseDpr;
    var shouldFix = isDesktop && zoom >= 0.90 && zoom < 0.999;

    if (!shouldFix) {
      clearZoomFix(heroes);
      if (isDesktop && zoom >= 0.999 && zoom <= 1.02) {
        for (var i = 0; i < heroes.length; i++) {
          var fresh = await buildProfile(heroes[i], zoom);
          if (thisRun !== runNumber) return;
          if (fresh) writeProfile(heroes[i], i, fresh);
        }
      }
      return;
    }

    ensureZoomStyle();
    var active = false;
    for (var j = 0; j < heroes.length; j++) {
      var hero = heroes[j];
      var profile = readProfile(hero, j);
      if (!profile) {
        profile = await buildProfile(hero, zoom);
        if (thisRun !== runNumber) return;
        if (profile) writeProfile(hero, j, profile);
      }
      if (!profile) continue;

      var layout = await getBackgroundImageLayout(hero);
      if (thisRun !== runNumber) return;
      if (!layout || !layout.width) continue;

      var gradient = "linear-gradient(90deg," + profile.stops.map(function (stop) {
        return stop.color + " " + stop.position.toFixed(4) + "%";
      }).join(",") + ")";

      hero.style.setProperty("--elven-hero-fade-left", layout.left.toFixed(2) + "px");
      hero.style.setProperty("--elven-hero-fade-width", layout.width.toFixed(2) + "px");
      hero.style.setProperty("--elven-hero-fade-gradient", gradient);
      hero.classList.add("elven-product-hero-zoom-target");
      active = true;
    }

    document.body.classList.toggle("elven-product-hero-zoom-active", active);
  }

  function scheduleRefresh() {
    window.clearTimeout(timer);
    timer = window.setTimeout(refresh, 140);
  }

  function start() {
    refresh();
    window.addEventListener("resize", scheduleRefresh, { passive: true });
    window.addEventListener("orientationchange", scheduleRefresh, { passive: true });
    if (window.visualViewport) window.visualViewport.addEventListener("resize", scheduleRefresh, { passive: true });
    window.setTimeout(refresh, 450);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start, { once: true });
  } else {
    start();
  }
})();
