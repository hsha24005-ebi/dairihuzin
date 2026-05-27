// ==========================================
// 1. おみくじテキストプール（データベース）
// ==========================================
const OMIKUJI_DATA = {
    // 通常時のプール
    normal: [
        { unsei: "大吉", text: "通学路の信号がすべて青になる。ただし、あなたが全速力で走った場合のみ。" },
        { unsei: "吉", text: "自販機でお釣りを取り忘れた人の10円玉が見つかる。しかし、手が油でギトギトになる。" },
        { unsei: "中吉", text: "購買の唐揚げ棒がいつもより1個多く入っている。ただし、衣が9割。" },
        { unsei: "小吉", text: "学校のプリントがぴったり綺麗に半分に折れる。それ以外の良いことは特にない。" },
        { unsei: "末吉", text: "なくしたと思っていたシャーペンの芯が筆箱の底から見つかる。1cmの長さで。" },
        { unsei: "凶", text: "教科書を忘れて隣の人に見せてもらおうとした瞬間、隣の人も忘れていたことが発覚する。" },
        { unsei: "大凶", text: "消しゴムが、机の裏の4次元ポケットに吸い込まれて二度と戻らない。" }
    ],
    // 定期テスト期間用のプール (すべて「絶望」や「白紙」)
    testPeriod: [
        { unsei: "絶望", text: "勉強したはずの単語が、解答用紙に向かった瞬間すべてゲシュタルト崩壊する。" },
        { unsei: "白紙", text: "名前を書き忘れたことに、テスト回収の3秒後に気づく呪いにかかる。" },
        { unsei: "絶望", text: "隣の席の鉛筆の音が「トントントン（全部の選択肢が④）」に聞こえて発狂する。" },
        { unsei: "白紙", text: "裏面にも問題があることに、終了1分前に気づく。" }
    ],
    // バレンタイン用のプール (リア充を煽る・呪う)
    valentine: [
        { unsei: "大凶", text: "下駄箱に入っていたのは、異性からの手紙ではなく、ただのベルマーク1点分。" },
        { unsei: "凶", text: "チョコを貰える幻覚が強すぎて、すれ違う人全員がチョコを差し出しているように見える。" },
        { unsei: "大吉", text: "リア充たちが爆発する様子を、特等席（自宅の布団の中）から高みの見物ができる。" },
        { unsei: "末吉", text: "お母さんから高級なチョコを貰えるが、しっかり仕送りから引かれている。" }
    ]
};

// ==========================================
// 2. 状態管理（現在の結果・期間限定イベント判定）
// ==========================================
let currentResult = null;
let shakeCount = 0;
let lastShakeTime = 0;

// 現在のシーズンイベントを判定する関数
function getTargetPoolName() {
    const now = new Date();
    const month = now.getMonth() + 1; // 1-12
    const date = now.getDate();

    // 例：2月10日〜2月15日はバレンタインイベント
    if (month === 2 && date >= 10 && date <= 15) {
        return 'valentine';
    }
    // 例：5月20日〜5月30日は定期テスト期間（仕様書のシミュレーション用）
    if (month === 5 && date >= 20 && date <= 30) {
        return 'testPeriod';
    }
    return 'normal';
}

// ==========================================
// 3. おみくじ抽選ロジック (確率変動対応)
// ==========================================
function drawOmikuji() {
    const poolName = getTargetPoolName();
    let pool = [...OMIKUJI_DATA[poolName]];

    // 期間限定イベント時は「大吉が出にくく大凶が出やすくなる」ロジックを発動
    if (poolName !== 'normal') {
        // 通常の重み付けを無視して、理不尽に満ちたイベント専用抽選
        // (既にプール自体が絶望やバレンタイン特化ですが、さらに偏らせる例)
        const rand = Math.random();
        if (rand < 0.05) {
            // 大吉は5%の確率に絞る
            const daikichiIdx = pool.findIndex(item => item.unsei === "大吉");
            if (daikichiIdx !== -1) return pool[daikichiIdx];
        }
        // それ以外は高確率で「大凶」や「絶望」などを優先抽出
        const badPool = pool.filter(item => ["凶", "大凶", "絶望", "白紙"].includes(item.unsei));
        if (badPool.length > 0) {
            return badPool[Math.floor(Math.random() * badPool.length)];
        }
    }

    // 通常時のランダム抽選
    const randomIndex = Math.floor(Math.random() * pool.length);
    return pool[randomIndex];
}

// ==========================================
// 4. UI 画面遷移・演出制御
// ==========================================
const screens = {
    home: document.getElementById('screen-home'),
    result: document.getElementById('screen-result'),
    history: document.getElementById('screen-history')
};

function changeScreen(screenKey) {
    Object.keys(screens).forEach(key => {
        screens[key].classList.remove('active');
    });
    screens[screenKey].classList.add('active');
    
    // ホーム画面に戻ったらBGMを再生（ユーザーアクション後のみブラウザが許可）
    if (screenKey === 'home') {
        document.getElementById('bgm').play().catch(()=>{});
    }
}

