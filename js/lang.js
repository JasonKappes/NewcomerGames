// English / Spanish switch for bilingual pages. No cookies or storage:
// the choice lives in the URL (#en or #es), defaulting to the browser language.
(function () {
  var root = document.documentElement;
  root.classList.add('js');

  function pick() {
    var h = (location.hash || '').toLowerCase();
    if (h === '#es') return 'es';
    if (h === '#en') return 'en';
    var nav = (navigator.language || 'en').toLowerCase();
    return nav.indexOf('es') === 0 ? 'es' : 'en';
  }

  function apply(lang) {
    root.setAttribute('lang', lang);
    document.querySelectorAll('[data-lang]').forEach(function (el) {
      el.classList.toggle('is-active', el.getAttribute('data-lang') === lang);
    });
    document.querySelectorAll('.lang-switch a').forEach(function (a) {
      a.setAttribute('aria-current', a.getAttribute('href') === '#' + lang ? 'true' : 'false');
    });
    var title = root.getAttribute('data-title-' + lang);
    if (title) document.title = title;
  }

  function init() {
    apply(pick());
    document.querySelectorAll('.lang-switch a').forEach(function (a) {
      a.addEventListener('click', function (e) {
        e.preventDefault();
        var lang = a.getAttribute('href').slice(1);
        history.replaceState(null, '', '#' + lang);
        apply(lang);
      });
    });
  }

  window.addEventListener('hashchange', function () { apply(pick()); });
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
