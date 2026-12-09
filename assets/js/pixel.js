// Pixel da Meta (Rony Car): PageView em toda página + Contact em qualquer clique pra WhatsApp.
!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?
n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;
n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;
t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,
document,'script','https://connect.facebook.net/en_US/fbevents.js');
fbq('init', '1098832783170327');
fbq('track', 'PageView');

// Clique em qualquer link de WhatsApp = Contact (com dados do veículo, se a página tiver).
document.addEventListener('click', function (e) {
  var a = e.target.closest && e.target.closest('a[href*="wa.me"], a[href*="api.whatsapp.com"]');
  if (!a) return;
  fbq('track', 'Contact', window.__veiculoPixel || {});
}, true);
