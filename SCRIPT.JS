
const form = document.getElementById("transactionForm");

const titleInput = document.getElementById("title");
const amountInput = document.getElementById("amount");
const typeInput = document.getElementById("type");
const categoryInput = document.getElementById("category");
const dateInput = document.getElementById("date");

const transactionList = document.getElementById("transactionList");
const filterInput = document.getElementById("filter");

let transactions = JSON.parse(
    localStorage.getItem("transactions") || "[]"
);

// Set today's date
dateInput.value = new Date().toISOString().split("T")[0];

// Save data in browser
function saveData() {
    localStorage.setItem(
        "transactions",
        JSON.stringify(transactions)
    );
}

// Add transaction
form.addEventListener("submit", function(event) {
    event.preventDefault();

    const title = titleInput.value.trim();
    const amount = Number(amountInput.value);

    if (!title || !Number.isFinite(amount) || amount <= 0) {
        alert("Please enter a valid name and amount.");
        return;
    }

    const transaction = {
        id: Date.now() + Math.random(),
        title: title,
        amount: amount,
        type: typeInput.value,
        category: categoryInput.value,
        date: dateInput.value
    };

    transactions.push(transaction);

    saveData();
    displayTransactions();

    form.reset();
    dateInput.value = new Date().toISOString().split("T")[0];
});

// Display transactions
function displayTransactions() {

    const filter = filterInput.value;

    const filtered = transactions.filter(function(item) {
        return filter === "all" || item.type === filter;
    });

    transactionList.replaceChildren();

    if (filtered.length === 0) {
        const message = document.createElement("p");
        message.className = "empty";
        message.textContent = "No transactions found.";
        transactionList.appendChild(message);
    }

    filtered.slice().reverse().forEach(function(item) {

        const row = document.createElement("div");
        row.className = "transaction";

        const info = document.createElement("div");
        info.className = "transaction-info";

        const name = document.createElement("h4");
        name.textContent = item.title;

        const details = document.createElement("p");
        details.textContent =
            item.category + " | " + item.date;

        info.append(name, details);

        const right = document.createElement("div");
        right.className = "transaction-right";

        const amount = document.createElement("span");
        amount.className = "transaction-amount " +
            (item.type === "income" ? "plus" : "minus");

        amount.textContent =
            (item.type === "income" ? "+" : "-") +
            "₹" + item.amount.toLocaleString("en-IN");

        const deleteButton = document.createElement("button");
        deleteButton.className = "delete-btn";
        deleteButton.textContent = "Delete";

        deleteButton.addEventListener("click", function() {
            deleteTransaction(item.id);
        });

        right.append(amount, deleteButton);
        row.append(info, right);

        transactionList.appendChild(row);
    });

    updateSummary();
}

// Calculate totals
function updateSummary() {

    let income = 0;
    let expense = 0;

    transactions.forEach(function(item) {

        if (item.type === "income") {
            income += item.amount;
        } else {
            expense += item.amount;
        }
    });

    document.getElementById("totalIncome").textContent =
        "₹" + income.toLocaleString("en-IN");

    document.getElementById("totalExpense").textContent =
        "₹" + expense.toLocaleString("en-IN");

    document.getElementById("balance").textContent =
        "₹" + (income - expense).toLocaleString("en-IN");
}

// Delete transaction
function deleteTransaction(id) {

    transactions = transactions.filter(function(item) {
        return item.id !== id;
    });

    saveData();
    displayTransactions();
}

// Filter transactions
filterInput.addEventListener("change", displayTransactions);

// Load saved transactions
displayTransactions();
