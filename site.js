// 전화·네이버 지도 클릭 시 구글 광고 전환(AW-18616843772) 기록. 이동은 막지 않는다.
(function () {
  var CONVERSIONS = {
    call: 'AW-18616843772/qRrjCM7Z68YdEPz7ma1F',
    directions: 'AW-18616843772/bR1RCOTtksYdEPz7ma1F'
  };
  document.addEventListener('click', function (event) {
    var link = event.target && event.target.closest ? event.target.closest('a[href]') : null;
    if (!link) return;
    var href = link.getAttribute('href') || '';
    var kind = href.indexOf('tel:') === 0 ? 'call' : /^https:\/\/map\.naver\.com\//.test(href) ? 'directions' : '';
    if (!kind) return;
    try {
      if (typeof window.gtag === 'function') {
        window.gtag('event', 'conversion', { send_to: CONVERSIONS[kind], transport_type: 'beacon' });
      }
    } catch (error) { /* 전환 기록 실패 시에도 이동은 정상 진행 */ }
  });
})();
