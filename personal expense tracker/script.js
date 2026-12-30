
// ========================================
// 1. GET HTML ELEMENTS
// ========================================

const transactionForm = document.getElementById("transactionForm");

const titleInput = document.getElementById("title");
const amountInput = document.getElementById("amount");
const typeInput = document.getElementById("type");
const categoryInput = document.getElementById("category");
const dateInput = document.getElementById("date");

const transactionList = document.getElementById("transactionList");

const totalIncome = document.getElementById("totalIncome");
const totalExpense = document.getElementById("totalExpense");
const currentBalance = document.getElementById("currentBalance");

const filterCategory = document.getElementById("filterCategory");

const formHeading = document.getElementById("formHeading");
const submitButton = document.getElementById("submitButton");
const cancelButton = document.getElementById("cancelButton");


// ========================================
// 2. STORE TRANSACTIONS
// ========================================

// Browser se purana data load karo.
// Agar data nahi hai to empty array use karo.

let transactions = JSON.parse(
    localStorage.getItem("myTransactions")
) || [];

// Is variable mein edit hone wale transaction ki ID rahegi.
let editingId = null;


// ========================================
// 3. SET TODAY'S DATE
// ========================================

const today = new Date();

dateInput.value =
    today.getFullYear() + "-" +
    String(today.getMonth() + 1).padStart(2, "0") + "-" +
    String(today.getDate()).padStart(2, "0");

document.getElementById("todayDate").textContent =
    today.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric"
    });


// ========================================
// 4. SAVE DATA IN LOCAL STORAGE
// ========================================

function saveToLocalStorage() {

    localStorage.setItem(
        "myTransactions",
        JSON.stringify(transactions)
    );

}


// ========================================
// 5. FORMAT AMOUNT
// ========================================

function formatAmount(amount) {

    return Number(amount).toLocaleString("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 2
    });

}


// ========================================
// 6. ADD OR UPDATE TRANSACTION
// ========================================

transactionForm.addEventListener("submit", function(event) {

    // Page ko reload hone se rokta hai.
    event.preventDefault();

    const title = titleInput.value.trim();
    const amount = Number(amountInput.value);
    const type = typeInput.value;
    const category = categoryInput.value;
    const date = dateInput.value;

    // Basic validation
    if (!title || !Number.isFinite(amount) || amount <= 0 || !date) {
        alert("Please enter valid transaction details.");
        return;
    }

    if (editingId !== null) {

        // Purane transaction ko update karo.
        const transaction = transactions.find(function(item) {
            return item.id === editingId;
        });

        if (transaction) {

            transaction.title = title;
            transaction.amount = amount;
            transaction.type = type;
            transaction.category = category;
            transaction.date = date;

        }

        editingId = null;

    } else {

        // Naya transaction object banao.
        const newTransaction = {

            id: Date.now(),

            title: title,

            amount: amount,

            type: type,

            category: category,

            date: date

        };

        // Transaction array mein add karo.
        transactions.push(newTransaction);

    }

    // Data save karo.
    saveToLocalStorage();

    // Form ko clear karo.
    transactionForm.reset();

    dateInput.value =
        today.getFullYear() + "-" +
        String(today.getMonth() + 1).padStart(2, "0") + "-" +
        String(today.getDate()).padStart(2, "0");

    formHeading.textContent = "Add Transaction";
    submitButton.textContent = "Add Transaction";
    cancelButton.hidden = true;

    // Screen update karo.
    displayTransactions();
    updateSummary();

});


// ========================================
// 7. DISPLAY TRANSACTION HISTORY
// ========================================