// おみくじを引く一連の演出
function triggerOmikujiSequence() {
    changeScreen('result');
    const animeLayer = document.getElementById('animation-layer');
    const resultContent = document.getElementById('result-content');
    
    animeLayer.classList.remove('hidden');
    resultContent.classList.add('hidden');
    
    // 効果音再生
    document.getElementById('se-shake').play().catch(()=>{});

    // 2秒間の演出後に結果を表示
    setTimeout(() => {
        animeLayer.classList.add('hidden');
        resultContent.classList.remove('hidden');
        document.getElementById('se-result').play().catch(()=>{});

        // データ確定と表示
        currentResult = drawOmikuji();
        document.getElementById('display-unsei').innerText = currentResult.unsei;
        document.getElementById('display-text').innerText = currentResult.text;
    }, 2000);
}

// ==========================================
// 5. 御朱印帳（LocalStorage）ロジック
// ==========================================
function getHistory() {
    return JSON.parse(localStorage.getItem('shrine_history')) || [];
}

function saveHistory(result) {
    let history = getHistory();
    
    // 最大5回制限のチェック
    if (history.length >= 5) {
        const confirmOverwrite = confirm(
            "これ以上は神仏のバグを引き起こすため保存できません。\n古い呪いを上書きしますか？"
        );
        if (confirmOverwrite) {
            history.shift(); // 一番古い（先頭の）データを削除
        } else {
            return false; // 保存キャンセル
        }
    }

    // 日時付きで新しい結果を保存
    const now = new Date();
    const dateStr = `${now.getMonth()+1}/${now.getDate()} ${now.getHours()}:${String(now.getMinutes()).padStart(2,'0')}`;
    history.push({ ...result, date: dateStr });
    
    localStorage.setItem('shrine_history', JSON.stringify(history));
    alert("御朱印帳に理不尽が刻まれました。");
    return true;
}

function renderHistory() {
    const historyList = document.getElementById('history-list');
    const history = getHistory();
    historyList.innerHTML = '';

    if (history.length === 0) {
        historyList.innerHTML = '<p style="color:#888; padding:20px;">まだ呪いの履歴（御朱印）はありません。</p>';
        return;
    }

    history.forEach((item, index) => {
        const div = document.createElement('div');
        div.className = 'history-item';
        div.innerHTML = `
            <button class="btn-delete-item" onclick="deleteHistoryItem(${index})">×</button>
            <div class="history-unsei">${item.unsei}</div>
            <div class="history-text">${item.text}</div>
            <div class="history-date">${item.date}</div>
        `;
        historyList.appendChild(div);
    });
}

// 手動削除用関数（グローバルに公開）
window.deleteHistoryItem = function(index) {
    let history = getHistory();
    history.splice(index, 1);
    localStorage.setItem('shrine_history', JSON.stringify(history));
    renderHistory();
};

// ==========================================
// 6. シェイク検知（Web API DeviceMotion）
// ==========================================
function initShakeSensor() {
    if (typeof DeviceMotionEvent !== 'undefined' && typeof DeviceMotionEvent.requestPermission === 'function') {
        // iOS 13+ のためのパーミッション要求導線が必要な場合用（通常はクリック等に紐付ける）
        // 今回は簡易的にホーム画面タッチ等でトリガー可能に設計することをお勧めします
    }

    window.addEventListener('devicemotion', (event) => {
        const acceleration = event.accelerationIncludingGravity;
        if (!acceleration) return;

        const curTime = new Date().getTime();
        if ((curTime - lastShakeTime) > 100) {
            const diffTime = curTime - lastShakeTime;
            lastShakeTime = curTime;

            const speed = Math.abs(acceleration.x + acceleration.y + acceleration.z - 9.8) / diffTime * 10000;

            if (speed > 800) { // シェイク閾値
                shakeCount++;
                if (shakeCount >= 3) { // 3回以上の連続検知で実行
                    shakeCount = 0;
                    // ホーム画面にいる時だけおみくじを起動
                    if (screens.home.classList.contains('active')) {
                        triggerOmikujiSequence();
                    }
                }
            }
        }
    });
}

// ==========================================
// 7. イベントリスナー登録
// ==========================================
document.getElementById('btn-draw').addEventListener('click', triggerOmikujiSequence);
document.getElementById('btn-retry').addEventListener('click', triggerOmikujiSequence);

document.getElementById('btn-go-history').addEventListener('click', () => {
    renderHistory();
    changeScreen('history');
});

document.getElementById('btn-back-home').addEventListener('click', () => changeScreen('home'));
document.getElementById('btn-history-back').addEventListener('click', () => changeScreen('home'));

// LINEで送りつけて呪うボタン
document.getElementById('btn-curse').addEventListener('click', () => {
    if (!currentResult) return;
    
    // LINE Share API (LINEのurl共有スキーム) を使用
    const shareText = `【日本大理不神宮でおみくじを引いた結果、お前を呪う】\n運勢：${currentResult.unsei}\n内容：${currentResult.text}\n#日本大理不神宮`;
    const lineUrl = `https://social-plugins.line.me/lineit/share?url=${encodeURIComponent(window.location.href)}&text=${encodeURIComponent(shareText)}`;
    
    window.open(lineUrl, '_blank');
});

// 保存ボタン
document.getElementById('btn-save').addEventListener('click', () => {
    if (currentResult) {
        saveHistory(currentResult);
    }
});

// 初期化
window.addEventListener('DOMContentLoaded', () => {
    changeScreen('home');
    initShakeSensor();
});