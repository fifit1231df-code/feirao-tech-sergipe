// Configuração da página de entrada do FEIRÃO TECH SERGIPE.
// Este é o único arquivo que precisa ser editado no dia a dia.
window.FEIRAO_CONFIG = {
  // Link real de convite, copiado do WhatsApp em 13/12/2026 (05_WHATSAPP/LINK_CONVITE.txt).
  // Se o link for redefinido no WhatsApp, troque aqui e no index.html (procure "chat.whatsapp.com").
  INVITE_URL: 'https://chat.whatsapp.com/HlgLuHD62FTHRohhqiMVd5',

  // Para onde a página envia as contagens de visita e clique.
  // '/api/evento' funciona quando a página é servida pelo server.mjs (ou por um túnel até ele).
  // Se a página for hospedada em outro lugar sem servidor, deixe '' para desligar.
  EVENT_ENDPOINT: 'https://feirao-tech-sergipe.feirao-tech-sergipe-servidor.workers.dev/api/evento', // servidor online na Cloudflare (12_SERVIDOR_ONLINE)

  // Pixel da Meta. Vazio = desligado. Só é carregado depois que o visitante aceitar a medição.
  META_PIXEL_ID: '',
};