function displayTransactions() {

    transactionList.innerHTML = "";

    const selectedCategory = filterCategory.value;

    // Category ke according transactions filter karo.
    const filteredTransactions = transactions.filter(function(item) {

        return selectedCategory === "All" ||
               item.category === selectedCategory;

    });

    // Latest transaction sabse upar.
    filteredTransactions.sort(function(a, b) {

        return b.date.localeCompare(a.date) || b.id - a.id;

    });

    // Agar koi transaction nahi hai.
    if (filteredTransactions.length === 0) {

        transactionList.innerHTML = `
            <div class="empty-message">
                No transactions found.
            </div>
        `;

        return;

    }

    // Har transaction ko screen par show karo.
    filteredTransactions.forEach(function(item) {

        const transactionElement = document.createElement("div");

        transactionElement.className = "transaction-item";

        const amountClass =
            item.type === "income" ? "income-text" : "expense-text";

        const amountSign =
            item.type === "income" ? "+" : "-";

        const formattedDate = new Date(
            item.date + "T00:00:00"
        ).toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric"
        });

        transactionElement.innerHTML = `

            <div class="transaction-info">

                <h3></h3>

                <p>${item.category} • ${formattedDate}</p>

            </div>

            <div class="transaction-right">

                <div class="transaction-amount ${amountClass}">
                    ${amountSign}${formatAmount(item.amount)}
                </div>

                <div class="action-buttons">

                    <button class="edit-btn" data-action="edit">
                        Edit
                    </button>

                    <button class="delete-btn" data-action="delete">
                        Delete
                    </button>

                </div>

            </div>

        `;

        // User input ko safely text ke roop mein show karo.
        transactionElement.querySelector("h3").textContent = item.title;

        // Buttons ko transaction ki ID se connect karo.
        transactionElement.querySelectorAll("button").forEach(function(button) {

            button.addEventListener("click", function() {

                if (button.dataset.action === "edit") {

                    editTransaction(item.id);

                } else {

                    deleteTransaction(item.id);

                }

            });

        });

        transactionList.appendChild(transactionElement);

    });

}


// ========================================
// 8. UPDATE FINANCIAL SUMMARY
// ========================================

function updateSummary() {

    let income = 0;
    let expense = 0;

    // Saare transactions ko calculate karo.
    transactions.forEach(function(item) {

        if (item.type === "income") {

            income += item.amount;

        } else {

            expense += item.amount;

        }

    });

    // Current balance calculate karo.
    const balance = income - expense;

    // HTML mein values show karo.
    totalIncome.textContent = formatAmount(income);

    totalExpense.textContent = formatAmount(expense);

    currentBalance.textContent = formatAmount(balance);

}


// ========================================
// 9. EDIT TRANSACTION
// ========================================

function editTransaction(id) {

    const transaction = transactions.find(function(item) {

        return item.id === id;

    });

    if (!transaction) return;

    // Purani details form mein dikhao.
    titleInput.value = transaction.title;

    amountInput.value = transaction.amount;

    typeInput.value = transaction.type;

    categoryInput.value = transaction.category;

    dateInput.value = transaction.date;

    // Editing mode activate karo.
    editingId = id;

    formHeading.textContent = "Edit Transaction";

    submitButton.textContent = "Update Transaction";

    cancelButton.hidden = false;

    // Form tak screen scroll karo.
    transactionForm.scrollIntoView({
        behavior: "smooth",
        block: "center"
    });

}


// ========================================
// 10. DELETE TRANSACTION
// ========================================

function deleteTransaction(id) {

    const confirmDelete = confirm(
        "Are you sure you want to delete this transaction?"
    );

    if (!confirmDelete) return;

    // Selected transaction ko remove karo.
    transactions = transactions.filter(function(item) {

        return item.id !== id;

    });

    // Agar wahi transaction edit ho raha tha.
    if (editingId === id) {

        resetForm();

    }

    saveToLocalStorage();

    displayTransactions();

    updateSummary();

}


// ========================================
// 11. RESET FORM
// ========================================

function resetForm() {

    transactionForm.reset();

    editingId = null;

    formHeading.textContent = "Add Transaction";

    submitButton.textContent = "Add Transaction";

    cancelButton.hidden = true;

    dateInput.value =
        today.getFullYear() + "-" +
        String(today.getMonth() + 1).padStart(2, "0") + "-" +
        String(today.getDate()).padStart(2, "0");

}


// Cancel button
cancelButton.addEventListener("click", resetForm);


// ========================================
// 12. CATEGORY FILTER
// ========================================

filterCategory.addEventListener("change", function() {

    displayTransactions();

});


// ========================================
// 13. LOAD SAVED DATA ON PAGE START
// ========================================

// Page open hote hi purane transactions show karo.

displayTransactions();

updateSummary();
