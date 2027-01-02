

const SUPABASE_URL = "https://dqwyvepccnopjyeifwle.supabase.co";
const SUPABASE_KEY = "sb_publishable_Co-UR_XzLB3jtgAPOnUZ3A_GM0YVaLh";

const supabaseClient = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_KEY
);

let currentUser = null;
let selectedGameId = null;
let joinedGameId = null;
let myNickname = "";
let currentGameTitle = "";
let currentTeamName = "";
let currentTeamCode = "";
let currentTeamId = null;
let gameCheckTimer = null;
let gameMap = null;
let claimTimerInterval = null;

const TEAM_COLORS = {
  red: "#dc2626",
  blue: "#2563eb",
  green: "#16a34a",
  yellow: "#eab308"
};

const TEAM_LABELS = {
  red: "赤チーム",
  blue: "青チーム",
  green: "緑チーム",
  yellow: "黄チーム"
};

const app = document.createElement("main");
app.id = "game-app";
document.body.appendChild(app);

const style = document.createElement("style");
style.textContent = `
  #game-app {
    max-width: 600px;
    margin: 20px auto 100px;
    padding: 16px;
    font-family: sans-serif;
    color: #222;
  }

  #game-app input,
  #game-app button {
    box-sizing: border-box;
    width: 100%;
    padding: 12px;
    margin: 6px 0;
    font-size: 16px;
  }

  #game-app button {
    border: 0;
    border-radius: 8px;
    background: #2563eb;
    color: white;
    cursor: pointer;
  }

  #game-app button:disabled {
    background: #999;
    cursor: not-allowed;
  }

  #game-app .game-card {
    border: 1px solid #ddd;
    border-radius: 10px;
    padding: 12px;
    margin: 10px 0;
  }

  #game-app .secondary {
    background: #555;
  }

  #game-app .status {
    padding: 10px;
    background: #f1f5f9;
    border-radius: 8px;
    margin: 10px 0;
  }

  #game-app .top-info {
    background: #eff6ff;
    border: 1px solid #bfdbfe;
    border-radius: 12px;
    padding: 14px;
    margin: 12px 0 20px;
  }

  #game-app .top-info p {
    margin: 6px 0;
  }

  #game-app .top-team {
    font-size: 20px;
    font-weight: bold;
  }

  #game-screen {
    display: none;
    padding-bottom: 80px;
  }

  #game-screen .game-heading {
    padding: 15px;
    background: #eff6ff;
    border-radius: 10px;
    margin-bottom: 15px;
  }

  #game-screen .tab-content {
    min-height: 250px;
    padding: 15px;
    border: 1px solid #ddd;
    border-radius: 10px;
  }

  #game-screen .bottom-nav {
    position: fixed;
    bottom: 0;
    left: 0;
    width: 100%;
    display: flex;
    background: white;
    border-top: 1px solid #ddd;
    z-index: 1000;
  }

  #game-screen .bottom-nav button {
    flex: 1;
    width: auto;
    margin: 0;
    padding: 13px 2px;
    border-radius: 0;
    background: white;
    color: #333;
    font-size: 12px;
  }

  #game-screen .bottom-nav button.active {
    background: #2563eb;
    color: white;
  }

  #game-screen .team-score-card {
    border: 1px solid #ddd;
    border-left: 7px solid;
    border-radius: 12px;
    padding: 15px;
    margin: 12px 0;
    background: white;
  }

  #game-screen .team-score-number {
    font-size: 30px;
    font-weight: bold;
    margin: 8px 0 0;
  }

  #game-screen .member-card {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 14px;
    margin-bottom: 10px;
    background: white;
    border: 1px solid #e5e7eb;
    border-left: 5px solid;
    border-radius: 10px;
  }

  #game-screen .claim-card {
    border: 1px solid #ddd;
    border-radius: 12px;
    padding: 14px;
    margin: 12px 0;
    background: #fff;
  }

  #game-screen .claim-card h3 {
    margin-top: 0;
  }

  #game-screen .claim-card input[type="file"] {
    font-size: 14px;
  }

  #game-screen .claim-timer {
    font-size: 22px;
    font-weight: bold;
    color: #dc2626;
  }

  #game-screen .claim-photo {
    width: 100%;
    max-height: 300px;
    object-fit: contain;
    margin: 8px 0;
    border-radius: 8px;
  }

  #game-screen .claim-point-button {
    background: #0f766e;
    text-align: left;
  }

  #game-screen .claim-panel {
    border: 2px solid #0f766e;
    border-radius: 12px;
    padding: 14px;
    margin-top: 15px;
    background: #f0fdfa;
  }

  #game-screen .claim-vote-status {
    padding: 8px;
    margin: 5px 0;
    border-radius: 6px;
    background: #f1f5f9;
  }
  #game-screen .card-effect-banner {
    border: 2px solid #dc2626;
    background: #fef2f2;
    border-radius: 12px;
    padding: 14px;
    margin-bottom: 18px;
  }

  #game-screen .card-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 12px;
    margin-top: 12px;
  }

  #game-screen .game-card-tile {
    position: relative;
    border-radius: 14px;
    padding: 14px;
    min-height: 145px;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    color: white;
    box-shadow: 0 4px 10px rgba(0, 0, 0, 0.12);
    overflow: hidden;
    transition: transform 0.12s ease;
  }

  #game-screen .game-card-tile.unused {
    cursor: pointer;
    /* 位置開示カードの模様（グラデーション＋方眼・レーダー風パターン） */
    background-color: #0284c7;
    background-image:
      radial-gradient(circle at 85% 15%, rgba(255,255,255,0.22) 0, rgba(255,255,255,0.22) 26px, transparent 27px),
      repeating-linear-gradient(45deg, rgba(255,255,255,0.08) 0, rgba(255,255,255,0.08) 6px, transparent 6px, transparent 14px),
      linear-gradient(135deg, #0369a1 0%, #0ea5e9 100%);
  }

  #game-screen .game-card-tile.unused:active {
    transform: scale(0.97);
  }

  #game-screen .game-card-tile.active {
    background: linear-gradient(135deg, #b45309 0%, #f59e0b 100%);
    border: 2px solid #78350f;
  }

  #game-screen .game-card-tile.used {
    background: #e5e7eb;
    color: #374151;
    border: 1px solid #cbd5e1;
    box-shadow: none;
  }

  #game-screen .game-card-tile .card-badge {
    display: inline-block;
    font-size: 11px;
    font-weight: bold;
    padding: 2px 8px;
    border-radius: 999px;
    background: rgba(0, 0, 0, 0.25);
    width: fit-content;
  }

  #game-screen .game-card-tile.used .card-badge {
    background: #9ca3af;
    color: white;
  }

  #game-screen .game-card-tile .card-title {
    font-size: 16px;
    font-weight: bold;
    margin: 8px 0 4px;
  }

  #game-screen .game-card-tile .card-meta {
    font-size: 11px;
    line-height: 1.45;
    opacity: 0.95;
  }

  #game-screen .card-modal-panel {
    border: 2px solid #0284c7;
    background: #f0f9ff;
    border-radius: 12px;
    padding: 14px;
    margin: 14px 0;
  }
`;
document.head.appendChild(style);

app.innerHTML = `
  <h2>東京23区陣取り合戦</h2>

  <div id="top-info" class="top-info">
    <p>参加ゲーム：未参加</p>
    <p class="top-team">あなたのチーム：未参加</p>
    <p>ニックネーム：未参加</p>
  </div>

  <p id="login-status">ログイン中...</p>

  <section id="create-section">
    <h3>ゲームを作成</h3>
    <input id="game-title" placeholder="ゲーム名">
    <input id="game-date" type="date">
    <button id="create-game">ゲームを作成する</button>
  </section>

  <hr>

  <section id="list-section">
    <h3>参加者募集中のゲーム</h3>
    <button id="refresh-games" class="secondary">一覧を更新</button>
    <div id="game-list">読み込み中...</div>
  </section>

  <hr>

  <section id="join-section">
  <h3>参加する</h3>
  <p id="selected-game">ゲームを選択してください。</p>

  <input
    id="nickname"
    maxlength="20"
    placeholder="ニックネーム"
  >

  <p>参加するチームを選択してください。</p>

  <div id="team-select" style="
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 10px;
    margin: 12px 0;
  ">
    <label style="
      padding: 14px;
      border: 2px solid #dc2626;
      border-radius: 10px;
      color: #dc2626;
      text-align: center;
      cursor: pointer;
    ">
      <input type="radio" name="join-team" value="red">
      赤チーム
    </label>

    <label style="
      padding: 14px;
      border: 2px solid #2563eb;
      border-radius: 10px;
      color: #2563eb;
      text-align: center;
      cursor: pointer;
    ">
      <input type="radio" name="join-team" value="blue">
      青チーム
    </label>

    <label style="
      padding: 14px;
      border: 2px solid #16a34a;
      border-radius: 10px;
      color: #16a34a;
      text-align: center;
      cursor: pointer;
    ">
      <input type="radio" name="join-team" value="green">
      緑チーム
    </label>

    <label style="
      padding: 14px;
      border: 2px solid #eab308;
      border-radius: 10px;
      color: #a16207;
      text-align: center;
      cursor: pointer;
    ">
      <input type="radio" name="join-team" value="yellow">
      黄チーム
    </label>
  </div>

  <button id="join-game">このゲームに参加する</button>
</section>

<hr>

  <section id="start-section">
    <h3>ゲーム開始</h3>
    <div id="my-status" class="status">
      まだゲームに参加していません。
    </div>

    <div id="team-settings" style="display:none;">
      <h3>チーム設定</h3>
      <p>チーム名を変更できます（1〜20文字）。</p>
      <input id="team-name" maxlength="20" placeholder="新しいチーム名">
      <button id="rename-team" class="secondary">
        チーム名を変更する
      </button>
    </div>

    <button id="start-game">START</button>
  </section>

  <p id="message" class="status">準備中...</p>

  <section id="game-screen">
    <div class="game-heading">
      <h2 id="game-heading">ゲーム画面</h2>
          <p id="game-team"></p>
      <p id="game-player"></p>
    </div>

    <div id="game-tab-content" class="tab-content"></div>

   <div class="bottom-nav">
      <button data-tab="team">チーム</button>
      <button data-tab="score">スコア</button>
      <button data-tab="mission">ミッション</button>
      <button data-tab="card">カード</button>
      <button data-tab="auth">申請・認証</button>
      <button data-tab="map">マップ</button>
    </div>
  </section>
`;

