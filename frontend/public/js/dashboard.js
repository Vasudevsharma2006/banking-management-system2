const API_URL = window.location.protocol.startsWith('http')
    ? `${window.location.origin}/api`
    : 'http://localhost:5000/api';

// Get Authorization Header
function getAuthHeader() {
    const token = localStorage.getItem('token');
    return {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
    };
}

// Switch Page
function switchPage(pageName) {
    // Hide all pages
    document.querySelectorAll('.page').forEach(page => {
        page.classList.remove('active');
    });

    // Show selected page
    const pageId = pageName + 'Page';
    const page = document.getElementById(pageId);
    if (page) {
        page.classList.add('active');
    }

    // Update title
    const titles = {
        dashboard: 'Dashboard',
        accounts: 'My Accounts',
        transactions: 'Transactions',
        beneficiaries: 'Beneficiaries',
        loans: 'Loans',
        profile: 'My Profile',
    };
    document.getElementById('pageTitle').textContent = titles[pageName] || 'Dashboard';
}

// Load Dashboard
async function loadDashboard() {
    try {
        const user = JSON.parse(localStorage.getItem('user'));
        document.getElementById('userName').textContent = user.firstName + ' ' + user.lastName;

        // Load accounts
        const accountsRes = await fetch(`${API_URL}/account/all`, {
            headers: getAuthHeader(),
        });
        const accountsData = await accountsRes.json();
        
        let totalBalance = 0;
        accountsData.accounts.forEach(account => {
            totalBalance += account.balance;
        });

        document.getElementById('totalBalance').textContent = '₹' + totalBalance.toLocaleString('en-IN');
        document.getElementById('accountCount').textContent = accountsData.accounts.length;

        // Load transactions
        if (accountsData.accounts.length > 0) {
            const txRes = await fetch(
                `${API_URL}/transaction/${accountsData.accounts[0]._id}/history?limit=5`,
                { headers: getAuthHeader() }
            );
            const txData = await txRes.json();
            document.getElementById('transactionCount').textContent = txData.pagination.total;

            // Display recent transactions
            const tableBody = document.getElementById('transactionTableBody');
            tableBody.innerHTML = '';
            txData.transactions.forEach(tx => {
                const row = document.createElement('tr');
                row.innerHTML = `
                    <td>${new Date(tx.createdAt).toLocaleDateString()}</td>
                    <td>${tx.transactionType}</td>
                    <td>₹${tx.amount.toLocaleString('en-IN')}</td>
                    <td><span class="status-badge status-${tx.transactionStatus}">${tx.transactionStatus}</span></td>
                `;
                tableBody.appendChild(row);
            });
        }

        // Load beneficiaries
        const benRes = await fetch(`${API_URL}/beneficiary/all`, {
            headers: getAuthHeader(),
        });
        const benData = await benRes.json();
        document.getElementById('beneficiaryCount').textContent = benData.beneficiaries.length;

        document.getElementById('lastUpdate').textContent = `Last updated: ${new Date().toLocaleTimeString()}`;
    } catch (error) {
        console.error('Error loading dashboard:', error);
    }
}

// Load Accounts
async function loadAccounts() {
    try {
        const res = await fetch(`${API_URL}/account/all`, {
            headers: getAuthHeader(),
        });
        const data = await res.json();

        const accountsList = document.getElementById('accountsList');
        accountsList.innerHTML = '';

        data.accounts.forEach(account => {
            const card = document.createElement('div');
            card.className = 'card';
            card.innerHTML = `
                <h3>${account.accountType.toUpperCase()}</h3>
                <p>Account Number: ${maskAccountNumber(account.accountNumber)}</p>
                <p style="font-size: 24px; font-weight: bold; color: var(--primary-color); margin: 15px 0;">₹${account.balance.toLocaleString('en-IN')}</p>
                <p>IFSC: ${account.ifscCode}</p>
                <p>Status: <span class="status-badge status-${account.accountStatus}">${account.accountStatus}</span></p>
            `;
            accountsList.appendChild(card);
        });

        // Populate account selects
        const selects = ['fromAccount', 'depositAccount', 'withdrawAccount'];
        selects.forEach(selectId => {
            const select = document.getElementById(selectId);
            if (select) {
                select.innerHTML = '';
                data.accounts.forEach(account => {
                    const option = document.createElement('option');
                    option.value = account._id;
                    option.textContent = `${account.accountType.toUpperCase()} - ${maskAccountNumber(account.accountNumber)}`;
                    select.appendChild(option);
                });
            }
        });
    } catch (error) {
        console.error('Error loading accounts:', error);
    }
}

// Mask account number
function maskAccountNumber(accountNumber) {
    const last4 = accountNumber.slice(-4);
    return `****${last4}`;
}

// Create Account
async function createAccount(event) {
    event.preventDefault();
    
    const accountType = document.getElementById('accountType').value;

    try {
        const res = await fetch(`${API_URL}/account/create`, {
            method: 'POST',
            headers: getAuthHeader(),
            body: JSON.stringify({ accountType }),
        });

        const data = await res.json();

        if (res.ok) {
            alert('Account created successfully!');
            closeModal('accountModal');
            loadAccounts();
        } else {
            alert(data.error);
        }
    } catch (error) {
        console.error('Error creating account:', error);
    }
}

