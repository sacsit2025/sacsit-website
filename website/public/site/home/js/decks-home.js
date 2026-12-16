(function () {

  var hero = document.querySelector('.hx3.hx-v2');
  var card = hero && hero.querySelector('.hxc'), off = hero && hero.querySelector('.hx-offer');
  if (!card || !off) return;
  var fit = function () {
    if (innerWidth < 1181) return;
    card.style.width = '';
    var room = (card.getBoundingClientRect().right - off.getBoundingClientRect().right - 26) / 1.094;
    if (card.offsetWidth > room) card.style.width = Math.max(470, Math.floor(room)) + 'px';
  };
  fit();
  addEventListener('resize', fit);
  addEventListener('load', fit);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
})();