function showMessage(message) {
  document.getElementById("message").textContent = message;
}

function updateTopInfo(gameTitle, teamName, teamCode, nickname) {
  currentGameTitle = gameTitle;
  currentTeamName = teamName;
  currentTeamCode = teamCode;

  const topInfo = document.getElementById("top-info");
  const color = TEAM_COLORS[teamCode] || "#222";

  topInfo.innerHTML = "";

  const game = document.createElement("p");
  game.textContent = "参加ゲーム：" + gameTitle;

  const team = document.createElement("p");
  team.className = "top-team";
  team.textContent = "あなたのチーム：" + teamName;
  team.style.color = color;

  const player = document.createElement("p");
  player.textContent = "ニックネーム：" + nickname;

  topInfo.append(game, team, player);
}

function hideJoinScreens() {
  document.getElementById("list-section").style.display = "none";
  document.getElementById("join-section").style.display = "none";
}

async function loadGames() {
  const list = document.getElementById("game-list");
  list.textContent = "読み込み中...";

  const now = new Date();
  const japanTime = new Date(
    now.toLocaleString("en-US", { timeZone: "Asia/Tokyo" })
  );

  const today = [
    japanTime.getFullYear(),
    String(japanTime.getMonth() + 1).padStart(2, "0"),
    String(japanTime.getDate()).padStart(2, "0")
  ].join("-");

  const currentHour = japanTime.getHours();

  const { data, error } = await supabaseClient
    .from("games")
    .select("id, title, game_date, status")
    .eq("status", "recruiting")
    .order("game_date");

  if (error) {
    list.textContent = "一覧取得エラー：" + error.message;
    return;
  }

  list.innerHTML = "";

  const availableGames = (data || []).filter(game => {
    if (game.game_date < today) return false;
    if (game.game_date === today && currentHour >= 17) return false;
    return true;
  });

  if (availableGames.length === 0) {
    list.textContent = "現在、参加できるゲームはありません。";
    return;
  }

  availableGames.forEach(game => {
    const card = document.createElement("div");
    card.className = "game-card";

    const title = document.createElement("strong");
    title.textContent = game.title;

    const date = document.createElement("p");
    date.textContent = "開催日：" + game.game_date;

    const button = document.createElement("button");
    button.textContent = "このゲームを選択";

    button.onclick = () => {
      selectedGameId = game.id;
      document.getElementById("selected-game").textContent =
        "選択中：" + game.title;
      showMessage("参加するゲームを選択しました。");
    };

    card.append(title, date, button);
    list.appendChild(card);
  });
}

async function createGame() {
  const title = document.getElementById("game-title").value.trim();
  const date = document.getElementById("game-date").value;

  if (!title || !date) {
    showMessage("ゲーム名と開催日を入力してください。");
    return;
  }

  // 画面のニックネーム欄に入力があればそれを使い、空のときだけ prompt を出す
  let nickname = document.getElementById("nickname").value.trim();
  if (!nickname) {
    const prompted = prompt("参加するニックネームを入力してください。");
    nickname = prompted ? prompted.trim() : "";
  }

  if (!nickname) {
    showMessage("ニックネームが入力されていません。");
    return;
  }

  // チームが選ばれていない場合は赤チームをデフォルトにするか、案内して止める
  const selectedTeam = document.querySelector('input[name="join-team"]:checked');
  if (!selectedTeam) {
    showMessage("下の「参加するチーム（赤・青・緑・黄）」を選んでからもう一度押してください。");
    // チーム選択欄へスクロールして分かりやすくする
    const teamSelect = document.getElementById("team-select");
    if (teamSelect) {
      teamSelect.scrollIntoView({ behavior: "smooth", block: "center" });
    }
    return;
  }

  const createBtn = document.getElementById("create-game");
  createBtn.disabled = true;
  showMessage("ゲームを作成しています...");

  const { data: gameId, error } = await supabaseClient.rpc("create_game", {
    p_title: title,
    p_game_date: date
  });

  if (error) {
    createBtn.disabled = false;
    showMessage("ゲーム作成エラー：" + error.message);
    return;
  }

  const { data: joinData, error: joinError } =
    await supabaseClient.rpc("join_game", {
      p_game_id: gameId,
      p_nickname: nickname,
      p_team_code: selectedTeam.value
    });

  if (joinError) {
    createBtn.disabled = false;
    showMessage("参加エラー：" + joinError.message);
    return;
  }

  joinedGameId = gameId;
  selectedGameId = gameId;
  myNickname = joinData.nickname;
  currentTeamId = joinData.team_id || null;

  updateTopInfo(title, joinData.team_name, joinData.team_code, myNickname);

  hideJoinScreens();
  document.getElementById("create-section").style.display = "none";
  document.getElementById("team-settings").style.display = "block";
  document.getElementById("team-name").value = joinData.team_name;

  document.getElementById("selected-game").textContent = "参加中：" + title;
  document.getElementById("my-status").textContent =
    "参加済み：" + myNickname + " ／ " +
    joinData.team_name + "（" + joinData.team_code + "）";

  await loadMyTeamId();

  showMessage("ゲームを作成し、参加しました！STARTボタンを押してください。");
  startGameWatcher();
}


async function joinGame() {
  if (!selectedGameId) {
    showMessage("先に参加するゲームを選択してください。");
    return;
  }

  const nickname = document.getElementById("nickname").value.trim();
  const { data: authData } = await supabaseClient.auth.getUser();

if (authData.user) {
  currentUser = authData.user;
}
if (!currentUser) {
  showMessage("ログイン情報を取得できませんでした。ページを再読み込みしてください。");
  return;
}

  const selectedTeam = document.querySelector(
    'input[name="join-team"]:checked'
  );

  if (!nickname) {
    showMessage("ニックネームを入力してください。");
    return;
  }

  if (!selectedTeam) {
    showMessage("参加するチームを選択してください。");
    return;
  }

  const { data, error } = await supabaseClient.rpc("join_game", {
    p_game_id: selectedGameId,
    p_nickname: nickname,
    p_team_code: selectedTeam.value
  });

  if (error) {
    showMessage("参加エラー：" + error.message);
    return;
  }

  const { data: game, error: gameError } = await supabaseClient
    .from("games")
    .select("title")
    .eq("id", selectedGameId)
    .single();

  if (gameError) {
    showMessage("ゲーム名取得エラー：" + gameError.message);
    return;
  }

  joinedGameId = selectedGameId;
  myNickname = data.nickname;
  currentTeamId = data.team_id || null;

  updateTopInfo(game.title, data.team_name, data.team_code, myNickname);

  hideJoinScreens();
  document.getElementById("create-section").style.display = "none";
  document.getElementById("team-settings").style.display = "block";
  document.getElementById("team-name").value = data.team_name;

  document.getElementById("my-status").textContent =
    "参加済み：" + myNickname + " ／ " +
    data.team_name + "（" + data.team_code + "）";

  await loadMyTeamId();

  showMessage("ゲームに参加しました！");
  startGameWatcher();
}

async function loadMyTeamId() {
  if (!joinedGameId || !currentUser) return null;

  const { data, error } = await supabaseClient
    .from("participants")
    .select("id, team_id")
    .eq("game_id", joinedGameId)
    .eq("auth_user_id", currentUser.id)
    .is("left_at", null)
    .maybeSingle();

  if (error) {
    console.error("チームID取得エラー：", error);
    return null;
  }

  if (data) {
    currentTeamId = data.team_id;
    return data;
  }

  return null;
}

async function renameTeam() {
  if (!joinedGameId) {
    showMessage("ゲームに参加していません。");
    return;
  }

  const name = document.getElementById("team-name").value.trim();

  if (!name || name.length > 20) {
    showMessage("チーム名は1〜20文字にしてください。");
    return;
  }

  const { data, error } = await supabaseClient.rpc("rename_my_team", {
    p_game_id: joinedGameId,
    p_name: name
  });

  if (error) {
    showMessage("チーム名変更エラー：" + error.message);
    return;
  }

  document.getElementById("my-status").textContent =
    "参加済み：" + myNickname + " ／ " +
    data.team_name + "（" + currentTeamCode + "）";

  updateTopInfo(
    currentGameTitle,
    data.team_name,
    currentTeamCode,
    myNickname
  );

  document.getElementById("game-team").textContent =
    "チーム：" + data.team_name;

  showMessage("チーム名を変更しました！");
}