// Transfer Money
async function transferMoney(event) {
    event.preventDefault();

    const formData = {
        fromAccountId: document.getElementById('fromAccount').value,
        toAccountNumber: document.getElementById('toAccountNumber').value,
        amount: parseFloat(document.getElementById('transferAmount').value),
        description: document.getElementById('transferDesc').value,
    };

    try {
        const res = await fetch(`${API_URL}/transaction/transfer`, {
            method: 'POST',
            headers: getAuthHeader(),
            body: JSON.stringify(formData),
        });

        const data = await res.json();

        if (res.ok) {
            alert('Money transferred successfully!');
            document.getElementById('transferForm').reset();
            loadDashboard();
        } else {
            alert(data.error);
        }
    } catch (error) {
        console.error('Error transferring money:', error);
    }
}

// Deposit Money
async function depositMoney(event) {
    event.preventDefault();

    const formData = {
        accountId: document.getElementById('depositAccount').value,
        amount: parseFloat(document.getElementById('depositAmount').value),
        description: 'Deposit',
    };

    try {
        const res = await fetch(`${API_URL}/transaction/deposit`, {
            method: 'POST',
            headers: getAuthHeader(),
            body: JSON.stringify(formData),
        });

        const data = await res.json();

        if (res.ok) {
            alert('Money deposited successfully!');
            document.getElementById('depositForm').reset();
            loadDashboard();
        } else {
            alert(data.error);
        }
    } catch (error) {
        console.error('Error depositing money:', error);
    }
}

// Withdraw Money
async function withdrawMoney(event) {
    event.preventDefault();

    const formData = {
        accountId: document.getElementById('withdrawAccount').value,
        amount: parseFloat(document.getElementById('withdrawAmount').value),
        description: 'Withdrawal',
    };

    try {
        const res = await fetch(`${API_URL}/transaction/withdraw`, {
            method: 'POST',
            headers: getAuthHeader(),
            body: JSON.stringify(formData),
        });

        const data = await res.json();

        if (res.ok) {
            alert('Money withdrawn successfully!');
            document.getElementById('withdrawForm').reset();
            loadDashboard();
        } else {
            alert(data.error);
        }
    } catch (error) {
        console.error('Error withdrawing money:', error);
    }
}

// Modal Functions
function openModal(modalId) {
    document.getElementById(modalId).classList.add('show');
}

function closeModal(modalId) {
    document.getElementById(modalId).classList.remove('show');
}

// Logout
function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = 'login.html';
}

// Dark Mode Toggle
function initDarkMode() {
    const darkModeToggle = document.getElementById('darkModeToggle');
    const savedDarkMode = localStorage.getItem('darkMode');

    if (savedDarkMode === 'true') {
        document.body.classList.add('dark-mode');
    }

    if (darkModeToggle) {
        darkModeToggle.addEventListener('click', () => {
            document.body.classList.toggle('dark-mode');
            localStorage.setItem('darkMode', document.body.classList.contains('dark-mode'));
        });
    }
}

// Initialize on Page Load
document.addEventListener('DOMContentLoaded', () => {
    console.log('Dashboard JS loaded');
    
    // TEMP: Bypass login for testing buttons
    // const token = localStorage.getItem('token');
    // if (!token) {
    //     window.location.href = 'login.html';
    //     return;
    // }

    initDarkMode();

    // Navigation sidebar
    document.querySelectorAll('.nav-item').forEach(item => {
        item.addEventListener('click', (e) => {
            document.querySelectorAll('.nav-item').forEach(nav => nav.classList.remove('active'));
            item.classList.add('active');
            switchPage(item.dataset.page);
        });
    });

    // QUICK ACTIONS BUTTONS - EXPLICIT LISTENERS
    const quickActionBtns = document.querySelectorAll('.card-actions .btn-primary');
    quickActionBtns.forEach((btn, index) => {
        btn.addEventListener('click', (e) => {
            console.log('Quick Action clicked:', index);
            const pages = ['transactions', 'accounts', 'loans'];
            switchPage(pages[index]);
        });
    });

    console.log('Dashboard listeners attached');
    
    // BACK BUTTON HANDLER
    document.querySelectorAll('.back-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            console.log('Back to dashboard clicked');
            switchPage('dashboard');
        });
    });


    // Logout
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', logout);
    }

    // Modal Closes
    document.querySelectorAll('.close').forEach(closeBtn => {
        closeBtn.addEventListener('click', (e) => {
            e.target.closest('.modal').classList.remove('show');
        });
    });

    // Create Account
const createAccountBtn = document.getElementById('createAccountBtn');
    if (createAccountBtn) {
        createAccountBtn.addEventListener('click', () => openModal('accountModal'));
        document.getElementById('createAccountForm').addEventListener('submit', createAccount);
    }

    // Transfer
    const transferForm = document.getElementById('transferForm');
    if (transferForm) {
        transferForm.addEventListener('submit', transferMoney);
    }

    // Deposit
    const depositForm = document.getElementById('depositForm');
    if (depositForm) {
        depositForm.addEventListener('submit', depositMoney);
    }

    // Withdraw
    const withdrawForm = document.getElementById('withdrawForm');
    if (withdrawForm) {
        withdrawForm.addEventListener('submit', withdrawMoney);
    }

    // Tabs
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
            document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
            
            e.target.classList.add('active');
            const tabId = e.target.dataset.tab + 'Tab';
            document.getElementById(tabId).classList.add('active');
        });
    });

    // Load initial data
    loadDashboard();
    loadAccounts();
});
