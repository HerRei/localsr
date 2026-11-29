// The guided-tour pill is created by the tour script, as a child of <body>. Put it in the line above the
// app, so it never covers the picture or the sentence.
(function () {
  var note = document.querySelector('.pp-demo-note');
  if (!note) return;
  function move() {
    var pill = document.querySelector('body > .tour-pill');
    if (!pill) return false;
    note.appendChild(pill);
    return true;
  }
  if (move()) return;
  var observer = new MutationObserver(function () {
    if (move()) observer.disconnect();
  });
  observer.observe(document.body, { childList: true });
})();