async function showTeamTab(content) {
  const color = TEAM_COLORS[currentTeamCode] || "#555";

  const { data, error } = await supabaseClient.rpc(
    "get_my_team_members",
    { p_game_id: joinedGameId }
  );

  if (error) {
    content.textContent = "メンバー取得エラー：" + error.message;
    return;
  }

  const members = data || [];

  const header = document.createElement("div");
  header.style.background = color;
  header.style.color = currentTeamCode === "yellow" ? "#222" : "white";
  header.style.padding = "20px";
  header.style.borderRadius = "14px";
  header.style.marginBottom = "18px";

  const title = document.createElement("h2");
  title.textContent = currentTeamName;
  title.style.margin = "0 0 8px";

  const count = document.createElement("p");
    count.textContent = "メンバー " + members.length + "人";
  count.style.margin = "0";

  header.append(title, count);

  const heading = document.createElement("h3");
  heading.textContent = "参加メンバー";

  content.append(header, heading);

  if (members.length === 0) {
    content.append("メンバーがいません。");
    return;
  }

  members.forEach((member, index) => {
    const card = document.createElement("div");
    card.className = "member-card";
    card.style.borderLeftColor = color;

    const number = document.createElement("div");
    number.textContent = String(index + 1);
    number.style.width = "30px";
    number.style.height = "30px";
    number.style.display = "flex";
    number.style.alignItems = "center";
    number.style.justifyContent = "center";
    number.style.borderRadius = "50%";
    number.style.background = color;
    number.style.color = currentTeamCode === "yellow" ? "#222" : "white";
    number.style.fontWeight = "bold";
    number.style.flexShrink = "0";

    const info = document.createElement("div");

    const nickname = document.createElement("strong");
    nickname.textContent = member.nickname;

    const detail = document.createElement("p");
    detail.textContent =
      member.nickname === myNickname ? "あなた" : "チームメンバー";
    detail.style.margin = "4px 0 0";
    detail.style.fontSize = "12px";
    detail.style.color = "#666";

    info.append(nickname, detail);
    card.append(number, info);
    content.appendChild(card);
  });

  const leaveButton = document.createElement("button");
  leaveButton.textContent = "ゲームから退出する";
  leaveButton.className = "secondary";
  leaveButton.style.background = "#dc2626";
  leaveButton.style.marginTop = "25px";

  leaveButton.onclick = async () => {
    const confirmed = confirm(
      "本当にこのゲームから退出しますか？\n\n退出すると参加者一覧から削除されます。"
    );

    if (!confirmed) return;

    leaveButton.disabled = true;
    leaveButton.textContent = "退出処理中...";

    const { error } = await supabaseClient.rpc(
      "leave_game",
      { p_game_id: joinedGameId }
    );

    if (error) {
      alert("退出できませんでした：" + error.message);
      leaveButton.disabled = false;
      leaveButton.textContent = "ゲームから退出する";
      return;
    }

    if (gameCheckTimer) {
      clearTimeout(gameCheckTimer);
      gameCheckTimer = null;
    }

    if (claimTimerInterval) {
      clearInterval(claimTimerInterval);
      claimTimerInterval = null;
    }

    if (gameMap) {
      gameMap.remove();
      gameMap = null;
    }

    joinedGameId = null;
    selectedGameId = null;
    myNickname = "";
    currentGameTitle = "";
    currentTeamName = "";
    currentTeamCode = "";
    currentTeamId = null;

    document.getElementById("game-screen").style.display = "none";

    document.getElementById("create-section").style.display = "block";
    document.getElementById("list-section").style.display = "block";
    document.getElementById("join-section").style.display = "block";
    document.getElementById("start-section").style.display = "block";
    document.getElementById("team-settings").style.display = "none";
    document.getElementById("top-info").style.display = "block";
    document.getElementById("message").style.display = "block";

    document.getElementById("selected-game").textContent =
      "ゲームを選択してください。";

    document.getElementById("my-status").textContent =
      "まだゲームに参加していません。";

    document.getElementById("top-info").innerHTML =
      "<p>参加ゲーム：未参加</p>" +
      "<p class='top-team'>あなたのチーム：未参加</p>" +
      "<p>ニックネーム：未参加</p>";

    document.getElementById("start-game").disabled = false;
    document.getElementById("nickname").value = "";

    showMessage("ゲームから退出しました。");

    await loadGames();
  };

  content.appendChild(leaveButton);
}

async function showScoreTab(content) {
  const heading = document.createElement("h2");
  heading.textContent = "現在の区役所獲得数";
  content.appendChild(heading);

  const { data, error } = await supabaseClient.rpc(
    "get_game_scores",
    { p_game_id: joinedGameId }
  );

  if (error) {
    content.textContent = "スコア取得エラー：" + error.message;
    return;
  }

  const scores = data || [];

  if (scores.length === 0) {
    content.append("まだスコアがありません。");
    return;
  }

  scores.sort((a, b) => Number(b.ward_count) - Number(a.ward_count));

  scores.forEach((team, index) => {
    const color = TEAM_COLORS[team.team_code] || "#555";

    const card = document.createElement("div");
    card.className = "team-score-card";
    card.style.borderLeftColor = color;

    const name = document.createElement("h3");
    name.textContent = (index + 1) + "位　" + team.team_name;
    name.style.color = color;
    name.style.margin = "0";

    const count = document.createElement("p");
    count.className = "team-score-number";
    count.textContent = Number(team.ward_count) + "区";

    card.append(name, count);
    content.appendChild(card);
  });

  const total = scores.reduce(
    (sum, team) => sum + Number(team.ward_count),
    0
  );

  const totalText = document.createElement("p");
  totalText.textContent = "所有されている区の合計：" + total + " / 23区";
  totalText.style.fontWeight = "bold";
  totalText.style.marginTop = "20px";

  content.appendChild(totalText);
}

// ----------------------------------------
// 強奪ポイント一覧
// ----------------------------------------

const activeWards = [
  {
    id: "ota",
    name: "大田区",
    points: [
      ["大田区立郷土博物館", "西馬込駅から徒歩7分"],
      ["西二稲荷", "西馬込駅から徒歩4分"],
      ["高野山真言宗 準別格本山 陽岳山円乗院", "西馬込駅から徒歩6分"],
      ["池上梅園", "西馬込駅から徒歩10分"],
      ["馬込アートギャラリー", "西馬込駅から徒歩10分"]
    ]
  },
  {
    id: "meguro",
    name: "目黒区",
    points: [
      ["郷さくら美術館", "中目黒駅から徒歩4分"],
      ["中目黒GT", "中目黒駅から徒歩1分"],
      ["中目黒八幡神社", "中目黒駅から徒歩8分"],
      ["第六天社", "中目黒駅から徒歩2分"],
      ["中目黒公園", "中目黒駅から徒歩11分"]
    ]
  },
  {
    id: "shinagawa",
    name: "品川区",
    points: [
      ["蛇窪神社", "中延駅から徒歩9分"],
      ["戸越八幡神社", "戸越駅から徒歩5分"],
      ["警察博物館", "五反田駅から徒歩10分"],
      ["誕生八幡神社", "目黒駅から徒歩2分"],
      ["戸越銀座商店街", "戸越駅から徒歩2分"]
    ]
  },
  {
    id: "shibuya",
    name: "渋谷区",
    points: [
      ["代々木八幡宮", "代々木公園駅から徒歩5分"],
      ["宮下パーク", "渋谷駅から徒歩3分"],
      ["渋谷スクランブル交差点", "渋谷駅から徒歩1分"],
      ["恵比須神社", "恵比寿駅から徒歩2分"],
      ["代々木公園", "代々木公園駅から徒歩3分"]
    ]
  },
  {
    id: "minato",
    name: "港区",
    points: [
      ["東京タワー", "赤羽橋駅から徒歩10分"],
      ["虎ノ門ヒルズ", "虎ノ門ヒルズ駅から徒歩1分"],
      ["麻布台ヒルズ", "神谷町駅から徒歩6分"],
      ["芝公園", "芝公園駅から徒歩7分"],
      ["国立新美術館", "乃木坂駅から徒歩1分"]
    ]
  },
  {
    id: "shinjuku",
    name: "新宿区",
    points: [
      ["東京都庁", "都庁前駅直結"],
      ["伊勢丹新宿店", "新宿三丁目駅から徒歩1分"],
      ["花園神社", "新宿三丁目駅から徒歩1分"],
      ["赤城神社", "神楽坂駅から徒歩1分"],
      ["新宿御苑", "新宿御苑前駅から徒歩5分"]
    ]
  },
  {
    id: "chuo",
    name: "中央区",
    points: [
      ["歌舞伎座", "東銀座駅直結"],
      ["銀座和光本館", "銀座駅から徒歩1分"],
      ["日本橋三越本店", "三越前駅直結"],
      ["日本橋", "三越前駅から徒歩1分"],
      ["築地場外市場", "築地駅・築地市場駅から徒歩1分"]
    ]
  },
  {
    id: "koto",
    name: "江東区",
    points: [
      ["富岡八幡宮", "門前仲町駅から徒歩3分"],
      ["成田山東京別院深川不動堂", "門前仲町駅から徒歩2分"],
      ["アーバンドックららぽーと豊洲", "豊洲駅から徒歩3分"],
      ["清澄庭園", "清澄白河駅から徒歩3分"],
      ["深川江戸資料館", "清澄白河駅から徒歩3分"]
    ]
  },
  {
    id: "edogawa",
    name: "江戸川区",
    points: [
      ["地下鉄博物館", "葛西駅から徒歩1分"],
      ["タワーホール船堀", "船堀駅から徒歩1分"],
      ["しのざき文化プラザ", "篠崎駅から徒歩2分"],
      ["天然温泉鶴の湯", "船堀駅から徒歩5分"],
      ["総合レクリエーション公園", "西葛西駅から徒歩7分"]
    ]
  },
  {
    id: "sumida",
    name: "墨田区",
    points: [
      ["東京スカイツリー・東京ソラマチ", "押上駅直結"],
      ["江戸東京博物館", "両国駅から徒歩1分"],
      ["アサヒグループ本社ビル", "本所吾妻橋駅から徒歩3分"],
      ["すみだ水族館", "押上駅から徒歩5分"],
      ["両国国技館", "両国駅から徒歩5分"]
    ]
  },
  {
    id: "taito",
    name: "台東区",
    points: [
      ["浅草寺・雷門", "浅草駅から徒歩1分"],
      ["浅草文化観光センター", "浅草駅から徒歩1分"],
      ["アメヤ横丁", "上野広小路駅・上野御徒町駅から徒歩1分"],
      ["上野恩賜公園", "上野駅から徒歩2分"],
      ["仲見世商店街", "浅草駅から徒歩2分"]
    ]
  },
  {
    id: "arakawa",
    name: "荒川区",
    points: [
      ["ムーブ町屋", "町屋駅直結"],
      ["西日暮里公園", "西日暮里駅から徒歩2分"],
      ["小塚原回向院", "南千住駅から徒歩3分"],
      ["延命寺", "南千住駅から徒歩3分"],
      ["諏方神社", "西日暮里駅から徒歩3分"]
    ]
  },
  {
    id: "bunkyo",
    name: "文京区",
    points: [
      ["六義園", "駒込駅から徒歩7分"],
      ["筑波大学付属小学校", "茗荷谷駅から徒歩8分"],
      ["ファーブル昆虫館", "本駒込駅から徒歩10分"],
      ["ホテル椿山荘東京", "江戸川橋駅から徒歩10分"],
      ["東京大学総合研究博物館", "本郷三丁目駅から徒歩6分"]
    ]
  },
  {
    id: "nerima",
    name: "練馬区",
    points: [
      ["ワーナー・ブラザース", "豊島園駅から徒歩5分"],
      ["平成ツツジ公園", "練馬駅から徒歩1分"],
      ["練馬区役所展望ロビー", "練馬駅から徒歩5分"],
      ["練馬白山（稲荷）神社", "豊島園駅から徒歩3分"],
      ["練馬区立向山庭園", "豊島園駅から徒歩6分"]
    ]
   },
 {
    id: "chiyoda",
    name: "千代田区",
    isMissionWard: true,
    points: []
  },
  {
    id: "adachi",
    name: "足立区",
    points: [
      ["東京武道館", "綾瀬駅から徒歩5分"],
      ["東綾瀬公園", "北綾瀬駅から徒歩6分"],
      ["西綾瀬稲荷神社", "綾瀬駅から徒歩7分"],
      ["千住神社", "北千住駅から徒歩10分"],
      ["宿場町通り", "北千住駅から徒歩3分"]
    ]
  },
  {
    id: "suginami",
    name: "杉並区",
    points: [
      ["蚕糸の森公園", "東高円寺駅から徒歩1分"],
      ["杉並区役所", "南阿佐ケ谷駅から徒歩1分"],
      ["阿佐谷パールセンター", "南阿佐ケ谷駅から徒歩1分"],
      ["大法寺", "東高円寺駅から徒歩1分"],
      ["荻窪タウンセブン・ルミネ荻窪", "荻窪駅直結"]
    ]
  },
  {
    id: "itabashi",
    name: "板橋区",
    points: [
      ["高島平団地", "高島平駅から徒歩1分"],
      ["仲宿商店街", "板橋区役所前駅から徒歩1分"],
      ["見次公園", "志村坂上駅から徒歩4分"],
      ["縁切榎", "板橋本町駅から徒歩5分"],
      ["板橋区立熱帯環境植物館", "高島平駅から徒歩7分"]
    ]
  },
  {
    id: "nakano",
    name: "中野区",
    points: [
      ["中野サンモール商店街", "中野駅から徒歩1分"],
      ["鍋屋横丁", "新中野駅から徒歩1分"],
      ["ポレポレ東中野", "東中野駅から徒歩1分"],
      ["中野ブロードウェイ", "中野駅から徒歩5分"],
      ["宝仙寺", "中野坂上駅から徒歩5分"]
    ]
  },
  {
    id: "kita",
    name: "北区",
    points: [
      ["紙の博物館", "王子駅から徒歩4分"],
      ["あすかパークレール", "王子駅から徒歩4分"],
      ["お札と切手の博物館", "王子駅から徒歩3分"],
      ["旧古河庭園大谷美術館", "西ヶ原駅から徒歩5分"],
      ["国立印刷局", "西ケ原駅から徒歩2分"]
    ]
  },
  {
    id: "toshima",
    name: "豊島区",
    points: [
      ["ちいかわパーク", "池袋駅から徒歩6分"],
      ["東京芸術劇場", "池袋駅から徒歩2分"],
      ["サンシャイン水族館", "向原駅から徒歩9分"],
      ["早稲田大学西早稲田キャンパス", "西早稲田駅から徒歩1分"],
      ["早稲田大学早稲田キャンパス", "早稲田駅から徒歩4分"]
    ]
  },
  {
    id: "katsushika",
    name: "葛飾区",
    isMissionWard: true,
    points: []
  },
  {
    id: "setagaya",
    name: "世田谷区",
    isMissionWard: true,
    points: []
  }
];

