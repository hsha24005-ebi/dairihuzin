document.addEventListener("DOMContentLoaded", () => {
    // --- 1. データ定義（おみくじテキストプール） ---
    
    // 通常時のおみくじデータ
    const normalOmikuji = [
        { unsei: "大吉", text: "通学路の信号がすべて青になる。ただし、あなたが全速力で走った場合のみ。" },
        { unsei: "大吉", text: "購買の最後の一つの焼きそばパンが手に入る。ただし、割り箸はついてこない。" },
        { unsei: "吉", text: "宿題を忘れたが、先生も持ってくるのを忘れたためセーフとなる。" },
        { unsei: "中吉", text: "自販機でジュースを買ったらお釣りが全部ギザ十で返ってくる。使い道には困る。" },
        { unsei: "小吉", text: "席替えで一番後ろの窓際の席になる。しかし、西日が強すぎて常に眩しい。" },
        { unsei: "凶", text: "ワイヤレスイヤホンが片方だけ排水溝に落ちる。しかも、ベースの音がよく聞こえる方。" },
        { unsei: "凶", text: "学校の廊下で豪快に滑って転ぶ。クラスの全員が見ていたが、全員が親切に見守って誰も笑ってくれない生き地獄。" },
        { unsei: "大凶", text: "消しゴムが、机の裏の4次元ポケットに吸い込まれて二度と戻らない。" },
        { unsei: "大凶", text: "スマホの画面にヒビが入る。ちょうど推しの顔の鼻の穴のあたりに綺麗に一本通る。" }
    ];

    // 期間限定：テスト期間用データ（5月〜6月、11〜12月などの定期テストを想定したサンプル）
    const testSeasonOmikuji = [
        { unsei: "大吉？", text: "テスト勉強を全くせず挑んだが、マークシートが奇跡の全問的中！…という夢を見る。現実の点数は2点。" },
        { unsei: "凶（学問：絶望）", text: "テスト開始直後、覚えたはずの数式がすべて脳内からデリートされる。代わりにアサリの味噌汁の作り方が鮮明に浮かぶ。" },
        { unsei: "大凶（学問：白紙）", text: "裏面にも問題があることに、終了5秒前に気づく。綺麗で真っ白な裏面があなたを嘲笑う。" },
        { unsei: "吉", text: "ヤマを張ったところがピンポイントで出題される！しかし、漢字の書き取りで送り仮名を間違えて結局バツ。" }
    ];

    let currentResult = null; // 現在引いた結果を保持

    // --- 2. DOM要素の取得 ---
    const homeView = document.getElementById("home-view");
    const resultView = document.getElementById("result-view");
    const historyView = document.getElementById("history-view");

    const omikujiBox = document.getElementById("omikuji-box");
    const drawBtn = document.getElementById("draw-btn");
    const toHistoryBtn = document.getElementById("to-history-btn");

    const resultUnsei = document.getElementById("result-unsei");
    const resultText = document.getElementById("result-text");
    const lineShareBtn = document.getElementById("line-share-btn");
    const saveBtn = document.getElementById("save-btn");
    const retryBtn = document.getElementById("retry-btn");
    const backHomeBtn = document.getElementById("back-home-btn");

    const historyList = document.getElementById("history-list");
    const historyBackBtn = document.getElementById("history-back-btn");

    // --- 3. イベント切り替えロジック（非機能仕様） ---
    function getOmikujiPool() {
        const now = new Date();
        const month = now.getMonth() + 1; // 1~12

        // サンプルとして、5月と11月を「テスト期間イベント」とする
        if (month === 5 || month === 11) {
            return testSeasonOmikuji;
        }
        return normalOmikuji;
    }

    // --- 4. メイン機能（おみくじを引く） ---
    function drawOmikuji() {
        if (omikujiBox.classList.contains("shake")) return;

        // 箱を揺らす演出（0.8秒）
        omikujiBox.classList.add("shake");
        drawBtn.disabled = true;

        setTimeout(() => {
            omikujiBox.classList.remove("shake");
            drawBtn.disabled = false;

            // 抽選
            const pool = getOmikujiPool();
            const randomIndex = Math.floor(Math.random() * pool.length);
            currentResult = {
                ...pool[randomIndex],
                id: Date.now() // ユニークIDを付与
            };

            // 結果画面に反映
            resultUnsei.textContent = currentResult.unsei;
            resultText.textContent = currentResult.text;

            // 画面切り替え
            switchView(resultView);
        }, 800);
    }

    // 画面切り替えユーティリティ
    function switchView(targetView) {
        [homeView, resultView, historyView].forEach(view => view.classList.remove("active"));
        targetView.classList.add("active");
    }

    // --- 5. 御朱印帳（履歴保存：最大5回制限） ---
    function getHistory() {
        const history = localStorage.getItem("rifujin_history");
        return history ? JSON.parse(history) : [];
    }

    function saveToHistory() {
        if (!currentResult) return;

        let history = getHistory();

        // 既に同じID（同じ結果）が保存されていたら重複させない
        if (history.some(item => item.id === currentResult.id)) {
            alert("このお告げ（呪い）は既に御朱印帳に記録されておるぞ。");
            return;
        }

        // 5回制限チェック
        if (history.length >= 5) {
            const confirmOverwrite = confirm(
                "御朱印帳のキャパシティ（最大5回）を超えておる！\nこれ以上は神仏のバグを引き起こすため保存できぬ。\n一番古いお告げを上書きして消し去ってもよいか？"
            );
            if (confirmOverwrite) {
                history.shift(); // 一番古いものを削除
            } else {
                return; // キャンセル
            }
        }

        history.push(currentResult);
        localStorage.setItem("rifujin_history", JSON.stringify(history));
        alert("御朱印帳にしっかりと理不尽が刻まれたぞ。");
    }

    function renderHistory() {
        historyList.innerHTML = "";
        const history = getHistory();

        if (history.length === 0) {
            historyList.innerHTML = `<p style="color:#888; padding:20px;">まだ何も記録されておらぬ。理不尽が足りぬな。</p>`;
            return;
        }

        // 新しい順に表示
        history.slice().reverse().forEach(item => {
            const div = document.createElement("div");
            div.className = "history-item";
            div.innerHTML = `
                <div class="history-unsei">${item.unsei}</div>
                <div class="history-text">${item.text}</div>
                <button class="delete-item-btn" data-id="${item.id}">×</button>
            `;
            historyList.appendChild(div);
        });

        // 削除ボタンのイベント紐付け
        document.querySelectorAll(".delete-item-btn").forEach(btn => {
            btn.addEventListener("click", (e) => {
                const idToDelete = parseInt(e.target.getAttribute("data-id"));
                deleteHistoryItem(idToDelete);
            });
        });
    }

    function deleteHistoryItem(id) {
        let history = getHistory();
        history = history.filter(item => item.id !== id);
        localStorage.setItem("rifujin_history", JSON.stringify(history));
        renderHistory();
    }

    // --- 6. LINEで送りつけて呪う（シェア機能） ---
    function shareOnLine() {
        if (!currentResult) return;
        
        // 送信テキストを作成
        const shareText = `【日本大理不神宮より呪いのお告げ】\n\nあなたの友達が引き当てた運勢は…\n👉 ［${currentResult.unsei}］です！\n\n《お告げの内容》\n${currentResult.text}\n\n▼あなたも大理不神宮で呪われる？\n${window.location.href}`;
        
        // LINE共有URLの生成
        const lineUrl = `https://social-plugins.line.me/lineit/share?url=${encodeURIComponent(window.location.href)}&text=${encodeURIComponent(shareText)}`;
        
        // 別タブでLINE共有を開く
        window.open(lineUrl, '_blank');
    }

    // --- 7. スマホのシェイク（振る）検知機能 ---
    // ※注意: 近年のブラウザ（特にiOS）では、セキュリティ上、ユーザーの明示的な許可が必要です。
    // 今回は簡易的な実装として、APIが利用可能かつ許可されていれば検知する形にしています。
    let lastX = null, lastY = null, lastZ = null;
    const SHAKE_THRESHOLD = 15; // 振る勢いの閾値

    function initShake() {
        if (typeof DeviceMotionEvent !== 'undefined' && typeof DeviceMotionEvent.requestPermission === 'function') {
            // iOS 13+ の場合はユーザー許可が必要（今回はおみくじを引くボタンの初発タップ時などに連動させると実用性が増します）
        } else {
            window.addEventListener('devicemotion', (event) => {
                const acceleration = event.accelerationIncludingGravity;
                if (!acceleration) return;

                let x = acceleration.x;
                let y = acceleration.y;
                let z = acceleration.z;

                if (lastX !== null) {
                    let deltaX = Math.abs(lastX - x);
                    let deltaY = Math.abs(lastY - y);
                    let deltaZ = Math.abs(lastZ - z);

                    if ((deltaX > SHAKE_THRESHOLD && deltaY > SHAKE_THRESHOLD) || 
                        (deltaX > SHAKE_THRESHOLD && deltaZ > SHAKE_THRESHOLD) || 
                        (deltaY > SHAKE_THRESHOLD && deltaZ > SHAKE_THRESHOLD)) {
                        
                        // ホーム画面にいる時だけシェイクで引ける
                        if (homeView.classList.contains("active")) {
                            drawOmikuji();
                        }
                    }
                }

                lastX = x;
                lastY = y;
                lastZ = z;
            });
        }
    }

    // --- 8. イベントリスナー登録 ---
    drawBtn.addEventListener("click", drawOmikuji);
    retryBtn.addEventListener("click", drawOmikuji);
    
    backHomeBtn.addEventListener("click", () => switchView(homeView));
    historyBackBtn.addEventListener("click", () => switchView(homeView));

    toHistoryBtn.addEventListener("click", () => {
        renderHistory();
        switchView(historyView);
    });

    saveBtn.addEventListener("click", saveToHistory);
    lineShareBtn.addEventListener("click", shareOnLine);

    // 初期化
    initShake();
});