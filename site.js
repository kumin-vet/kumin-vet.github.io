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


// 구민동물병원 전용 웹 스트림으로 방문·전화·지도 클릭을 집계한다(안내 버튼·팝업 없음).
(function () {
  var measurementId = 'G-W06FV23C7W';
  if (!/^G-[A-Z0-9]+$/.test(measurementId) || location.hostname !== 'kumin-vet.pages.dev') return;
  if (typeof window.gtag !== 'function') return;

  var path = location.pathname.replace(/\.html$/, '').replace(/\/$/, '');
  var section = { '/services': 'services', '/visit': 'visit', '/symptoms': 'faq', '/medicines': 'faq', '/privacy': 'privacy', '/en': 'en' }[path] || 'home';
  // 광고 출처 표시(UTM·gclid)와 이전 사이트 도메인만 남긴다.
  // 질문별 해시, 검색어, 제목, 전화번호, 그 밖의 주소 값은 분석 이벤트에 넣지 않는다.
  var keep = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'gclid'];
  var query = [];
  try {
    var params = new URLSearchParams(location.search);
    keep.forEach(function (name) {
      var value = params.get(name);
      if (value && value.length <= 100 && /^[A-Za-z0-9_.\-가-힣]+$/.test(value)) {
        query.push(name + '=' + encodeURIComponent(value));
      }
    });
  } catch (_) {}
  var referrer = '';
  try {
    var ref = document.referrer ? new URL(document.referrer) : null;
    if (ref && ref.hostname && ref.hostname !== location.hostname) referrer = ref.origin + '/';
  } catch (_) {}
  var page = {
    page_location: 'https://kumin-vet.pages.dev' + (section === 'home' ? '/' : path) + (query.length ? '?' + query.join('&') : ''),
    page_title: section,
    page_referrer: referrer,
    content_group: section
  };
  function track(name) {
    try {
      window.gtag('event', name, Object.assign({ send_to: measurementId }, page));
    } catch (_) {}
  }
  // 화면이 보이는 상태로 30초 머물렀는지만 기록한다.
  var visibleMs = 0, lastTick = 0, ticker = 0, sent30 = false;
  function tick() {
    var now = Date.now();
    if (lastTick) visibleMs += now - lastTick;
    lastTick = now;
    if (!sent30 && visibleMs >= 30000) { sent30 = true; track('engaged_30s'); clearInterval(ticker); ticker = 0; }
  }
  function visibleTime() {
    if (document.visibilityState === 'visible') {
      lastTick = Date.now();
      if (!ticker && !sent30) ticker = setInterval(tick, 1000);
    } else {
      tick(); lastTick = 0;
    }
  }
  try {
    window.gtag('config', measurementId, Object.assign({
      send_page_view: false,
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
      cookie_prefix: 'kumin',
      cookie_domain: location.hostname,
      cookie_expires: 7776000,
      cookie_update: false
    }, page));
    track('page_view');
    visibleTime();
  } catch (_) { return; }
  document.addEventListener('visibilitychange', visibleTime);
  document.addEventListener('click', function (event) {
    var link = event.target && event.target.closest ? event.target.closest('a[href]') : null;
    if (!link) return;
    var href = link.getAttribute('href') || '';
    if (/^tel:/i.test(href)) track('call_click');
    else if (/^https:\/\/map\.naver\.com\//.test(href)) track('map_click');
  }, true);
  // 첫 화면의 증상 안내를 펼친 횟수(어떤 항목인지만).
  document.addEventListener('toggle', function (event) {
    var item = event.target;
    var id = item && item.open && item.getAttribute && item.getAttribute('data-concern');
    if (id && /^[a-z]+$/.test(id)) track('concern_' + id);
  }, true);
  // 전화번호를 복사했는지만 기록한다(복사한 내용은 기록하지 않는다).
  document.addEventListener('copy', function () {
    try {
      var text = String(window.getSelection() || '').replace(/\D/g, '');
      if (text.length >= 8 && text.length <= 11 && /5431945$/.test(text)) track('phone_copy');
    } catch (_) {}
  });
})();