// ----------------------------------------
// 写真アップロード・区の申請
// ----------------------------------------

function getFileExtension(file) {
  const extensions = {
    "image/jpeg": "jpg",
    "image/png": "png",
    "image/webp": "webp"
  };

  return extensions[file.type] || null;
}

async function uploadClaimPhoto(file) {
  if (!file) {
    throw new Error("写真を2枚選択してください。");
  }

  const extension = getFileExtension(file);

  if (!extension) {
    throw new Error("写真はJPEG・PNG・WebP形式にしてください。");
  }

  if (file.size > 50 * 1024 * 1024) {
    throw new Error("写真のサイズは50MB以下にしてください。");
  }

  const path =
    joinedGameId + "/" +
    currentUser.id + "/" +
    crypto.randomUUID() + "." + extension;

  const { error } = await supabaseClient
    .storage
    .from("claim-photos")
    .upload(path, file, {
      contentType: file.type,
      upsert: false
    });

  if (error) {
    throw new Error("写真アップロードエラー：" + error.message);
  }

  return path;
}

function openClaimForm(ward, candidate) {
  const panel = document.getElementById("claim-action-panel");

  if (!panel) return;

  panel.innerHTML = "";

  const title = document.createElement("h3");
  title.textContent = ward.name + "の占領申請";

  const point = document.createElement("p");
  point.textContent = "強奪ポイント：" + candidate.label;

  const explanation = document.createElement("p");
  explanation.textContent =
    "区役所の写真と、選択した強奪ポイントの写真を1枚ずつ提出してください。";

  const officeLabel = document.createElement("label");
  officeLabel.textContent = "① 区役所の写真";

  const officeInput = document.createElement("input");
  officeInput.type = "file";
  officeInput.accept = "image/jpeg,image/png,image/webp";


  const pointLabel = document.createElement("label");
  pointLabel.textContent = "② 強奪ポイントの写真";

  const pointInput = document.createElement("input");
  pointInput.type = "file";
  pointInput.accept = "image/jpeg,image/png,image/webp";


  const submit = document.createElement("button");
  submit.textContent = "2枚の写真を提出して申請する";

  const cancel = document.createElement("button");
  cancel.textContent = "キャンセル";
  cancel.className = "secondary";

  cancel.onclick = () => {
    panel.innerHTML = "";
  };

  submit.onclick = async () => {
    const officeFile = officeInput.files[0];
    const pointFile = pointInput.files[0];

    if (!officeFile || !pointFile) {
      alert("2枚の写真を選択してください。");
      return;
    }

    submit.disabled = true;
    submit.textContent = "写真をアップロードしています...";

    try {
      const officePath = await uploadClaimPhoto(officeFile);
      const pointPath = await uploadClaimPhoto(pointFile);

      submit.textContent = "申請を登録しています...";

      const { data, error } = await supabaseClient.rpc(
        "create_ward_claim",
        {
          p_game_id: joinedGameId,
          p_ward_id: ward.id,
          p_candidate_id: candidate.id,
          p_office_photo_path: officePath,
          p_candidate_photo_path: pointPath
        }
      );

      if (error) {
        throw new Error(error.message);
      }

      alert("占領申請を受け付けました！\n制限時間は3分です。");

      panel.innerHTML = "";
      await showGameTab("auth");

    } catch (error) {
      alert("申請に失敗しました：\n" + error.message);
      submit.disabled = false;
      submit.textContent = "2枚の写真を提出して申請する";
    }
  };

  panel.append(
    title,
    point,
    explanation,
    officeLabel,
    officeInput,
    pointLabel,
    pointInput,
    submit,
    cancel
  );

  panel.scrollIntoView({ behavior: "smooth", block: "start" });
}

// ----------------------------------------
// マップ
// ----------------------------------------

async function createSignedPhotoUrl(path) {
  if (!path) return null;

  const { data, error } = await supabaseClient
    .storage
    .from("claim-photos")
    .createSignedUrl(path, 60 * 10);

  if (error || !data) {
    console.error("写真URL取得エラー：", error);
    return null;
  }

  return data.signedUrl;
}

async function showClaimPhoto(container, label, path) {
  const heading = document.createElement("p");
  heading.textContent = label;
  heading.style.fontWeight = "bold";
  container.appendChild(heading);

  const url = await createSignedPhotoUrl(path);

  if (!url) {
    const errorText = document.createElement("p");
    errorText.textContent = "写真を表示できません。";
    container.appendChild(errorText);
    return false;
  }

  const image = document.createElement("img");
  image.src = url;
  image.alt = label;
  image.className = "claim-photo";

  container.appendChild(image);
  return true;
}

