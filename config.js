(function(){
  var m = document.querySelector('meta[name="api-base"]');
  var explicit = window.API_BASE || (m && m.content) || localStorage.getItem('API_BASE') || '';
  var base = explicit.replace(/\/$/,'');

  // Quando servido pelo servidor estático separado (porta 4200), aponta para o backend.
  // Quando servido pelo próprio backend, mantém a mesma origem.
  if (!base && location.port === '4200') {
    base = location.protocol + '//' + location.hostname + ':4000';
  }

  window.__API_BASE__ = base;
  var _fetch = window.fetch.bind(window);
  window.fetch = function(input, init){
    if (typeof input === 'string' && input.startsWith('/') && base) input = base + input;
    else if (input && typeof input.url === 'string' && input.url.startsWith('/') && base) input = new Request(base + input.url, input);
    return _fetch(input, init);
  };
})();
