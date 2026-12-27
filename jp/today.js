/* 今日の分（計画と /jishu/ が使う）。英会話の計画の「今日の分」と同じ形：章ごとに STEP 1・2。2026-12-26 kimi「現在の英会話と全く同じで」
   日本語だけにある物：反射テスト（復習の最後に、もう習った章からランダム）→ まちがえた章を STEP 1・2 でもう一度 → 今日の章（言葉・漢字・読む・聞く・書く・話す）
   数字は data/set.json の1か所：reflexSec＝言い始めるまでの秒・reflexCount＝問題の数・againPerDay＝1日にやり直す章の数・reviewMax＝1日に復習する章の数 */
(function () {
  "use strict";
  var F = window.apFix, SK = "jp_jishu", S = {}, B = "/jp/data/", CH = null, SET = { reflexSec: 3, reflexCount: 10, againPerDay: 2, reviewMax: 12 };
  try { S = JSON.parse(localStorage.getItem(SK)) || {}; } catch (e) {}
  if (!/^c\d{3}$/.test(S.cur || "")) S.cur = "";
  S.done = S.done || {};
  function save() { try { localStorage.setItem(SK, JSON.stringify(S)); } catch (e) {} }
  function steps() { var t = F.day(0); if (!S.st || S.st.day !== t) S.st = { day: t, d: {} }; return S.st.d; }   // 今日できた STEP だけ {"rv:c045":[1,2], "rf":[1], "re:c045":[1,2]}
  function did(k, n) { return (steps()[k] || []).indexOf(n) >= 0; }
  var ITEMS = ["words", "kanji", "read", "listen", "1", "2", "write"];   // 教科書と同じ：STEP 1 型・STEP 2 アドリブ（STEP 3 は反射テスト）。ほかは自習
  function meta(id) { return CH.filter(function (c) { return c.id === id; })[0]; }
  function id3(n) { return "c" + String(n).padStart(3, "0"); }
  function ready() {
    return ready.p || (ready.p = Promise.all([fetch(B + "chapters.json", { cache: "no-cache" }), fetch(B + "set.json", { cache: "no-cache" })]).then(function (r) { return Promise.all([r[0].json(), r[1].ok ? r[1].json() : {}]); }).then(function (v) { CH = v[0]; Object.assign(SET, v[1]); return api; }));
  }
  /* 今日の章：先生のレッスンの記録があれば、新しいレッスンの章から。無ければ、前の章の次。1日1章。今日終わった章は、明日まで出しておく */
  function keys(c) { return c.k ? ITEMS.filter(function (k) { return k !== "kanji" || !c.nk; }).map(function (k) { return [k, "l=" + c.id + "&s=" + k + (k > 0 ? "&k=ls" : "")]; }) : [["1", "l=" + c.id + "&s=1&k=ls"], ["2", "l=" + c.id + "&s=2&k=ls"]]; }
  function isDone(c, k) { return !!(S.done[c.id] || {})[k]; }
  function fin(c) { return keys(c).every(function (x) { return isDone(c, x[0]); }); }
  function lastDay(c) { return Object.values(S.done[c.id] || {}).sort().pop(); }
  function cur() {
    var L = F.lessons().slice().sort(function (a, b) { return a.date > b.date ? -1 : 1; }), t = F.day(0), i, n, c;
    for (i = 0; i < L.length; i++) for (n = L[i].chFrom; n <= (L[i].chTo || L[i].chFrom); n++) { c = meta(id3(n)); if (c && L[i].date >= F.day(-14) && (!fin(c) || lastDay(c) === t)) return c; }
    c = meta(S.cur || "c001");
    while (fin(c) && lastDay(c) !== t && meta(id3(c.n + 1))) c = meta(id3(c.n + 1));
    return c;
  }
  function setCur(id) { S.cur = id; save(); }
  /* 今日やることを、上から順に [{card, k, n, href, done}] */
  function list() {
    var out = [], rev = F.reviews().slice(0, SET.reviewMax), c = cur();
    rev.forEach(function (r) { [1, 2].forEach(function (n) { out.push({ card: "rv:" + r.src, kind: "rev", id: r.src, n: n, href: "l=" + r.src + "&s=" + n + "&k=rv", done: did("rv:" + r.src, n) }); }); });
    if (F.learned().length) out.push({ card: "rf", kind: "rf", n: 1, href: "s=reflex", done: did("rf", 1) });
    var now = Object.keys(steps()).filter(function (k) { return k.slice(0, 3) === "re:"; }).map(function (k) { return k.slice(3); }), wait = F.missed().filter(function (x) { return now.indexOf(x) < 0; });
    if (did("rf", 1) || !F.learned().length || wait.length) now.concat(wait).slice(0, Math.max(now.length, SET.againPerDay)).forEach(function (id) { [1, 2].forEach(function (n) { out.push({ card: "re:" + id, kind: "re", id: id, n: n, href: "l=" + id + "&s=" + n + "&k=re", done: did("re:" + id, n) }); }); });
    keys(c).forEach(function (x) { out.push({ card: "ls:" + c.id, kind: "ls", id: c.id, n: x[0], href: x[1], done: isDone(c, x[0]) }); });
    if (F.due("say").length) out.push({ card: "ls:" + c.id, kind: "ls", id: c.id, n: "fix", href: "box=say", done: false });
    return out;
  }
  function mark(key, n) {   // できた。戻り値＝次にやる物
    var p = key.split(":");
    if (p[0] === "ls") { (S.done[p[1]] = S.done[p[1]] || {})[n] = F.day(0); if (!S.cur) S.cur = p[1]; }
    else { var d = steps(); d[key] = (d[key] || []).filter(function (x) { return x !== n; }).concat(n); if (p[0] === "re" && d[key].length > 1) F.drop("r:" + p[1]); }
    save(); return next();
  }
  function next() { return list().filter(function (x) { return !x.done; })[0] || null; }

  /* ---------- 計画のカード（形と名前は、英会話の計画の .tday・.tst と同じ） ---------- */
  var D = {
    rev: ["前の授業の振り返り", "Review of an earlier lesson", "复习前面的课", "지난 수업 복습"], re: ["もう一度（反射テスト）", "Again, from the reflex test", "再练一次（反射测试）", "한 번 더 (반사 테스트)"], ls: ["今日の章", "Today's chapter", "今天的章", "오늘의 장"], rf: ["前の章から、ランダム", "Random, from earlier chapters", "从前面的章随机出题", "앞 장에서 무작위"],
    rfh: ["反射テスト", "Reflex test", "反射测试", "반사 테스트"], rfs: ["聞いたら、すぐ声で答える", "Hear it, answer aloud at once", "听到后，马上开口回答", "듣자마자 소리 내어 대답하기"],
    1: ["教科書を見ながら 会話を3回", "Textbook open: each line 3 times", "看着教科书，每句3遍", "교과서를 보며 대화 3번씩"], "1d": ["1か所だけ変えて、言う", "Change one thing and say it", "只换一处，大声说", "한 군데만 바꿔 말하기"], 2: ["アドリブ＋AI添削", "Answer freely, AI corrects", "自由回答＋AI批改", "자유 대답＋AI 첨삭"],
    words: ["言葉と文法", "Words and grammar", "单词和语法", "단어와 문법"], kanji: ["漢字を紙に書く", "Write kanji on paper", "在纸上写汉字", "한자를 종이에 쓰기"], read: ["読む", "Read", "阅读", "읽기"], listen: ["聞く", "Listen", "听", "듣기"], write: ["作文を紙に書く＋AI添削", "Write on paper, AI corrects", "在纸上写作文＋AI批改", "종이에 작문＋AI 첨삭"], speak: ["同じことを話す＋AI添削", "Say it aloud, AI corrects", "把同样的内容说出来＋AI批改", "같은 내용 말하기＋AI 첨삭"], fix: ["作文で直した文を言う", "Say your corrected sentences", "说作文里改好的句子", "작문에서 고친 문장 말하기"],
    ok: ["できた", "Done", "完成", "완료"], pick: ["章を選ぶ", "Choose a chapter", "选择章", "장 고르기"], nx: ["次の章へ進む", "Go to the next chapter", "进入下一章", "다음 장으로"]
  }, LI = { en: 1, zh: 2, ko: 3 };
  function lg() { return window.apLang.get(); }
  function L(k) { return D[k][LI[lg()]]; }
  function name(c) { return c.lv + " 第" + c.n + "章"; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function tr(k) { return '<span class="jl2" lang="' + lg() + '">' + esc(L(k)) + "</span>"; }
  function paint(el) {
    var G = [], by = {}, c = cur();
    list().forEach(function (x) { if (!by[x.card]) G.push(by[x.card] = { kind: x.kind, id: x.id, r: [] }); by[x.card].r.push(x); });
    el.innerHTML = G.map(function (g) {
      var all = g.r.every(function (x) { return x.done; }), m = g.id && meta(g.id);
      return '<div class="tday"><small>' + D[g.kind][0] + tr(g.kind) + "</small><h3>" + esc(m ? name(m) : D.rfh[0]) + (all ? "<span>✓ " + D.ok[0] + "</span>" : "") + "</h3>" + (m ? '<p class="tt">' + esc(m.t) + "</p>" : "") +
        g.r.map(function (x) { var k = x.kind === "rf" ? "rfs" : +x.n === 1 && m && m.d ? "1d" : x.n; return '<a class="tst' + (x.done ? " done" : "") + '" href="/jp/jishu/?' + x.href.replace(/&/g, "&amp;") + '"><span class="stn">' + (x.kind === "rf" ? "STEP 3" : x.n > 0 ? "STEP " + x.n : "自習") + "</span><span>" + D[k][0] + tr(k) + "</span><i>" + (x.done ? "✓" : "›") + "</i></a>"; }).join("") +
        (g.kind === "ls" ? '<div class="tl2">' + (all && meta(id3(c.n + 1)) ? '<button type="button" class="tmore" id="t-nx">' + D.nx[0] + " ›" + tr("nx") + "</button>" : "") + '<a class="tmore" href="/jp/jishu/?pick=1">' + D.pick[0] + " ›" + tr("pick") + "</a></div>" : "") + "</div>";
    }).join("");
    var b = document.getElementById("t-nx"); if (b) b.onclick = function () { setCur(id3(c.n + 1)); paint(el); };
  }
  var api = window.apJp = { ready: ready, set: SET, list: list, next: next, mark: mark, cur: cur, setCur: setCur, meta: meta, all: function () { return CH; }, keys: keys, isDone: isDone, did: did, name: name, paint: paint, label: function (x) { return D[x.kind === "rf" ? "rfh" : +x.n === 1 && x.id && meta(x.id).d ? "1d" : x.n]; } };
})();
