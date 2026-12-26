/* 英語の読み上げ（全サイト共通）：OpenAI の声（kanri の say 関数。同じ文は保存して全員で使い回す）。
   うまくいかない時（上限・電波・古い端末）は端末の読み上げに戻る。2026-11-03
   使い方：<script src="/jp/say.js"></script> を置いて、window.apSay("英文")。 */
(function () {
  "use strict";
  var FN = "https://apush-training.web.app/say";   // 配信網（Firebase Hosting）経由。中身は kanri の say 関数（2026-11-04）   // ?v= は kanri の say.js の VER と合わせる（変えると端末に残る古い音声を使わない）
  /* Safari（Mac・iPhone）は、タップの直後でない再生（答えの0.65秒後・録音の後・添削の返事の後）を止める。
     一度タップで鳴らした audio なら後から鳴らせるので、audio は1つだけ作って使い回し、最初のタップで鳴らせる状態にする（2026-11-04） */
  var el = new Audio(), seq = 0, tapped = false, done = null;
  var JA = /[\u3040-\u30ff\u4e00-\u9fff]/;   // 日本語（JPSH・2026-12-05）は端末の日本語の声。OpenAI の声は kanri の say が日本語の指示に替える
  function device(t) {
    try { if (!("speechSynthesis" in window)) return end(); speechSynthesis.cancel(); var u = new SpeechSynthesisUtterance(t), k = seq; u.lang = JA.test(t) ? "ja-JP" : "en-US"; u.rate = .9 * (window.apRate || 1); u.onend = function () { if (k === seq) end(); }; speechSynthesis.speak(u); } catch (e) { end(); }
  }
  function end() { var f = done; done = null; if (f) f(); }   // 読み終わり（apSay の2つ目。シャドーイングで「1回聞いた」に数える）
  el.onended = end;
  function unlock() {   // 最初のタップで、無音（0.01秒）を鳴らしておく。iPhone で「タップ」になるのは touchstart・pointerdown ではなく click
    tapped = true; ["click", "keydown"].forEach(function (k) { document.removeEventListener(k, unlock, true); });
    if (!el.src) { el.src = "data:audio/wav;base64,UklGRnQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YVAAAACAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgA=="; var p = el.play(); if (p && p.catch) p.catch(function () {}); }
    try { speechSynthesis.speak(new SpeechSynthesisUtterance("")); } catch (e) {}   // iPhone の端末の読み上げも、最初はタップの中で1回鳴らす
  }
  ["click", "keydown"].forEach(function (k) { document.addEventListener(k, unlock, true); });
  /* 先に作った声（日本語アプリ。ElevenLabs・tools/jp_voice.py）：音は study（1GB の上限に近い）でなく別の置き場 VB。一覧に無い文・置き場がまだ無い時は、今までどおり下の声。key は jp_voice.py と同じ（cyrb53） */
  var VO = null, VP = null, VB = "https://apush-jp-voice.web.app/voice/";
  if ((window.SITE || {}).jp) VP = Promise.race([new Promise(function (ok) { setTimeout(ok, 1500); }), fetch(VB + "index.json").then(function (r) { return r.ok ? r.json() : null; }).then(function (a) { if (a) VO = new Set(a); }).catch(function () {})]).then(function () { VP = null; });   // 一覧を読み終わるまで（長くて1.5秒）待つ。開いてすぐの声だけ別の声になるのを防ぐ
  window.apVO = true;   // シャドーイングのページは false（お手本の文は、今までの声のまま。2026-12-26 kimi）
  window.apHas = function (t) { return !!(VO && VO.has(key(String(t || ""), false))); };   // 先に作った声があるか
  function key(t, b) {
    t = (b ? "b|" : "a|") + t; var x = 0xdeadbeef ^ 7, y = 0x41c6ce57 ^ 7, m = Math.imul;
    for (var i = 0, c; i < t.length; i++) { c = t.charCodeAt(i); x = m(x ^ c, 2654435761); y = m(y ^ c, 1597334677); }
    x = m(x ^ x >>> 16, 2246822507) ^ m(y ^ y >>> 13, 3266489909); y = m(y ^ y >>> 16, 2246822507) ^ m(x ^ x >>> 13, 3266489909);
    return (4294967296 * (2097151 & y) + (x >>> 0)).toString(16).padStart(11, "0");
  }
  window.apSayStop = function () { seq++; done = null; try { speechSynthesis.cancel(); } catch (e) {} el.pause(); };
  window.apSay = function (t, onEnd, b) {   // b＝2人目の声（日本語の会話の B）。window.apRate＝速さ（日本語のシャドーイング）
    t = String(t || "").replace(/\s+/g, " ").trim().slice(0, 300);
    if (!t || !tapped) return;   // まだ1回もタップしていない（開いた直後の自動の読み上げ）：Safari は OpenAI の声を止めて端末の古い声になるので、鳴らさない（2026-11-04）
    window.apSayStop(); done = onEnd || null;
    var n = seq, fell = false;
    var back = function (e) { if (fell || n !== seq || (e && e.name === "AbortError")) return; fell = true; device(t); };   // AbortError＝次の文に替わった
    el.onerror = back;
    if (VP) return VP.then(function () { if (n === seq) play(); }); play();
    function play() {
    var k = VO && window.apVO !== false && JA.test(t) ? key(t, b) : "";   // 先に作った声があれば、それ（日本語アプリだけ）
    el.src = k && VO.has(k) ? VB + k + ".mp3" : FN + "?v=3&t=" + encodeURIComponent(t) + (b && JA.test(t) ? "&b=1" : "");
    el.defaultPlaybackRate = el.playbackRate = window.apRate || 1;
    var p = el.play(); if (p && p.catch) p.catch(back);
    }
  };
})();
