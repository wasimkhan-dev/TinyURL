// Base API URL
const API_URL = '/api/links';

// DOM Elements
const createForm = document.getElementById('createForm');
const linksTableBody = document.getElementById('linksTableBody');
const messageDiv = document.getElementById('message');
const refreshBtn = document.getElementById('refreshBtn');

// --- Dashboard Logic ---

if (createForm) {
    createForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const formData = new FormData(createForm);
        const data = {
            target_url: formData.get('target_url'),
            custom_code: formData.get('custom_code') || undefined
        };

        try {
            const res = await fetch(API_URL, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });

            const result = await res.json();

            if (!res.ok) {
                showMessage(result.error || 'Something went wrong', 'error');
            } else {
                showMessage(`Link created! Code: ${result.code}`, 'success');
                createForm.reset();
                fetchLinks();
            }
        } catch (error) {
            showMessage('Network error', 'error');
        }
    });
}

if (refreshBtn) {
    refreshBtn.addEventListener('click', fetchLinks);
}

if (linksTableBody) {
    fetchLinks();
}

async function fetchLinks() {
    if (!linksTableBody) return;
    
    linksTableBody.innerHTML = '<tr><td colspan="5" class="px-6 py-4 text-center text-sm text-gray-500">Loading...</td></tr>';

    try {
        const res = await fetch(API_URL);
        const links = await res.json();

        linksTableBody.innerHTML = '';

        if (links.length === 0) {
            linksTableBody.innerHTML = '<tr><td colspan="5" class="px-6 py-4 text-center text-sm text-gray-500">No links found. Create one above!</td></tr>';
            return;
        }

        links.forEach(link => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td class="px-6 py-4 whitespace-nowrap text-sm font-medium text-indigo-600">
                    <a href="/code/${link.code}" class="hover:underline">${link.code}</a>
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500 truncate max-w-xs" title="${link.target_url}">
                    ${link.target_url}
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    ${link.total_clicks}
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    ${formatDate(link.last_clicked_at)}
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <button onclick="copyLink('${window.location.origin}/${link.code}')" class="text-indigo-600 hover:text-indigo-900 mr-3">Copy</button>
                    <button onclick="deleteLink('${link.code}')" class="text-red-600 hover:text-red-900">Delete</button>
                </td>
            `;
            linksTableBody.appendChild(row);
        });
    } catch (error) {
        linksTableBody.innerHTML = '<tr><td colspan="5" class="px-6 py-4 text-center text-sm text-red-500">Failed to load links</td></tr>';
    }
}

async function deleteLink(code) {
    if (!confirm('Are you sure you want to delete this link?')) return;

    try {
        const res = await fetch(`${API_URL}/${code}`, { method: 'DELETE' });
        if (res.ok) {
            fetchLinks();
            // If on stats page, redirect to dashboard
            if (window.location.pathname.includes('/code/')) {
                window.location.href = '/';
            }
        } else {
            alert('Failed to delete link');
        }
    } catch (error) {
        alert('Network error');
    }
}

// --- Stats Page Logic ---

async function loadLinkStats(code) {
    const statsContainer = document.getElementById('statsContainer');
    const errorContainer = document.getElementById('errorContainer');
    
    try {
        const res = await fetch(`${API_URL}/${code}`);
        const link = await res.json();

        if (!res.ok) {
            if (statsContainer) statsContainer.classList.add('hidden');
            if (errorContainer) {
                errorContainer.classList.remove('hidden');
                document.getElementById('errorMessage').textContent = link.error || 'Link not found';
            }
            return;
        }

        document.getElementById('shortLink').textContent = `${window.location.origin}/${link.code}`;
        document.getElementById('shortLink').href = `/${link.code}`;
        document.getElementById('targetUrl').textContent = link.target_url;
        document.getElementById('targetUrl').href = link.target_url;
        document.getElementById('totalClicks').textContent = link.total_clicks;
        document.getElementById('lastClicked').textContent = formatDate(link.last_clicked_at);
        document.getElementById('createdAt').textContent = formatDate(link.created_at);

        const copyBtn = document.getElementById('copyBtn');
        if (copyBtn) {
            copyBtn.onclick = () => copyLink(`${window.location.origin}/${link.code}`);
        }

        const deleteBtn = document.getElementById('deleteBtn');
        if (deleteBtn) {
            deleteBtn.onclick = () => deleteLink(link.code);
        }

    } catch (error) {
        console.error(error);
    }
}


// --- Utilities ---

function showMessage(msg, type) {
    if (!messageDiv) return;
    messageDiv.textContent = msg;
    messageDiv.className = `mt-4 p-3 rounded-md text-sm ${type === 'error' ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`;
    messageDiv.classList.remove('hidden');
    setTimeout(() => {
        messageDiv.classList.add('hidden');
    }, 3000);
}

function formatDate(dateString) {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleString();
}

function copyLink(text) {
    navigator.clipboard.writeText(text).then(() => {
        alert('Link copied to clipboard!');
    }).catch(err => {
        console.error('Failed to copy: ', err);
    });
}

// Make functions global for inline onclick handlers
window.deleteLink = deleteLink;
window.copyLink = copyLink;
window.loadLinkStats = loadLinkStats;
