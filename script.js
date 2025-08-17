// ================= USER AUTH ================= //
function saveUser(username, password, profilePic) {
  let users = JSON.parse(localStorage.getItem("users")) || {};
  users[username] = { password, profilePic, budget: 0, expenses: [] };
  localStorage.setItem("users", JSON.stringify(users));
}

function loginUser(username, password) {
  let users = JSON.parse(localStorage.getItem("users")) || {};
  if (users[username] && users[username].password === password) {
    localStorage.setItem("currentUser", username);
    return true;
  }
  return false;
}

function getCurrentUser() {
  let username = localStorage.getItem("currentUser");
  if (!username) return null;
  let users = JSON.parse(localStorage.getItem("users")) || {};
  return { username, ...users[username] };
}

// ================= REGISTER PAGE ================= //
if (document.getElementById("registerForm")) {
  document.getElementById("registerForm").addEventListener("submit", e => {
    e.preventDefault();
    let username = document.getElementById("regUsername").value;
    let password = document.getElementById("regPassword").value;
    let file = document.getElementById("regProfilePic").files[0];

    if (file) {
      let reader = new FileReader();
      reader.onload = function(e) {
        saveUser(username, password, e.target.result);
        document.getElementById("registerMsg").innerText = "Registration successful!";
      };
      reader.readAsDataURL(file);
    } else {
      saveUser(username, password, "");
      document.getElementById("registerMsg").innerText = "Registration successful!";
    }
  });
}

// ================= LOGIN PAGE ================= //
if (document.getElementById("loginForm")) {
  document.getElementById("loginForm").addEventListener("submit", e => {
    e.preventDefault();
    let u = document.getElementById("loginUsername").value;
    let p = document.getElementById("loginPassword").value;
    if (loginUser(u, p)) {
      document.getElementById("loginMsg").innerText = "Login Successful!";
      window.location.href = "dashboard.html";
    } else {
      document.getElementById("loginMsg").innerText = "Invalid credentials";
    }
  });
}

// ================= DASHBOARD ================= //
if (window.location.pathname.includes("dashboard.html")) {
  let user = getCurrentUser();
  if (!user) window.location.href = "login.html";

  document.getElementById("displayUsername").innerText = user.username;
  if (user.profilePic) document.getElementById("profilePic").src = user.profilePic;

  // Logout
  document.getElementById("logoutBtn").onclick = () => {
    localStorage.removeItem("currentUser");
    window.location.href = "login.html";
  };

  // Budget
  let totalBudgetEl = document.getElementById("totalBudget");
  let spentEl = document.getElementById("totalSpent");
  let remainingEl = document.getElementById("remainingBalance");
  let progressFill = document.getElementById("progressFill");

  function updateBudgetUI() {
    spentEl.innerText = user.expenses.reduce((sum, e) => sum + e.amount, 0);
    totalBudgetEl.innerText = user.budget;
    remainingEl.innerText = user.budget - spentEl.innerText;
    let percent = user.budget ? (spentEl.innerText / user.budget) * 100 : 0;
    progressFill.style.width = percent + "%";
    saveUser(user.username, user.password, user.profilePic);
    let users = JSON.parse(localStorage.getItem("users"));
    users[user.username] = user;
    localStorage.setItem("users", JSON.stringify(users));
  }

  document.getElementById("setBudgetBtn").onclick = () => {
    let val = parseFloat(document.getElementById("budgetInput").value);
    if (val > 0) {
      user.budget = val;
      updateBudgetUI();
    }
  };

  // Expenses
  let expenseTable = document.getElementById("expenseTable").querySelector("tbody");
  function renderExpenses() {
    expenseTable.innerHTML = "";
    user.expenses.forEach((ex, i) => {
      let row = `<tr>
        <td>$${ex.amount}</td><td>${ex.category}</td>
        <td>${ex.date}</td>
        <td><button onclick="deleteExpense(${i})">❌</button></td>
      </tr>`;
      expenseTable.innerHTML += row;
    });
    updateBudgetUI();
    renderChart();
  }

  document.getElementById("expenseForm").addEventListener("submit", e => {
    e.preventDefault();
    let amount = parseFloat(document.getElementById("expenseAmount").value);
    let cat = document.getElementById("expenseCategory").value;
    let date = document.getElementById("expenseDate").value;
    if (amount && cat && date) {
      user.expenses.push({ amount, category: cat, date });
      renderExpenses();
    }
  });

  window.deleteExpense = function(i) {
    user.expenses.splice(i, 1);
    renderExpenses();
  };

  // Chart
  let chart;
  function renderChart() {
    let ctx = document.getElementById("expenseChart").getContext("2d");
    let categories = {};
    user.expenses.forEach(e => {
      categories[e.category] = (categories[e.category] || 0) + e.amount;
    });
    if (chart) chart.destroy();
    chart = new Chart(ctx, {
      type: 'pie',
      data: { 
        labels: Object.keys(categories), 
        datasets: [{ data: Object.values(categories), backgroundColor: ["#ff6384","#36a2eb","#ffcd56","#4bc0c0","#9966ff"] }] 
      }
    });
  }

  renderExpenses();
}
