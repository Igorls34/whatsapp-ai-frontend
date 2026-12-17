(function () {
  var meta = document.querySelector('meta[name="api-base"]');
  var explicit = window.API_BASE || (meta && meta.content) || localStorage.getItem('API_BASE') || '';
  var base = String(explicit || '').trim().replace(/\/+$/, '');

  // Quando servido pelo próprio backend na LAN (porta 4200), mantém a mesma origem.
  if (!base && location.port === '4200') {
    base = location.protocol + '//' + location.hostname + ':4000';
  }

  window.__API_BASE__ = base;

  // ngrok free mostra um interstitial para navegadores. O header abaixo pula isso.
  var isNgrok = false;
  try {
    var host = base ? new URL(base, location.href).hostname : '';
    isNgrok = /(^|\.)ngrok-free\.dev$|(^|\.)ngrok\.app$|(^|\.)ngrok\.io$/.test(host);
  } catch (_) {}

  var nativeFetch = window.fetch.bind(window);
  var SKIP_HEADER = 'ngrok-skip-browser-warning';

  function headersComSkip(headers) {
    var h = new Headers(headers || {});
    if (!h.has(SKIP_HEADER)) h.set(SKIP_HEADER, 'true');
    return h;
  }

  window.fetch = function (input, init) {
    var alvo = input;

    if (typeof alvo === 'string' && alvo.charAt(0) === '/' && base) {
      alvo = base + alvo;
    } else if (alvo && typeof alvo.url === 'string' && alvo.url.charAt(0) === '/' && base) {
      alvo = new Request(base + alvo.url, alvo);
    }

    if (!isNgrok) return nativeFetch(alvo, init);

    if (typeof Request !== 'undefined' && alvo instanceof Request) {
      alvo = new Request(alvo, { headers: headersComSkip(alvo.headers) });
      return nativeFetch(alvo, init);
    }

    var proximo = Object.assign({}, init || {});
    proximo.headers = headersComSkip(proximo.headers);
    return nativeFetch(alvo, proximo);
  };
})();
