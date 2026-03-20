const API_URL = "http://localhost:3000/api";

function showTab(tabId) {
    document.querySelectorAll('.tab').forEach(el => el.classList.remove('active'));
    document.getElementById(tabId).classList.add('active');

    if (tabId === 'history') loadHistory();
    if (tabId === 'admin') loadAdminRequests();
}

// Parent: Submit Request
document.getElementById('new-request-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const payload = {
        student_id: document.getElementById('student_id').value,
        document_type_id: document.getElementById('document_type_id').value,
        message: document.getElementById('message').value
    };

    try {
        const res = await fetch(`${API_URL}/documents/request`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });
        
        if (res.ok) {
            document.getElementById('request-feedback').style.display = 'block';
            document.getElementById('new-request-form').reset();
            setTimeout(() => document.getElementById('request-feedback').style.display = 'none', 3000);
        }
    } catch (err) {
        console.error("Submission failed", err);
    }
});

// Parent: View History
async function loadHistory() {
    try {
        const res = await fetch(`${API_URL}/documents/my-requests`);
        const data = await res.json();
        
        const tbody = document.getElementById('history-tbody');
        tbody.innerHTML = data.map(req => `
            <tr>
                <td>${req.request_id}</td>
                <td>${req.document_type}</td>
                <td><strong>${req.status.toUpperCase()}</strong></td>
                <td>${new Date(req.date_created).toLocaleDateString()}</td>
            </tr>
        `).join('');
    } catch (err) {
        console.error("Failed to load history", err);
    }
}

// Admin: View All
async function loadAdminRequests() {
    try {
        const res = await fetch(`${API_URL}/admin/document-requests`);
        const data = await res.json();
        
        const tbody = document.getElementById('admin-tbody');
        tbody.innerHTML = data.map(req => `
            <tr>
                <td>${req.id}</td>
                <td>${req.student_id}</td>
                <td>${req.document_type}</td>
                <td>${req.status.toUpperCase()}</td>
                <td>
                    ${req.status === 'pending' ? `<button class="btn-processing" onclick="updateStatus(${req.id}, 'processing')">Mark Processing</button>` : ''}
                    ${req.status === 'processing' ? `<button class="btn-ready" onclick="updateStatus(${req.id}, 'ready')">Mark Ready</button>` : ''}
                    ${req.status === 'ready' ? `<button onclick="updateStatus(${req.id}, 'completed')">Mark Completed</button>` : ''}
                    ${req.status === 'completed' ? `<span>Done</span>` : ''}
                </td>
            </tr>
        `).join('');
    } catch (err) {
        console.error("Failed to load admin requests", err);
    }
}

// Admin: Update Status
async function updateStatus(id, newStatus) {
    try {
        const res = await fetch(`${API_URL}/admin/document-request/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ status: newStatus })
        });
        
        if (res.ok) {
            const data = await res.json();
            if (data.html_content) {
                console.log("Document Generated!");
                // Optionally open a printed window of the template:
                const printWin = window.open('', '', 'width=600,height=600');
                printWin.document.write(data.html_content);
                printWin.document.close();
            }
            loadAdminRequests();
        }
    } catch (err) {
        console.error("Update failed", err);
    }
}

// Global exposure for onClick
window.showTab = showTab;
window.updateStatus = updateStatus;
