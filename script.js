const $ = (s) => document.querySelector(s);
const $$ = (s) => document.querySelectorAll(s);

const balance = $("#total-balance");
const incomeEl = $("#total-income");
const expenseEl = $("#total-expense");
const list = $("#transaction-list");
const form = $("#transaction-form");
const modal = $("#modalOverlay");
const searchInput = $("#search-input");

let transactions = JSON.parse(localStorage.getItem("transactions")) || [];
let currentFilter = "all";

/* ---------------- ADD TRANSACTION ---------------- */
function addTransaction(e) {
  e.preventDefault();

  const text = $("#desc").value.trim();
  const amount = Math.abs(Number($("#amount").value));
  const type = document.querySelector(
    'input[name="transaction-type"]:checked',
  ).value;

  if (!text || !amount) return;

  transactions.push({
    id: Date.now(),
    text,
    amount, // ALWAYS positive
    type, // income | expense
    category: $("#category").value,
    date: new Date().toLocaleDateString(),
  });

  localStorage.setItem("transactions", JSON.stringify(transactions));
  form.reset();
  closeModal();
  init();
}

/* ---------------- CALCULATIONS ---------------- */
function updateValues() {
  let income = 0;
  let expense = 0;

  transactions.forEach((t) => {
    if (t.type === "income") income += t.amount;
    else expense += t.amount;
  });

  const balanceValue = income - expense;

  balance.textContent = `$${balanceValue.toFixed(2)}`;
  incomeEl.textContent = `$${income.toFixed(2)}`;
  expenseEl.textContent = `$${expense.toFixed(2)}`;
}

/* ---------------- RENDER LIST ---------------- */
function renderTransactions() {
  list.innerHTML = "";

  let filtered = [...transactions];

  if (searchInput.value) {
    filtered = filtered.filter((t) =>
      t.text.toLowerCase().includes(searchInput.value.toLowerCase()),
    );
  }

  if (currentFilter !== "all") {
    filtered = filtered.filter((t) => t.type === currentFilter);
  }

  filtered.forEach((t) => {
    const li = document.createElement("li");
    li.className = "transaction-item";

    li.innerHTML = `
      <div>
        <p>${t.text}</p>
        <span>${t.date}</span>
      </div>
      <div class="${t.type === "income" ? "amount-income" : "amount-expense"}">
        ${t.type === "income" ? "+" : "-"}$${t.amount.toFixed(2)}
      </div>
      <button class="delete-btn" onclick="removeTransaction(${t.id})">🗑️</button>
    `;

    list.appendChild(li);
  });
}

/* ---------------- DELETE ---------------- */
function removeTransaction(id) {
  transactions = transactions.filter((t) => t.id !== id);
  localStorage.setItem("transactions", JSON.stringify(transactions));
  init();
}

/* ---------------- MODAL ---------------- */
function openModal() {
  modal.classList.add("active");
  document.body.style.overflow = "hidden";
}

function closeModal() {
  modal.classList.remove("active");
  document.body.style.overflow = "auto";
}

/* ---------------- INIT ---------------- */
function init() {
  renderTransactions();
  updateValues();
}

form.addEventListener("submit", addTransaction);
$("#openModal").onclick = openModal;
$("#closeModal").onclick = closeModal;

modal.addEventListener("click", (e) => {
  if (e.target === modal) closeModal();
});

searchInput.addEventListener("input", renderTransactions);

$$(".filter-btn").forEach((btn) => {
  btn.onclick = () => {
    $$(".filter-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    currentFilter = btn.dataset.filter;
    renderTransactions();
  };
});

init();
