// Google tag (gtag.js) for container GTM-PGJ25JTD + Google Ads account AW-18639460690.
// Kept as a file instead of an inline <script> so the site's Content-Security-Policy can stay strict.
window.dataLayer = window.dataLayer || [];
function gtag() { dataLayer.push(arguments); }

(function () {
  var s = document.createElement('script');
  s.async = true;
  s.src = 'https://www.googletagmanager.com/gtag/js?id=GTM-PGJ25JTD';
  document.head.appendChild(s);
})();

gtag('js', new Date());
gtag('config', 'GTM-PGJ25JTD');
gtag('config', 'AW-18639460690');

// Google Ads conversion: "Book appointment".
// The thank-you page only loads after a real form submission, so this counts one lead per enquiry.
// The session guard stops a page refresh from counting the same lead twice.
if (/^\/thank-you(\.html)?\/?$/.test(location.pathname)) {
  var already = false;
  try { already = sessionStorage.getItem('dsm_conv_sent') === '1'; } catch (e) {}
  if (!already) {
    gtag('event', 'conversion', { 'send_to': 'AW-18639460690/mgysCK3M0c4dENKy_rdF' });
    try { sessionStorage.setItem('dsm_conv_sent', '1'); } catch (e) {}
  }
}
