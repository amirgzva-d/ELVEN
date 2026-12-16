(function(){
  var screen = document.getElementById('elven-preloader');
  if (!screen) return;

  var removed = false;
  function hideScreen(){
    if (removed) return;
    removed = true;
    if (screen.parentNode) screen.parentNode.removeChild(screen);
  }

  if (document.readyState === 'complete') {
    hideScreen();
  } else {
    window.addEventListener('load', hideScreen, { once:true });
    window.setTimeout(hideScreen, 9000);
  }
})();
