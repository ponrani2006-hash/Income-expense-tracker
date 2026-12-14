
// Get HTML elements
const form = document.getElementById("transaction-form");
const description = document.getElementById("description");
const amount = document.getElementById("amount");
const type = document.getElementById("type");
const category = document.getElementById("category");
const date = document.getElementById("date");
const errorMessage = document.getElementById("error-message");
const transactionList = document.getElementById("transaction-list");
const filter = document.getElementById("filter");

// Load saved transactions
let transactions = JSON.parse(
    localStorage.getItem("transactions") || "[]"
);

// Set today's date
const today = new Date();
date.value = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, "0"),
    String(today.getDate()).padStart(2, "0")
].join("-");

// Format currency
const formatMoney = (value) =>
    "₹" + value.toLocaleString("en-IN", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });

// Save transactions
function saveTransactions() {
    localStorage.setItem(
        "transactions",
        JSON.stringify(transactions)
    );
}

// Prevent HTML injection from user input
function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

// Add transaction
form.addEventListener("submit", function(event) {

    event.preventDefault();

    const enteredDescription = description.value.trim();
    const enteredAmount = Number(amount.value);

    // Validation
    if (
        enteredDescription === "" ||
        !Number.isFinite(enteredAmount) ||
        enteredAmount <= 0 ||
        !category.value ||
        !date.value
    ) {
        errorMessage.textContent =
            "Please enter valid details and a positive amount.";
        return;
    }

    errorMessage.textContent = "";

    const transaction = {
        id: Date.now(),
        description: enteredDescription,
        amount: enteredAmount,
        type: type.value,
        category: category.value,
        date: date.value
    };

    transactions.push(transaction);

    saveTransactions();
    updateDashboard();

    form.reset();

    date.value = [
        today.getFullYear(),
        String(today.getMonth() + 1).padStart(2, "0"),
        String(today.getDate()).padStart(2, "0")
    ].join("-");
});

// Update summary and transaction list
function updateDashboard() {

    const totalIncome = transactions
        .filter(item => item.type === "income")
        .reduce((sum, item) => sum + item.amount, 0);

    const totalExpense = transactions
        .filter(item => item.type === "expense")
        .reduce((sum, item) => sum + item.amount, 0);

    const balance = totalIncome - totalExpense;

    document.getElementById("total-income").textContent =
        formatMoney(totalIncome);

    document.getElementById("total-expense").textContent =
        formatMoney(totalExpense);

    document.getElementById("balance").textContent =
        formatMoney(balance);

    displayTransactions();
}

// Display transactions
function displayTransactions() {

    const selectedFilter = filter.value;

    const filteredTransactions = transactions.filter(item =>
        selectedFilter === "all" ||
        item.type === selectedFilter
    );

    if (filteredTransactions.length === 0) {
        transactionList.innerHTML =
            '<p class="empty">No transactions found!</p>';
        return;
    }

    transactionList.innerHTML = filteredTransactions.map(item => {

        const isIncome = item.type === "income";

        return `
            <div class="transaction ${
                isIncome ? "income-item" : "expense-item"
            }">

                <div>
                    <strong>${escapeHTML(item.description)}</strong>
                    <small>
                        ${escapeHTML(item.category)} |
                        ${escapeHTML(item.date)}
                    </small>
                </div>

                <span class="money" style="color:${
                    isIncome ? "green" : "red"
                }">
                    ${isIncome ? "+" : "-"}${formatMoney(item.amount)}
                </span>

                <button class="delete-btn"
                    data-id="${item.id}"
                    aria-label="Delete ${escapeHTML(item.description)}">
                    Delete
                </button>

            </div>
        `;
    }).join("");
}

// Delete transaction
transactionList.addEventListener("click", function(event) {

    const button = event.target.closest(".delete-btn");

    if (!button) return;

    const id = Number(button.dataset.id);

    transactions = transactions.filter(
        item => item.id !== id
    );

    saveTransactions();
    updateDashboard();
});

// Filter transactions
filter.addEventListener("change", displayTransactions);

// Initial dashboard
updateDashboard();