async function showMapTab(content) {
  content.innerHTML = `
    <h2>陣取りマップ</h2>
    <p id="map-status">マップを読み込んでいます...</p>
    <div id="territory-map" style="
      width: 100%;
      height: 65vh;
      min-height: 400px;
      border-radius: 12px;
      margin-top: 12px;
      z-index: 1;
    "></div>
    <div id="claim-action-panel" class="claim-panel"></div>
    <p style="font-size:12px;color:#666;margin-top:8px;">
      境界データ：© OpenStreetMap contributors（ODbL 1.0）
    </p>
  `;

  if (gameMap) {
    gameMap.remove();
    gameMap = null;
  }

  const status = document.getElementById("map-status");

  if (!window.L || !window.topojson) {
    status.textContent =
      "地図ライブラリを読み込めませんでした。ページを再読み込みしてください。";
    return;
  }


  if (!joinedGameId) {
    status.textContent = "ゲームに参加していません。";
    return;
  }

  const map = L.map("territory-map").setView([35.68, 139.75], 10);
  gameMap = map;

  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution:
      '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
  }).addTo(map);

  try {
    const [
      { data: ownership, error: ownerError },
      { data: candidates, error: candidateError }
    ] = await Promise.all([
      supabaseClient.rpc("get_game_map", {
        p_game_id: joinedGameId
      }),
      supabaseClient
        .from("ward_candidates")
        .select("id, ward_id, label")
    ]);

    if (ownerError) throw ownerError;
    if (candidateError) throw candidateError;

    const ownerMap = new Map();

    (ownership || []).forEach(item => {
      ownerMap.set(item.ward_id, item);
    });
    console.log("get_game_map の中身:", ownership);
    console.log("TEAM_COLORS:", TEAM_COLORS);

    const candidateMap = new Map();

    (candidates || []).forEach(candidate => {
      const key = candidate.ward_id + "|" + candidate.label;
      candidateMap.set(key, candidate);
    });

    const allLayers = L.featureGroup();

    const results = await Promise.allSettled(
  activeWards.map(async ward => {
    const dataUrl =
          `https://cdn.jsdelivr.net/gh/hwcharlton/geo-data@v1.0.0/packs/${ward.id}/admin/low.topo.json`;

        const response = await fetch(dataUrl);

        if (!response.ok) {
          throw new Error(
            `${ward.name}の境界データを取得できません`
          );
        }

        const topology = await response.json();
        const object = topology.objects[`${ward.id}-admin`];

        if (!object) {
          throw new Error(
            `${ward.name}の地図データ形式が違います`
          );
        }

        const geojson = topojson.feature(topology, object);
        const owner = ownerMap.get(ward.id);

        const layer = L.geoJSON(geojson, {
          style: {
            color: "#334155",
            weight: 1.5,
            fillColor: owner
              ? (TEAM_COLORS[owner.team_code] || "#d1d5db")
              : "#d1d5db",
            fillOpacity: 0.75
          }
        });

        const popup = document.createElement("div");
        popup.style.minWidth = "220px";

        const title = document.createElement("h3");
        title.textContent = ward.name;
        title.style.marginTop = "0";

        const ownerText = document.createElement("p");

        if (owner) {
          const teamName =
            owner.team_name ||
            TEAM_LABELS[owner.team_code] ||
            "不明なチーム";

          ownerText.textContent = "現在の所有チーム：" + teamName;
          ownerText.style.color =
            TEAM_COLORS[owner.team_code] || "#222";
          ownerText.style.fontWeight = "bold";
        } else {
          ownerText.textContent = "現在の所有チーム：未占領";
        }

        popup.append(title, ownerText);

        // ミッション報酬の区（千代田・葛飾・世田谷）は強奪スポットを出さない
        if (ward.isMissionWard) {
          const notice = document.createElement("p");
          notice.textContent = "※ミッション報酬の区のため、強奪申請はできません。";
          notice.style.fontSize = "13px";
          notice.style.color = "#64748b";
          notice.style.marginTop = "8px";
          popup.append(notice);
        } else {
        　
    　　　const pointHeading = document.createElement("h4");
          pointHeading.textContent = "強奪ポイント";
          popup.append(pointHeading);

          ward.points.forEach(point => {
            const candidate = candidateMap.get(
              ward.id + "|" + point[0]
            );

            const pointButton = document.createElement("button");
            pointButton.className = "claim-point-button";
            pointButton.style.display = "block";
            pointButton.style.width = "100%";
            pointButton.style.margin = "6px 0";
            pointButton.style.padding = "9px";
            pointButton.style.fontSize = "13px";

            pointButton.textContent =
              point[0] + "（" + point[1] + "）";

            if (!candidate) {
              pointButton.disabled = true;
              pointButton.textContent += "（申請データ未登録）";
            } else {
              pointButton.onclick = () => {
                openClaimForm(ward, candidate);
                map.closePopup();
              };
            }

            popup.appendChild(pointButton);
          });
        }

        layer.bindPopup(popup);
        return layer;
      })
    );

    let successCount = 0;

    results.forEach((result, index) => {
      if (result.status === "fulfilled") {
        allLayers.addLayer(result.value);
        successCount++;
      } else {
        console.error(
          activeWards[index].name + "の地図表示エラー：",
          result.reason
        );
      }
    });

    if (successCount > 0) {
      allLayers.addTo(map);

      try {
        map.fitBounds(allLayers.getBounds(), {
          padding: [10, 10]
        });
      } catch (error) {
        console.error("地図範囲調整エラー：", error);
      }
    }

    status.textContent =
      successCount + " / " + activeWards.length +
      " 区の地図を読み込みました。";

    const missionWardsData = (ownership || []).filter(function(item) {
      return item.ward_id === "chiyoda" ||
             item.ward_id === "katsushika" ||
             item.ward_id === "setagaya";
    });
    const debugText = missionWardsData.map(function(item) {
      return item.ward_id + ":" + item.team_code + "(" + item.team_name + ")";
    }).join(" / ");

    if (successCount === 0) {
      status.textContent =
        "地図を読み込めませんでした。ページを再読み込みしてください。";
    } else if (successCount < activeWards.length) {
      status.textContent +=
        " 一部の区の境界データを取得できませんでした。";
    }

  } catch (error) {
    console.error("マップ取得エラー：", error);
    status.textContent = "マップ取得エラー：" + error.message;
  }
}
function formatRemainingTime(expiresAt) {
  const remaining = Math.max(
    0,
    Math.floor((new Date(expiresAt).getTime() - Date.now()) / 1000)
  );

  const minutes = Math.floor(remaining / 60);
  const seconds = remaining % 60;

  return {
    remaining: remaining,
    text:
      String(minutes).padStart(2, "0") +
      ":" +
      String(seconds).padStart(2, "0")
  };
}
async function showClaimTab(content) {
  if (claimTimerInterval) {
    clearInterval(claimTimerInterval);
    claimTimerInterval = null;
  }

  content.innerHTML = `
    <h2>申請・認証</h2>
    <p>他チームから提出された占領申請を確認できます。</p>
    <button id="refresh-claims" class="secondary">申請一覧を更新</button>
    <div id="claim-list">申請を読み込んでいます...</div>
  `;

  document.getElementById("refresh-claims").onclick = () => {
    showClaimTab(content);
  };

  const list = document.getElementById("claim-list");

  const { data: claims, error } = await supabaseClient.rpc(
    "get_pending_ward_claims",
    { p_game_id: joinedGameId }
  );

  if (error) {
    list.textContent = "申請取得エラー：" + error.message;
    return;
  }

  if (!claims || claims.length === 0) {
    list.textContent = "現在、確認できる申請はありません。";
    return;
  }

  const timerElements = [];

  for (const claim of claims) {
    const ward = activeWards.find(item => item.id === claim.ward_id);

    const card = document.createElement("div");
    card.className = "claim-card";

    const heading = document.createElement("h3");
    heading.textContent =
      (ward ? ward.name : claim.ward_id) + "の占領申請";

    const applicant = document.createElement("p");
    applicant.textContent = "申請者チームID：" + claim.team_id;

    const timer = document.createElement("p");
    timer.className = "claim-timer";

    const updateTimer = () => {
      const time = formatRemainingTime(claim.expires_at);

      timer.textContent = "残り時間：" + time.text;

      if (time.remaining <= 0) {
        timer.textContent = "期限切れ";
      }
    };

    updateTimer();
    timerElements.push(updateTimer);

    const statusHeading = document.createElement("h4");
    statusHeading.textContent = "承認状況";

    const voteStatus = document.createElement("div");
    voteStatus.textContent = "承認状況を読み込んでいます...";

    const photos = document.createElement("div");

    const actionArea = document.createElement("div");

    card.append(
      heading,
      applicant,
      timer,
      statusHeading,
      voteStatus,
      photos,
      actionArea
    );

    list.appendChild(card);

    const [
      { data: votes, error: votesError },
      { data: myVote, error: myVoteError }
    ] = await Promise.all([
      supabaseClient.rpc(
        "get_ward_claim_vote_status",
        { p_claim_id: claim.claim_id }
      ),
      supabaseClient.rpc(
        "get_my_ward_claim_vote",
        { p_claim_id: claim.claim_id }
      )
    ]);

    if (votesError) {
      voteStatus.textContent =
        "承認状況取得エラー：" + votesError.message;
    } else {
      voteStatus.innerHTML = "";

      (votes || []).forEach(team => {
        const row = document.createElement("div");
        row.className = "claim-vote-status";

        let result = "未承認";

        if (team.approved) {
          result = "承認済み";
        } else if (team.rejected) {
          result = "否認あり";
        }

        row.textContent =
          (team.team_name || "チーム") + "：" + result;

        voteStatus.appendChild(row);
      });
    }

    if (myVoteError) {
      const errorText = document.createElement("p");
      errorText.textContent =
        "自分の投票状況を取得できません：" + myVoteError.message;
      actionArea.appendChild(errorText);
    }

    await showClaimPhoto(
      photos,
      "区役所の写真",
      claim.office_photo_path
    );

    await showClaimPhoto(
      photos,
      "強奪ポイントの写真",
      claim.candidate_photo_path
    );

    if (claim.team_id === currentTeamId) {
      const ownText = document.createElement("p");
      ownText.textContent =
        "これは自チームの申請です。他チームの認証を待っています。";
      actionArea.appendChild(ownText);
      continue;
    }

   if (myVote) {
  const voted = document.createElement("p");
  voted.textContent =
    "あなたはすでに「" +
    (myVote === "approve" ? "承認" : "否認") +
    "」しています。";
  actionArea.appendChild(voted);
  continue;
}
      
   const approveButton = document.createElement("button");
    approveButton.textContent = "承認する";

    const rejectButton = document.createElement("button");
    rejectButton.textContent = "否認する";
    rejectButton.style.background = "#dc2626";

    async function submitVote(decision) {
      const confirmed = confirm(
        decision === "approve"
          ? "この申請を承認しますか？"
          : "この申請を否認しますか？"
      );

      if (!confirmed) return;

      approveButton.disabled = true;
      rejectButton.disabled = true;

      const { data, error } = await supabaseClient.rpc(
        "vote_ward_claim",
        {
          p_claim_id: claim.claim_id,
          p_decision: decision
        }
      );

      if (error) {
        alert("投票エラー：" + error.message);
        approveButton.disabled = false;
        rejectButton.disabled = false;
        return;
      }

      alert(
        decision === "approve"
          ? "承認しました。"
          : "否認しました。"
      );

      await showClaimTab(content);
    }

    approveButton.onclick = () => submitVote("approve");
    rejectButton.onclick = () => submitVote("reject");

    actionArea.append(approveButton, rejectButton);
  }

  claimTimerInterval = setInterval(() => {
    timerElements.forEach(update => update());
  }, 1000);
}
// ----------------------------------------
// ミッション（全チーム提出で自動集計＆写真・駅・順位を自動表示）
// ----------------------------------------

