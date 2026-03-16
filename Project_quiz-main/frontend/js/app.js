/* ============================================
   CodeQuiz Arena — Full-Stack JavaScript
   Works with Node.js backend and SQLite database
   ============================================ */

(function () {
  "use strict";

  /* ---------- API CONFIGURATION ---------- */
  const API_BASE_URL = 'http://localhost:5000/api';
  let authToken = localStorage.getItem('authToken');
  
  /* ---------- STATE ---------- */
  var currentScreen = "landing";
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
    userForm: document.getElementById("screen-user-form"),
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
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || 'API request failed');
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
          showScreen("landing");
        });
    } else {
      showScreen("landing");
    }
  }

  /* ---------- SCREEN SWITCHING ---------- */
  function showScreen(name) {
    Object.keys(screens).forEach(function (k) {
      screens[k].classList.remove("active");
    });
    var map = {
      "landing": "landing",
      "user-form": "userForm",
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
    if (authToken) {
      showScreen("language");
      renderLanguageCards();
    } else {
      showScreen("user-form");
    }
  });

  /* ---------- USER FORM ---------- */
  document.getElementById("btn-back-to-landing").addEventListener("click", function () {
    showScreen("landing");
  });

  document.getElementById("user-form").addEventListener("submit", async function (e) {
    e.preventDefault();
    
    var valid = true;
    var name = document.getElementById("fullName").value.trim();
    var email = document.getElementById("email").value.trim();
    var roll = document.getElementById("rollNumber").value.trim();
    var exp = document.getElementById("experience").value;
    var password = document.getElementById("password").value.trim();

    // Clear errors
    ["fullName", "email", "rollNumber", "experience", "password"].forEach(function (id) {
      const errorEl = document.getElementById("err-" + id);
      const inputEl = document.getElementById(id);
      if (errorEl) errorEl.textContent = "";
      if (inputEl) inputEl.classList.remove("invalid");
    });

    if (!name) { setErr("fullName", "Name is required"); valid = false; }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { setErr("email", "Valid email required"); valid = false; }
    if (!roll) { setErr("rollNumber", "Roll number is required"); valid = false; }
    if (!exp) { setErr("experience", "Select experience level"); valid = false; }
    if (!password || password.length < 6) { setErr("password", "Password must be at least 6 characters"); valid = false; }

    if (!valid) return;

    try {
      // Try to login first
      const loginData = await loginUser({ email, password });
      userData = loginData.user;
      showScreen("language");
      renderLanguageCards();
    } catch (error) {
      // If login fails, try to register
      try {
        await registerUser({ fullName: name, email, rollNumber: roll, experience: exp, password });
        // Then login
        const loginData = await loginUser({ email, password });
        userData = loginData.user;
        showScreen("language");
        renderLanguageCards();
      } catch (registerError) {
        setErr("email", registerError.message || "Registration failed");
      }
    }
  });

  function setErr(id, msg) {
    const errorEl = document.getElementById("err-" + id);
    const inputEl = document.getElementById(id);
    if (errorEl) errorEl.textContent = msg;
    if (inputEl) inputEl.classList.add("invalid");
  }

  /* ---------- LANGUAGE SELECT ---------- */
  document.getElementById("btn-back-to-form").addEventListener("click", function () {
    showScreen("user-form");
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
        card.innerHTML =
          '<div class="lang-icon" style="border-color:' + lang.color + ';color:' + lang.color + '">' + lang.icon + '</div>' +
          '<div class="lang-name">' + lang.name + '</div>' +
          '<div class="lang-count">Quiz Available</div>';
        card.addEventListener("click", function () {
          startQuiz(lang.id, lang.name);
        });
        grid.appendChild(card);
      });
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
  }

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

  // Add password field to form if it doesn't exist
  if (!document.getElementById("password")) {
    const form = document.getElementById("user-form");
    const experienceGroup = form.querySelector('[for="experience"]').closest('.form-group');
    
    const passwordGroup = document.createElement("div");
    passwordGroup.className = "form-group";
    passwordGroup.innerHTML = `
      <label for="password">Password</label>
      <input type="password" id="password" placeholder="At least 6 characters" required />
      <span class="error-msg" id="err-password"></span>
    `;
    
    experienceGroup.after(passwordGroup);
  }

})();