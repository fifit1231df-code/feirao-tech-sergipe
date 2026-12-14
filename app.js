// Página de entrada do FEIRÃO TECH SERGIPE
// - Guarda os parâmetros UTM da visita (origem, campanha, criativo).
// - Conta visitas e cliques de forma anônima (sem cookies, sem IP, sem identificador).
// - Só carrega o Pixel da Meta se houver ID configurado E o visitante aceitar.
// Um clique NÃO é um membro: a entrada só é confirmada dentro do WhatsApp, pelos administradores.
(function () {
  'use strict';
  var CFG = window.FEIRAO_CONFIG || {};
  var UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'];
  var CONSENT_KEY = 'ft_consentimento';

  function limpa(v) { return String(v).replace(/[^\w\-.:+ ]/g, '').slice(0, 80); }

  // UTM: os da URL atual têm prioridade; senão, os guardados nesta aba.
  var utm = {};
  var qs = new URLSearchParams(location.search);
  UTM_KEYS.forEach(function (k) { var v = qs.get(k); if (v) utm[k] = limpa(v); });
  try {
    if (Object.keys(utm).length) sessionStorage.setItem('ft_utm', JSON.stringify(utm));
    else utm = JSON.parse(sessionStorage.getItem('ft_utm') || '{}');
  } catch (e) { /* armazenamento bloqueado: segue sem persistir */ }
  var veioDeAnuncio = qs.has('fbclid');

  var dispositivo = (window.matchMedia && matchMedia('(pointer:coarse)').matches) ? 'celular' : 'computador';

  function envia(tipo, extra) {
    if (!CFG.EVENT_ENDPOINT) return;
    var dados = { tipo: tipo, dispositivo: dispositivo, anuncio_meta: veioDeAnuncio };
    UTM_KEYS.forEach(function (k) { if (utm[k]) dados[k] = utm[k]; });
    if (extra) for (var k in extra) dados[k] = extra[k];
    var corpo = JSON.stringify(dados);
    try {
      // text/plain evita a pré-verificação CORS quando o servidor está em outro endereço
      if (navigator.sendBeacon && navigator.sendBeacon(CFG.EVENT_ENDPOINT, new Blob([corpo], { type: 'text/plain' }))) return;
    } catch (e) { /* cai no fetch */ }
    try { fetch(CFG.EVENT_ENDPOINT, { method: 'POST', body: corpo, keepalive: true, headers: { 'Content-Type': 'text/plain' } }).catch(function () {}); } catch (e) {}
  }

  // Visita: uma por aba/sessão, para não inflar com recarregamentos.
  try {
    if (!sessionStorage.getItem('ft_visita')) { sessionStorage.setItem('ft_visita', '1'); envia('visita'); }
  } catch (e) { envia('visita'); }

  // Botões, imagem principal, fotos da galeria e botão fixo: link real do convite + contagem do clique.
  var invite = CFG.INVITE_URL;
  document.querySelectorAll('a[data-cta]').forEach(function (a) {
    if (invite) a.href = invite;
    a.addEventListener('click', function () {
      envia('clique', { cta: limpa(a.getAttribute('data-cta') || '') });
      if (window.fbq && consentimento() === 'sim') window.fbq('trackCustom', 'CliqueEntrarGrupo', { posicao: a.getAttribute('data-cta') || '' });
    });
  });

  // Botão fixo (celular): some enquanto um botão "Entrar no grupo" da página já está na tela.
  var fixo = document.querySelector('a.botao.fixo');
  var alvos = document.querySelectorAll('a.botao:not(.fixo)');
  if (fixo && alvos.length && 'IntersectionObserver' in window) {
    var visiveis = new Set();
    fixo.classList.add('oculto');
    var obs = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) visiveis.add(e.target); else visiveis.delete(e.target); });
      fixo.classList.toggle('oculto', visiveis.size > 0);
    });
    alvos.forEach(function (b) { obs.observe(b); });
  }

  // Vídeo: só aparece se o arquivo existir.
  var sec = document.getElementById('video');
  var vid = document.getElementById('video-apresentacao');
  if (sec && vid) {
    vid.addEventListener('loadedmetadata', function () {
      sec.hidden = false;
      if ('IntersectionObserver' in window) {
        new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) vid.play().catch(function () {}); else vid.pause(); }); }, { threshold: 0.5 }).observe(vid);
      }
    }, { once: true });
  }

  // ---------- Consentimento e Pixel da Meta ----------
  function consentimento() { try { return localStorage.getItem(CONSENT_KEY); } catch (e) { return null; } }
  function grava(v) { try { localStorage.setItem(CONSENT_KEY, v); } catch (e) {} }

  function carregaPixel() {
    if (!CFG.META_PIXEL_ID || window.fbq) return;
    /* eslint-disable */
    !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');
    /* eslint-enable */
    window.fbq('init', String(CFG.META_PIXEL_ID));
    window.fbq('track', 'PageView');
  }

  var caixa = document.getElementById('consent');
  function mostraCaixa() { if (caixa) caixa.hidden = false; }
  if (CFG.META_PIXEL_ID) {
    var c = consentimento();
    if (c === 'sim') carregaPixel();
    else if (c !== 'nao') mostraCaixa();
  }
  var bSim = document.getElementById('consent-sim');
  var bNao = document.getElementById('consent-nao');
  if (bSim) bSim.addEventListener('click', function () { grava('sim'); caixa.hidden = true; carregaPixel(); });
  if (bNao) bNao.addEventListener('click', function () { grava('nao'); caixa.hidden = true; });
  var rever = document.getElementById('rever-consentimento');
  if (rever) {
    if (!CFG.META_PIXEL_ID) rever.hidden = true;
    rever.addEventListener('click', function () {
      // Recusar depois de aceitar exige recarregar para descarregar o Pixel.
      try { localStorage.removeItem(CONSENT_KEY); } catch (e) {}
      if (window.fbq) location.reload(); else mostraCaixa();
    });
  }
})();
