// =========================
// QUIZ + RPG STATE
// =========================

let currentQuestionIndex = 0;
let score = 0;
let combo = 0;

let level = 1;
let xp = 0;

let questions = [];

let answered = false;

let questionStartTime = 0;

let critThreshold = 5;

// =========================
// PLAYER
// =========================

const player = {
  hp: 100,
  maxHp: 100
};

// =========================
// ENEMIES
// =========================

const enemies = [
  {
    name: "Slime",
    emoji: "🟢",
    hp: 30,
    attack: 5
  },

  {
    name: "Goblin",
    emoji: "👺",
    hp: 50,
    attack: 8
  },

  {
    name: "Ghost",
    emoji: "👻",
    hp: 70,
    attack: 12
  },

  {
    name: "Dragon",
    emoji: "🐉",
    hp: 120,
    attack: 20
  }
];

let currentEnemy = null;

// =========================
// START
// =========================

window.addEventListener("DOMContentLoaded", () => {

  // =========================
  // DOM ELEMENTS
  // =========================

  const jpText = document.getElementById("jpText");
  const enText = document.getElementById("enText");

  const answerInput = document.getElementById("answerInput");

  const feedback = document.getElementById("feedback");

  const nextBtn = document.getElementById("nextBtn");

  const tryAgainBtn = document.getElementById("tryAgainBtn");

  const choicesContainer = document.getElementById("choicesText");

  const pointsEl = document.getElementById("points");
  const comboEl = document.getElementById("combo");

  const levelEl = document.getElementById("level");

  const xpBar = document.getElementById("xpBar");
  const xpText = document.getElementById("xpText");

  // =========================
  // BATTLE UI
  // =========================

  const playerHpBar = document.getElementById("playerHpBar");
  const playerHpText = document.getElementById("playerHpText");

  const enemyHpBar = document.getElementById("enemyHpBar");
  const enemyHpText = document.getElementById("enemyHpText");

  const enemyName = document.getElementById("enemyName");
  const enemySprite = document.getElementById("enemySprite");

  const battleLog = document.getElementById("battleLog");

  // =========================
  // CONFETTI
  // =========================

  const confettiCanvas = document.getElementById("confettiCanvas");

  const ctx = confettiCanvas.getContext("2d");

  let confettiParticles = [];

  // =========================
  // EVENT LISTENERS
  // =========================

  document
    .getElementById("startBtn")
    .addEventListener("click", startQuiz);

  nextBtn.addEventListener("click", () => {

    if (answered) {

      currentQuestionIndex++;

      loadNextQuestion();

    }

  });

  answerInput.addEventListener("keydown", function (e) {

    if (e.key === "Enter") {

      if (!answered) {

        checkAnswer();

      } else if (!nextBtn.disabled) {

        nextBtn.click();

      }

    }

  });

  tryAgainBtn.addEventListener("click", tryAgain);

  // =========================
  // LOAD SAVE
  // =========================

  loadProgress();

  // =========================
  // LOAD CSV
  // =========================

  fetch("questions.csv")
    .then((response) => response.text())

    .then((data) => {

      questions = parseCSV(data);

      shuffleArray(questions);

    })

    .catch((err) => {

      console.error("Failed to load questions.csv:", err);

    });

  // =========================
  // CONFETTI SETUP
  // =========================

  function resizeCanvas() {

    confettiCanvas.width = window.innerWidth;

    confettiCanvas.height = window.innerHeight;

  }

  window.addEventListener("resize", resizeCanvas);

  resizeCanvas();

  setInterval(drawConfetti, 30);

  // =========================
  // START QUIZ
  // =========================

  function startQuiz() {

   const quizScreen =
  document.getElementById("quizScreen");

const startScreen =
  document.getElementById("startScreen");

quizScreen.classList.remove("hidden");
quizScreen.classList.add("active");

startScreen.classList.remove("active");
startScreen.classList.add("hidden");

    currentQuestionIndex = 0;

    score = 0;

    combo = 0;

    answered = false;

    player.hp = player.maxHp;

    spawnEnemy();

    updateStats();

    loadNextQuestion();

  }

  // =========================
  // CSV
  // =========================

  function parseCSV(data) {

    const lines = data.trim().split("\n");

    return lines.slice(1).map((line) => {

      const [jp, en] = line.split(",");

      return {
        jp: jp.trim(),
        en: en.trim()
      };

    });

  }

  // =========================
  // LOAD QUESTION
  // =========================

  function loadNextQuestion() {

    if (questions.length === 0) {

      jpText.textContent = "No questions loaded.";

      enText.textContent = "";

      answerInput.disabled = true;

      return;

    }

    if (currentQuestionIndex >= questions.length) {

      currentQuestionIndex = 0;

      shuffleArray(questions);

    }

    const question = questions[currentQuestionIndex];

    jpText.textContent = question.jp;

    enText.textContent = question.en;

    speak(question.en);

    questionStartTime = Date.now();

    if (choicesContainer) {

      choicesContainer.innerHTML = "";

    }

    answerInput.value = "";

    answerInput.disabled = false;

    answerInput.focus();

    feedback.textContent = "";

    nextBtn.disabled = true;

    tryAgainBtn.style.display = "none";

    answered = false;

  }

  // =========================
  // CHECK ANSWER
  // =========================

  function checkAnswer() {

    if (answered) return;

    answered = true;

    const userAnswer =
      answerInput.value.trim().toLowerCase();

    const correctAnswer =
      questions[currentQuestionIndex]
      .en
      .trim()
      .toLowerCase();

    const secondsTaken =
      (Date.now() - questionStartTime) / 1000;

    // =========================
    // CORRECT
    // =========================

    if (userAnswer === correctAnswer) {

      combo++;

      score++;

      let damage =
        Math.max(
          1,
          Math.floor(30 / secondsTaken)
        );

      let criticalHit = false;

      // =========================
      // CRITICAL HIT
      // =========================

      if (combo >= critThreshold) {

        damage *= 2;

        criticalHit = true;

        if (critThreshold < 20) {

          critThreshold *= 2;

        }

      }

      currentEnemy.hp -= damage;

      if (currentEnemy.hp < 0) {

        currentEnemy.hp = 0;

      }

      // =========================
      // DAMAGE FX
      // =========================

      showFloatingDamage(
        `-${damage}`,
        "red"
      );

      // =========================
      // FEEDBACK
      // =========================

      if (criticalHit) {

        battleLog.innerHTML =
          `💥 CRITICAL HIT! You dealt ${damage} damage!`;

      } else {

        battleLog.innerHTML =
          `⚔️ You dealt ${damage} damage!`;

      }

      feedback.innerHTML =
        "✔️ <strong>Correct!</strong>";

      feedback.style.color = "green";

      gainXP(1);

      updateStats();

      updateBattleUI();

      // =========================
      // ENEMY DEFEATED
      // =========================

      if (currentEnemy.hp <= 0) {

        enemyDefeated();

        return;

      }

      answerInput.disabled = true;

      nextBtn.disabled = false;

    }

    // =========================
    // WRONG
    // =========================

    else {

      combo = 0;

      critThreshold = 5;

      player.hp -= currentEnemy.attack;

      if (player.hp < 0) {

        player.hp = 0;

      }

      showFloatingDamage(
        `-${currentEnemy.attack}`,
        "orange"
      );

      battleLog.innerHTML =
        `💢 ${currentEnemy.name} attacked you for ${currentEnemy.attack} damage!`;

      feedback.innerHTML =
        `✖️ <strong>Wrong!</strong><br>Correct answer: ${correctAnswer}`;

      feedback.style.color = "red";

      updateBattleUI();

      // =========================
      // PLAYER DEAD
      // =========================

      if (player.hp <= 0) {

        playerDefeated();

        return;

      }

      answerInput.disabled = true;

      nextBtn.disabled = true;

      tryAgainBtn.style.display = "inline-block";

    }

  }

  // =========================
  // TRY AGAIN
  // =========================

  function tryAgain() {

    feedback.textContent = "";

    answerInput.disabled = false;

    answerInput.value = "";

    answerInput.focus();

    tryAgainBtn.style.display = "none";

    answered = false;

  }

  // =========================
  // SPAWN ENEMY
  // =========================

  function spawnEnemy() {

    const randomEnemy =
      enemies[
        Math.floor(Math.random() * enemies.length)
      ];

    currentEnemy = {

      ...randomEnemy,

      hp: randomEnemy.hp + (level * 5),

      maxHp: randomEnemy.hp + (level * 5)

    };

    enemyName.textContent = currentEnemy.name;

    enemySprite.textContent = currentEnemy.emoji;

    updateBattleUI();

    battleLog.innerHTML =
      `⚔️ A wild ${currentEnemy.name} appeared!`;

  }

  // =========================
  // UPDATE UI
  // =========================

  function updateBattleUI() {

    playerHpText.textContent =
      `${player.hp} / ${player.maxHp}`;

    playerHpBar.style.width =
      `${(player.hp / player.maxHp) * 100}%`;

    enemyHpText.textContent =
      `${currentEnemy.hp} / ${currentEnemy.maxHp}`;

    enemyHpBar.style.width =
      `${(currentEnemy.hp / currentEnemy.maxHp) * 100}%`;

  }

  // =========================
  // ENEMY DEFEATED
  // =========================

  function enemyDefeated() {

    battleLog.innerHTML =
      `🏆 You defeated ${currentEnemy.name}!`;

    gainXP(5);

    triggerConfetti();

    setTimeout(() => {

      spawnEnemy();

      currentQuestionIndex++;

      loadNextQuestion();

    }, 1500);

  }

  // =========================
  // PLAYER DEFEATED
  // =========================

  function playerDefeated() {

    battleLog.innerHTML =
      "💀 You were defeated!";

    answerInput.disabled = true;

    nextBtn.disabled = true;

    setTimeout(() => {

      player.hp = player.maxHp;

      combo = 0;

      critThreshold = 5;

      spawnEnemy();

      loadNextQuestion();

      answerInput.disabled = false;

      updateBattleUI();

    }, 2500);

  }

  // =========================
  // XP SYSTEM
  // =========================

  function gainXP(amount) {

    let levelBefore = level;

    xp += amount;

    while (xp >= xpToNextLevel(level)) {

      xp -= xpToNextLevel(level);

      level++;

      feedback.innerHTML +=
        `<br>🎉 Level Up! You are now level ${level}`;

    }

    if (level > levelBefore) {

      triggerConfetti();

    }

    saveProgress();

    updateStats();

  }

  function xpToNextLevel(currentLevel) {

    let xpRequired = 3;

    for (let i = 2; i <= currentLevel; i++) {

      xpRequired += i;

    }

    return xpRequired;

  }

  // =========================
  // UPDATE STATS
  // =========================

  function updateStats() {

    pointsEl.textContent = score;

    comboEl.textContent = combo;

    levelEl.textContent = level;

    const needed =
      xpToNextLevel(level);

    const percent =
      (xp / needed) * 100;

    xpBar.style.width =
      `${Math.min(percent, 100)}%`;

    xpText.textContent =
      `${xp} / ${needed}`;

  }

  // =========================
  // SAVE
  // =========================

  function saveProgress() {

    localStorage.setItem(
      "eventSxpr",
      xp
    );

    localStorage.setItem(
      "eventSlevelr",
      level
    );

    localStorage.setItem(
      "eventSplayerHp",
      player.hp
    );

  }

  // =========================
  // LOAD
  // =========================

  function loadProgress() {

    const savedXP =
      localStorage.getItem("eventSxpr");

    const savedLevel =
      localStorage.getItem("eventSlevelr");

    const savedHp =
      localStorage.getItem("eventSplayerHp");

    if (savedXP !== null) {

      xp = parseInt(savedXP, 10);

    }

    if (savedLevel !== null) {

      level = parseInt(savedLevel, 10);

    }

    if (savedHp !== null) {

      player.hp = parseInt(savedHp, 10);

    }

    updateStats();

  }

  // =========================
  // UTILS
  // =========================

  function shuffleArray(array) {

    for (let i = array.length - 1; i > 0; i--) {

      const j =
        Math.floor(Math.random() * (i + 1));

      [array[i], array[j]] =
      [array[j], array[i]];

    }

  }

  // =========================
  // SPEECH
  // =========================

  function speak(text) {

    if (!text) return;

    const utterance =
      new SpeechSynthesisUtterance(text);

    utterance.lang = "en-UK";

    speechSynthesis.speak(utterance);

  }

  // =========================
  // FLOATING DAMAGE
  // =========================

  function showFloatingDamage(
    text,
    color = "red"
  ) {

    const damage =
      document.createElement("div");

    damage.className =
      "floating-damage";

    damage.textContent = text;

    damage.style.color = color;

    damage.style.left =
      `${Math.random() * 40 + 30}%`;

    damage.style.top =
      `${Math.random() * 20 + 30}%`;

    document.body.appendChild(damage);

    setTimeout(() => {

      damage.remove();

    }, 1000);

  }

  // =========================
  // CONFETTI
  // =========================

  function triggerConfetti() {

    for (let i = 0; i < 100; i++) {

      confettiParticles.push({

        x: Math.random() * window.innerWidth,

        y: Math.random() * -20,

        r: Math.random() * 6 + 2,

        d: Math.random() * 5 + 1,

        color:
          "hsl(" +
          Math.floor(Math.random() * 360) +
          ", 100%, 70%)",

        tilt:
          Math.random() * 10 - 10

      });

    }

  }

  function drawConfetti() {

    ctx.clearRect(
      0,
      0,
      confettiCanvas.width,
      confettiCanvas.height
    );

    confettiParticles.forEach((p) => {

      ctx.beginPath();

      ctx.fillStyle = p.color;

      ctx.arc(
        p.x,
        p.y,
        p.r,
        0,
        Math.PI * 2,
        true
      );

      ctx.fill();

    });

    updateConfetti();

  }

  function updateConfetti() {

    for (let i = 0; i < confettiParticles.length; i++) {

      const p = confettiParticles[i];

      p.y += p.d;

      p.x += Math.sin(p.tilt) * 2;

      if (p.y > confettiCanvas.height) {

        confettiParticles.splice(i, 1);

        i--;

      }

    }

  }

});
