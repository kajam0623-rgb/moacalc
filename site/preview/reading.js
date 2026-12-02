/* 동네보살 2027 정미년 '한 쪽 맛보기' — 계산과 글.
   계산은 dongnebosal.com과 같은 engine(saju.js)을 그대로 씁니다. 여기서는 2027년만 잘라 읽습니다.
   브라우저(window.BosalReading)와 Node(module.exports)에서 같이 씁니다. */
(function (root) {
  'use strict';

  var YS = 3, YB = 7; // 2027 정미년 — 천간 정(丁), 지지 미(未)

  var EL = ['목', '화', '토', '금', '수'];

  // 2027년 천간 정(丁)이 열 가지 일간에 주는 십성 → 한 해의 주제
  var YEAR = {
    비견: {
      head: '내 이름으로 버는 해',
      year: '2027년 정(丁)이 내 글자 그대로 옵니다. 남이 정해 준 자리보다, 내 이름을 걸고 하는 일이 붙는 해입니다.',
      money: '같이 버는 돈은 처음부터 몫을 나눠 두세요.',
      work: '혼자 다 하려 들면 손이 모자랍니다.'
    },
    겁재: {
      head: '나눠 쓰는 만큼 커지는 해',
      year: '2027년 정(丁)이 겁재로 옵니다. 같이 벌고 같이 쓰는 해입니다. 누구와 나눌지 먼저 정해 두면 편합니다.',
      money: '보증·동업·큰 선물은 한 번 더 생각하세요.',
      work: '남과 겨루기보다 내 자리를 좁게 잡으세요.'
    },
    식신: {
      head: '만든 것이 값이 되는 해',
      year: '2027년 정(丁)이 식신으로 옵니다. 만들어서 보여 주는 것이 곧 값이 되는 해입니다. 말보다 결과물이 앞섭니다.',
      money: '한 달 먹고 쓰는 돈을 미리 정해 두면 새지 않습니다.',
      work: '여럿을 벌이지 말고 하나를 끝내세요.'
    },
    상관: {
      head: '말이 세지는 해',
      year: '2027년 정(丁)이 상관으로 옵니다. 말이 세지는 해입니다. 삭이던 것을 밖으로 꺼내 놓기 좋습니다.',
      money: '말이 앞서면 일이 흩어지니 약속은 글로 남기세요.',
      work: '윗사람에게는 근거를 갖고 말하세요.'
    },
    편재: {
      head: '큰돈 한 번이 걸린 해',
      year: '2027년 정(丁)이 편재로 옵니다. 한 번에 크게 들어오는 돈이 주제입니다. 벌이는 좋지만 한 방에 거는 해는 아닙니다.',
      money: '들어온 돈부터 따로 갈라 두세요.',
      work: '한자리에 묶이는 일은 답답해집니다. 넓히세요.'
    },
    정재: {
      head: '들어오는 돈이 주제인 해',
      year: '2027년 정(丁)이 정재로 옵니다. 들어오는 돈이 주제입니다. 크게 한 번보다 꾸준히 들어오는 길이 남습니다.',
      money: '버는 것보다 남기는 비율을 정해 두세요.',
      work: '옮기기보다 깊이 파는 쪽이 이깁니다.'
    },
    편관: {
      head: '무거운 자리를 맡는 해',
      year: '2027년 정(丁)이 편관으로 옵니다. 압박이 들어오는 해입니다. 맡는 일이 무거워지는 만큼 자리도 올라갑니다.',
      money: '큰 지출은 한 달만 미뤄도 판이 달라집니다.',
      work: '그 자리를 피하지 않으면 다음이 열립니다.'
    },
    정관: {
      head: '이름과 계약이 붙는 해',
      year: '2027년 정(丁)이 정관으로 옵니다. 이름·직함·계약이 붙는 해입니다. 서류로 남는 일이 힘을 냅니다.',
      money: '계약서 조건과 세금을 먼저 확인하세요.',
      work: '말보다 실적으로 보여 주세요.'
    },
    편인: {
      head: '배운 것에 값을 매기는 해',
      year: '2027년 정(丁)이 편인으로 옵니다. 배우고 정리하는 해입니다. 자격과 문서가 값을 만듭니다.',
      money: '지난 일의 값을 제대로 부르세요.',
      work: '하던 일을 글로 정리해 두면 그게 명함이 됩니다.'
    },
    정인: {
      head: '받쳐 주는 힘이 들어오는 해',
      year: '2027년 정(丁)이 정인으로 옵니다. 뒤에서 받쳐 주는 힘이 들어오는 해입니다. 도움은 받되 결정은 내가 해야 합니다.',
      money: '큰 결정을 남에게 미루면 기회가 지나갑니다.',
      work: '기대기만 하면 준비가 늦어집니다.'
    }
  };

  // 출생 띠와 미(未)의 관계 — 합·충이 있으면 그 사람 해의 결이 달라진다
  function relation(b) {
    var tti = ['쥐', '소', '호랑이', '토끼', '용', '뱀', '말', '양', '원숭이', '닭', '개', '돼지'][b];
    var r = root.zfRel(b, YB);
    var line;
    if (r === '육합') line = tti + '띠는 未와 짝을 이룹니다. 사람이 데려오는 자리가 생기는 해입니다.';
    else if (r === '삼합') line = tti + '띠는 未와 한 패를 이룹니다. 미뤄 둔 것을 꺼내기 좋은 해입니다.';
    else if (r === '충') line = tti + '띠는 未와 정면으로 부딪힙니다. 밀지 말고 비켜 갈 달을 알아 두면 됩니다.';
    else if (r === '형') line = tti + '띠는 未와 부딪히는 자리가 있습니다. 급한 결정은 하루 더 두고 보세요.';
    else if (r === '해') line = tti + '띠는 未와 어긋나는 자리가 있습니다. 말을 줄이고 확인하는 편이 낫습니다.';
    else if (r === '복음') line = tti + '띠는 2027년이 내 해입니다. 크게 벌이기보다 안을 단단히 하는 쪽입니다.';
    else line = tti + '띠와 2027년 사이에 특별한 합이나 충은 없습니다. 달마다의 흐름이 더 중요해집니다.';
    return { tti: tti, rel: r, line: line };
  }

  function uniq(a) {
    var o = {}, r = [];
    a.forEach(function (x) { if (!o[x]) { o[x] = 1; r.push(x); } });
    return r;
  }

  function listMonths(ms) {
    return ms.join('·') + '월';
  }

  // 2027년 12달 — 절기 기준 월건. 점수는 ① 필요한 기운(용신)이 오는 달 ② 돈·일·문서·인연이 걸린 달
  // ③ 일지와 충이 걸린 달 ④ 돈이 새는 달 을 겹쳐 매긴다. (사이트 신년운세 월운과 같은 식)
  function monthTable(E, p, ds, st) {
    var GRP = { 비견: '비겁', 겁재: '비겁', 식신: '식상', 상관: '식상', 편재: '재성', 정재: '재성', 편관: '관성', 정관: '관성', 편인: '인성', 정인: '인성' };
    var yEl = st.yong, y2El = st.yong2;
    // 여덟 글자에서 가장 많은 오행 — 이미 넘치는 기운은 보조 용신으로도 치지 않는다(사이트 월운과 같은 식)
    var cnt = [0, 0, 0, 0, 0];
    [p.y, p.m, p.d].forEach(function (c) { cnt[E.SJ_ES[c.s]]++; cnt[E.SJ_EB[c.b]]++; });
    var over = cnt.indexOf(Math.max.apply(null, cnt));
    var YM = [E.SJ_YEOKMA[E.sjSamhap(p.d.b)], E.SJ_YEOKMA[E.sjSamhap(p.y.b)]];
    var DH = E.SJ_DOHWA[E.sjSamhap(p.d.b)];
    var out = [];

    for (var mm = 1; mm <= 12; mm++) {
      var mp = E.sjPillars(2027, mm, 20, 12, 0, false).m;
      var tg = E.sjTenGod(ds, mp.s), grp = GRP[tg];
      var el = E.SJ_ES[mp.s];
      var tags = [];
      if (grp === '재성' || E.sjYukhap(p.d.b) === mp.b || mp.b === DH) tags.push('인연');
      if (Math.abs(mp.b - p.d.b) === 6 || Math.abs(mp.b - p.m.b) === 6 || YM.indexOf(mp.b) >= 0) tags.push('이동');
      if (grp === '관성' || tg === '상관') tags.push('일');
      if (grp === '인성' || tg === '편관') tags.push('문서');
      if (grp === '재성') tags.push('돈');
      if (tg === '겁재') tags.push('지출');

      var chung = Math.abs(mp.b - p.d.b) === 6;
      var hap = E.sjYukhap(p.d.b) === mp.b || (mp.b % 4 === p.d.b % 4 && mp.b !== p.d.b);
      var fit = el === yEl ? 2 : (el === y2El && y2El !== over ? 1 : 0);
      var sc = fit * 2 + (tags.indexOf('돈') >= 0 || tags.indexOf('일') >= 0 || tags.indexOf('문서') >= 0 || tags.indexOf('인연') >= 0 ? 1 : 0)
        - (chung ? 2 : 0) - (tags.indexOf('지출') >= 0 ? 1 : 0);

      out.push({
        m: mm, gz: E.SJ_S[mp.s] + E.SJ_B[mp.b], tg: tg, el: el, tags: tags,
        chung: chung, hap: hap, fit: fit, score: sc
      });
    }

    // 정점: 점수가 높은 두 달(같은 점수면 앞 달) / 정비: 일지와 부딪히거나 돈이 새는 달
    var peaks = out.slice().sort(function (a, b) { return b.score - a.score || a.m - b.m; })
      .filter(function (x) { return x.score >= 2; }).slice(0, 2).map(function (x) { return x.m; }).sort(function (a, b) { return a - b; });
    var quiets = out.slice().sort(function (a, b) { return a.score - b.score || a.m - b.m; })
      .filter(function (x) { return (x.chung || x.tags.indexOf('지출') >= 0) && x.score <= 1 && peaks.indexOf(x.m) < 0; })
      .slice(0, 2).map(function (x) { return x.m; }).sort(function (a, b) { return a - b; });
    return { months: out, peaks: peaks, quiets: quiets };
  }

  function halfLine(list, peaks, quiets, label) {
    var ms = list.map(function (x) { return x.m; });
    var hp = ms.filter(function (m) { return peaks.indexOf(m) >= 0; });
    var hq = ms.filter(function (m) { return quiets.indexOf(m) >= 0; });
    if (!hp.length) {
      var s0 = label + '는 크게 밀 달이 없습니다. 벌이기보다 정리하고 넘어가는 쪽입니다.';
      if (hq.length) s0 += ' ' + listMonths(hq) + '에는 계약과 큰 지출을 미루세요.';
      return s0;
    }
    var last = hp[hp.length - 1];
    var before = hq.filter(function (m) { return m < hp[0]; });
    var middle = hq.filter(function (m) { return m > hp[0] && m < last; });
    var after = hq.filter(function (m) { return m > last; });
    var s = '';
    if (before.length) s += listMonths(before) + '은 정리하는 달입니다. ';
    else if (hp[0] - ms[0] >= 2) s += ms[0] + '~' + (hp[0] - 1) + '월은 정리하는 쪽이 낫습니다. ';
    s += listMonths(hp) + '에 밀어붙이세요.';
    if (after.length) s += ' ' + listMonths(after) + '은 지키는 달입니다. 계약과 큰 지출은 다음 달로 미루세요.';
    else if (middle.length) s += ' ' + listMonths(middle) + '은 쉬어 가세요.';
    if (!before.length && !middle.length && !after.length) {
      // 이 반년에 걸리는 달이 하나뿐이면, 그다음으로 무거운 달을 짚어 준다
      var best = 0;
      hp.forEach(function (m) { var x = list.filter(function (y) { return y.m === m; })[0]; if (x.score > best) best = x.score; });
      var next = list.filter(function (x) { return peaks.indexOf(x.m) < 0 && x.m > last && x.score >= best - 2 && x.score >= 2; })
        .sort(function (a, b) { return b.score - a.score || a.m - b.m; }).slice(0, 2)
        .map(function (x) { return x.m; }).sort(function (a, b) { return a - b; });
      if (next.length) s += ' 그다음으로 ' + listMonths(next) + '이 무겁습니다.';
    }
    return s;
  }

  function build(E, input) {
    var solar = input.solar;
    var p = E.sjPillars(solar.y, solar.m, solar.d, null, 0, false);
    var ds = p.d.s;
    var st = E.sjStrength(p);
    var tg = E.sjTenGod(ds, YS);
    var info = YEAR[tg];
    var rela = relation(p.y.b);
    var score = E.nyScore(ds, p.y.b, p.d.b, YS, YB);
    var mt = monthTable(E, p, ds, st);
    var months = mt.months, peaks = mt.peaks, quiets = mt.quiets;

    var first = months.slice(0, 6).map(function (x) { return x.m; });
    var second = months.slice(6).map(function (x) { return x.m; });

    // 돈: 돈이 걸린 달과 돈이 새는 달 / 일: 일이 걸린 달과 이름이 남는 달
    var moneyMonths = months.filter(function (x) { return x.tags.indexOf('돈') >= 0; }).map(function (x) { return x.m; });
    var moneySet = {}; moneyMonths.forEach(function (m) { moneySet[m] = 1; });
    var spends = months.filter(function (x) { return x.chung || x.tags.indexOf('지출') >= 0; });
    var spendsOut = spends.filter(function (x) { return !moneySet[x.m]; });
    var spend = (spendsOut.length ? spendsOut : spends).sort(function (a, b) { return a.score - b.score || a.m - b.m; })[0];
    var workMonths = months.filter(function (x) { return x.tags.indexOf('일') >= 0; }).map(function (x) { return x.m; });
    var nameMonth = months.filter(function (x) { return x.tg === '정관' || x.tg === '정인'; }).map(function (x) { return x.m; });

    var moneyLine = moneyMonths.length
      ? '돈은 ' + listMonths(moneyMonths) + '에 붙습니다.'
      : '돈이 크게 부는 달은 올해 없습니다. 들어오는 달에 지키는 쪽으로 잡으세요.';
    if (spend) {
      // 옮길 달은 지킬 달(정비)이 아닌 가까운 달로 고른다
      var cand = [spend.m + 1, spend.m - 1, spend.m + 2, spend.m - 2]
        .filter(function (m) { return m >= 1 && m <= 12 && quiets.indexOf(m) < 0; });
      var near = cand.sort(function (a, b) { return Math.abs(a - spend.m) - Math.abs(b - spend.m); })
        .slice(0, 2).sort(function (a, b) { return a - b; }).map(function (m) { return m + '월'; });
      moneyLine += ' ' + spend.m + '월에는 ' + (spend.chung ? '부딪히니' : '돈이 새니')
        + ' 큰 결제와 계약은 ' + (near.length ? near.join('이나 ') + '로' : '그 달을 피해') + ' 옮기세요.';
    }

    var workLine = workMonths.length
      ? '일은 ' + listMonths(workMonths) + '에 몰립니다.'
      : '일은 달을 가리지 않고 고르게 들어옵니다. 대신 결정할 달을 하나 정해 두세요.';
    if (nameMonth.length) workLine += ' 이름이 남는 쪽은 ' + listMonths(nameMonth) + '입니다.';

    var half1 = halfLine(months.slice(0, 6), peaks, quiets, '상반기');
    var half2 = halfLine(months.slice(6), peaks, quiets, '하반기');

    var oneLine = peaks.length
      ? listMonths(peaks) + '에 밀고, ' + (quiets.length ? listMonths(quiets) + '에 지키는' : '나머지 달은 고르게 가는') + ' 한 해.'
      : '한 달에 몰지 말고 열두 달을 고르게 쓰는 한 해.';

    return {
      input: input,
      pillars: p,
      dayStem: E.SJ_S[ds],
      dayStemFull: E.SJ_S[ds] + EL[E.SJ_ES[ds]],
      dayBranch: E.SJ_B[p.d.b],
      yearBranch: p.y.b,
      tti: rela.tti,
      rel: rela.rel,
      relLine: rela.line,
      tenGod: tg,
      head: info.head,
      yearText: info.year,
      moneyNote: info.money,
      workNote: info.work,
      score: score,
      yong: EL[st.yong],
      yong2: EL[st.yong2],
      months: months,
      peaks: peaks,
      quiets: quiets,
      half1: half1,
      half2: half2,
      moneyLine: moneyLine,
      workLine: workLine,
      oneLine: oneLine
    };
  }

  root.BosalReading = { build: build, YEAR: YEAR, relation: relation, YS: YS, YB: YB };
  if (typeof module === 'object' && module.exports) module.exports = root.BosalReading;
})(typeof window !== 'undefined' ? window : globalThis);
