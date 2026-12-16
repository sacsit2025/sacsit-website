(function () {
  var root = document.querySelector('[data-fx="copilot"]');
  if (!root) return;
  var box = root.querySelector('.cpv');
  var go = root.querySelector('.cpv-go');
  var again = root.querySelector('.cpv-again');
  var steps = [].slice.call(root.querySelectorAll('.cpv-steps button'));
  var fill = root.querySelector('.cpx-track u');

  var MP4 = '/site/home/img/copilot-import.mp4';
  var POSTER = '/site/home/img/copilot-poster-1920.webp';
  var video = null;

  var mark = function (t) {
    var on = -1;
    steps.forEach(function (b, i) { if (t + 0.05 >= parseFloat(b.getAttribute('data-t'))) on = i; });
    steps.forEach(function (b, i) { b.classList.toggle('on', i === on); });
  };

  var make = function () {
    video = document.createElement('video');
    video.setAttribute('playsinline', '');
    video.setAttribute('controls', '');
    video.setAttribute('preload', 'auto');
    video.setAttribute('poster', POSTER);
    video.muted = true;
    video.setAttribute('aria-label', 'SOP AI convierte una imagen de una pantalla SCADA antigua en una página SOP en vivo, del primer paso a la página en vivo');
    var b = document.createElement('source'); b.src = MP4; b.type = 'video/mp4';
    video.appendChild(b);
    video.addEventListener('timeupdate', function () {
      mark(video.currentTime);
      if (fill && video.duration) fill.style.width = Math.min(100, video.currentTime / video.duration * 100).toFixed(2) + '%';
    });
    video.addEventListener('ended', function () { box.classList.add('ended'); });
    video.addEventListener('play', function () { box.classList.remove('ended'); });
    box.insertBefore(video, box.firstChild);
    return video;
  };

  var play = function (t) {
    var v = video || make();
    box.classList.add('playing');
    var start = function () {
      if (typeof t === 'number') { try { v.currentTime = t; } catch (e) {} }
      var p = v.play(); if (p && p.catch) p.catch(function () {});
    };
    if (typeof t === 'number' && v.readyState < 1) {
      v.addEventListener('loadedmetadata', function once() { v.removeEventListener('loadedmetadata', once); start(); });
      var p0 = v.play(); if (p0 && p0.catch) p0.catch(function () {});
    } else start();
    if (typeof t === 'number') mark(t);
  };

  go.addEventListener('click', function () { play(0); });
  again.addEventListener('click', function () { play(0); });
  steps.forEach(function (b) {
    b.addEventListener('click', function () { play(parseFloat(b.getAttribute('data-t'))); });
  });
})();