async function showMissionTab(content, forceTestMissionIds = []) {
  if (claimTimerInterval) {
    clearInterval(claimTimerInterval);
    claimTimerInterval = null;
  }

  content.innerHTML = `
    <h2>ミッション</h2>
    <p id="mission-status">ミッション情報を読み込んでいます...</p>
    <button id="refresh-missions" class="secondary">ミッション一覧を更新</button>
    <div id="mission-list"></div>
  `;

  document.getElementById("refresh-missions").onclick = () => {
    showMissionTab(content, forceTestMissionIds);
  };

  const statusEl = document.getElementById("mission-status");
  const listEl = document.getElementById("mission-list");

  if (!joinedGameId) {
    statusEl.textContent = "ゲームに参加していません。";
    return;
  }

  // 初回表示時などに3回分のミッションを自動生成（すでに生成済みなら何もしない）
  await supabaseClient.rpc("generate_game_missions", {
    p_game_id: joinedGameId
  });

  // 必要なデータをまとめて取得
  const [
    { data: missions, error: missionError },
    { data: themes, error: themeError },
    { data: stations, error: stationError },
    { data: teams, error: teamError }
  ] = await Promise.all([
    supabaseClient
      .from("game_missions")
      .select("id, mission_number, reward_ward_id, theme_id, starts_at, status")
      .eq("game_id", joinedGameId)
      .order("mission_number"),
    supabaseClient
      .from("mission_themes")
      .select("id, name, operator_scope, sort_direction"),
    supabaseClient
      .from("mission_stations")
      .select("station_id, station_name, operator")
      .order("operator")
      .order("station_name"),
    supabaseClient
      .from("teams")
      .select("*")
      .eq("game_id", joinedGameId)
  ]);

  if (missionError) {
    statusEl.textContent = "ミッション取得エラー：" + missionError.message;
    return;
  }
  if (themeError) {
    statusEl.textContent = "テーマ取得エラー：" + themeError.message;
    return;
  }
  if (stationError) {
    statusEl.textContent = "駅データ取得エラー：" + stationError.message;
    return;
  }
  if (teamError) {
    statusEl.textContent = "チーム取得エラー：" + teamError.message;
    return;
  }

  if (!missions || missions.length === 0) {
    statusEl.textContent = "ミッションがまだ登録されていません。";
    return;
  }

  const missionIds = missions.map(m => m.id);
  const { data: allSubs } = await supabaseClient
    .from("mission_submissions")
    .select("id, mission_id, team_id, station_id, photo_path, submitted_at")
    .in("mission_id", missionIds);

  const totalTeamsCount = (teams || []).length;

  statusEl.textContent =
    "全チームが提出し終わると自動で集計され、各チームの選択した駅・写真・順位が表示されて2位に報酬区が付与されます。";

  const themeMap = new Map((themes || []).map(t => [t.id, t]));
  const stationMap = new Map((stations || []).map(s => [s.station_id, s]));
  const teamMap = new Map((teams || []).map(t => [t.id, t]));
  const wardNameMap = {
    katsushika: "葛飾区",
    chiyoda: "千代田区",
    setagaya: "世田谷区"
  };

  const timerUpdaters = [];

  for (const mission of missions) {
    const theme = themeMap.get(mission.theme_id) || {
      name: mission.theme_id,
      operator_scope: "all"
    };

    const missionSubs = (allSubs || []).filter(s => s.mission_id === mission.id);
    const mySub = missionSubs.find(s => s.team_id === currentTeamId);
    const isTestOpen = forceTestMissionIds.includes(mission.id);

    // もし全チーム提出済みなのに未集計なら、ここでも自動集計をかける
    if (
      mission.status !== "resolved" &&
      totalTeamsCount > 0 &&
      missionSubs.length >= totalTeamsCount
    ) {
      await supabaseClient.rpc("resolve_mission", { p_mission_id: mission.id });
      mission.status = "resolved";
    }

    const card = document.createElement("div");
    card.className = "claim-card";

    const heading = document.createElement("h3");
    heading.textContent =
      "第" + mission.mission_number + "回ミッション（報酬：" +
      (wardNameMap[mission.reward_ward_id] || mission.reward_ward_id) + "）";

    const themeText = document.createElement("p");
    themeText.style.fontWeight = "bold";
    themeText.textContent = "お題：" + theme.name;

    const scopeLabel =
      theme.operator_scope === "tokyo_metro" ? "対象：東京メトロのみ" :
      theme.operator_scope === "toei" ? "対象：都営地下鉄のみ" :
      "対象：東京メトロ・都営地下鉄すべて";

    const scopeText = document.createElement("p");
    scopeText.style.fontSize = "13px";
    scopeText.style.color = "#475569";
    scopeText.textContent =
      scopeLabel + " ／ 提出状況：" + missionSubs.length + " / " + totalTeamsCount + "チーム";

    const startMs = new Date(mission.starts_at).getTime();
    const submitStartMs = startMs + 30 * 60 * 1000;
    const deadlineMs = submitStartMs + 3 * 60 * 1000;

    const timeInfo = document.createElement("p");
    timeInfo.style.fontSize = "13px";
    timeInfo.textContent =
      "開始時刻：" + new Date(startMs).toLocaleTimeString("ja-JP", { hour: "2-digit", minute: "2-digit" }) +
      " ／ 提出：" + new Date(submitStartMs).toLocaleTimeString("ja-JP", { hour: "2-digit", minute: "2-digit" }) +
      "〜" + new Date(deadlineMs).toLocaleTimeString("ja-JP", { hour: "2-digit", minute: "2-digit" });

    const phaseText = document.createElement("p");
    phaseText.className = "claim-timer";

    const actionArea = document.createElement("div");

    const updateTimer = () => {
      const now = Date.now();
      if (mission.status === "resolved") {
        phaseText.textContent = "結果確定済み（報酬付与完了）";
        phaseText.style.color = "#16a34a";
        return;
      }
      if (isTestOpen) {
        phaseText.textContent = "テストモード中（提出・集計ボタン有効）";
        phaseText.style.color = "#9333ea";
        return;
      }
      if (now < startMs) {
        const sec = Math.ceil((startMs - now) / 1000);
        const m = Math.floor(sec / 60);
        const s = sec % 60;
        phaseText.textContent = "開始まで " + m + "分" + String(s).padStart(2, "0") + "秒";
        phaseText.style.color = "#2563eb";
      } else if (now < submitStartMs) {
        const sec = Math.ceil((submitStartMs - now) / 1000);
        const m = Math.floor(sec / 60);
        const s = sec % 60;
        phaseText.textContent = "提出開始まで " + m + "分" + String(s).padStart(2, "0") + "秒";
        phaseText.style.color = "#d97706";
      } else if (now < deadlineMs) {
        const sec = Math.ceil((deadlineMs - now) / 1000);
        const m = Math.floor(sec / 60);
        const s = sec % 60;
        phaseText.textContent = "提出受付中！残り " + m + "分" + String(s).padStart(2, "0") + "秒";
        phaseText.style.color = "#dc2626";
      } else {
        phaseText.textContent = "提出締切（集計できます）";
        phaseText.style.color = "#475569";
      }
    };

    updateTimer();
    timerUpdaters.push(updateTimer);

    const now = Date.now();
    const canSubmitNow = (now >= submitStartMs && now < deadlineMs) || isTestOpen;
    const canResolveNow = (now >= deadlineMs) || isTestOpen;

    if (mission.status === "resolved") {
      // 全チーム提出＆集計済み → 結果・駅・写真を最初から自動表示
      const resultBox = document.createElement("div");
      resultBox.style.marginTop = "10px";

      const { data: results, error: resErr } = await supabaseClient
        .from("mission_results")
        .select("rank, team_id, result_value")
        .eq("mission_id", mission.id)
        .order("rank");

      if (resErr) {
        resultBox.textContent = "結果取得エラー：" + resErr.message;
      } else {
        const resultTitle = document.createElement("h4");
        resultTitle.textContent = "結果発表（各チームの駅・写真・順位）";
        resultBox.appendChild(resultTitle);

        for (const r of (results || [])) {
          const team = teamMap.get(r.team_id);
          const rawName = team ? (team.name || team.team_name || team.display_name || "チーム") : "チーム";
          const rawCode = team && team.team_code ? "（" + team.team_code + "）" : "";
          const teamName = team ? rawName + rawCode : "チームID " + r.team_id;
          const sub = missionSubs.find(s => s.team_id === r.team_id);
          const st = sub ? stationMap.get(sub.station_id) : null;
          const stLabel = st
            ? "【" + (st.operator === "tokyo_metro" ? "メトロ" : "都営") + "】" + st.station_name
            : (sub ? sub.station_id : "未提出");

          const item = document.createElement("div");
          item.style.border = r.rank === 2 ? "2px solid #dc2626" : "1px solid #cbd5e1";
          item.style.borderRadius = "8px";
          item.style.padding = "10px";
          item.style.margin = "8px 0";
          item.style.background = r.rank === 2 ? "#fef2f2" : "#f8fafc";

          const rankLine = document.createElement("p");
          rankLine.style.fontWeight = "bold";
          rankLine.style.margin = "0 0 4px 0";
          rankLine.textContent =
            r.rank + "位：" + teamName +
            (r.rank === 2 ? " ★報酬区（" + (wardNameMap[mission.reward_ward_id] || mission.reward_ward_id) + "）獲得！" : "");
          if (r.rank === 2) {
            rankLine.style.color = "#dc2626";
          }

          const stationLine = document.createElement("p");
          stationLine.style.margin = "0 0 6px 0";
          stationLine.textContent = "選択した駅：" + stLabel;

          item.append(rankLine, stationLine);

          if (sub && sub.photo_path) {
            const { data: signedData } = await supabaseClient.storage
              .from("claim-photos")
              .createSignedUrl(sub.photo_path, 3600);

            if (signedData && signedData.signedUrl) {
              const img = document.createElement("img");
              img.src = signedData.signedUrl;
              img.alt = teamName + "の提出写真";
              img.style.width = "100%";
              img.style.maxWidth = "320px";
              img.style.borderRadius = "6px";
              img.style.display = "block";
              img.style.marginTop = "6px";
              item.appendChild(img);
            }
          }

          resultBox.appendChild(item);
        }
      }

      actionArea.appendChild(resultBox);
    } else {
      // 時間外のときにテスト用ボタンを表示
      if (!isTestOpen && now < submitStartMs) {
        const testBtn = document.createElement("button");
        testBtn.textContent = "【テスト用】今すぐこのミッションを開く";
        testBtn.style.background = "#9333ea";
        testBtn.onclick = () => {
          showMissionTab(content, [...forceTestMissionIds, mission.id]);
        };
        actionArea.appendChild(testBtn);
      }

      if (mySub) {
        const done = document.createElement("p");
        done.style.color = "#16a34a";
        done.style.fontWeight = "bold";
        done.textContent =
          "自チームは提出済みです。全チーム（" + totalTeamsCount +
          "チーム）が提出すると自動で結果が表示され、報酬が付与されます。";
        actionArea.appendChild(done);
      } else if (canSubmitNow) {
        // 提出フォーム（お題の operator_scope で駅を自動絞り込み）
        const filteredStations = (stations || []).filter(st => {
          if (theme.operator_scope === "all") return true;
          return st.operator === theme.operator_scope;
        });

        const stationLabel = document.createElement("label");
        stationLabel.textContent = "① 駅を選択（" + filteredStations.length + "駅）";

        const stationSelect = document.createElement("select");
        stationSelect.style.width = "100%";
        stationSelect.style.padding = "10px";
        stationSelect.style.margin = "6px 0";
        stationSelect.style.fontSize = "15px";

        const defaultOpt = document.createElement("option");
        defaultOpt.value = "";
        defaultOpt.textContent = "駅を選んでください";
        stationSelect.appendChild(defaultOpt);

        filteredStations.forEach(st => {
          const opt = document.createElement("option");
          opt.value = st.station_id;
          const opLabel = st.operator === "tokyo_metro" ? "メトロ" : "都営";
          opt.textContent = "【" + opLabel + "】" + st.station_name;
          stationSelect.appendChild(opt);
        });

        const photoLabel = document.createElement("label");
        photoLabel.textContent = "② 駅の写真";

        const photoInput = document.createElement("input");
        photoInput.type = "file";
        photoInput.accept = "image/jpeg,image/png,image/webp";

        const submitBtn = document.createElement("button");
        submitBtn.textContent = "駅と写真を提出する";

        submitBtn.onclick = async () => {
          const stationId = stationSelect.value;
          const photoFile = photoInput.files[0];

          if (!stationId) {
            alert("駅を選択してください。");
            return;
          }
          if (!photoFile) {
            alert("写真を選択してください。");
            return;
          }

          submitBtn.disabled = true;
          submitBtn.textContent = "アップロード中...";

          try {
            const photoPath = await uploadClaimPhoto(photoFile);
            const { error: insErr } = await supabaseClient
              .from("mission_submissions")
              .insert({
                mission_id: mission.id,
                team_id: currentTeamId,
                station_id: stationId,
                photo_path: photoPath
              });

            if (insErr) throw insErr;

            // 全チーム提出したかチェックし、揃っていたら自動で集計＆報酬付与
            const { data: latestSubs } = await supabaseClient
              .from("mission_submissions")
              .select("id")
              .eq("mission_id", mission.id);

            if (totalTeamsCount > 0 && (latestSubs || []).length >= totalTeamsCount) {
              const { error: resErr } = await supabaseClient.rpc("resolve_mission", {
                p_mission_id: mission.id
              });
              if (resErr) {
                alert("提出は完了しましたが、自動集計でエラーが発生しました：" + resErr.message);
              } else {
                alert("全チームの提出が揃いました！自動集計と報酬付与が完了しました。");
              }
            } else {
              alert("ミッションの提出が完了しました！");
            }

            await showMissionTab(content, forceTestMissionIds);
          } catch (err) {
            alert("提出エラー：" + err.message);
            submitBtn.disabled = false;
            submitBtn.textContent = "駅と写真を提出する";
          }
        };

        actionArea.append(stationLabel, stationSelect, photoLabel, photoInput, submitBtn);
      }

      // 締切後またはテストモード中なら手動集計ボタンも保険で表示
      if (canResolveNow) {
        const resolveBtn = document.createElement("button");
        resolveBtn.textContent = "（手動）集計して2位に報酬区を付与する";
        resolveBtn.className = "secondary";
        resolveBtn.style.marginTop = "10px";
        resolveBtn.onclick = async () => {
          resolveBtn.disabled = true;
          const { error: resErr } = await supabaseClient.rpc("resolve_mission", {
            p_mission_id: mission.id
          });
          if (resErr) {
            alert("集計エラー：" + resErr.message);
            resolveBtn.disabled = false;
            return;
          }
          alert("集計が完了し、2位のチームに報酬区を付与しました！");
          await showMissionTab(content, forceTestMissionIds);
        };
        actionArea.appendChild(resolveBtn);
      }
    }

    card.append(heading, themeText, scopeText, timeInfo, phaseText, actionArea);
    listEl.appendChild(card);
  }

  claimTimerInterval = setInterval(() => {
    timerUpdaters.forEach(fn => fn());
  }, 1000);
}
// ----------------------------------------
// タブ切り替え
// ----------------------------------------
// 今後の獲得型カード4種もここに定義を追加するだけで拡張できます
const CARD_DEFINITIONS = {
  location_reveal: {
    name: "位置開示カード",
    icon: "📍",
    shortDesc: "相手チームの現在地を開示（自チームのみ）"
  }
};

