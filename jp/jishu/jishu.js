/* 自習と復習の画面（/jishu/）。2026-12-26 kimi「現在の英会話と全く同じで」→ 形は英会話の録音・アドリブのページ（案 M1）と同じ：
   左上に章の題・その下に STEP の丸・真ん中に今の主役1つ・一番下に赤いボタン。今日やることは計画の「今日の分」（today.js）から開く
     ?l=c045&s=1&k=rv … STEP 1（教科書を見ながら3回）／s=2 … STEP 2（質問に答える → AI添削 → 直した文を3回）。k：rv＝復習・re＝反射のやり直し・ls＝今日の章・pk＝章を選んで開いた
     ?s=reflex … 反射テスト　?l=c045&s=words|kanji|read|listen|write|speak … 今日の章　?box=word|say … 復習の箱　?pick=1 … 章を選ぶ
   自習：問題はパソコンで見る → 紙に書く → 写真を入れる → AI が添削 → 直された所を、単語と話すに回す（fix.js の箱）
   窓口（JISHU。jishu.html が作る）：lesson(id)・strokes(id)・ai.write/kanji/gram/say・record()・mic()
   文の印：{漢字|かな}＝ふりがな・[ ]＝その章の文法（下線）。声と AI に送る時は外す（pl） */
(function () {
  "use strict";
  var J = window.JISHU, F = window.apFix, G = window.apLang, T = window.apJp, app = document.getElementById("app");
  var S = { nomic: 0 };
  function mark(kind, n) { try { window.apMark && n && apMark(kind === "writing" ? "exam" : kind, n, LES ? T.name(T.meta(LES.id)) : ""); } catch (e) {} }   // 今日の記録（数だけ）
  var LES = null, view = null, KEY = "", STEPN = 0, HEAD = null;

  /* ---------- 言葉：日本語（大）＋学習者の言葉（小） ---------- */
  var D = {
            cont: ["次へ", "Next", "下一步", "다음"], home: ["もどる", "Back", "返回", "돌아가기"],
                        /* 段 */
        dr_verb: ["動詞を変える", "Change the verb", "换动词", "동사를 바꾸기"], dr_noun: ["名詞を変える", "Change the noun", "换名词", "명사를 바꾸기"], dr_adj: ["形容詞を変える", "Change the adjective", "换形容词", "형용사를 바꾸기"], dr_ending: ["文の終わりを変える", "Change the ending", "换句尾", "문장 끝을 바꾸기"], dr_question: ["質問の言葉を変える", "Change the question word", "换疑问词", "의문사를 바꾸기"], dr_person: ["人を変える", "Change the person", "换人", "사람을 바꾸기"],
    dr_part: ["1か所を変える", "Change one part", "换一处", "한 군데 바꾸기"], dr_do: ["赤い所に、上の言葉を入れて、声に出します。", "Put the word above into the red part. Say it aloud.", "把上面的词放进红色部分，大声说出来。", "위의 말을 빨간 부분에 넣어 소리 내어 말하세요."], dr_say: ["会話を、声に出します。", "Say the conversation aloud.", "把对话大声说出来。", "대화를 소리 내어 말하세요."], dr_see: ["言ったら、答えを見る", "Say it, then check", "说完再看答案", "말한 뒤 답 보기"],
        step1: ["教科書を開いて、3回ずつ復唱", "Open your textbook. Say each line three times.", "打开教科书，每句跟读三遍。", "교과서를 펴고 세 번씩 따라 말하세요."], sec30: ["短いです。30秒以上で、もう一度", "Too short. Speak for 30 seconds or more.", "太短了。请说30秒以上。", "짧아요. 30초 이상 말하세요."], seetalk: ["教科書をなくした場合はこちら", "No textbook with you? See the lines here", "没带教科书的话，点这里看对话", "교과서가 없으면 여기를 누르세요"],     step2: ["この文法で、自分のことを答えてください。", "Answer about yourself, using this grammar.", "用这个语法，回答自己的情况。", "이 문법으로 자신의 이야기를 대답하세요."], ex: ["例を見る", "See an example", "看例句", "예문 보기"],
    skip: ["言えない", "I can't say it", "说不出来", "말할 수 없다"], heard: ["聞いています", "Listening", "正在听", "듣고 있습니다"], gwait: ["文を直しています。", "Correcting your sentences.", "正在批改你的句子。", "문장을 고치고 있습니다."],
    say3: ["この文を、3回、声に出してください。1回言ったら、丸を1つ押します。", "Say this sentence three times. Press a circle each time.", "把这句话大声说三遍。每说一遍，按一个圆。", "이 문장을 세 번 소리 내어 말하세요. 한 번 말할 때마다 동그라미를 누르세요."], yousaid: ["あなたの文", "You said", "你说的", "내가 한 말"], nosaid: ["言えなかった文法です。例を言いましょう。", "You could not say this one. Say the example.", "这个没说出来。来说例句吧。", "말하지 못한 문법입니다. 예문을 말해 봅시다."], g_same: ["例と同じ文です。次は、自分の文で。", "This is the example. Next time, use your own sentence.", "和例句一样。下次用自己的句子。", "예문과 같습니다. 다음에는 자기 문장으로."], g_self: ["直せませんでした。例を言いましょう。", "Could not correct it. Say the example instead.", "没能批改。来说例句吧。", "고치지 못했습니다. 예문을 말해 봅시다."], g_ok: ["そのままで正しいです。", "Your sentence is right.", "你的句子是对的。", "문장이 맞습니다."],
    redo: ["言い直す", "Say it again", "重说", "다시 말하기"],                                             /* 言葉・文法 */
    see: ["意味を見る", "Show meaning", "看意思", "뜻 보기"], which: ["意味は、どれですか。", "Which meaning is right?", "是哪个意思？", "뜻은 무엇입니까?"], how: ["読み方は、どれですか。", "How do you read it?", "怎么读？", "어떻게 읽습니까?"],
    gram: ["今日の文法", "Grammar for today", "今天的语法", "오늘의 문법"], quiz: ["問題へ", "Go to the quiz", "去做题", "문제 풀기"],
    right: ["正しいのは、どれですか。", "Which one is correct?", "哪个是对的？", "올바른 것은 무엇입니까?"],
    ok: ["正解です。", "Correct.", "答对了。", "정답입니다."], ng2: ["正しい答えを見てください。", "Look at the right answer.", "请看正确答案。", "정답을 보세요."], ng: ["正しい答えを見てください。後で、もう一度出ます。", "Look at the right answer. It will come back later.", "请看正确答案，之后会再出现。", "정답을 보세요. 나중에 다시 나옵니다."],
    /* 漢字 */
    order: ["書く順番", "Stroke order", "笔顺", "획순"], again: ["もう一度見る", "Watch again", "再看一次", "다시 보기"], topaper: ["紙に書く", "Write on paper", "写在纸上", "종이에 쓰기"],
    ktask: ["紙に大きく、2回ずつ書いてください。", "Write each word twice on paper. Write big.", "请在纸上写大一点，每个词写两遍。", "종이에 크게, 두 번씩 쓰세요."],
    kbig: ["1字は 3cm くらい。小さいと、細かいまちがいを見つけられません。", "About 3 cm per character. If it is small, AI misses small mistakes.", "每个字约3厘米。写得太小，AI看不出细小的错误。", "한 글자에 약 3cm. 작으면 작은 실수를 찾지 못합니다."],
    k_ok: ["書けています", "Good", "写对了", "잘 썼습니다"], k_wrong: ["ちがう字です", "This is a different character", "写成别的字了", "다른 글자입니다"], k_shape: ["線を見直してください", "Check the strokes", "请检查笔画", "획을 확인하세요"], k_look: ["自分で確かめてください", "Please check this yourself", "请自己确认一下", "직접 확인해 보세요"], k_unread: ["読めませんでした", "Could not read this", "看不清", "읽을 수 없었습니다"],
    klimit: ["書く順番は、写真では分かりません。書く順番の動きと、比べてください。", "A photo cannot show stroke order. Compare with the stroke order screen.", "照片看不出笔顺，请和笔顺动画对比。", "사진으로는 획순을 알 수 없습니다. 획순 화면과 비교하세요."],
    /* 書く・写真 */
    conds: ["入れること", "What to include", "要写的内容", "넣을 내용"], chars: ["字", "characters", "字", "자"], hint: ["言葉のヒント", "Word hints", "单词提示", "단어 힌트"],
    photo: ["紙の写真を入れる", "Add a photo of your paper", "放入纸的照片", "종이 사진 넣기"], photo2: ["ここに置く、貼り付ける、または選ぶ", "Drop it here, paste it, or choose a file", "拖到这里、粘贴，或选择文件", "여기에 놓기, 붙여넣기, 또는 파일 선택"],
    pick: ["写真を選ぶ", "Choose a photo", "选择照片", "사진 선택"], repick: ["写真をかえる", "Change photo", "换照片", "사진 바꾸기"], check: ["添削する", "Correct it", "批改", "첨삭하기"], checkk: ["見てもらう", "Check it", "检查", "확인하기"],
    dark: ["写真が暗いです。明るい所で撮り直すと、正しく読めます。", "The photo is dark. Retake it in better light.", "照片太暗，请在亮处重拍。", "사진이 어둡습니다. 밝은 곳에서 다시 찍어 주세요."],
    blur: ["写真がぼけているようです。撮り直すと、正しく読めます。", "The photo looks blurred. Please retake it.", "照片好像模糊了，请重拍。", "사진이 흐린 것 같습니다. 다시 찍어 주세요."],
    small: ["写真が小さいです。紙に近づいて撮ってください。", "The photo is small. Move closer to the paper.", "照片太小，请靠近纸再拍。", "사진이 작습니다. 종이에 가까이 대고 찍어 주세요."],
    wait: ["読んでいます。そのままお待ちください。", "Reading your paper. Please wait.", "正在看，请稍等。", "읽고 있습니다. 잠시 기다려 주세요."], stop: ["やめる", "Stop", "停止", "그만두기"],
    keep: ["写真は、添削のために AI に送ります。A-PUSH には残りません。直した所の言葉は、先生とコーチも見ます。", "Your photo is sent to AI for correction. A-PUSH does not keep it. Your teacher and coach also see the corrected words.", "照片会发送给AI用于批改，A-PUSH不保存。老师和教练也会看到修改的地方。", "사진은 첨삭을 위해 AI에 보냅니다. A-PUSH에는 남지 않습니다. 고친 부분은 선생님과 코치도 봅니다."],
    points: ["直す所", "What to fix", "要改的地方", "고칠 곳"], none: ["直す所は、ありません。", "Nothing to fix.", "没有要改的地方。", "고칠 곳이 없습니다."], yours: ["あなたの文", "What you wrote", "你写的文章", "내가 쓴 글"], fixed: ["直した文", "Corrected", "改好的文章", "고친 글"],
    unsure: ["よく読めなかった所", "Hard to read", "看不太清的地方", "잘 읽지 못한 곳"], shapes: ["字の形", "Character shapes", "字形", "글자 모양"], modelt: ["お手本を見る", "See a model answer", "看范文", "모범 답안 보기"],
    aimiss: ["AI の読みまちがい", "AI misread this", "AI看错了", "AI가 잘못 읽음"], pt: ["点", "points", "分", "점"], guide: ["点は目安です。", "The score is only a guide.", "分数仅供参考。", "점수는 참고용입니다."],
    partly: ["読めない所がありました。写真を撮り直すと、点が出ます。", "Some parts could not be read. Retake the photo to get a score.", "有些地方看不清。重拍后会给出分数。", "읽지 못한 곳이 있습니다. 다시 찍으면 점수가 나옵니다."],
    no: ["字を読めませんでした。明るい所で、紙を真上から撮ってください。", "Could not read it. Take the photo from straight above in good light.", "没能看清。请在明亮处从正上方拍照。", "글자를 읽지 못했습니다. 밝은 곳에서 바로 위에서 찍어 주세요."],
    retake: ["撮り直す", "Retake", "重拍", "다시 찍기"], toword: ["単語トレーニングに入りました", "Added to vocabulary training", "已加入单词训练", "단어 트레이닝에 추가됨"], tosay: ["話すトレーニングに入りました", "Added to speaking training", "已加入口语训练", "말하기 트레이닝에 추가됨"],
    better: ["次は、これを1つ", "One thing for next time", "下次练这一点", "다음에는 이것 하나"], good: ["よかった所", "What went well", "写得好的地方", "잘한 점"],
    /* 読む */
    toq: ["質問へ", "Go to the questions", "去答题", "질문으로"], totext: ["文を見る", "See the text", "看文章", "글 보기"], tap: ["線のある言葉を押すと、意味が出ます。", "Press an underlined word to see its meaning.", "点有下划线的词可以看意思。", "밑줄 친 말을 누르면 뜻이 나옵니다."],
    /* 話す */
    hear: ["聞く", "Listen", "听", "듣기"], ans: ["答えを見る", "Show the answer", "看答案", "정답 보기"],
    could: ["言えた", "I said it", "说出来了", "말했다"], notyet: ["もう一度", "Try again later", "再来一次", "다시 한번"], said: ["言いました", "Done", "说完了", "말했습니다"],
    fixsay: ["この文を直して、言ってください。", "Fix this sentence and say it.", "把这个句子改对并说出来。", "이 문장을 고쳐서 말하세요."],
    rec: ["話す", "Speak", "开始说", "말하기"], recstop: ["終わる", "Finish", "结束", "마치기"], typed: ["声が使えない時は、話した文を打ってください。", "If the mic does not work, type what you said.", "无法使用麦克风时，请输入你说的话。", "마이크를 쓸 수 없으면 말한 문장을 입력하세요."], usegram: ["使う文法", "Use this grammar", "要用的语法", "사용할 문법"],
        empty: ["今、直す所はありません。", "Nothing to review now.", "现在没有要复习的。", "지금 복습할 것이 없습니다."],
    e_busy: ["混んでいます。少し待ってから、もう一度。", "Busy. Wait a little and try again.", "现在很忙，请稍后再试。", "혼잡합니다. 잠시 후 다시 해 주세요."], e_no: ["この画面では AI を使えません。", "AI is not available on this screen.", "此页面无法使用AI。", "이 화면에서는 AI를 쓸 수 없습니다."], e_cap: ["今月の添削は、ここまでです。来月また使えます。", "You have used this month's corrections. They return next month.", "本月的批改次数已用完，下个月可以再用。", "이번 달 첨삭은 여기까지입니다. 다음 달에 다시 쓸 수 있습니다."], e_img: ["この写真は使えません。JPEG か PNG の写真を入れてください。", "This photo cannot be used. Use a JPEG or PNG.", "无法使用这张照片，请使用JPEG或PNG。", "이 사진은 쓸 수 없습니다. JPEG나 PNG를 넣어 주세요."], e_etc: ["添削できませんでした。もう一度押してください。", "It did not work. Please try again.", "批改失败，请再试一次。", "첨삭하지 못했습니다. 다시 눌러 주세요."],
    use: ["を使って答える", "Use this in your answer", "用这个来回答", "이것을 써서 대답하기"], sec: ["秒", "s", "秒", "초"],
    ls_play: ["会話を聞く", "Play the conversation", "听对话", "대화 듣기"], ls_again: ["もう一度聞く", "Listen again", "再听一次", "다시 듣기"], ls_do: ["聞いて、質問に答える。", "Listen, then answer the questions.", "听完后回答问题。", "듣고 질문에 답하세요."], script: ["会話の文", "The script", "对话原文", "대화문"],
    rf: ["反射テスト", "Reflex test", "反射测试", "반사 테스트"], rf_do: ["質問を聞いたら、すぐ答える", "Answer as soon as you hear the question", "听到问题，马上回答", "질문을 들으면 바로 대답하기"], rf_how: ["{s}秒までに言い始めます。もう習った章から、{n}問出ます。", "Start speaking within {s} seconds. {n} questions from chapters you have learned.", "请在{s}秒内开口。从学过的章里出{n}题。", "{s}초 안에 말하기 시작하세요. 배운 장에서 {n}문제가 나옵니다."],
    rf_go: ["今、答えてください", "Answer now", "请现在回答", "지금 대답하세요"], rf_tap: ["言い始めたら、押す", "Press when you start speaking", "开口时按一下", "말하기 시작하면 누르세요"], rf_end: ["言い終わったら、押す", "Press when you finish", "说完时按一下", "다 말하면 누르세요"], rf_nomic: ["マイクが使えません。ボタンで時間を計ります。文の正しさは、自分で確かめてください。", "The mic is not available. A button measures your time. Check the sentence yourself.", "无法使用麦克风。用按钮计时，句子请自己检查。", "마이크를 쓸 수 없습니다. 버튼으로 시간을 잽니다. 문장은 스스로 확인하세요."],
    r_ok: ["できた", "Good", "通过", "통과"], r_slow: ["遅い", "Too slow", "太慢", "늦음"], r_none: ["答えがない", "No answer", "没有回答", "대답 없음"], r_no: ["文法を直す", "Fix the grammar", "语法要改", "문법 고치기"], r_wrong: ["言えなかった", "I could not say it", "没说出来", "말하지 못했다"], r_right: ["言えた", "I said it", "说出来了", "말했다"],
    r_mis: ["この判定はまちがい", "This is wrong, I was right", "判错了", "판정이 틀렸어요"], r_back: ["まちがえた章を、もう一度練習します。", "You will practise the chapters you missed again.", "答错的章会再练一次。", "틀린 장을 다시 연습합니다."], r_all: ["全部できました。", "You got them all.", "全部通过了。", "모두 통과했습니다."],
    s1: ["教科書を見ながら", "With your textbook", "看着教科书", "교과서를 보며"], s2: ["アドリブ", "Answer freely", "自由回答", "자유 대답"], plan: ["計画へ", "Back to the plan", "回到计划", "계획으로"], nextis: ["次", "Next", "接下来", "다음"], alldone: ["今日の分は、終わりです。", "You are done for today.", "今天的部分完成了。", "오늘 분량을 마쳤습니다."], tomuch: ["この章の自習は、準備中です。", "Self-study for this chapter is not ready yet.", "本章的自习内容正在准备。", "이 장의 자습은 준비 중입니다."], pick2: ["章を選ぶ", "Choose a chapter", "选择章", "장 고르기"], cur2: ["この章を、今日の章にする", "Make this today's chapter", "设为今天的章", "이 장을 오늘의 장으로"]
  };
  var LI = { en: 1, zh: 2, ko: 3 };
  function ja(k) { return D[k][0]; }
  function L(k) { return D[k][LI[G.get()]]; }
  function mt(o) { return (o && (o[G.get()] || o.en || o.zh)) || ""; }   // 中身の説明（{en,zh,ko}）

  /* ---------- 部品（文字は全部 textContent） ---------- */
  function h(tag, a) {
    var e = document.createElement(tag), i, k;
    for (k in a || {}) { if (a[k] == null || a[k] === false) continue; if (k === "on") e.onclick = a[k]; else if (k === "c") e.className = a[k]; else if (k in e && k !== "list" && typeof a[k] !== "string") e[k] = a[k]; else e.setAttribute(k, a[k] === true ? "" : a[k]); }
    for (i = 2; i < arguments.length; i++) add(e, arguments[i]);
    return e;
  }
  function add(e, x) { if (x == null || x === false) return; if (Array.isArray(x)) x.forEach(function (y) { add(e, y); }); else e.append(x); }
  function sub(t) { return h("span", { c: "l", lang: G.get() }, t); }
  function bi(tag, k, c) { return h(tag, { c: c }, ja(k), sub(L(k))); }          // 日本語＋小さく学習者の言葉
  function hd(k) { return [h("h1", { tabindex: "-1" }, ja(k)), sub(L(k))]; }
  function btn(k, fn, c, a) { return h("button", Object.assign({ type: "button", c: c || "ghost", on: fn }, a), h("span", {}, ja(k)), sub(L(k))); }
  function svg(html, box, a) { var t = document.createElement("template"); t.innerHTML = '<svg viewBox="' + (box || "0 0 24 24") + '" aria-hidden="true">' + html + "</svg>"; var s = t.content.firstChild; for (var k in a || {}) s.setAttribute(k, a[k]); return s; }   // 自分で書いた線だけ
  var EAR = '<path d="M4 9v6h4l5 4V5L8 9zM17 8.5a5 5 0 0 1 0 7M19.5 6a9 9 0 0 1 0 12"/>', CAM = '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>';
  /* 文の印 → 画面（ふりがな・下線）／ただの文 */
  function rt(s) {
    var out = [], re = /\{([^|{}]+)\|([^|{}]+)\}|\[|\]/g, m, at = 0, u = null; s = String(s == null ? "" : s);
    function put(x) { if (x === "") return; if (u) u.append(x); else out.push(x); }
    while ((m = re.exec(s))) { put(s.slice(at, m.index)); at = re.lastIndex; if (m[0] === "[") { u = h("u"); out.push(u); } else if (m[0] === "]") u = null; else put(h("ruby", {}, m[1], h("rt", {}, m[2]))); }
    put(s.slice(at)); return out;
  }
  function pl(s) { return String(s == null ? "" : s).replace(/\{([^|{}]+)\|[^|{}]+\}/g, "$1").replace(/[\[\]]/g, ""); }
  var IC = { rec: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>', recstop: '<rect x="5" y="5" width="14" height="14" rx="2" fill="currentColor"/>', cont: '<path d="M5 12h14M13 6l6 6-6 6"/>', ls_play: '<path d="M7 4.500v15l12-7.500z" fill="currentColor"/>' };
  function go(k, fn, a) { return IC[k] ? h("button", Object.assign({ type: "button", c: "m1go go", on: fn, "aria-label": ja(k) + " " + L(k) }, a), svg(IC[k], null, { c: "" })) : btn(k, fn, "m1go go tx1", a); }   // 一番下の赤いボタン（絵だけ。言葉が要る物だけ文字）
  /* 1画面：上＝章の題と丸／真ん中＝主役／下＝.foot（赤いボタン） */
  function show() {
    var a = [], mid = h("div", { c: "m1c" }), foot = [], top = []; stopAll();
    (function flat(x) { if (x == null || x === false) return; if (Array.isArray(x)) return x.forEach(flat); a.push(x); })([].slice.call(arguments));
    a.forEach(function (x) { var c = x.classList; if (c && c.contains("foot")) foot.push(x); else if (c && c.contains("prog")) top.push(x); else mid.append(x); });
    app.replaceChildren(); if (HEAD) add(app, HEAD());
    add(app, top); app.append(mid); add(app, foot);
    try { window.scrollTo(0, 0); } catch (e) {}
    var t = mid.querySelector("h1"); if (t) t.focus({ preventScroll: true });
  }
  function prog(i, n) { var b = h("i"); b.style.width = Math.round(100 * i / Math.max(1, n)) + "%"; return h("div", { c: "prog", role: "progressbar", "aria-valuenow": i, "aria-valuemax": n }, b); }
  function mix(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  /* 声：say.js（kanri の say）→ 使えない時は端末の日本語の声。b＝2人目の声、end＝読み終わり */
  var stops = [], sq = 0;
  function stopAll() { sq++; stops.splice(0).forEach(function (f) { try { f(); } catch (e) {} }); try { window.apSayStop ? apSayStop() : speechSynthesis.cancel(); } catch (e) {} }
  function speak(t, end, b) {
    t = pl(t); var n = ++sq, done = false, guard;
    function fin() { if (done || n !== sq) return; done = true; clearTimeout(guard); end && end(); }
    if (end) guard = setTimeout(fin, 2500 + t.length * 260);   // 声が出ない端末でも、先へ進む
    if (window.apSay && !J.mute) return apSay(t, fin, b);
    try { speechSynthesis.cancel(); var V = speechSynthesis.getVoices().filter(function (v) { return /^ja/i.test(v.lang); }), u = new SpeechSynthesisUtterance(t); u.lang = "ja-JP"; if (V.length) u.voice = V[b ? 1 % V.length : 0]; u.pitch = b ? .8 : 1.05; u.rate = .95; u.onend = fin; speechSynthesis.speak(u); } catch (e) { fin(); }
  }
  function ear(t) { return h("button", { type: "button", c: "say", on: function () { speak(t); }, "aria-label": ja("hear") + "：" + pl(t) }, svg(EAR), ja("hear")); }

  var LC = {};
  function lesson(id) { return LC[id] || (LC[id] = Promise.resolve(J.lesson(id)).catch(function () { delete LC[id]; return null; })); }
  function full(list) {
    return Promise.all(list.map(function (x) { return x.src && !x.m ? lesson(x.src).then(function (d) { var y = d && (d.words || []).find(function (w) { return w.w === x.w; }); return y ? Object.assign({}, y, x, { m: y.m }) : null; }) : x; }))
      .then(function (a) { return a.filter(Boolean); });
  }
  /* ---------- 選ぶ問題（言葉・読む・聞く・復習で共通） ---------- */
  function ask(o) {   // {head, q, big, opts:[{t,ok}], why, i, n, next, two, side, extra}
    var fb = h("div", { "aria-live": "polite" }), foot = h("div", { c: "foot" }), sent = false;
    var bs = mix(o.opts).map(function (x) { var b = h("button", { type: "button", c: "opt", lang: x.l || null, on: function () { pk(x, b); } }, h("span", {}, x.t)); b._ok = x.ok; return b; });
    function pk(x, b) {
      if (sent) return; sent = true;
      bs.forEach(function (y) { y.disabled = true; if (y._ok) y.classList.add("y"); }); if (!x.ok) b.classList.add("n");
      o.done && o.done(!!x.ok);
      fb.append(h("div", { c: "why" }, bi("b", x.ok ? "ok" : o.side || o.extra ? "ng2" : "ng"), o.why ? sub(o.why) : null)); foot.append(go("cont", o.next)); foot.firstChild.focus({ preventScroll: true }); fb.scrollIntoView({ block: "nearest" });
    }
    show(prog(o.i, o.n), h("div", { c: o.side ? "two" : "" }, o.side || null, h("div", {}, h("p", { c: "qa-h" }, o.head[0], o.head[1] ? sub(o.head[1]) : null), o.big ? h("p", { c: "big1" }, o.big) : null, o.q ? h("p", { c: "a-q" }, o.q) : null, o.extra || null, h("div", { c: "opts " + (o.two ? "c2" : "") }, bs), fb)), foot);
  }


  /* ---------- 開く・終わる ---------- */
  function q(s) { return new URLSearchParams(s); }
  function plan() { location.href = J.base + "plan/"; }
  function open(href) {   // href："l=c045&s=1&k=rv"
    var u = q(href), k = u.get("k") || "ls", id = u.get("l"), s = u.get("s");
    try { history.replaceState(null, "", location.pathname + "?" + href); } catch (e) {}
    document.body.setAttribute("data-kind", { 1: "sp", reflex: "sp", speak: "sp", 2: "ad", write: "ad", words: "wd", kanji: "wd", read: "wd", listen: "sh" }[s] || { word: "wd", say: "sp" }[u.get("box")] || "");   // 練習ごとの時間（sync.js の screenKind）
    var wide = { read: 1, write: 1, kanji: 1 }[s]; document.body.classList.toggle("wide", !!wide);
    if (u.get("pick")) return pick(u.get("pick"));
    if (u.get("box")) { HEAD = null; var say = u.get("box") === "say"; KEY = ""; view = function () { (say ? boxSay : boxWords)(function () { mark(say ? "speak" : "words", 1); after(T.next()); }); }; return lesson(T.cur().id).then(function (d) { LES = d; view(); }); }
    if (s === "reflex") { KEY = "rf"; STEPN = 1; LES = null; HEAD = function () { return [h("h1", { c: "m1t" }, ja("rf")), h("p", { c: "l" }, L("rf"))]; }; view = STEP.reflex; return view(); }
    return lesson(id).then(function (d) {
      if (!d) throw new Error("no lesson " + id);
      LES = d; KEY = k + ":" + id; STEPN = /^[12]$/.test(s) ? +s : s;
      if (k === "ls") F.chapter(id);   // 章を始めた日。明日から、復習に出る
      HEAD = head; view = STEP[s] && (typeof STEPN === "number" || d[s]) ? STEP[s] : none; view();
    });
  }
  function none() { show(h("h1", { c: "book", tabindex: "-1" }, ja("tomuch")), sub(L("tomuch")), h("div", { c: "foot" }, go("cont", plan))); }
  function head() {
    var c = T.meta(LES.id), k = KEY.slice(0, 2), its = k === "ls" ? T.keys(c).map(function (x) { return { n: /^[12]$/.test(x[0]) ? +x[0] : x[0], done: T.isDone(c, x[0]), href: x[1] }; }) : [1, 2].map(function (n) { return { n: n, done: k !== "pk" && T.did(KEY, n), href: "l=" + c.id + "&s=" + n + "&k=" + k }; });
    return [h("p", { c: "m1e" }, T.name(c)), h("h1", { c: "m1t" }, c.t), h("p", { c: "l" }, mt(LES.title)),
      h("div", { c: "sdots", role: "group", "aria-label": "STEP" }, its.map(function (x, i) { var cur = x.n === STEPN; return h("button", { type: "button", c: "sd" + (cur ? " cur" : x.done ? " ok" : ""), "aria-label": (i + 1) + " / " + its.length + (x.done ? "（できた）" : ""), "aria-current": cur ? "step" : null, on: function () { open(x.href); } }, h("i")); }))];
  }
  /* 終わった → 同じ復習の次の STEP は、そのまま続ける。ほかは「✓」と次にやることを1つだけ */
  function finish(kind, n) {
    mark(kind, n || 1);
    if (KEY.slice(0, 2) === "pk") return STEPN === 1 ? open("l=" + LES.id + "&s=2&k=pk") : pick(LES.id);
    var nx = T.mark(KEY, STEPN);
    if (nx && /^r[ve]:/.test(KEY) && /^r[ve]$/.test(nx.kind === "rev" ? "rv" : nx.kind)) return open(nx.href);
    after(nx);
  }
  function after(nx) {
    if (!nx) { HEAD = null; show(h("span", { c: "fin-mark" }, "✓"), h("h1", { c: "book", tabindex: "-1" }, ja("alldone")), sub(L("alldone")), h("div", { c: "foot" }, go("plan", plan))); return; }
    var c = nx.id && T.meta(nx.id), l = T.label(nx);
    show(h("span", { c: "fin-mark", "aria-label": "できた" }, "✓"), h("p", { c: "qa-h", style: "margin-top:26px" }, ja("nextis"), sub(L("nextis"))), h("h1", { c: "a-q", tabindex: "-1" }, (c ? T.name(c) + "　" : "") + l[0]), sub(l[LI[G.get()]]), h("div", { c: "foot" }, go("cont", function () { open(nx.href); }), lk("plan", plan)));
  }
  function lk(k, fn) { return h("button", { type: "button", c: "m1lk", on: fn }, ja(k), h("span", { lang: G.get() }, " " + L(k))); }
  /* 章を選ぶ（英会話の録音のページの、章を選ぶ部品と同じ） */
  function pick(id) {
    var c = T.meta(id) || T.cur(), all = T.all(), at = all.indexOf(c); document.body.classList.remove("wide"); HEAD = null; KEY = "";
    view = function () { pick(c.id); };
    try { history.replaceState(null, "", location.pathname + "?pick=" + c.id); } catch (e) {}
    lesson(c.id).then(function (d) {
      LES = d; HEAD = null;
      var sel = h("select", { "aria-label": ja("pick2"), onchange: function () { pick(sel.value); } }, all.filter(function (x) { return x.lv === c.lv; }).map(function (x) { return h("option", { value: x.id, selected: x === c }, "第" + x.n + "章　" + x.t); }));
      var rows = [["1", "s1"], ["2", "s2"]].map(function (x) { return ["l=" + c.id + "&s=" + x[0] + "&k=pk", x[1], false]; }).concat(c.k ? T.keys(c).concat([["speak", "l=" + c.id + "&s=speak&k=ls"]]).filter(function (x) { return !(x[0] > 0); }).map(function (x) { return [x[1], x[0], T.isDone(c, x[0])]; }) : []);
      app.replaceChildren(h("div", { c: "seg" }, ["N5", "N4", "N3", "N2", "N1"].map(function (lv) { return h("button", { type: "button", "aria-pressed": String(lv === c.lv), on: function () { pick(all.filter(function (x) { return x.lv === lv; })[0].id); } }, lv); })),
        h("div", { c: "chrow" }, h("button", { type: "button", "aria-label": "前の章", disabled: at === 0, on: function () { pick(all[at - 1].id); } }, "‹"), sel, h("button", { type: "button", "aria-label": "次の章", disabled: at === all.length - 1, on: function () { pick(all[at + 1].id); } }, "›")),
        h("p", { c: "m1e" }, T.name(c)), h("h1", { c: "m1t" }, c.t), h("p", { c: "l" }, mt(d.title)), h("p", { c: "gline" }, c.g.join("　・　")),
        h("div", {}, rows.map(function (r, i) { var l = (r[1] === "s1" && !d.drill) || r[1] === "s2" ? [ja(r[1]), L(r[1])] : (function (x) { return [x[0], x[LI[G.get()]]]; })(T.label({ n: r[1] === "s1" ? 1 : r[1], id: c.id })); return h("button", { type: "button", c: "tst" + (r[2] ? " done" : ""), on: function () { open(r[0]); } }, h("span", { c: "stn" }, i < 2 ? "STEP " + (i + 1) : "自習"), h("span", {}, l[0], h("span", { c: "jl2", lang: G.get() }, l[1])), h("i", {}, r[2] ? "✓" : "›")); })),
        c.k ? "" : h("p", { c: "sm" }, ja("tomuch"), sub(L("tomuch"))),
        T.cur() === c ? "" : lk("cur2", function () { T.setCur(c.id); plan(); }));
      try { scrollTo(0, 0); } catch (e) {}
    });
  }

  var STEP = {};
  /* ---------- STEP 1：教科書を開いて、会話を3回ずつ（30秒以上。声は録らない・送らない） ---------- */
  STEP[1] = function () {
    if (LES.drill) return drill();
    var t0 = 0, tm = null, msg = h("p", { c: "m1s", role: "status" }), foot = h("div", { c: "foot" }), items = h("div", { hidden: true }, LES.talk.map(function (l) { return h("div", { c: "it" }, h("div", { c: "tq" }, h("span", { c: "who-t" }, "T"), h("p", { on: function () { speak(l.t, null, true); } }, rt(l.t))), h("p", { c: "tj", lang: G.get() }, mt(l.tm)), h("div", { c: "tq s" }, h("span", { c: "who-t" }, "S"), h("p", { on: function () { speak(l.s); } }, rt(l.s))), h("p", { c: "tj", lang: G.get() }, mt(l.sm))); }));
    var link = lk("seetalk", function () { items.hidden = false; link.hidden = true; });
    function put(b) { foot.replaceChildren(msg, b, link); }
    function begin() { t0 = Date.now(); tm = setInterval(tick, 500); tick(); put(go("recstop", end, { c: "m1go go on" })); }
    function tick() { msg.textContent = Math.floor((Date.now() - t0) / 1000) + ja("sec"); }
    function end() { clearInterval(tm); if (Date.now() - t0 < (J.MINSEC || 30) * 1000) { put(go("rec", begin)); msg.replaceChildren(ja("sec30"), sub(L("sec30"))); return; } finish("rec", 1); }
    put(go("rec", begin));
    show(h("p", { c: "book" }, ja("step1")), sub(L("step1")), items, foot);
    stops.push(function () { clearInterval(tm); });
  };

  /* 【今は使っていない】「1か所だけ変える」型（2026-12-26 kimi が最初の形にもどした。jp_lessons.py --v2 の時だけデータに drill が入る）：文法ごとに、会話 → A（言葉を変える）→ B（終わりなどを変える）。
     赤い所だけが変わる。言ってから答えを見る＝教科書で先生が左の言葉を言うのと同じ。声は録らない・送らない */
  function drill() {
    var P = [];
    LES.drill.forEach(function (g, i) { P.push({ g: i }); g.forEach(function (x, k) { x.r.forEach(function (r, n) { P.push({ g: i, k: k, c: x.c, r: r, first: !n }); }); }); });
    function lb(c) { return D["dr_" + c] ? "dr_" + c : "dr_part"; }   // 知らない種類が来ても止まらない
    function hd2(p) { return h("p", { c: "qa-h" }, LES.grammar[p.g].g, p.r ? "　" + "AB"[p.k] + "　" + ja(lb(p.c)) : "", sub(p.r ? L(lb(p.c)) : mt(LES.grammar[p.g].m))); }
    function one(n) {
      if (n >= P.length) return finish("rec", 1);
      var p = P[n], x = LES.talk[p.g], nx = function () { one(n + 1); }, foot = h("div", { c: "foot" });
      if (!p.r) {
        show(prog(n, P.length), hd2(p), h("div", {}, [["T", x.t, x.tm], ["S", x.s, x.sm]].map(function (l) { return h("div", { c: "it" }, h("div", { c: "tq" + (l[0] === "S" ? " s" : "") }, h("span", { c: "who-t" }, l[0]), h("p", { on: function () { speak(l[1], null, l[0] === "S"); } }, rt(l[1]))), h("p", { c: "tj", lang: G.get() }, mt(l[2]))); })), h("p", { c: "m1j" }, ja("dr_say"), sub(L("dr_say"))), foot);
        foot.append(go("cont", nx)); return speak(x.t, function () { speak(x.s, null, true); });
      }
      var s = h("p", { c: "f-en dr", on: function () { if (open1) speak(p.r.s); } }), open1 = false;
      function paint() { open1 = true; s.classList.remove("hid"); foot.replaceChildren(go("cont", nx)); foot.firstChild.focus({ preventScroll: true }); speak(p.r.s); }
      s.append.apply(s, rt(p.r.s)); s.classList.add("hid");
      show(prog(n, P.length), hd2(p), h("p", { c: "drq" }, p.r.q.ja ? rt(p.r.q.ja) : h("span", { lang: G.get() }, mt(p.r.q))), s, h("p", { c: "m1j", lang: G.get() }, mt(p.r.m)), p.first ? h("p", { c: "m1j" }, ja("dr_do"), sub(L("dr_do"))) : null, foot);
      foot.append(btn("dr_see", paint, "m1go go tx1"));
    }
    one(0);
  }

  /* ---------- STEP 2：質問に、その章の文法で自分のことを答える → まとめて1回 AI が直す → 直した文を3回 ---------- */
  function target(d, x) {   // 何を使って答えるか。N5・N4 は単語（英会話と同じ）、N3 からは文法
    var g = x.g != null ? d.grammar[x.g] : null, t = g ? d.talk[g.x] : null;
    return { q: x.q, qm: x.qm, cue: x.word || (g ? g.g : d.drill ? d.grammar.map(function (y) { return y.g; }).join(" ／ ") : ""), cm: x.wm || (g && g.m), frame: g && g.frame, g: g ? g.g : d.grammar.map(function (y) { return y.g; }).join(" / "), form: g ? g.form : "either pattern is fine" + (x.word ? "; also use the word " + x.word : ""), ex: x.ex || (t && t.s) || d.talk[0].s, exm: x.exm || (t && t.sm) || d.talk[0].sm, src: d.id, a: null };
  }
  function item(y) { return Object.assign({ g: y.g, form: y.form, ex: pl(y.ex), q: pl(y.q) }, y.a); }
  function qa(y) {
    return [h("div", {}, h("p", { c: "qa-h" }, "Question"), h("p", { c: "a-q", on: function () { speak(y.q); } }, rt(y.q)), h("p", { c: "m1j", lang: G.get() }, mt(y.qm))),
      y.cue ? h("div", { c: "abox" }, h("p", { c: "qa-h" }, "Answer"), h("p", { c: "a-ans" }, h("b", {}, y.cue), " " + ja("use")), h("p", { c: "m1j", lang: G.get() }, y.cm ? mt(y.cm) : L("use")), y.frame ? h("p", { c: "m1j" }, y.frame) : null) : null];
  }
  STEP[2] = function () {
    var A = LES.st2.map(function (x) { return target(LES, x); }), n = 0, at = 0, typing = !!S.nomic;
    ask1();
    function ask1(only) {
      if (n >= A.length) return check();
      var y = A[n], rec = null, tm = null, foot = h("div", { c: "foot" }), msg = h("p", { c: "m1s", "aria-live": "polite" }), inp = h("input", { c: "a-in", autocomplete: "off", "aria-label": ja("typed") }), exb = h("div", { hidden: true, style: "margin-top:26px" }, h("p", { c: "a-ans" }, rt(y.ex)), h("p", { c: "m1j", lang: G.get() }, mt(y.exm)));
      function next(a) { y.a = a; y.r = null; if (only) n = A.length; else n++; ask1(); }
      function links() { return h("div", { c: "lks" }, lk("ex", function () { exb.hidden = false; speak(y.ex); }), lk("skip", function () { next(null); })); }
      function idle() { foot.replaceChildren(); if (typing) { msg.replaceChildren(ja("typed"), sub(L("typed"))); add(foot, [msg, inp, go("cont", function () { if (inp.value.trim()) next({ text: inp.value.trim() }); else inp.focus(); }), links()]); } else { msg.textContent = ""; add(foot, [msg, go("rec", begin), links()]); } }
      function begin() { J.record().then(function (r) { rec = r; var t0 = Date.now(); tm = setInterval(function () { var s = Math.floor((Date.now() - t0) / 1000); msg.textContent = s + ja("sec"); if (s >= 30) end(); }, 500); foot.replaceChildren(msg, go("recstop", end, { c: "m1go go on" }), links()); }, nomic); }
      function end() { clearInterval(tm); var r = rec; rec = null; if (r) r.stop().then(function (a) { if (a.audio || String(a.text || "").trim()) next(a); else nomic(); }, nomic); }
      function nomic() { rec = null; typing = true; S.nomic = 1; idle(); }
      show(qa(y), exb, foot);
      stops.push(function () { clearInterval(tm); if (rec) { rec.cancel && rec.cancel(); rec = null; } });
      idle(); speak(y.q);
    }
    function check() {
      var P = A.filter(function (y) { return y.a && !y.r; });
      if (!P.length) return fix(at);
      grade(P, LES.level, LES.id, function (err) { fix(at, err); });
    }
    function fix(k, err) {   // 直した文を1つずつ、3回言う
      if (k >= A.length) return finish("adlib", 1);
      var y = A[k], r = y.r || { state: "none" }, own = r.state === "ok" || r.state === "no", text = own ? r.fix || r.text : y.ex, t = 0, foot = h("div", { c: "foot" });
      var ds = [0, 1, 2].map(function (i) { return h("button", { type: "button", c: "dot", on: tap, "aria-label": (i + 1) + "回目" }); });
      function tap() { if (t >= 3) return; ds[t++].classList.add("on"); if (t < 3) speak(text); else foot.replaceChildren(go("cont", function () { fix(k + 1); }), redo()); }
      function redo() { return lk("redo", function () { n = at = k; ask1(true); }); }
      var no = r.state === "same" ? "g_same" : r.state === "self" ? "g_self" : "nosaid";
      show(h("p", { c: "you" }, r.text || ""), err ? bi("p", err, "warn") : null, h("p", { c: "f-en", role: "button", tabindex: "0", on: function () { speak(text); } }, rt(text)), h("p", { c: "m1j", lang: G.get() }, own ? r.why || (r.fix && r.fix !== r.text ? "" : L("g_ok")) : L(no)), own ? null : h("p", { c: "m1j", lang: G.get() }, mt(y.exm)),
        h("div", { c: "dots f-dots" }, ds), k ? null : h("p", { c: "m1j" }, ja("say3"), sub(L("say3"))), foot);
      foot.append(redo()); speak(text);
    }
  };
  function waiting(k, stop) { show(h("div", { role: "status" }, h("div", { c: "wdots" }, h("i"), h("i"), h("i")), h("p", { c: "book" }, ja(k)), sub(L(k))), h("div", { c: "foot" }, lk("stop", stop))); }
  function grade(P, lv, id, cb, sec) {   // まとめて1回だけ AI に見てもらう。だめな時は「自分で確かめる」
    var ctl = new AbortController(), off = false;
    waiting("gwait", function () { off = true; ctl.abort(); view(); });
    J.ai.gram(P.map(function (y) { var o = item(y); if (sec && y.t > sec) o.late = 1; return o; }), { level: lv, lang: G.get(), lesson: id }, ctl.signal).then(function (r) { if (off) return; P.forEach(function (y, k) { y.r = r[k] || { state: "self", text: (y.a || {}).text || "" }; }); cb(); }, function (e) { if (off) return; console.warn(e); P.forEach(function (y) { y.r = { state: "self", text: (y.a || {}).text || "" }; }); cb(errKey(e)); });
  }

  /* ---------- 反射テスト：もう習った章から、ランダム。質問を聞いて、決めた秒までに言い始める ----------
     まちがい＝言い始めが遅い・答えが無い・その文法が使えていない（AI）。AI が見られない時は、時間だけで決める
     言い始めは、マイクの音の大きさで計る（AI ではない）。「えーと」も言い始めに数える。まわりがうるさい所では、まちがえることがある */
  STEP.reflex = function () {
    var N = T.set.reflexCount, SEC = T.set.reflexSec, pool = F.learned(), L0 = mix(pool), A = [], mic = null, tapMode = false;
    if (!pool.length) return plan();
    var ids = []; for (var i = 0; ids.length < N; i++) ids.push(L0[i % L0.length]);
    show(h("p", { c: "book" }, ja("rf_do")), sub(L("rf_do")), h("p", { c: "m1j", style: "margin-top:14px" }, ja("rf_how").replace("{s}", SEC).replace("{n}", N), sub(L("rf_how").replace("{s}", SEC).replace("{n}", N))), h("div", { c: "foot" }, go("rec", start)));
    function start() {
      Promise.all(ids.map(lesson)).then(function (D) {
        var used = {}; A = D.map(function (d) { if (!d) return null; var P = d.st2.concat(d.rq || []), c = P.filter(function (x) { return !used[x.q]; }), x = (c.length ? c : P)[Math.floor(Math.random() * (c.length || P.length))]; used[x.q] = 1; var y = target(d, x); y.lv = d.level; return y; }).filter(Boolean);
        return J.mic().then(function (m) { mic = m; }, function () { tapMode = true; });
      }).then(function () { stops.push(off); one(0); });
    }
    function off() { if (mic) { mic.off(); mic = null; } }
    function one(n) {
      var keep = mic; mic = null; stopAll(); mic = keep;   // マイクは、問題のあいだ開いたまま
      if (n >= A.length) return judge();
      var y = A[n], bar = h("i"), t0 = 0, on = 0, tm = null, done = false, foot = h("div", { c: "foot" }), msg = h("p", { c: "m1s", "aria-live": "assertive" });
      show(prog(n, A.length), h("p", { c: "qa-h" }, (n + 1) + " / " + A.length), h("p", { c: "a-q" }, rt(y.q)), h("p", { c: "a-ans", style: "margin-top:26px" }, h("b", {}, y.cue), " " + ja("use")), h("div", { c: "rfbar", "aria-hidden": "true" }, bar), foot);
      stops.push(function () { clearInterval(tm); done = true; }, off);
      foot.append(msg); speak(y.q, listen);
      function listen() {
        if (done) return; t0 = Date.now(); bar.style.transition = "transform " + SEC + "s linear"; requestAnimationFrame(function () { bar.style.transform = "scaleX(0)"; });
        msg.replaceChildren(ja("rf_go"), sub(L("rf_go")));
        if (tapMode) { foot.append(go("rf_tap", function () { on = Date.now(); hit(); foot.replaceChildren(msg, go("rf_end", end)); })); tm = setInterval(function () { if (!on && Date.now() - t0 > SEC * 2000 + 2000) end(); }, 100); return; }
        mic.start(); var loud = 0, quiet = 0, k = 0;
        foot.append(go("recstop", end, { c: "m1go go on" }));
        tm = setInterval(function () { var v = mic.level(), now = Date.now(); if (v > mic.floor) { loud += 50; quiet = 0; } else { quiet += 50; if (!on) loud = Math.max(0, loud - 50); } if (!on && loud >= 150) { on = now - 150; hit(); } if (on && quiet > 1400 || !on && now - t0 > SEC * 1000 + 4000 || now - t0 > 15000) end(); }, 50);
      }
      function hit() { bar.style.transition = "none"; bar.parentNode.classList.add(on - t0 <= SEC * 1000 ? "in" : "late"); }
      function end() {
        if (done) return; done = true; clearInterval(tm); y.t = on ? Math.max(0, on - t0) / 1000 : null;
        if (tapMode) return tapCheck(y, function () { one(n + 1); });
        mic.stop().then(function (a) { y.a = on ? a : null; one(n + 1); }, function () { one(n + 1); });
      }
    }
    function tapCheck(y, next) {   // マイクが無い時：例を見て、自分で決める
      if (y.t == null) return next();
      show(h("p", { c: "qa-h" }, ja("ex")), h("p", { c: "f-en" }, rt(y.ex)), h("p", { c: "m1j", lang: G.get() }, mt(y.exm)), h("div", { c: "foot" }, go("r_right", function () { y.self = 1; next(); }), h("button", { type: "button", c: "ghost", on: function () { y.self = 0; next(); } }, ja("r_wrong"), sub(L("r_wrong")))));
    }
    function judge() {
      off();
      if (tapMode || !A.some(function (y) { return y.a; })) return result();
      grade(A, A[0].lv, "", result, SEC);   // 答えが無い文も送る（コーチの画面の数と、この画面の数をそろえる）
    }
    function why(y) { if (y.t == null) return "r_none"; if (y.t > SEC) return "r_slow"; if (y.self === 0) return "r_wrong"; if (y.r && y.r.state === "no") return "r_no"; if (y.r && y.r.state === "none") return "r_none"; return ""; }
    function result(err) {
      A.forEach(function (y) { y.w = why(y); }); draw();
      function draw() {
        var ng = A.filter(function (y) { return y.w; }), ok = A.length - ng.length;
        show(err ? bi("p", err, "warn") : null, h("p", { c: "rfn" }, ok, h("small", {}, " / " + A.length)), ng.length ? [h("p", { c: "m1j" }, ja("r_back"), sub(L("r_back")))] : [h("p", { c: "m1j" }, ja("r_all"), sub(L("r_all")))], tapMode ? h("p", { c: "m1j" }, ja("rf_nomic"), sub(L("rf_nomic"))) : null,
          h("div", { c: "rfl" }, A.map(function (y) { return h("div", { c: "rfr" + (y.w ? " ng" : "") }, h("b", { "aria-hidden": "true" }, y.w ? "✕" : "✓"), h("div", {}, h("p", { c: "rq" }, rt(y.q)), h("p", { c: "sm" }, T.name(T.meta(y.src)) + "　" + y.cue + (y.t != null ? "　" + y.t.toFixed(1) + ja("sec") : "")),
            y.r && y.r.text ? h("p", { c: "sm" }, y.w === "r_no" ? h("del", {}, y.r.text) : y.r.text) : null, y.w === "r_no" ? h("p", { c: "ra" }, y.r.fix, sub(y.r.why)) : null,
            y.w ? h("p", { c: "warn2" }, ja(y.w), h("span", { lang: G.get() }, " " + L(y.w))) : null, y.w ? h("button", { type: "button", c: "m1lk", on: function () { y.w = ""; draw(); } }, ja("r_mis"), h("span", { lang: G.get() }, " " + L("r_mis"))) : null)); })),
          h("div", { c: "foot" }, go("cont", function () { A.forEach(function (y) { if (y.w) F.missed(y.src); }); finish("speak", 1); })));
      }
    }
  };

  /* ---------- 聞く：会話を聞く → 質問 → 会話の文 ---------- */
  STEP.listen = function () {
    var X = LES.listen, on = false;
    function play(end) { var i = 0, me = ++on; (function nx() { if (me !== on) return; if (i >= X.lines.length) { end && end(); return; } var l = X.lines[i++]; speak(l.t, nx, l.who === "B"); })(); stops.push(function () { on++; }); }
    var foot = h("div", { c: "foot" }), eq = h("div", { c: "wdots", hidden: true, "aria-hidden": "true" }, h("i"), h("i"), h("i"));
    show(h("p", { c: "qa-h" }, ja("ls_do"), sub(L("ls_do"))), h("h1", { c: "a-q", tabindex: "-1" }, rt(X.scene.ja)), sub(mt(X.scene)), eq, foot);
    foot.append(go("ls_play", function () { eq.hidden = false; foot.replaceChildren(); play(function () { q1(0, 0); }); }));
    function q1(i, ok) {
      if (i >= X.q.length) return script(ok);
      var x = X.q[i];
      ask({ i: i, n: X.q.length, head: [ja("ls_do"), L("ls_do")], q: rt(x.q), opts: x.choices.map(function (c, n) { return { t: rt(c), ok: n === x.a }; }), why: mt(x.why), done: function (y) { if (y) ok++; }, next: function () { q1(i + 1, ok); }, extra: h("button", { type: "button", c: "say", on: function () { play(); } }, svg(EAR), ja("ls_again"), h("span", { c: "l", style: "display:inline;margin-left:8px" }, L("ls_again"))) });
    }
    function script(ok) { show(h("p", { c: "qa-h" }, ja("script"), sub(L("script"))), X.lines.map(function (l) { return h("div", { c: "tq" + (l.who === "B" ? " s" : "") }, h("span", { c: "who-t" }, l.who), h("p", { on: function () { speak(l.t, null, l.who === "B"); } }, rt(l.t))); }), h("div", { c: "foot" }, go("cont", function () { finish("shadow", ok ? 1 : 1); }), lk("ls_again", function () { play(); }))); }
  };

  /* ---------- 言葉と文法：見る → 文法 → 選ぶ ---------- */
  STEP.words = function () {
    var W = LES.words, i = 0;
    F.add(W.map(function (w) { return { id: "w:" + w.w, k: "word", w: w.w, src: LES.id, soft: 1 }; }));
    (function card() {
      if (i >= W.length) return gram();
      var w = W[i], m = h("p", { c: "m", lang: G.get(), hidden: true }, mt(w.m)), r = h("p", { c: "r", hidden: true }, w.r), b = go("see", function () { if (m.hidden) { m.hidden = r.hidden = false; speak(window.apHas && apHas(w.w) ? w.w : w.r); b.replaceWith(go("cont", function () { i++; card(); })); } else { i++; card(); } });
      show(prog(i, W.length * 2), h("div", { c: "wcard" }, h("div", { c: "big" }, w.w), r, m), h("div", { c: "foot" }, b));
    })();
    function gram() {
      show(hd("gram"), h("div", { style: "margin-top:24px" }, LES.grammar.map(function (g) { var x = LES.talk[g.x]; return h("div", { c: "gram" }, h("div", { c: "g" }, g.g), g.m ? sub(mt(g.m)) : null, g.form ? h("div", { c: "f" }, g.form) : null, x ? [h("div", { c: "e" }, rt(x.s)), sub(mt(x.sm)), ear(x.s)] : null); }), LES.note ? h("p", { c: "why", lang: G.get() }, mt(LES.note)) : null), h("div", { c: "foot" }, go("quiz", quiz)));
    }
    function quiz() {
      var Q = mix(W), n = 0, ok = 0;
      (function one() {
        if (n >= Q.length) return finish("words", ok);
        var w = Q[n], read = n % 2 && w.r !== w.w && !/〜/.test(w.w), others = mix(W.filter(function (x) { return x !== w && (!read || x.r !== x.w); })).slice(0, 3);
        ask({ i: W.length + n, n: W.length * 2, big: w.w, two: 1, head: read ? [ja("how"), L("how")] : [ja("which"), L("which")],
          opts: [w].concat(others).map(function (x) { return { t: read ? x.r : mt(x.m), l: read ? null : G.get(), ok: x === w }; }), why: w.r + "　" + mt(w.m),
          done: function (y) { if (y) ok++; else F.add([{ id: "w:" + w.w, k: "word", w: w.w, src: LES.id }]); }, next: function () { n++; one(); } });
      })();
    }
  };

  /* ---------- 漢字：動きを見る → 紙に大きく2回 → 写真 ---------- */
  function strokes(c, P, wait) {
    var s = P[c]; if (!s) return h("div", { c: "big" }, c);
    var out = '<path class="grid" d="M54.5 4V105M4 54.500H105"/>' + s.map(function (d) { return '<path class="bg" d="' + d.replace(/[^\d.,\sA-Za-z-]/g, "") + '"/>'; }).join("");
    s.forEach(function (d, i) { d = d.replace(/[^\d.,\sA-Za-z-]/g, ""); var p = /^M\s*([\d.]+)[,\s]([\d.]+)/i.exec(d) || [0, 0, 0]; out += '<path class="an" pathLength="1" style="animation-delay:' + (wait + i * .55).toFixed(2) + 's" d="' + d + '"/><text x="' + Math.max(1, p[1] - 6) + '" y="' + Math.max(7, p[2] - 1) + '">' + (i + 1) + "</text>"; });
    return svg(out, "0 0 109 109", { role: "img", "aria-label": c + " " + s.length + "画" });
  }
  STEP.kanji = function () {
    J.strokes(LES.id).then(function (P) {
      var K = LES.kanji, i = 0;
      (function one() {
        if (i >= K.length) return paper();
        var k = K[i], box = h("div", { c: "kj" });
        function draw() { var wait = .3; box.replaceChildren(); Array.from(k.w).forEach(function (c) { box.append(strokes(c, P, wait)); wait += (P[c] || []).length * .55 + .3; }); }
        draw();
        show(prog(i, K.length + 1), hd("order"), h("p", { c: "task", style: "margin:18px 0 22px" }, k.w + "（" + k.r + "）", sub(mt(k.m))), box, k.tip ? h("p", { c: "why" }, sub(mt(k.tip))) : null, h("div", { c: "foot" }, go("cont", function () { i++; one(); }), btn("again", draw)));
      })();
      function paper() {
        var left = h("div", {}, h("h1", { tabindex: "-1" }, ja("ktask")), sub(L("ktask")), h("ol", { c: "conds" }, K.map(function (k, n) { return h("li", {}, h("span", {}, n + 1), h("span", { style: "font-size:30px" }, k.w)); })), h("p", { c: "sm" }, ja("kbig"), sub(L("kbig"))));
        photoStep(left, "checkk", function (b, sig) { return J.ai.kanji(b, { words: K.map(function (k) { return k.w; }), lang: G.get(), lesson: LES.id }, sig); }, function (r, again) {
          if (r.readable === "no") return bad(again);
          var ok = 0, back = [];
          var rows = r.rows.map(function (x) {
            var k = K.find(function (y) { return y.w === x.word; }) || {};
            if (x.state === "ok") ok++; else if (x.state === "wrong" || x.state === "shape") back.push({ id: "k:" + x.word, k: "word", w: x.word, r: k.r, m: k.m, ng: x.wrong[0] || "", why: x.shapes.map(function (s) { return s.what; }).join(" "), src: LES.id });
            return h("div", { c: "pt" }, h("div", { c: "a" }, x.word, x.wrong.length ? h("del", {}, x.wrong.join("・")) : null), bi("div", "k_" + x.state, x.state === "ok" ? "sm" : "warn"), x.shapes.map(function (s) { return sub(s.nth + ". " + s.char + "：" + s.what); }));
          });
          F.add(back);
          show(h("h1", { tabindex: "-1" }, ok + " / " + r.rows.length + "　" + ja("k_ok")), sub(L("k_ok")), h("div", { c: "two", style: "margin-top:24px" }, h("div", {}, rows), h("div", {}, h("div", { c: "why" }, ja("klimit"), sub(L("klimit"))), back.length ? h("p", { c: "sm" }, "→ " + ja("toword"), sub(L("toword"))) : null)), h("div", { c: "foot" }, go("cont", function () { finish("words", ok); }), btn("retake", again)));
        });
      }
    });
  };

  /* ---------- 写真を入れる（書く・漢字で共通） ---------- */
  function shrink(file) {   // 長辺1600px の JPEG（向きは画像の情報どおり）。いっしょに明るさ・ぼけも見る
    return createImageBitmap(file, { imageOrientation: "from-image" }).catch(function () { throw { code: "image_rejected" }; }).then(function (im) {
      var z = Math.min(1, 1600 / Math.max(im.width, im.height)), c = h("canvas"); c.width = Math.round(im.width * z); c.height = Math.round(im.height * z);
      var x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height); x.drawImage(im, 0, 0, c.width, c.height);
      var q = h("canvas"), qz = Math.min(1, 800 / Math.max(c.width, c.height)); q.width = Math.round(c.width * qz); q.height = Math.round(c.height * qz); var y = q.getContext("2d", { willReadFrequently: true }); y.drawImage(c, 0, 0, q.width, q.height);
      var d = y.getImageData(0, 0, q.width, q.height).data, w = q.width, g = new Float32Array(w * q.height), s = 0, i; for (i = 0; i < g.length; i++) { g[i] = .3 * d[i * 4] + .59 * d[i * 4 + 1] + .11 * d[i * 4 + 2]; s += g[i]; }
      var m = s / g.length, e = [], a; for (i = w + 1; i < g.length - w - 1; i += 1) { a = Math.abs(4 * g[i] - g[i - 1] - g[i + 1] - g[i - w] - g[i + w]); e.push(a); } e.sort(function (p, r) { return r - p; });
      var sharp = e[Math.floor(e.length * .004)] / Math.max(30, m), note = Math.max(im.width, im.height) < 700 ? "small" : m < J.DARK ? "dark" : sharp < J.BLUR ? "blur" : "";
      return new Promise(function (ok, ng) { c.toBlob(function (b) { b ? ok({ blob: b, note: note, m: m, sharp: sharp }) : ng({ code: "image_rejected" }); }, "image/jpeg", .85); });
    });
  }
  window.__shrink = shrink;
  J.DARK = J.DARK || 55; J.BLUR = J.BLUR || .16;
  function errKey(e) { var c = String(e && e.code || ""); return /rate|busy/.test(c) ? "e_busy" : /exhausted/.test(c) ? "e_cap" : /not_granted|disabled|not_declared|unavailable$/.test(c) && J.demo ? "e_no" : /image/.test(c) ? "e_img" : "e_etc"; }
  function photoStep(left, label, send, result) {
    var pic = null, url = "", inp = h("input", { type: "file", accept: "image/*", hidden: true, id: "photo-file" }), err = h("div", { "aria-live": "polite" }), main = go(label, fire, { disabled: true });
    var drop = h("div", { c: "drop" });
    function idle() { drop.replaceChildren(svg(CAM), bi("b", "photo"), h("span", { c: "sm" }, ja("photo2"), sub(L("photo2"))), btn("pick", function () { inp.click(); })); if (J.qr) add(drop, J.qr()); }
    function take(f) {
      if (!f) return; err.replaceChildren();
      shrink(f).then(function (p) { pic = p; if (url) URL.revokeObjectURL(url); url = URL.createObjectURL(p.blob); drop.replaceChildren(h("img", { src: url, alt: "入れた写真" }), btn("repick", function () { inp.click(); })); main.disabled = false; if (p.note) err.replaceChildren(bi("p", p.note, "warn")); })
        .catch(function () { err.replaceChildren(bi("p", "e_img", "warn")); });
    }
    inp.onchange = function () { take(inp.files[0]); inp.value = ""; };
    drop.ondragover = function (e) { e.preventDefault(); drop.classList.add("over"); }; drop.ondragleave = function () { drop.classList.remove("over"); };
    drop.ondrop = function (e) { e.preventDefault(); drop.classList.remove("over"); take(e.dataTransfer.files[0]); };
    function paste(e) { var f = Array.from(e.clipboardData && e.clipboardData.files || []).filter(function (x) { return /^image\//.test(x.type); })[0]; if (f) { e.preventDefault(); take(f); } }
    function page() { show(h("div", { c: "two" }, left, h("div", {}, drop, inp, err, h("p", { c: "sm" }, ja("keep"), sub(L("keep"))))), h("div", { c: "foot" }, main)); document.addEventListener("paste", paste); stops.push(function () { document.removeEventListener("paste", paste); }); }
    function fire() {
      if (!pic) return; var ctl = new AbortController(), off = false;
      show(h("div", { c: "wait", role: "status" }, h("div", { c: "dots" }, h("i"), h("i"), h("i")), h("h1", { style: "font-size:24px;margin-top:26px" }, ja("wait")), sub(L("wait")), h("div", { c: "foot", style: "justify-content:center" }, btn("stop", function () { off = true; ctl.abort(); page(); }))));
      send(pic.blob, ctl.signal).then(function (r) { if (!off) result(r, function () { pic = null; main.disabled = true; idle(); page(); }); }, function (e) { if (off) return; console.warn(e); page(); err.replaceChildren(bi("p", errKey(e), "warn")); });
    }
    idle(); page();
  }
  function bad(again) { show(h("h1", { tabindex: "-1" }, ja("no")), sub(L("no")), h("div", { c: "foot" }, go("retake", again))); }

  /* ---------- 書く ---------- */
  function sentence(text, part) { var f = (String(text).match(/[^。！？\n]+[。！？\n]?/g) || []).filter(function (s) { return s.indexOf(part) >= 0; })[0]; return (f || part).trim(); }
  function toBox(p, r) {   // 直された所を、単語か話すに回す
    if (p.kind === "kanji" || p.kind === "kana" || p.kind === "word") return { id: "f:" + p.fix, k: "word", w: p.fix, ng: p.orig, why: p.why, src: LES.id };
    return { id: "s:" + sentence(r.corrected, p.fix), k: "say", w: sentence(r.corrected, p.fix), q: sentence((r.lines || [r.transcript || ""]).join("\n"), p.orig), ng: p.orig, fix: p.fix, why: p.why, src: LES.id };
  }
  STEP.write = function () {
    var w = LES.write, left = h("div", {}, h("h1", { c: "task", tabindex: "-1" }, rt(w.prompt.ja)), sub(mt(w.prompt)),
      h("ol", { c: "conds", "aria-label": ja("conds") }, w.conds.map(function (c, i) { return h("li", {}, h("span", {}, i + 1), h("span", {}, rt(c.ja), sub(mt(c)))); }), h("li", {}, h("span", {}, "字"), h("span", {}, w.min + "〜" + w.max + ja("chars"), sub(w.min + "-" + w.max + " " + L("chars"))))),
      h("details", {}, h("summary", {}, ja("hint") + "　", h("span", { c: "sm", lang: G.get() }, L("hint"))), h("p", { style: "margin-top:0" }, LES.words.map(function (x) { return x.w; }).join("・"))));
    photoStep(left, "check", function (b, sig) { return J.ai.write(b, { level: LES.level, lang: G.get(), lesson: LES.id, prompt: pl(w.prompt.ja), conds: w.conds.map(function (c) { return pl(c.ja); }), minChars: w.min, maxChars: w.max }, sig); }, function (r, again) {
      if (r.readable === "no") return bad(again);
            F.add(r.points.map(function (p) { return toBox(p, r); }));
      result(r, again, w);
    });
  };
  function marked(text, pts, side) {   // 文の中の、直す所に印
    var out = [], rest = String(text), all = pts.map(function (p) { return side === "orig" ? p.orig : p.fix; }).filter(Boolean);
    while (rest) { var at = -1, hit = ""; all.forEach(function (t) { var n = rest.indexOf(t); if (n >= 0 && (at < 0 || n < at || (n === at && t.length > hit.length))) { at = n; hit = t; } }); if (at < 0) { out.push(rest); break; } if (at) out.push(rest.slice(0, at)); out.push(h(side === "orig" ? "del" : "ins", {}, hit)); rest = rest.slice(at + hit.length); }
    return out;
  }
  function ptRow(p, r, gone) {
    var it = toBox(p, r), word = it.k === "word";
    return h("div", { c: "pt" }, h("div", { c: "a" }, h("del", {}, p.orig), "→ " + p.fix), sub(p.why), h("div", { c: "to" }, h("span", {}, "→ " + ja(word ? "toword" : "tosay")), h("button", { type: "button", c: "tx", on: function (e) { F.drop(it.id); e.currentTarget.closest(".pt").remove(); gone && gone(p); } }, ja("aimiss") + " / ", h("span", { lang: G.get() }, L("aimiss")))));
  }
  function result(r, again, w) {
    var txt = h("div", { c: "said" }), fx = h("div", { c: "said" }), sc = h("div", { c: "score" }), pts = r.points.slice();
    function draw() {
      txt.replaceChildren.apply(txt, marked(r.lines.join("\n"), pts, "orig")); fx.replaceChildren.apply(fx, marked(r.corrected, pts, "fix"));
      sc.replaceChildren(); if (r.score != null) add(sc, [h("b", {}, r.score), h("span", {}, ja("pt"))]);
    }
    draw();
    function gone(p) {   // AI の読みまちがい：その点を外して、点を付け直す
      pts = pts.filter(function (x) { return x !== p; }); r.points = pts; r.corrected = r.corrected.replace(p.fix, p.orig); if (J.score) r.score = J.score(r, w.min); draw(); if (!pts.length) list.append(bi("p", "none", "task"));
    }
    var list = h("div", {}, pts.length ? pts.map(function (p) { return ptRow(p, r, gone); }) : bi("p", "none", "task"));
    show(r.score == null ? [h("h1", { tabindex: "-1" }, ja("partly")), sub(L("partly"))] : [h("h1", { tabindex: "-1", style: "position:absolute;opacity:0;pointer-events:none" }, r.score + ja("pt")), sc, h("p", { c: "sm" }, ja("guide"), sub(L("guide")))],
      h("div", { c: "two", style: "margin-top:28px" },
        h("div", {}, h("ol", { c: "conds", style: "margin-top:0" }, w.conds.map(function (c, i) { return h("li", {}, h("span", { c: r.conds[i] ? "y" : "n" }, r.conds[i] ? "○" : "△"), h("span", {}, rt(c.ja), sub(mt(c)))); })),
          h("div", { c: "sec" }, bi("h2", "yours"), txt), pts.length ? h("div", { c: "sec" }, bi("h2", "fixed"), fx) : null),
        h("div", {}, bi("h2", "points"), h("div", { style: "margin-top:14px" }, list),
          r.shapes.length ? h("div", { c: "sec" }, bi("h2", "shapes"), r.shapes.map(function (s) { return h("div", { c: "pt" }, h("div", { c: "a" }, s.char + (s.word ? "（" + s.word + "）" : "")), sub(s.what)); })) : null,
          r.unsure.length ? h("div", { c: "sec" }, bi("h2", "unsure"), r.unsure.map(function (u) { return h("p", { style: "margin:8px 0" }, u.seen + (u.maybe ? " → " + u.maybe + "？" : "")); })) : null,
          h("div", { c: "next" }, r.good ? [bi("b", "good"), h("p", { lang: G.get() }, r.good)] : null, r.next ? [h("div", { style: "height:16px" }), bi("b", "better"), h("p", { lang: G.get() }, r.next)] : null))),
      h("details", {}, h("summary", {}, ja("modelt") + "　", h("span", { c: "sm", lang: G.get() }, L("modelt"))), h("p", { c: "read", style: "margin-top:0" }, rt(w.model))),
      h("div", { c: "foot" }, r.score == null ? go("retake", again) : go("cont", function () { finish("writing", 1); }), r.score == null ? btn("cont", function () { finish("writing", 1); }) : btn("retake", again)));
  }

  /* ---------- 読む ---------- */
  STEP.read = function () {
    var R = LES.read[0], gl = (R.gl || []).concat(LES.words).filter(function (g) { return g.s || !/〜/.test(g.w); });
    /* 印の付いた文を、（字・ふりがな）の列にして、言葉の助けを探す */
    function text() {
      var pop = h("div", { c: "pop", hidden: true, "aria-live": "polite" });
      var ps = R.text.map(function (p) {
        var cs = [], m, re = /\{([^|{}]+)\|([^|{}]+)\}|([^{}])/g; while ((m = re.exec(p))) cs.push(m[3] != null ? { t: m[3] } : { t: m[1], r: m[2] });
        var flat = "", pos = []; cs.forEach(function (c, i) { pos.push(flat.length); flat += c.t; });
        var hit = {}, used = {}; gl.slice().sort(function (a, b) { return (b.s || b.w).length - (a.s || a.w).length; }).forEach(function (g) { var t = g.s || g.w, n = flat.indexOf(t); if (n < 0 || used[t]) return; var a = pos.indexOf(n), b = pos.indexOf(n + t.length); if (b < 0) b = n + t.length === flat.length ? cs.length : -1; if (a < 0 || b < 0) return; for (var i = a; i < b; i++) if (hit[i]) return; used[t] = 1; for (i = a; i < b; i++) hit[i] = { g: g, a: a, b: b }; });
        var out = [], i = 0; function one(c) { return c.r ? h("ruby", {}, c.t, h("rt", {}, c.r)) : c.t; }
        while (i < cs.length) { if (hit[i]) { out.push(gloss(hit[i].g, cs.slice(i, hit[i].b).map(one))); i = hit[i].b; } else out.push(one(cs[i++])); }
        return h("p", {}, out);
      });
      function gloss(g, f) { var b = h("span", { c: "gl", role: "button", tabindex: "0", "aria-expanded": "false", on: function () { ps.forEach(function (p) { p.querySelectorAll("[aria-expanded=true]").forEach(function (x) { x.setAttribute("aria-expanded", "false"); }); }); b.setAttribute("aria-expanded", "true"); pop.hidden = false; pop.replaceChildren(h("span", {}, g.w + "（" + g.r + "）"), sub(mt(g.m))); } }, f); b.onkeydown = function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); b.click(); } }; return b; }
      return h("div", {}, h("h1", { c: "a-q" }, rt(R.title.ja)), sub(mt(R.title)), h("p", { c: "sm" }, ja("tap"), sub(L("tap"))), h("div", { c: "read" }, ps), pop);
    }
    show(text(), h("div", { c: "foot" }, go("toq", function () { q(0, 0); })));
    function q(i, ok) {
      if (i >= R.q.length) return finish("words", ok);
      var x = R.q[i], t = text();
      ask({ i: i, n: R.q.length, head: [(i + 1) + " / " + R.q.length, ""], q: rt(x.q), side: t, opts: x.choices.map(function (c, n) { return { t: rt(c), ok: n === x.a }; }), why: mt(x.why), done: function (y) { if (y) ok++; }, next: function () { q(i + 1, ok); } });
    }
  };

  /* ---------- 復習の箱：単語（まちがえた字・言葉） ---------- */
  function boxWords(end) { full(F.due("word").slice(0, 12)).then(function (Q) { boxWords2(Q, end); }); }
  function boxWords2(Q, end) {
    var i = 0, pool = LES.words;
    if (!Q.length) return show(h("h1", { tabindex: "-1" }, ja("empty")), sub(L("empty")), h("div", { c: "foot" }, go("cont", end)));
    (function one() {
      if (i >= Q.length) return end();
      var x = Q[i], o, base = { i: i, n: Q.length, done: function (y) { F.grade(x.id, y); }, next: function () { i++; one(); } };
      if (x.ng && x.ng !== x.w) o = { head: [ja("right"), L("right")], q: x.r ? x.r : "", two: 1, opts: [{ t: x.w, ok: 1 }, { t: x.ng }], why: x.why || (x.r ? x.r + "　" : "") + mt(x.m) };
      else o = { big: x.w, head: [ja("which"), L("which")], two: 1, opts: [{ t: mt(x.m), l: G.get(), ok: 1 }].concat(mix(pool.filter(function (y) { return y.w !== x.w; })).slice(0, 3).map(function (y) { return { t: mt(y.m), l: G.get() }; })), why: (x.r || "") + "　" + mt(x.m) };
      ask(Object.assign(base, o));
    })();
  }
  /* 直した文を、見ないで言う */
  function boxSay(end) {
    var Q = F.due("say").slice(0, 10), i = 0;
    if (!Q.length) return show(h("h1", { tabindex: "-1" }, ja("empty")), sub(L("empty")), h("div", { c: "foot" }, go("cont", end)));
    (function one() {
      if (i >= Q.length) return end();
      var x = Q[i], ans = h("div", { hidden: true }, h("div", { c: "line s" }, h("span", { c: "w" }, "○"), h("div", {}, h("div", { c: "t" }, marked(x.w, [x], "fix")), sub(x.why), ear(x.w)))), foot = h("div", { c: "foot" });
      function g(ok) { F.grade(x.id, ok); i++; one(); }
      add(foot, go("ans", function () { ans.hidden = false; speak(x.w); foot.replaceChildren(go("could", function () { g(true); }), btn("notyet", function () { g(false); })); }));
      show(prog(i, Q.length), hd("fixsay"), h("div", { style: "margin-top:30px" }, h("div", { c: "line" }, h("span", { c: "w" }, "△"), h("div", { c: "t" }, marked(x.q, [x], "orig"))), ans), foot);
    })();
  }
  /* 自分で話す：声 → 文字 → 添削 */
  STEP.speak = function () {
    var k = LES.speak, sec = 0, tm = null, rec = null, clock = h("div", { c: "clock" }, "0:00"), box = h("textarea", { id: "said", "aria-label": ja("typed") }), err = h("div", { "aria-live": "polite" }), foot = h("div", { c: "foot" });
    var task = { level: LES.level, lang: G.get(), lesson: LES.id, prompt: pl(k.prompt.ja), grammar: k.grammar };
    function tick() { sec++; clock.textContent = Math.floor(sec / 60) + ":" + String(sec % 60).padStart(2, "0"); if (sec >= k.sec * 2) end(); }
    function begin() {
      err.replaceChildren(); sec = 0; clock.textContent = "0:00";
      J.record({ onText: function (t) { box.value = t; }, onFail: function () { clearInterval(tm); rec = null; type.open = true; err.replaceChildren(bi("p", "typed", "warn")); foot.replaceChildren(go("rec", begin)); } }).then(function (r) { rec = r; tm = setInterval(tick, 1000); foot.replaceChildren(go("recstop", end)); }, function () { type.open = true; err.replaceChildren(bi("p", "typed", "warn")); });
    }
    function end() { clearInterval(tm); var r = rec; rec = null; if (!r) return; r.stop().then(send, function () { type.open = true; err.replaceChildren(bi("p", "typed", "warn")); foot.replaceChildren(go("rec", begin)); }); }
    function send(a) {
      if (a && a.text != null && !a.text.trim() && !a.audio) { type.open = true; err.replaceChildren(bi("p", "typed", "warn")); foot.replaceChildren(go("rec", begin)); return; }
      var ctl = new AbortController(), off = false;
      show(h("div", { c: "wait", role: "status" }, h("div", { c: "dots" }, h("i"), h("i"), h("i")), h("div", { c: "foot", style: "justify-content:center" }, btn("stop", function () { off = true; ctl.abort(); STEP.speak(); }))));
      J.ai.say(Object.assign({ sec: sec }, a), task, ctl.signal).then(function (r) { if (!off) res(r); }, function (e) { if (off) return; console.warn(e); page(); err.replaceChildren(bi("p", errKey(e), "warn")); box.value = (a && a.text) || ""; });
    }
    function res(r) {
      r.lines = [r.transcript]; r.points = (r.points || []).filter(function (p) { return p.orig && p.fix && p.orig !== p.fix; });
      F.add(r.points.map(function (p) { p.kind = "grammar"; return toBox(p, r); }));
      show(h("h1", { tabindex: "-1" }, ja(r.points.length ? "points" : "none")), sub(L(r.points.length ? "points" : "none")), h("div", { c: "two", style: "margin-top:24px" }, h("div", {}, h("div", { c: "said" }, marked(r.transcript, r.points, "orig")), r.points.length ? h("div", { c: "sec" }, bi("h2", "fixed"), h("div", { c: "said" }, marked(r.corrected, r.points, "fix")), ear(r.corrected)) : null), h("div", {}, r.points.map(function (p) { return ptRow(p, r); }), r.next ? h("div", { c: "next" }, bi("b", "better"), h("p", { lang: G.get() }, r.next)) : null)), h("div", { c: "foot" }, go("cont", function () { finish("speak", 1); }), btn("notyet", STEP.speak)));
    }
    var type = h("details", {}, h("summary", {}, ja("typed")), sub(L("typed")), box, h("div", { c: "foot", style: "margin-top:12px" }, btn("check", function () { if (box.value.trim()) send({ text: box.value.trim() }); })));
    function page() { foot.replaceChildren(go("rec", begin)); show(h("h1", { c: "task", tabindex: "-1" }, rt(k.prompt.ja)), sub(mt(k.prompt)), h("p", { style: "margin:18px 0 26px" }, h("b", {}, ja("usegram") + "："), k.grammar), clock, err, foot, type); stops.push(function () { clearInterval(tm); if (rec) { rec.cancel && rec.cancel(); rec = null; } }); }
    page();
  };

  /* ---------- はじめる ---------- */
  var lg = document.getElementById("lang");
  function langs() { lg.querySelectorAll("button").forEach(function (b) { b.setAttribute("aria-pressed", String(b.value === G.get())); }); }
  lg.onclick = function (e) { var b = e.target.closest("button"); if (!b || b.value === G.get()) return; G.set(b.value); langs(); view && view(); };
  langs(); J.seed && J.seed(F);
  T.ready().then(function () {
    var s = location.search.slice(1); if (J.keep && J.keep()) s = J.keep();
    if (!s) { var n = T.next(); if (!n) return plan(); s = n.href; }
    return open(s);
  }).catch(function (e) { console.error(e); app.textContent = "読みこめませんでした。もう一度開いてください。"; });
})();
