/* Contador de visitas do Palavra & Oração.
   Sem cookies e sem dados pessoais: grava página, origem, campanha, site de onde veio,
   tipo de aparelho e se é a primeira página da visita, num Google Form interno.
   Para não contar as suas próprias visitas, abra uma vez qualquer página com ?nao-contar=1
   (para voltar a contar: ?contar=1). */
(function () {
  try {
    var q = new URLSearchParams(location.search);
    if (q.has('nao-contar')) localStorage.setItem('po-nao-contar', '1');
    if (q.has('contar')) localStorage.removeItem('po-nao-contar');
    if (localStorage.getItem('po-nao-contar')) return;
    if (navigator.webdriver) return;
    if (!/projetopalavraeoracao\.com\.br$/.test(location.hostname)) return;

    var pag = location.pathname.replace(/index\.html$/, '') || '/';
    pag = pag.replace(/^\/seu-material\/(kit|natal|criancas)-[^/]+\/?$/, '/entrega-$1/');

    var refHost = '';
    try { refHost = document.referrer ? new URL(document.referrer).hostname.replace(/^www\./, '') : ''; } catch (e) {}
    var interno = /projetopalavraeoracao\.com\.br$/.test(refHost);

    var visita = null;
    try { visita = JSON.parse(sessionStorage.getItem('po-visita') || 'null'); } catch (e) {}
    var entrada = !visita || q.get('utm_source');

    if (entrada) {
      var origem = (q.get('utm_source') || '').toLowerCase();
      if (!origem) {
        if (!refHost || interno) origem = 'direto ou WhatsApp';
        else if (/instagram/.test(refHost)) origem = 'instagram';
        else if (/facebook|fb\.|messenger/.test(refHost)) origem = 'facebook';
        else if (/whatsapp|wa\.me/.test(refHost)) origem = 'whatsapp';
        else if (/youtube|youtu\.be/.test(refHost)) origem = 'youtube';
        else if (/google\./.test(refHost)) origem = 'google';
        else if (/kiwify/.test(refHost)) origem = 'kiwify';
        else origem = refHost;
      }
      visita = { o: origem, c: (q.get('utm_campaign') || '').toLowerCase() };
      sessionStorage.setItem('po-visita', JSON.stringify(visita));
    }

    var ua = navigator.userAgent;
    var aparelho = /iPad|Tablet/i.test(ua) || (/Android/i.test(ua) && !/Mobile/i.test(ua)) ? 'tablet'
      : /Mobi|iPhone|Android/i.test(ua) ? 'celular' : 'computador';

    var d = new URLSearchParams();
    d.append('entry.2028139643', pag);
    d.append('entry.570331518', visita.o);
    d.append('entry.1630018156', visita.c);
    d.append('entry.210849728', interno ? '' : refHost);
    d.append('entry.1964042537', aparelho);
    d.append('entry.1301009373', entrada ? 'sim' : 'não');
    fetch('https://docs.google.com/forms/d/e/1FAIpQLSeGfH83cS12ORHWoQfSpb3qXv-WeA6EfBu6nxvruboXKNWqRg/formResponse',
      { method: 'POST', mode: 'no-cors', body: d, keepalive: true }).catch(function () {});
  } catch (e) {}
})();