function formatCardTime(isoString) {
  if (!isoString) return "";
  const d = new Date(isoString);
  return d.toLocaleTimeString("ja-JP", {
    timeZone: "Asia/Tokyo",
    hour: "2-digit",
    minute: "2-digit"
  });
}

async function showCardTab(content) {
  content.innerHTML = `<h2>カード</h2><p>読み込み中...</p>`;

  if (!joinedGameId) {
    content.innerHTML = "<p>ゲームに参加していません。</p>";
    return;
  }

  try {
    const [
      { data: tabData, error: tabError },
      { data: teams, error: teamError }
    ] = await Promise.all([
      supabaseClient.rpc("get_card_tab_data", { p_game_id: joinedGameId }),
      supabaseClient
        .from("teams")
        .select("id, name, code")
        .eq("game_id", joinedGameId)
        .order("code")
    ]);

    if (tabError) throw tabError;
    if (teamError) throw teamError;

    const myCards = tabData.my_cards || [];
    const incomingEffects = tabData.incoming_effects || [];
    const otherTeams = (teams || []).filter(t => t.id !== currentTeamId);

    content.innerHTML = `<h2>カード</h2>`;

    // -------------------------------------------------
    // 1. 上部：今、自チームにかけられているカードの効果
    // -------------------------------------------------
    if (incomingEffects.length > 0) {
      const banner = document.createElement("div");
      banner.className = "card-effect-banner";

      const bTitle = document.createElement("h3");
      bTitle.textContent = "⚠️ あなたのチームに発動中のカード効果";
      bTitle.style.margin = "0 0 8px";
      bTitle.style.color = "#dc2626";
      banner.appendChild(bTitle);

      incomingEffects.forEach(eff => {
        if (eff.kind === "location_request") {
          const box = document.createElement("div");
          box.style.background = "white";
          box.style.borderRadius = "10px";
          box.style.padding = "12px";
          box.style.marginTop = "8px";
          box.style.border = "1px solid #fecaca";

          const desc = document.createElement("p");
          desc.style.margin = "0 0 8px";
          desc.innerHTML = `<strong>${eff.sender_team_name}</strong> から <strong>位置開示カード</strong> を使われました（${formatCardTime(eff.created_at)}）。<br><span style="font-size:12px;color:#555;">※回答は ${eff.sender_team_name} にのみ表示されます</span>`;

          const radioWrap = document.createElement("div");
          radioWrap.innerHTML = `
            <label style="display:block;margin:6px 0;">
              <input type="radio" name="train-${eff.request_id}" value="yes" checked style="width:auto;">
              電車に乗っている
            </label>
            <label style="display:block;margin:6px 0;">
              <input type="radio" name="train-${eff.request_id}" value="no" style="width:auto;">
              電車に乗っていない
            </label>
          `;

          const trainFields = document.createElement("div");
          trainFields.innerHTML = `
            <input type="text" id="st-${eff.request_id}" placeholder="最寄り駅（例：新宿駅）">
            <input type="text" id="ln-${eff.request_id}" placeholder="乗っている路線（例：山手線）">
            <input type="text" id="tm-${eff.request_id}" placeholder="終着駅（例：池袋駅）">
          `;

          const spotFields = document.createElement("div");
          spotFields.style.display = "none";
          spotFields.innerHTML = `
            <input type="text" id="sp-${eff.request_id}" placeholder="近くの有名なスポット（例：東京タワー）">
          `;

          radioWrap.addEventListener("change", () => {
            const isTrain = box.querySelector(`input[name="train-${eff.request_id}"]:checked`).value === "yes";
            trainFields.style.display = isTrain ? "block" : "none";
            spotFields.style.display = isTrain ? "none" : "block";
          });

          const sendBtn = document.createElement("button");
          sendBtn.textContent = "位置情報を送信する";
          sendBtn.style.background = "#dc2626";
          sendBtn.onclick = async () => {
            const isTrain = box.querySelector(`input[name="train-${eff.request_id}"]:checked`).value === "yes";
            const st = document.getElementById(`st-${eff.request_id}`).value.trim();
            const ln = document.getElementById(`ln-${eff.request_id}`).value.trim();
            const tm = document.getElementById(`tm-${eff.request_id}`).value.trim();
            const sp = document.getElementById(`sp-${eff.request_id}`).value.trim();

            if (isTrain && (!st || !ln || !tm)) {
              alert("最寄り駅・路線・終着駅をすべて入力してください。");
              return;
            }
            if (!isTrain && !sp) {
              alert("有名なスポットを入力してください。");
              return;
            }

            sendBtn.disabled = true;
            sendBtn.textContent = "送信中...";

            const { error } = await supabaseClient.rpc("answer_location_reveal_card", {
              p_request_id: eff.request_id,
              p_is_on_train: isTrain,
              p_nearest_station: isTrain ? st : null,
              p_train_line: isTrain ? ln : null,
              p_terminal_station: isTrain ? tm : null,
              p_famous_spot: !isTrain ? sp : null
            });

            if (error) {
              alert("送信エラー：" + error.message);
              sendBtn.disabled = false;
              sendBtn.textContent = "位置情報を送信する";
              return;
            }

            alert("送信しました！");
            await showCardTab(content);
          };

          box.append(desc, radioWrap, trainFields, spotFields, sendBtn);
          banner.appendChild(box);
        }
      });

      content.appendChild(banner);
    } else {
      const noEffect = document.createElement("div");
      noEffect.className = "status";
      noEffect.style.fontSize = "13px";
      noEffect.textContent = "現在、あなたのチームにかけられているカード効果はありません。";
      content.appendChild(noEffect);
    }

    // -------------------------------------------------
    // 2. カード使用パネル（未使用カードをタップした時に表示）
    // -------------------------------------------------
    const actionPanel = document.createElement("div");
    content.appendChild(actionPanel);

    // -------------------------------------------------
    // 3. 所持カード一覧（模様付きタイル表示）
    // -------------------------------------------------
    const unusedCount = myCards.filter(c => c.status === "unused").length;
    const gridTitle = document.createElement("h3");
    gridTitle.textContent = `所持カード（未使用 ${unusedCount}枚）`;
    gridTitle.style.marginBottom = "4px";
    content.appendChild(gridTitle);

    const gridHint = document.createElement("p");
    gridHint.textContent = "未使用のカードをタップして効果を発動できます。";
    gridHint.style.fontSize = "12px";
    gridHint.style.color = "#666";
    gridHint.style.margin = "0 0 8px";
    content.appendChild(gridHint);

    const grid = document.createElement("div");
    grid.className = "card-grid";

    myCards.forEach(card => {
      const def = CARD_DEFINITIONS[card.card_type] || {
        name: card.card_type,
        icon: "🃏",
        shortDesc: ""
      };

      const tile = document.createElement("div");
      tile.className = `game-card-tile ${card.status}`;

      const badge = document.createElement("span");
      badge.className = "card-badge";
      if (card.status === "unused") badge.textContent = "未使用";
      else if (card.status === "active") badge.textContent = "発動中";
      else badge.textContent = "使用済み";

      const title = document.createElement("div");
      title.className = "card-title";
      title.textContent = `${def.icon} ${def.name}`;

      const meta = document.createElement("div");
      meta.className = "card-meta";

      if (card.status === "unused") {
        meta.textContent = def.shortDesc;
        tile.onclick = () => {
          actionPanel.innerHTML = "";
          const panel = document.createElement("div");
          panel.className = "card-modal-panel";

          const pTitle = document.createElement("h3");
          pTitle.textContent = `${def.icon} ${def.name} を使用`;
          pTitle.style.margin = "0 0 8px";

          if (otherTeams.length === 0) {
            panel.append(pTitle, "対象となる他チームがありません。");
            actionPanel.appendChild(panel);
            return;
          }

          const select = document.createElement("select");
          select.style.width = "100%";
          select.style.padding = "10px";
          select.style.margin = "6px 0";
          select.style.fontSize = "16px";
          otherTeams.forEach(t => {
            const opt = document.createElement("option");
            opt.value = t.id;
            opt.textContent = t.name;
            select.appendChild(opt);
          });

          const fireBtn = document.createElement("button");
          fireBtn.textContent = "このカードを消費して発動する";
          fireBtn.onclick = async () => {
            const tName = select.options[select.selectedIndex].textContent;
            if (!confirm(`「${tName}」に ${def.name} を使いますか？`)) return;

            fireBtn.disabled = true;
            fireBtn.textContent = "発動中...";
            const { error } = await supabaseClient.rpc("use_location_reveal_card_by_id", {
              p_card_id: card.id,
              p_target_team_id: select.value
            });
            if (error) {
              alert("発動エラー：" + error.message);
              fireBtn.disabled = false;
              fireBtn.textContent = "このカードを消費して発動する";
              return;
            }
            alert(`${tName} に ${def.name} を発動しました！`);
            await showCardTab(content);
          };

          const cancelBtn = document.createElement("button");
          cancelBtn.textContent = "キャンセル";
          cancelBtn.className = "secondary";
          cancelBtn.onclick = () => { actionPanel.innerHTML = ""; };

          panel.append(pTitle, select, fireBtn, cancelBtn);
          actionPanel.appendChild(panel);
          panel.scrollIntoView({ behavior: "smooth", block: "nearest" });
        };
      } else if (card.status === "active") {
        const usedTime = formatCardTime(card.used_at);
        const expireText = card.expires_at ? `\n期限：${formatCardTime(card.expires_at)}` : "";
        meta.innerHTML =
          `対象：<strong>${card.target_team_name || "不明"}</strong><br>` +
          `使用時刻：${usedTime}${expireText}<br>` +
          `${card.effect_summary || "効果発動中..."}`;
      } else {
        // 使用済み（灰色）— 使用時刻と得た情報を表示
        const usedTime = formatCardTime(card.used_at);
        let infoHtml = "";
        const r = card.result_data;
        if (r && card.card_type === "location_reveal") {
          if (r.is_on_train) {
            infoHtml =
              `駅：${r.nearest_station}<br>` +
              `路線：${r.train_line}<br>` +
              `終着：${r.terminal_station}`;
          } else {
            infoHtml = `スポット：${r.famous_spot}`;
          }
        } else if (card.effect_summary) {
          infoHtml = card.effect_summary;
        }
        meta.innerHTML =
          `対象：${card.target_team_name || "-"}（${usedTime}使用）<br>` +
          `${infoHtml}`;
      }

      tile.append(badge, title, meta);
      grid.appendChild(tile);
    });

    content.appendChild(grid);
  } catch (err) {
    content.innerHTML = `<p>カード情報の取得エラー：${err.message}</p>`;
  }
}
async function showGameTab(tab) {
  document.querySelectorAll(
    "#game-screen .bottom-nav button"
  ).forEach(button => {
    button.classList.toggle(
      "active",
      button.dataset.tab === tab
    );
  });

  const content = document.getElementById("game-tab-content");
  const topInfo = document.getElementById("top-info");

  if (!content) return;

  if (topInfo) {
    topInfo.style.display = tab === "team" ? "block" : "none";
  }

  if (claimTimerInterval) {
    clearInterval(claimTimerInterval);
    claimTimerInterval = null;
  }

  content.innerHTML = "";

  if (tab === "team") {
    await showTeamTab(content);
    return;
  }

  if (tab === "score") {
    await showScoreTab(content);
    return;
  }

  if (tab === "map") {
    await showMapTab(content);
    return;
  }

 if (tab === "auth") {
    await showClaimTab(content);
    return;
  }

if (tab === "mission") {
    await showMissionTab(content);
    return;
  }


  if (tab === "card") {
    await showCardTab(content);
    return;
  }
}

