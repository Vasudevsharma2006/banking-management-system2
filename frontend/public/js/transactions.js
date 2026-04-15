// Beneficiary Functions

async function loadBeneficiaries() {
    try {
        const res = await fetch(`${API_URL}/beneficiary/all`, {
            headers: getAuthHeader(),
        });
        const data = await res.json();

        const beneficiariesList = document.getElementById('beneficiariesList');
        beneficiariesList.innerHTML = '';

        data.beneficiaries.forEach(ben => {
            const card = document.createElement('div');
            card.className = 'card';
            card.innerHTML = `
                <h3>${ben.beneficiaryName}</h3>
                <p>Account: ${maskAccountNumber(ben.beneficiaryAccountNumber)}</p>
                <p>Bank: ${ben.bankName}</p>
                <p>Relationship: ${ben.relationshipType}</p>
                <p>Status: <span class="status-badge status-${ben.verificationStatus}">${ben.verificationStatus}</span></p>
                <div style="margin-top: 10px;">
                    <button class="btn-secondary" onclick="deleteBeneficiary('${ben._id}')">Delete</button>
                </div>
            `;
            beneficiariesList.appendChild(card);
        });
    } catch (error) {
        console.error('Error loading beneficiaries:', error);
    }
}

async function addBeneficiary(event) {
    event.preventDefault();

    const formData = {
        beneficiaryName: document.getElementById('beneficiaryName').value,
        beneficiaryAccountNumber: document.getElementById('beneficiaryAccountNumber').value,
        beneficiaryIFSC: document.getElementById('beneficiaryIFSC').value,
        bankName: document.getElementById('bankName').value,
        relationshipType: document.getElementById('relationshipType').value,
    };

    try {
        const res = await fetch(`${API_URL}/beneficiary/add`, {
            method: 'POST',
            headers: getAuthHeader(),
            body: JSON.stringify(formData),
        });

        const data = await res.json();

        if (res.ok) {
            alert('Beneficiary added! Please verify with OTP sent to email.');
            closeModal('beneficiaryModal');
            document.getElementById('addBeneficiaryForm').reset();
            loadBeneficiaries();
        } else {
            alert(data.error);
        }
    } catch (error) {
        console.error('Error adding beneficiary:', error);
    }
}

async function deleteBeneficiary(beneficiaryId) {
    if (confirm('Are you sure you want to delete this beneficiary?')) {
        try {
            const res = await fetch(`${API_URL}/beneficiary/${beneficiaryId}`, {
                method: 'DELETE',
                headers: getAuthHeader(),
            });

            if (res.ok) {
                alert('Beneficiary deleted successfully');
                loadBeneficiaries();
            } else {
                alert('Error deleting beneficiary');
            }
        } catch (error) {
            console.error('Error deleting beneficiary:', error);
        }
    }
}

// Loan Functions

async function loadLoans() {
    try {
        const res = await fetch(`${API_URL}/loan/all`, {
            headers: getAuthHeader(),
        });
        const data = await res.json();

        const loansList = document.getElementById('loansList');
        loansList.innerHTML = '';

        data.loans.forEach(loan => {
            const card = document.createElement('div');
            card.className = 'card';
            card.innerHTML = `
                <h3>${loan.loanType.toUpperCase()} Loan</h3>
                <p>Loan ID: ${loan.loanId}</p>
                <p>Amount: ₹${loan.loanAmount.toLocaleString('en-IN')}</p>
                <p>EMI: ₹${loan.emiAmount.toLocaleString('en-IN')}/month</p>
                <p>Status: <span class="status-badge status-${loan.loanStatus}">${loan.loanStatus}</span></p>
                <p>EMI Paid: ${loan.emisPaid}/${loan.tenureMonths}</p>
            `;
            loansList.appendChild(card);
        });
    } catch (error) {
        console.error('Error loading loans:', error);
    }
}

async function applyLoan(event) {
    event.preventDefault();

    const loanAmount = parseFloat(document.getElementById('loanAmount').value);
    const interestRate = parseFloat(document.getElementById('interestRate').value);
    const tenureMonths = parseInt(document.getElementById('tenureMonths').value);

    const formData = {
        loanType: document.getElementById('loanType').value,
        loanAmount,
        interestRate,
        tenureMonths,
        accountId: Object.values(document.getElementById('fromAccount').options).find(opt => opt.selected)?.value,
    };

    try {
        const res = await fetch(`${API_URL}/loan/apply`, {
            method: 'POST',
            headers: getAuthHeader(),
            body: JSON.stringify(formData),
        });

        const data = await res.json();

        if (res.ok) {
            alert('Loan application submitted successfully!');
            closeModal('loanModal');
            document.getElementById('applyLoanForm').reset();
            loadLoans();
        } else {
            alert(data.error);
        }
    } catch (error) {
        console.error('Error applying loan:', error);
    }
}

// Calculate loan details
document.addEventListener('DOMContentLoaded', () => {
    const loanAmountInput = document.getElementById('loanAmount');
    const interestRateInput = document.getElementById('interestRate');
    const tenureMonthsInput = document.getElementById('tenureMonths');

    function calculateLoan() {
        const amount = parseFloat(loanAmountInput?.value) || 0;
        const rate = parseFloat(interestRateInput?.value) || 0;
        const months = parseInt(tenureMonthsInput?.value) || 0;

        if (amount && rate && months) {
            const monthlyRate = rate / 12 / 100;
            const emi = (amount * monthlyRate * Math.pow(1 + monthlyRate, months)) / (Math.pow(1 + monthlyRate, months) - 1);
            const totalPayable = emi * months;
            const totalInterest = totalPayable - amount;

            const detailsDiv = document.getElementById('loanDetails');
            if (detailsDiv) {
                detailsDiv.innerHTML = `
                    <div style="background: var(--background-color); padding: 10px; border-radius: 5px; margin-top: 15px;">
                        <p><strong>EMI Amount:</strong> ₹${emi.toFixed(2)}</p>
                        <p><strong>Total Payable:</strong> ₹${totalPayable.toFixed(2)}</p>
                        <p><strong>Total Interest:</strong> ₹${totalInterest.toFixed(2)}</p>
                    </div>
                `;
            }
        }
    }

    loanAmountInput?.addEventListener('change', calculateLoan);
    interestRateInput?.addEventListener('change', calculateLoan);
    tenureMonthsInput?.addEventListener('change', calculateLoan);

    // Initialize beneficiaries and loans
    const addBeneficiaryBtn = document.getElementById('addBeneficiaryBtn');
    if (addBeneficiaryBtn) {
        addBeneficiaryBtn.addEventListener('click', () => openModal('beneficiaryModal'));
        document.getElementById('addBeneficiaryForm').addEventListener('submit', addBeneficiary);
        loadBeneficiaries();
    }

    const applyLoanBtn = document.getElementById('applyLoanBtn');
    if (applyLoanBtn) {
        applyLoanBtn.addEventListener('click', () => openModal('loanModal'));
        document.getElementById('applyLoanForm').addEventListener('submit', applyLoan);
        loadLoans();
    }
});
