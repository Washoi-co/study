/* org.js の確かめ：node org.test.js（ページは読まない。org.js の pick だけ） */
const fs = require("fs"), vm = require("vm"), assert = require("assert");
const w = {};
vm.runInNewContext(fs.readFileSync(__dirname + "/org.js", "utf8"), { window: w, URLSearchParams });
const pick = w.apOrgPick, eq = (a, b) => assert.deepStrictEqual({ ...a }, b);   // { ...a }：vm の中で作った物を、こちらの形に
// 団体のリンクで入る・覚えた団体が続く・知らない団体は無視・none で外れる
eq(pick("?org=doboku", "", "/"), { id: "doboku", go: "" });
eq(pick("?org=DOBOKU", "", "/"), { id: "doboku", go: "" });
eq(pick("", "doboku", "/"), { id: "doboku", go: "" });
eq(pick("?org=nope", "doboku", "/"), { id: "doboku", go: "" });
eq(pick("?org=nope", "", "/"), { id: "", go: "" });
eq(pick("?org=none", "doboku", "/"), { id: "", go: "" });
eq(pick("", "", "/"), { id: "", go: "" });
// 日本語を学ぶ団体・?lang=ja は /jp/ へ（団体は覚えない・ほかの ? は残す）
eq(pick("?org=jpsh", "", "/"), { id: "", go: "/jp/" });
eq(pick("?org=jpsh&from=line", "", "/"), { id: "", go: "/jp/?from=line" });
eq(pick("?lang=ja", "", "/"), { id: "", go: "/jp/" });
eq(pick("?lang=ja", "doboku", "/"), { id: "doboku", go: "/jp/" });
eq(pick("?lang=ja", "", "/jp/"), { id: "", go: "" });   // もう /jp/ にいる＝回らない
eq(pick("?org=doboku&lang=en", "", "/"), { id: "doboku", go: "" });
console.log("✅ 団体コードの入口（org.js）");