// ----------------------------------------
// ゲーム画面
// ----------------------------------------

function showGameScreen() {

  if (gameCheckTimer) {
    clearTimeout(gameCheckTimer);
    gameCheckTimer = null;
  }

  document.getElementById("create-section").style.display = "none";
  document.getElementById("list-section").style.display = "none";
  document.getElementById("join-section").style.display = "none";
  document.getElementById("start-section").style.display = "none";
  document.getElementById("top-info").style.display = "none";
  document.getElementById("message").style.display = "none";

  document.getElementById("game-screen").style.display = "block";

  document.getElementById("game-heading").textContent = currentGameTitle;
  document.getElementById("game-team").textContent =
    "チーム：" + currentTeamName;
  document.getElementById("game-player").textContent =
    "プレイヤー：" + myNickname;

  showGameTab("team");
}

async function checkGameStatus() {
  if (!joinedGameId) return;

  const { data: game, error } = await supabaseClient
    .from("games")
    .select("title, status, started_at")
    .eq("id", joinedGameId)
    .maybeSingle();

  if (error) {
    showMessage("ゲーム状態取得エラー：" + error.message);
    gameCheckTimer = setTimeout(checkGameStatus, 5000);
    return;
  }

  if (!game) return;

  currentGameTitle = game.title;

  if (game.status === "finished") {
    showMessage("このゲームは終了しています。");
    return;
  }

  if (game.status === "active" && game.started_at) {
    const startTime = new Date(game.started_at);
    const remaining = Math.ceil(
      (startTime - new Date()) / 1000
    );

    if (remaining > 0) {
      showMessage("ゲーム開始まで " + remaining + " 秒です。");
      gameCheckTimer = setTimeout(checkGameStatus, 250);
      return;
    }

    showGameScreen();
    return;
  }

  showMessage(
    game.status === "ready"
      ? "START受付中です。全員のSTARTを待っています。"
      : "参加者を待っています。"
  );

  gameCheckTimer = setTimeout(checkGameStatus, 3000);
}

function startGameWatcher() {
  if (gameCheckTimer) {
    clearTimeout(gameCheckTimer);
  }

  checkGameStatus();
}

async function startGame() {
  if (!joinedGameId) {
    showMessage("先にゲームへ参加してください。");
    return;
  }

  const button = document.getElementById("start-game");
  button.disabled = true;

  const { data, error } = await supabaseClient.rpc("start_game", {
    p_game_id: joinedGameId
  });

  if (error) {
    button.disabled = false;
        button.disabled = false;
    showMessage("STARTエラー：" + error.message);
    return;
  }

  if (data.status === "active") {
    showMessage("全員のSTARTが完了しました！");
  } else {
    showMessage(
      "START受付済み：" + data.ready_count + " / " +
      data.total_count + " 人"
    );
  }

  startGameWatcher();
}

// ----------------------------------------
// 参加情報の復元
// ----------------------------------------

async function restoreParticipation() {
  showMessage("参加情報を確認中...");

  const { data: participants, error } = await supabaseClient
    .from("participants")
    .select("id, game_id, nickname, team_id, joined_at")
    .eq("auth_user_id", currentUser.id)
    .is("left_at", null)
    .order("joined_at", { ascending: false });

  if (error) {
    showMessage("参加情報取得エラー：" + error.message);
    return false;
  }

  if (!participants || participants.length === 0) {
    showMessage("参加情報が見つかりません。");
    return false;
  }

  for (const participant of participants) {
    const { data: game, error: gameError } = await supabaseClient
      .from("games")
      .select("id, title, game_date, status, started_at")
      .eq("id", participant.game_id)
      .maybeSingle();

    if (gameError) {
      showMessage("ゲーム取得エラー：" + gameError.message);
      return false;
    }

    if (!game) continue;

    const { data: team, error: teamError } = await supabaseClient
      .from("teams")
      .select("name, code")
      .eq("id", participant.team_id)
      .maybeSingle();

    if (teamError) {
      showMessage("チーム取得エラー：" + teamError.message);
      return false;
    }

    if (!team) continue;

    joinedGameId = game.id;
    selectedGameId = game.id;
    myNickname = participant.nickname;
    currentTeamId = participant.team_id;

    updateTopInfo(game.title, team.name, team.code, myNickname);

    hideJoinScreens();
    document.getElementById("create-section").style.display = "none";

    document.getElementById("selected-game").textContent =
      "参加中：" + game.title;

    document.getElementById("my-status").textContent =
      "参加済み：" + myNickname + " ／ " +
      team.name + "（" + team.code + "）";

    const canEdit = ["recruiting", "ready"].includes(game.status);

    document.getElementById("team-settings").style.display =
      canEdit ? "block" : "none";

    document.getElementById("start-game").disabled =
      game.status !== "recruiting" && game.status !== "ready";

    if (canEdit) {
      document.getElementById("team-name").value = team.name;
    }

    if (game.status === "finished") {
      showMessage("このゲームは終了しています。");
    } else {
      startGameWatcher();
    }

    return true;
  }

  showMessage(
    "参加情報はありますが、ゲームまたはチームを取得できませんでした。"
  );

  return false;
}

// ----------------------------------------
// 初期化
// ----------------------------------------

async function initializeApp() {
  try {
    const { data, error } = await supabaseClient.auth.getSession();

    if (error) throw error;

    if (data.session) {
      currentUser = data.session.user;
    } else {
      const { data: loginData, error: loginError } =
        await supabaseClient.auth.signInAnonymously();

      if (loginError) throw loginError;
      currentUser = loginData.user;
    }

    document.getElementById("login-status").textContent = "ログイン済み";

    document.getElementById("create-game").onclick = createGame;
    document.getElementById("refresh-games").onclick = loadGames;
    document.getElementById("join-game").onclick = joinGame;
    document.getElementById("start-game").onclick = startGame;
    document.getElementById("rename-team").onclick = renameTeam;

    document.querySelectorAll("#game-screen .bottom-nav button")
      .forEach(button => {
        button.onclick = () => showGameTab(button.dataset.tab);
      });

    const restored = await restoreParticipation();

    if (!restored) {
      await loadGames();
    }

  } catch (error) {
    showMessage("初期化エラー：" + error.message);
  }
}

initializeApp();
        
