/* 復習の箱（2026-12-26）：書くトレーニングで直された所と、章の言葉を、単語と話すのトレーニングに回す。どのページからも同じ箱を見る。
   word＝字と言葉のまちがい → 単語トレーニング／say＝助詞・形・文法のまちがい → 直した文を声に出す
   ch＝始めた章と、その日 → 1・4・11・25日目に、同じ章をもう一度（12/26 kimi「英会話と同じ仕組みで」。式は kanri の reviewDue.js と同じ。テストで比べる）
   入れるのは、まちがえた部分の文字だけ。写真は入れない。間隔は単語のページと同じ（1・3・7・14・30日）。
   章の言葉は、名前と章（src）だけを持つ。意味と例文は data/lesson/{src}.json から読む（箱を小さくして、端末どうしで合わせやすく） */
(function () {
  var KEY = "jp_fix", INT = { 1: 1, 2: 3, 3: 7, 4: 14, 5: 30 }, CAP = 1500, mem = null;
  function day(n) { var d = new Date(); d.setDate(d.getDate() + (n || 0)); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
  function all() { if (mem) return mem; try { mem = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { mem = {}; } return mem; }
  function save() {
    var a = Object.values(all());
    if (a.length > CAP) { a.sort(function (x, y) { return (y.box - x.box) || (x.at < y.at ? -1 : 1); }).slice(0, a.length - CAP).forEach(function (x) { delete mem[x.id]; }); }   // 覚えた古い物から消す
    try { localStorage.setItem(KEY, JSON.stringify(mem)); } catch (e) {}
    if (window.APushSync && APushSync.fixbox) APushSync.fixbox(mem);
  }
  /* 同じ物がもう在れば、最初の箱に戻す（また まちがえた） */
  function add(items) {
    var n = 0; all();
    (items || []).forEach(function (x) {
      if (!x || !x.k || !x.id) return;
      var old = mem[x.id];
      if (old && x.soft) return;                      // 章の言葉は、もう在れば触らない
      mem[x.id] = Object.assign({}, old, x, { box: 1, due: x.soft ? day(1) : day(0), at: day(0) }); delete mem[x.id].soft; n++;
    });
    save(); return n;
  }
  function due(k, plus) { var t = day(plus || 0); return Object.values(all()).filter(function (x) { return (!k || x.k === k) && x.box < 6 && x.due <= t; }).sort(function (a, b) { return a.box - b.box || (a.at < b.at ? 1 : -1); }); }
  function grade(id, ok) { var x = all()[id]; if (!x) return; x.box = ok ? Math.min(6, x.box + 1) : x.box === 5 ? 3 : 1; x.due = ok ? day(INT[x.box] || 0) : day(0); if (!ok) x.due = day(1); x.at = day(0); save(); }
  /* 章を始めた日（先生の記録が無い章は、これをレッスンの日の代わりに使う） */
  var OFF = [1, 4, 11, 25];
  function chapter(src, d) { all(); var id = "c:" + src; if (mem[id]) return; mem[id] = { id: id, k: "ch", src: src, d: d || day(0), box: 0, at: day(0) }; save(); }
  function plus(d, n) { var t = new Date(d + "T00:00:00Z"); t.setUTCDate(t.getUTCDate() + n); return t.toISOString().slice(0, 10); }
  /* その日に復習する章 [{src, round}]。回の小さい物（習ったばかり）が先。やらなかった日の分は持ちこさず、次の回に出る（英会話と同じ） */
  function reviews(d) {
    d = d || day(0); var M = days();
    return Object.keys(M).map(function (c) { return { src: c, round: OFF.findIndex(function (n) { return M[c].some(function (t) { return plus(t, n) === d; }); }) + 1 }; })
      .filter(function (x) { return x.round; }).sort(function (a, b) { return a.round - b.round || (a.src < b.src ? -1 : 1); });
  }
  /* 先生が入れたレッスンの日（kanri の teacherJp → 名簿の jp.les [{date, chFrom, chTo}]）。ある章は、アプリで始めた日より、こちらを使う */
  var LESK = "jp_les", les = null;
  function lessons(a) {
    if (a) { les = a.filter(function (x) { return x && x.date && x.chFrom; }); try { localStorage.setItem(LESK, JSON.stringify(les)); } catch (e) {} }
    if (!les) { try { les = JSON.parse(localStorage.getItem(LESK)) || []; } catch (e) { les = []; } }
    return les;
  }
  function days() {   // {章: [習った日]}
    var M = {};
    lessons().forEach(function (x) { for (var n = x.chFrom; n <= Math.min(270, x.chTo || x.chFrom); n++) { var c = "c" + String(n).padStart(3, "0"); (M[c] = M[c] || []).push(x.date); } });
    Object.values(all()).forEach(function (x) { if (x.k === "ch" && !M[x.src]) M[x.src] = [x.d]; });
    return M;
  }
  /* もう習った章（反射テストは、ここからだけ出す）と、反射でまちがえてやり直す章（古い順） */
  function learned() { var t = day(0), M = days(); return Object.keys(M).filter(function (c) { return M[c].some(function (d) { return d < t; }); }).sort(); }
  function missed(src) { all(); if (src) { var id = "r:" + src; if (!mem[id]) mem[id] = { id: id, k: "re", src: src, box: 0, at: day(0) }; save(); return; } return Object.values(mem).filter(function (x) { return x.k === "re"; }).sort(function (a, b) { return a.at < b.at ? -1 : a.at > b.at ? 1 : a.src < b.src ? -1 : 1; }).map(function (x) { return x.src; }); }
  function drop(id) { all(); if (mem[id]) { delete mem[id]; save(); } }
  /* 別の端末の箱と合わせる：同じ物は、後で触った方 */
  function merge(o) { all(); Object.values(o || {}).forEach(function (x) { if (x && x.id && (!mem[x.id] || mem[x.id].at < x.at)) mem[x.id] = x; }); try { localStorage.setItem(KEY, JSON.stringify(mem)); } catch (e) {} }

  /* 画面の説明の言葉（英語・中国語・韓国語）。全部のページで同じ */
  var LK = "jp_lang", LG = ["en", "zh", "ko"], lang = "";
  function getLang() { if (lang) return lang; try { lang = localStorage.getItem(LK) || ""; } catch (e) {} if (LG.indexOf(lang) < 0) { var n = String(navigator.language || "").slice(0, 2); lang = LG.indexOf(n) >= 0 ? n : (window.AP_LANG0 || "zh"); } return lang; }
  function setLang(v) { if (LG.indexOf(v) < 0) return; lang = v; try { localStorage.setItem(LK, v); } catch (e) {} }
  window.apFix = { all: all, add: add, due: due, grade: grade, chapter: chapter, reviews: reviews, lessons: lessons, learned: learned, missed: missed, drop: drop, merge: merge, day: day };
  window.apLang = { get: getLang, set: setLang, list: LG };
})();
