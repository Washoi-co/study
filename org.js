/* 団体コードの入口（2026-12-15 kimi「学ぶ人の物は全部 study に。分けるのは団体コードだけ」）
   入り方：幹部が配るリンク study.apush.jp/?org=doboku（QR でも）→ この端末が団体を覚える（ap_org）→ ログインが団体の形（国・ニックネーム・団体コード）になる。
   団体コード（合言葉）はここに書かない。kanri の orgs/{団体}.code だけが知っていて、kanri の student が確かめる。ここに書くのは見せてよい物だけ。
   学ぶ言葉：lang "ja"（日本語を学ぶ団体）は /jp/ へ。?lang=ja でも /jp/。?org=none で団体から外れる（本コースの画面に戻る）。
   中身（どの章・単語帳）は kanri が返す箱（box。例 DOBOKU）で決まる＝ここでは決めない。
   団体を足す：下の ORGS に1行（kanri 側：orgs/{id} に join:"auto"・code、functions の ORG_BOX に箱と期間） */
(function (w) {
  var ORGS = {
    doboku: { lang: "en", title: "ドボプロ 英語トレーニング", label: "国",
      items: [["🇮🇳", "インド"], ["🇰🇭", "カンボジア"], ["🇵🇭", "フィリピン"], ["🇳🇵", "ネパール"], ["🇱🇰", "スリランカ"], ["🎓", "OBOG"]],
      note: "ドボプロでは、海外に行く前の英語の練習を、班のリーダーが一人ひとり見ます。そのため、ログインしてから使います。見えるのは、練習した日と回数・名前（呼び名）だけです。メールや電話番号は聞きません。",
      code: true },
    jpsh: { lang: "ja" }   /* A-PUSH -Japanese Program-（日本語スクール）。ログインは /jp/ の画面 */
  };

  /* 決めるだけ（画面は触らない・テストは org.test.js）：search＝location.search、saved＝覚えている団体、path＝location.pathname
     → {id：この画面の団体（"" は本コース）, go：移る先（"" は移らない）} */
  function pick(search, saved, path) {
    var q = new URLSearchParams(search || ""), want = (q.get("org") || "").trim().toLowerCase();
    var id = want === "none" ? "" : ORGS[want] ? want : ORGS[saved] ? saved : "";
    var lang = q.get("lang") || (id ? ORGS[id].lang : "") || "en";
    if (lang === "ja" && !/^\/jp\//.test(path || "/")) {
      q.delete("org"); q.delete("lang");
      var s = q.toString();
      return { id: id && ORGS[id].lang === "ja" ? "" : id, go: "/jp/" + (s ? "?" + s : "") };   /* 日本語の団体は端末に覚えない（ログインは /jp/ の画面が持つ） */
    }
    return { id: id, go: "" };
  }
  w.AP_ORGS = ORGS;
  w.apOrgPick = pick;

  if (!w.localStorage || !w.location) return;
  var get = function (k) { try { return JSON.parse(w.localStorage.getItem("ap_" + k) || "null"); } catch (e) { return null; } };
  var set = function (k, v) { try { if (v == null) w.localStorage.removeItem("ap_" + k); else w.localStorage.setItem("ap_" + k, JSON.stringify(v)); } catch (e) {} };
  var saved = get("org") || "", r = pick(w.location.search, saved, w.location.pathname);
  if (r.id !== saved) {
    /* 団体が変わった：前のログインを外す（本コースの会員番号のまま団体の名簿に記録を送らない） */
    ["pass", "tcode", "join", "sid", "name", "until", "pk"].forEach(function (k) { set(k, null); });
    set("org", r.id || null);
  }
  if (r.go) { w.location.replace(r.go); return; }
  var o = ORGS[r.id];
  if (o && w.SITE) { w.SITE.org = r.id; w.SITE.join = o; }   /* トップのログインが団体の形になる。ほかのページの記録の行き先は activity.js が ap_org で決める */
})(window);
