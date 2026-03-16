/* ============================================
   CodeQuiz Arena — Full-Stack JavaScript
   Works with Node.js backend and SQLite database
   ============================================ */

(function () {
  "use strict";

  /* ---------- API CONFIGURATION ---------- */
  const API_BASE_URL = 'http://localhost:5000/api';
  let authToken = localStorage.getItem('authToken');
  // Socket.IO for realtime features (participants, leaderboard)
  var socket = null;
  function initSocket() {
    try {
      socket = io();
    } catch (e) {
      console.warn('Socket.IO not available', e);
      return;
    }

    socket.on('connect', () => {
      console.log('Connected to realtime server');
    });

    socket.on('participants', ({ language, count }) => {
      var el = document.querySelector('.lang-participants[data-lang="' + language + '"]');
      if (el) el.textContent = count + (count === 1 ? ' participant' : ' participants');
    });

    socket.on('leaderboardUpdate', (rows) => {
      console.log('Leaderboard update', rows);
      // Could update a leaderboard UI here; for now we log.
    });

    socket.on('newAttempt', (data) => {
      // Simple visual cue can be implemented here
      console.log('New attempt in', data.language, data);
    });
  }
  
  /* ---------- STATE ---------- */
  var currentScreen = "login";
  var userData = null;
  var selectedLang = null;
  var questions = [];
  var currentQ = 0;
  var answers = [];
  var timerInterval = null;
  var timeLeft = 30;
  var QUESTION_TIME = 30;

  /* ---------- DOM REFERENCES ---------- */
  var screens = {
    landing:  document.getElementById("screen-landing"),
    login:    document.getElementById("screen-login"),
    language: document.getElementById("screen-language"),
    quiz:     document.getElementById("screen-quiz"),
    results:  document.getElementById("screen-results"),
    history:  document.getElementById("screen-history")
  };

  /* ---------- API HELPER FUNCTIONS ---------- */
  async function apiRequest(endpoint, options = {}) {
    const url = `${API_BASE_URL}${endpoint}`;
    const config = {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers
      },
      ...options
    };

    if (authToken && !config.headers['Authorization']) {
      config.headers['Authorization'] = `Bearer ${authToken}`;
    }

    try {
      const response = await fetch(url, config);

      // Try to parse JSON when content-type indicates JSON; otherwise fall back to text
      const contentType = response.headers.get('content-type') || '';
      let data = null;
      if (contentType.includes('application/json')) {
        try {
          data = await response.json();
        } catch (e) {
          // malformed JSON
          const txt = await response.text();
          throw new Error(txt || 'Invalid JSON response from server');
        }
      } else {
        data = await response.text();
      }

      if (!response.ok) {
        // If data is an object with message, use it; otherwise use text
        const msg = (data && data.message) ? data.message : (typeof data === 'string' ? data : 'API request failed');
        throw new Error(msg);
      }

      return data;
    } catch (error) {
      console.error('API Error:', error);
      throw error;
    }
  }

  async function registerUser(userData) {
    return await apiRequest('/register', {
      method: 'POST',
      body: JSON.stringify(userData)
    });
  }

  async function loginUser(credentials) {
    const data = await apiRequest('/login', {
      method: 'POST',
      body: JSON.stringify(credentials)
    });
    
    authToken = data.token;
    localStorage.setItem('authToken', authToken);
    return data;
  }

  async function getLanguages() {
    return await apiRequest('/languages');
  }

  async function getQuestions(language) {
    return await apiRequest(`/questions/${language}`);
  }

  async function saveAttempt(attemptData) {
    return await apiRequest('/attempts', {
      method: 'POST',
      body: JSON.stringify(attemptData)
    });
  }

  async function getAttempts() {
    return await apiRequest('/attempts');
  }

  async function getStats() {
    try {
      return await apiRequest('/stats');
    } catch (e) {
      // fallback to anonymous fetch
      const resp = await fetch(API_BASE_URL + '/stats');
      return resp.json();
    }
  }

  /* ---------- AUTHENTICATION CHECK ---------- */
  function checkAuth() {
    if (authToken) {
      // Verify token is still valid by making a simple API call
      apiRequest('/attempts')
        .then(data => {
          // Token is valid, user is logged in
          showScreen("language");
          renderLanguageCards();
        })
        .catch(error => {
          // Token invalid, clear it and show landing
          localStorage.removeItem('authToken');
          authToken = null;
          showScreen("login");
        });
    } else {
      showScreen("login");
    }
  }

  /* ---------- SCREEN SWITCHING ---------- */
  function showScreen(name) {
    Object.keys(screens).forEach(function (k) {
      screens[k].classList.remove("active");
    });
    var map = {
      "landing": "landing",
      "login": "login",
      "language": "language",
      "quiz": "quiz",
      "results": "results",
      "history": "history"
    };
    screens[map[name]].classList.add("active");
    currentScreen = name;
    window.scrollTo(0, 0);
  }

  /* ---------- LANDING ---------- */
  document.getElementById("btn-start-quiz").addEventListener("click", function () {
    showScreen("language");
    renderLanguageCards();
  });

  // Open login screen
  document.getElementById('btn-open-login').addEventListener('click', function () {
    showScreen('login');
  });

  /* ---------- USER FORM REMOVED ---------- */

  /* ---------- LANGUAGE SELECT ---------- */
  document.getElementById("btn-back-to-form").addEventListener("click", function () {
    showScreen("landing");
  });

  document.getElementById('btn-back-to-landing-login').addEventListener('click', function () {
    showScreen('landing');
  });

  // name-based login API helper
  async function loginByName(payload) {
    return await apiRequest('/loginByName', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
  }

  // Login form handler
  document.getElementById('login-form').addEventListener('submit', async function (e) {
    e.preventDefault();
    const fullName = document.getElementById('login-fullName').value.trim();
    const password = document.getElementById('login-password').value.trim();
    if (!fullName) { document.getElementById('err-login-fullName').textContent = 'Name required'; return; }
    if (!password) { document.getElementById('err-login-password').textContent = 'Password required'; return; }

    try {
      const data = await loginByName({ fullName, password });
      authToken = data.token;
      localStorage.setItem('authToken', authToken);
      userData = data.user;
      showScreen('language');
      renderLanguageCards();
    } catch (err) {
      const msg = err.message || 'Login failed';
      document.getElementById('err-login-password').textContent = msg;
    }
  });

  async function renderLanguageCards() {
    try {
      const languages = await getLanguages();
      var grid = document.getElementById("language-grid");
      grid.innerHTML = "";
      
      languages.forEach(function (lang) {
        var card = document.createElement("div");
        card.className = "lang-card";
        card.style.setProperty("--card-accent", lang.color);
        card.dataset.lang = lang.id;
        card.innerHTML =
          '<div class="lang-icon" style="border-color:' + lang.color + ';color:' + lang.color + '">' + lang.icon + '</div>' +
          '<div class="lang-name">' + lang.name + '</div>' +
          '<div class="lang-count">Quiz Available</div>' +
          '<div class="lang-participants" data-lang="' + lang.id + '" style="margin-top:8px;color:var(--fg-dim);font-size:0.9rem;">0 participants</div>';
        card.addEventListener("click", function () {
          startQuiz(lang.id, lang.name);
        });
        grid.appendChild(card);
      });

      // Request server for any initial participant counts via socket
      if (socket && socket.connected) {
        // no-op: server will push updates for rooms when users join
      }
    } catch (error) {
      console.error('Error loading languages:', error);
    }
  }

  document.getElementById("btn-view-history").addEventListener("click", function () {
    showScreen("history");
    renderHistory();
  });

  /* ---------- QUIZ ENGINE ---------- */
  async function startQuiz(langId, langName) {
    try {
      selectedLang = { id: langId, name: langName };
      const questionsData = await getQuestions(langId);
      questions = questionsData.map(q => ({
        q: q.question,
        options: JSON.parse(q.options),
        answer: q.answer
      }));
      
      currentQ = 0;
      answers = new Array(questions.length).fill(-1);
      document.getElementById("quiz-lang-badge").textContent = langName;
      showScreen("quiz");
      renderQuestion();
      startTimer();

      // Join realtime room for this language
      try {
        if (!socket) initSocket();
        socket.emit('joinRoom', { language: langId, username: userData?.fullName || userData?.email || localStorage.getItem('authToken') || 'guest' });
      } catch (e) { console.warn('Socket join failed', e); }
    } catch (error) {
      console.error('Error starting quiz:', error);
      alert('Failed to load quiz questions. Please try again.');
    }
  }

  function renderQuestion() {
    if (questions.length === 0) return;
    var q = questions[currentQ];
    document.getElementById("quiz-question").textContent = q.q;
    document.getElementById("quiz-progress-text").textContent = "Question " + (currentQ + 1) + " / " + questions.length;
    document.getElementById("quiz-progress-fill").style.width = ((currentQ + 1) / questions.length * 100) + "%";

    var optionsEl = document.getElementById("quiz-options");
    optionsEl.innerHTML = "";
    q.options.forEach(function (opt, i) {
      var btn = document.createElement("button");
      btn.className = "quiz-option" + (answers[currentQ] === i ? " selected" : "");
      btn.textContent = opt;
      btn.addEventListener("click", function () {
        answers[currentQ] = i;
        renderQuestion();
      });
      optionsEl.appendChild(btn);
    });

    document.getElementById("btn-prev-q").disabled = currentQ === 0;
    var nextBtn = document.getElementById("btn-next-q");
    nextBtn.textContent = currentQ === questions.length - 1 ? "Finish" : "Next";
  }

  document.getElementById("btn-prev-q").addEventListener("click", function () {
    if (currentQ > 0) { currentQ--; renderQuestion(); resetTimer(); }
  });

  document.getElementById("btn-next-q").addEventListener("click", function () {
    if (currentQ < questions.length - 1) {
      currentQ++;
      renderQuestion();
      resetTimer();
    } else {
      finishQuiz();
    }
  });

  /* ---------- TIMER ---------- */
  function startTimer() {
    timeLeft = QUESTION_TIME;
    updateTimerDisplay();
    clearInterval(timerInterval);
    timerInterval = setInterval(function () {
      timeLeft--;
      updateTimerDisplay();
      if (timeLeft <= 0) {
        if (currentQ < questions.length - 1) {
          currentQ++;
          renderQuestion();
          resetTimer();
        } else {
          finishQuiz();
        }
      }
    }, 1000);
  }

  function resetTimer() {
    clearInterval(timerInterval);
    startTimer();
  }

  function updateTimerDisplay() {
    var el = document.getElementById("timer-text");
    var wrap = document.getElementById("quiz-timer");
    el.textContent = timeLeft + "s";
    wrap.classList.remove("warning", "danger");
    if (timeLeft <= 5) wrap.classList.add("danger");
    else if (timeLeft <= 10) wrap.classList.add("warning");
  }

  /* ---------- RESULTS ---------- */
  async function finishQuiz() {
    clearInterval(timerInterval);

    var correct = 0;
    questions.forEach(function (q, i) {
      if (answers[i] === q.answer) correct++;
    });

    var total = questions.length;
    var wrong = total - correct;
    var pct = Math.round((correct / total) * 100);

    var label, labelClass;
    if (pct >= 80) { label = "🏆 Excellent!"; labelClass = "excellent"; }
    else if (pct >= 50) { label = "👍 Good Job!"; labelClass = "good"; }
    else { label = "📚 Needs Improvement"; labelClass = "needs-improvement"; }

    // Save attempt to database
    try {
      await saveAttempt({
        language: selectedLang.name,
        score: correct + "/" + total,
        percentage: pct
      });
    } catch (error) {
      console.error('Error saving attempt:', error);
    }

    // Leave realtime room when finished
    try {
      if (socket) socket.emit('leaveRoom', { language: selectedLang.id, username: userData?.fullName || userData?.email || 'guest' });
    } catch (e) {}

    showScreen("results");

    document.getElementById("score-percent").textContent = pct + "%";
    document.getElementById("detail-correct").textContent = correct;
    document.getElementById("detail-wrong").textContent = wrong;
    document.getElementById("detail-total").textContent = total;

    var scoreLabelEl = document.getElementById("score-label");
    scoreLabelEl.textContent = label;
    scoreLabelEl.className = "score-label " + labelClass;

    var circumference = 2 * Math.PI * 52;
    var offset = circumference - (pct / 100) * circumference;
    var ringFill = document.getElementById("score-ring-fill");
    ringFill.style.strokeDasharray = circumference;
    ringFill.style.strokeDashoffset = circumference;
    ensureScoreGradient();
    setTimeout(function () {
      ringFill.style.strokeDashoffset = offset;
    }, 100);

    // Show review modal after short delay
    setTimeout(function () {
      openReviewModal();
    }, 800);
  }

  /* ---------- REVIEW MODAL HANDLERS ---------- */
  var reviewState = { rating: 0 };

  function openReviewModal() {
    const modal = document.getElementById('review-modal');
    if (!modal) return;
    modal.style.display = 'flex';
    // reset
    reviewState.rating = 0;
    updateStarUI();
    document.getElementById('review-comment').value = '';
    document.getElementById('review-msg').textContent = '';
  }

  function closeReviewModal() {
    const modal = document.getElementById('review-modal');
    if (!modal) return;
    modal.style.display = 'none';
  }

  function updateStarUI() {
    document.querySelectorAll('#review-stars .btn-star').forEach(function (btn) {
      const v = Number(btn.dataset.value);
      btn.textContent = (v <= reviewState.rating) ? '★' : '☆';
    });
  }

  document.addEventListener('click', function (e) {
    if (e.target && e.target.classList && e.target.classList.contains('btn-star')) {
      reviewState.rating = Number(e.target.dataset.value) || 0;
      updateStarUI();
    }
  });

  document.getElementById('review-skip').addEventListener('click', function () {
    closeReviewModal();
  });

  document.getElementById('review-submit').addEventListener('click', async function () {
    const rating = reviewState.rating || 0;
    const comment = document.getElementById('review-comment').value.trim();
    const features = Array.from(document.querySelectorAll('#review-modal input[type=checkbox]:checked')).map(x => x.value);
    if (!rating) {
      document.getElementById('review-msg').textContent = 'Please select a rating (1-5)';
      return;
    }
    document.getElementById('review-msg').textContent = 'Submitting...';
    try {
      await apiRequest('/reviews', {
        method: 'POST',
        body: JSON.stringify({ rating, comment, features })
      });
      document.getElementById('review-msg').textContent = 'Thanks for the feedback!';
      setTimeout(closeReviewModal, 1000);
    } catch (err) {
      document.getElementById('review-msg').textContent = err.message || 'Failed to submit review';
    }
  });

  function ensureScoreGradient() {
    var svg = document.querySelector(".score-ring");
    if (!svg.querySelector("defs")) {
      var ns = "http://www.w3.org/2000/svg";
      var defs = document.createElementNS(ns, "defs");
      var grad = document.createElementNS(ns, "linearGradient");
      grad.setAttribute("id", "scoreGradient");
      var s1 = document.createElementNS(ns, "stop");
      s1.setAttribute("offset", "0%");
      s1.setAttribute("stop-color", "#22d3ee");
      var s2 = document.createElementNS(ns, "stop");
      s2.setAttribute("offset", "100%");
      s2.setAttribute("stop-color", "#a855f7");
      grad.appendChild(s1);
      grad.appendChild(s2);
      defs.appendChild(grad);
      svg.insertBefore(defs, svg.firstChild);
    }
  }

  document.getElementById("btn-retake").addEventListener("click", function () {
    startQuiz(selectedLang.id, selectedLang.name);
  });

  document.getElementById("btn-change-lang").addEventListener("click", function () {
    showScreen("language");
    renderLanguageCards();
  });

  /* ---------- HISTORY ---------- */
  document.getElementById("btn-back-to-languages").addEventListener("click", function () {
    showScreen("language");
    renderLanguageCards();
  });

  document.getElementById("btn-clear-history").addEventListener("click", function () {
    if (confirm("Clear all attempt history? This will delete your history from the database.")) {
      // In a real implementation, you'd call an API to clear history
      // For now, we'll just refresh the display
      renderHistory();
    }
  });

  async function renderHistory() {
    try {
      // show total users
      try {
        const stats = await getStats();
        const totalEl = document.getElementById('total-users');
        if (totalEl) totalEl.textContent = (stats.users || 0) + ' total users';
      } catch (e) { /* ignore */ }
      const attempts = await getAttempts();
      var tbody = document.getElementById("history-tbody");
      var tableWrap = document.getElementById("history-table-wrap");
      var emptyMsg = document.getElementById("history-empty");

      if (attempts.length === 0) {
        tableWrap.style.display = "none";
        emptyMsg.style.display = "block";
        return;
      }
      tableWrap.style.display = "block";
      emptyMsg.style.display = "none";

      tbody.innerHTML = "";
      attempts.forEach(function (a, i) {
        var pctClass = a.percentage >= 80 ? "high" : a.percentage >= 50 ? "medium" : "low";
        var tr = document.createElement("tr");
        tr.innerHTML =
          "<td>" + (i + 1) + "</td>" +
          "<td>" + escHtml(a.fullName || userData?.fullName || "Unknown") + "</td>" +
          "<td>" + escHtml(a.language) + "</td>" +
          "<td>" + escHtml(a.score) + "</td>" +
          '<td><span class="pct-badge ' + pctClass + '">' + a.percentage + '%</span></td>' +
          "<td>" + escHtml(new Date(a.createdAt).toLocaleString()) + "</td>";
        tbody.appendChild(tr);
      });
    } catch (error) {
      console.error('Error loading history:', error);
      document.getElementById("history-empty").innerHTML = "<p>Error loading history. Please try again.</p>";
      document.getElementById("history-empty").style.display = "block";
    }
  }

  function escHtml(str) {
    var d = document.createElement("div");
    d.textContent = str;
    return d.innerHTML;
  }

  /* ---------- INIT ---------- */
  checkAuth();

  // Initialize realtime socket
  try { initSocket(); } catch (e) { console.warn('Socket init failed', e); }


})();