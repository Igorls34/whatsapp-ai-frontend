(function(){
  var m = document.querySelector('meta[name="api-base"]');
  var base = (window.API_BASE || (m && m.content) || localStorage.getItem('API_BASE') || '').replace(/\/$/,'');
  window.__API_BASE__ = base;
  var _fetch = window.fetch.bind(window);
  window.fetch = function(input, init){
    if (typeof input === 'string' && input.startsWith('/')) input = base + input;
    else if (input && typeof input.url === 'string' && input.url.startsWith('/')) input = new Request(base + input.url, input);
    return _fetch(input, init);
  };
})();
