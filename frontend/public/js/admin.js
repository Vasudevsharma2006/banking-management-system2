const API_URL = window.location.protocol.startsWith('http')
    ? `${window.location.origin}/api`
    : 'http://localhost:5000/api';

function getAuthHeader() {
    const token = localStorage.getItem('token');
    return {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
    };
}

function switchAdminPage(pageName) {
    document.querySelectorAll('.page').forEach((page) => {
        page.classList.remove('active');
    });

    const pageIdMap = {
        'admin-dashboard': 'adminDashboardPage',
        'admin-users': 'adminUsersPage',
        'admin-accounts': 'adminAccountsPage',
        'admin-transactions': 'adminTransactionsPage',
        'admin-loans': 'adminLoansPage',
        'admin-kyc': 'adminKycPage',
        'admin-reports': 'adminReportsPage',
        'admin-audit': 'adminAuditPage',
    };

    const titleMap = {
        'admin-dashboard': 'Admin Dashboard',
        'admin-users': 'Manage Users',
        'admin-accounts': 'Manage Accounts',
        'admin-transactions': 'Monitor Transactions',
        'admin-loans': 'Manage Loans',
        'admin-kyc': 'KYC Verification',
        'admin-reports': 'Reports',
        'admin-audit': 'Audit Logs',
    };

    const targetPage = document.getElementById(pageIdMap[pageName] || 'adminDashboardPage');
    if (targetPage) {
        targetPage.classList.add('active');
    }

    const pageTitle = document.getElementById('pageTitle');
    if (pageTitle) {
        pageTitle.textContent = titleMap[pageName] || 'Admin Dashboard';
    }

    if (pageName === 'admin-loans') {
        loadAdminLoans();
    }
}

function logoutAdmin() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = 'login.html';
}

function generateDailyReport() {
    const target = document.getElementById('dailyReportContent');
    if (target) {
        target.innerHTML = '<p>Daily report generation is not available in demo backend mode.</p>';
    }
}

function generateMonthlyReport() {
    const target = document.getElementById('monthlyReportContent');
    if (target) {
        target.innerHTML = '<p>Monthly report generation is not available in demo backend mode.</p>';
    }
}

async function loadAdminLoans() {
    const loansTableBody = document.getElementById('loansTableBody');
    if (!loansTableBody) return;

    try {
        const res = await fetch(`${API_URL}/admin/loans`, {
            headers: getAuthHeader(),
        });
        const data = await res.json();

        if (!res.ok) {
            loansTableBody.innerHTML = `<tr><td colspan="6">${data.error || 'Failed to load loans'}</td></tr>`;
            return;
        }

        if (!data.loans.length) {
            loansTableBody.innerHTML = '<tr><td colspan="6">No loan applications found</td></tr>';
            return;
        }

        loansTableBody.innerHTML = '';
        data.loans.forEach((loan) => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${loan.loanId}</td>
                <td>${loan.userId}</td>
                <td>${loan.loanType}</td>
                <td>₹${Number(loan.loanAmount).toLocaleString('en-IN')}</td>
                <td><span class="status-badge status-${loan.loanStatus}">${loan.loanStatus}</span></td>
                <td>
                    ${loan.loanStatus === 'pending'
                        ? `
                            <button class="btn-primary" data-action="approve" data-id="${loan._id}">Approve</button>
                            <button class="btn-secondary" data-action="reject" data-id="${loan._id}">Reject</button>
                          `
                        : `<span>${loan.loanStatus === 'approved' ? 'Approved' : 'Rejected'}</span>`
                    }
                </td>
            `;
            loansTableBody.appendChild(row);
        });
    } catch (error) {
        loansTableBody.innerHTML = '<tr><td colspan="6">Error loading loans</td></tr>';
    }
}

async function updateLoanStatus(loanId, action) {
    try {
        let body = {};
        if (action === 'reject') {
            const reason = prompt('Rejection reason:') || 'Details verification failed';
            body = { reason };
        }

        const res = await fetch(`${API_URL}/admin/loans/${loanId}/${action}`, {
            method: 'PUT',
            headers: getAuthHeader(),
            body: JSON.stringify(body),
        });
        const data = await res.json();
        if (!res.ok) {
            alert(data.error || 'Failed to update loan status');
            return;
        }

        alert(data.message || 'Loan status updated');
        loadAdminLoans();
    } catch (error) {
        alert('Error updating loan status');
    }
}

document.addEventListener('DOMContentLoaded', () => {
    const user = JSON.parse(localStorage.getItem('user') || 'null');
    const adminNameEl = document.getElementById('adminName');
    if (adminNameEl && user) {
        adminNameEl.textContent = `${user.firstName || 'Admin'} ${user.lastName || ''}`.trim();
    }

    document.querySelectorAll('.nav-item').forEach((item) => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            document.querySelectorAll('.nav-item').forEach((nav) => nav.classList.remove('active'));
            item.classList.add('active');
            switchAdminPage(item.dataset.page);
        });
    });

    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', logoutAdmin);
    }

    const loansTableBody = document.getElementById('loansTableBody');
    if (loansTableBody) {
        loansTableBody.addEventListener('click', (e) => {
            const target = e.target;
            if (!(target instanceof HTMLElement)) return;
            const action = target.dataset.action;
            const id = target.dataset.id;
            if (!action || !id) return;
            updateLoanStatus(id, action);
        });
    }

    loadAdminLoans();
});
