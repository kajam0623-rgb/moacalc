(function () {
  var b = document.querySelector('[data-fb]'); if (!b) return;
  var p = location.pathname, k = 'fb:' + p, d = null;
  try { d = localStorage.getItem(k); } catch (e) {}
  var R = [['lack', '정보가 부족해요'], ['wrong', '내용이 틀렸어요'], ['off', '찾던 내용이 아니에요'], ['hard', '읽기 어려워요']];
  function ev(n) { if (window.gtag) gtag('event', n, { page_path: p }); }
  function save(v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function thanks(extra) { b.innerHTML = '<p class="fb-q">알려 줘서 고마워요.</p>' + (extra || ''); }
  if (d) return thanks();
  b.addEventListener('click', function (e) {
    var t = e.target.closest('button'); if (!t) return;
    if (t.hasAttribute('data-s')) {
      ev('helpful_share');
      if (navigator.share) navigator.share({ title: document.title, url: location.href }).catch(function () {});
      else if (navigator.clipboard) navigator.clipboard.writeText(location.href).then(function () { t.textContent = '주소를 복사했어요'; });
      return;
    }
    var r = t.getAttribute('data-r');
    if (r) {
      ev('helpful_no_' + r); save('no_' + r);
      return thanks(r === 'off' ? '<div class="fb-btns"><a class="fb-go" href="/">다른 글 보러 가기</a></div>' : '');
    }
    var v = t.getAttribute('data-v'); if (!v) return;
    ev('helpful_' + v); save(v);
    if (v === 'yes') return thanks(navigator.share || navigator.clipboard ? '<div class="fb-btns"><button type="button" data-s>이 글 공유하기</button></div>' : '');
    b.innerHTML = '<p class="fb-q">어떤 점이 아쉬웠나요?</p><div class="fb-btns fb-r">' + R.map(function (x) { return '<button type="button" data-r="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div>';
  });
})();
