/**
 * POPGUM BOARDING HOUSE SYSTEM
 * Shared utility functions
 * utils.js
 */

// ---- Navigation guard ----
function requireStudentAuth() {
    const student = DB.getCurrentStudent();
    if (!student) {
        window.location.href = 'login.html';
        return null;
    }
    return student;
}

function requireAdminAuth() {
    if (!DB.isAdminLoggedIn()) {
        window.location.href = 'admin-login.html';
        return false;
    }
    return true;
}

// ---- Form validation ----
function validateEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function validatePhone(phone) {
    return /^[0-9+\- ]{7,15}$/.test(phone.trim());
}

function validateIdNumber(id) {
    return id.trim().length >= 6;
}

function showFieldError(inputEl, msg) {
    inputEl.classList.add('error');
    let err = inputEl.parentElement.querySelector('.error-msg');
    if (!err) {
        err = document.createElement('p');
        err.className = 'error-msg';
        inputEl.parentElement.appendChild(err);
    }
    err.textContent = msg;
}

function clearFieldError(inputEl) {
    inputEl.classList.remove('error');
    const err = inputEl.parentElement.querySelector('.error-msg');
    if (err) err.remove();
}

function clearAllErrors(formEl) {
    formEl.querySelectorAll('.error').forEach(el => el.classList.remove('error'));
    // Keep static error placeholders (e.g. terms checkbox error) and only remove injected messages.
    formEl.querySelectorAll('.error-msg:not([id])').forEach(el => el.remove());
}

// ---- Alert helper ----
function showAlert(container, type, message) {
    const icons = { success: '✔', danger: '✖', info: 'ℹ', warning: '⚠' };
    container.innerHTML = `
    <div class="alert alert-${type}">
      <span>${icons[type] || 'ℹ'}</span>
      <span>${message}</span>
    </div>`;
}

// ---- Approval letter helpers ----
function escapeHtml(value) {
    return String(value || '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function buildApprovalLetterHtml(app) {
    const info = DB.getHouseInfo();
    const studentName = app.studentName || `${app.personal?.firstName || ''} ${app.personal?.lastName || ''}`.trim() || 'Student';
    const assignedRoom = app.assignedRoomName || 'To be confirmed';
    const decisionDate = app.approvedAt || app.updatedAt || new Date().toISOString();
    const noteSection = app.adminNote ? `<p style="margin:14px 0 0 0"><strong>Landlord Note:</strong> ${escapeHtml(app.adminNote)}</p>` : '';

    return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Approval Letter - ${escapeHtml(studentName)}</title>
    <style>
        body { font-family: 'Georgia', 'Times New Roman', serif; color: #1f2937; background: #f8fafc; margin: 0; padding: 28px; }
        .sheet { max-width: 820px; margin: 0 auto; background: #fff; border: 1px solid #d1d5db; border-radius: 8px; padding: 34px; }
        .head { border-bottom: 2px solid #1e3a8a; padding-bottom: 12px; margin-bottom: 20px; }
        .head h1 { margin: 0; font-size: 24px; color: #1e3a8a; letter-spacing: 0.4px; }
        .head p { margin: 4px 0; font-size: 14px; color: #374151; }
        .meta { margin-top: 18px; font-size: 14px; line-height: 1.7; }
        .subject { margin-top: 16px; font-size: 15px; font-weight: 700; }
        .body p { margin: 14px 0; font-size: 15px; line-height: 1.72; }
        .foot { margin-top: 34px; }
        .sig { margin-top: 22px; }
        .small { font-size: 12px; color: #6b7280; margin-top: 26px; border-top: 1px dashed #d1d5db; padding-top: 12px; }
    </style>
</head>
<body>
    <div class="sheet">
        <div class="head">
            <h1>${escapeHtml(info.name || 'Popgum Boarding House')}</h1>
            <p>${escapeHtml(info.address || '')}</p>
            <p>Tel: ${escapeHtml(info.phone || 'N/A')} | Email: ${escapeHtml(info.email || 'N/A')}</p>
        </div>

        <div class="meta">
            <div><strong>Date:</strong> ${escapeHtml(formatDate(decisionDate))}</div>
            <div><strong>To:</strong> ${escapeHtml(studentName)}</div>
            <div><strong>Email:</strong> ${escapeHtml(app.studentEmail || app.personal?.email || 'N/A')}</div>
            <div><strong>Application Reference:</strong> ${escapeHtml(app.id || 'N/A')}</div>
        </div>

        <div class="subject">Subject: Approval of Student Accommodation Application</div>

        <div class="body">
            <p>Dear ${escapeHtml(studentName)},</p>

            <p>Congratulations. I am pleased to formally confirm that your accommodation application has been approved by the Landlord of ${escapeHtml(info.name || 'Popgum Boarding House')}.</p>

            <p>Your application reference is <strong>${escapeHtml(app.id || 'N/A')}</strong>, and your assigned room is <strong>${escapeHtml(assignedRoom)}</strong>.</p>

            <p>Please keep this letter for your records, as it serves as your official approval confirmation. Our office will contact you regarding any remaining onboarding requirements and your check-in process.</p>
            ${noteSection}
            <p>We look forward to welcoming you to the residence and wish you success in your academic journey.</p>
        </div>

        <div class="foot">
            <p>Yours faithfully,</p>
            <div class="sig">
                <strong>Landlord</strong><br/>
                ${escapeHtml(info.name || 'Popgum Boarding House')}
            </div>
            <div class="small">This letter was generated electronically by the Popgum Boarding House system.</div>
        </div>
    </div>
</body>
</html>`;
}

function getApprovalLetterText(app) {
    const info = DB.getHouseInfo();
    const studentName = app.studentName || `${app.personal?.firstName || ''} ${app.personal?.lastName || ''}`.trim() || 'Student';
    const assignedRoom = app.assignedRoomName || 'To be confirmed';
    const decisionDate = formatDate(app.approvedAt || app.updatedAt || new Date().toISOString());

    return {
        houseName: info.name || 'Popgum Boarding House',
        address: info.address || '',
        contact: `Tel: ${info.phone || 'N/A'} | Email: ${info.email || 'N/A'}`,
        date: decisionDate,
        studentName,
        studentEmail: app.studentEmail || (app.personal && app.personal.email) || 'N/A',
        applicationId: app.id || 'N/A',
        assignedRoom,
        note: app.adminNote || '',
        paragraphs: [
            `Dear ${studentName},`,
            `Congratulations. I am pleased to formally confirm that your accommodation application has been approved by the Landlord of ${info.name || 'Popgum Boarding House'}.`,
            `Your application reference is ${app.id || 'N/A'}, and your assigned room is ${assignedRoom}.`,
            'Please keep this letter for your records, as it serves as your official approval confirmation. Our office will contact you regarding any remaining onboarding requirements and your check-in process.',
            app.adminNote ? `Landlord Note: ${app.adminNote}` : '',
            'We look forward to welcoming you to the residence and wish you success in your academic journey.',
            'Yours faithfully,',
            'Landlord',
            info.name || 'Popgum Boarding House'
        ].filter(Boolean)
    };
}

function ensureJsPdfLoaded() {
    if (window.jspdf && window.jspdf.jsPDF) {
        return Promise.resolve(window.jspdf.jsPDF);
    }

    return new Promise((resolve, reject) => {
        const existing = document.querySelector('script[data-jspdf="true"]');
        if (existing) {
            existing.addEventListener('load', () => resolve(window.jspdf && window.jspdf.jsPDF));
            existing.addEventListener('error', () => reject(new Error('Failed to load PDF library.')));
            return;
        }

        const script = document.createElement('script');
        script.src = 'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js';
        script.async = true;
        script.dataset.jspdf = 'true';
        script.onload = () => {
            if (window.jspdf && window.jspdf.jsPDF) {
                resolve(window.jspdf.jsPDF);
                return;
            }
            reject(new Error('PDF library loaded, but jsPDF is unavailable.'));
        };
        script.onerror = () => reject(new Error('Failed to load PDF library.'));
        document.head.appendChild(script);
    });
}

async function downloadApprovalLetter(app) {
    if (!app) return;

    try {
        const JsPdf = await ensureJsPdfLoaded();
        const letter = getApprovalLetterText(app);
        const fileSafeName = (letter.studentName || 'student').replace(/[^a-z0-9]+/gi, '_').replace(/^_+|_+$/g, '');
        const fileName = `Approval_Letter_${fileSafeName || 'Student'}_${letter.applicationId}.pdf`;
        const doc = new JsPdf({ unit: 'pt', format: 'a4' });
        const pageWidth = doc.internal.pageSize.getWidth();
        const pageHeight = doc.internal.pageSize.getHeight();
        const left = 56;
        const right = 56;
        const contentWidth = pageWidth - left - right;
        let y = 64;

        const addWrappedText = (text, fontSize, lineGap, style) => {
            doc.setFont('times', style || 'normal');
            doc.setFontSize(fontSize);
            const lines = doc.splitTextToSize(text, contentWidth);
            const blockHeight = lines.length * lineGap;

            if (y + blockHeight > pageHeight - 56) {
                doc.addPage();
                y = 64;
            }

            doc.text(lines, left, y);
            y += blockHeight + 8;
        };

        doc.setDrawColor(30, 58, 138);
        doc.setLineWidth(1.2);
        doc.line(left, y + 28, pageWidth - right, y + 28);

        doc.setFont('times', 'bold');
        doc.setFontSize(18);
        doc.text(letter.houseName, left, y);
        y += 18;

        addWrappedText(letter.address, 11, 14, 'normal');
        addWrappedText(letter.contact, 11, 14, 'normal');
        y += 6;

        addWrappedText(`Date: ${letter.date}`, 11, 14, 'normal');
        addWrappedText(`To: ${letter.studentName}`, 11, 14, 'normal');
        addWrappedText(`Email: ${letter.studentEmail}`, 11, 14, 'normal');
        addWrappedText(`Application Reference: ${letter.applicationId}`, 11, 14, 'normal');
        y += 4;

        addWrappedText('Subject: Approval of Student Accommodation Application', 12, 16, 'bold');
        y += 4;

        letter.paragraphs.forEach((paragraph, index) => {
            const style = index >= letter.paragraphs.length - 2 ? (index === letter.paragraphs.length - 2 ? 'normal' : 'bold') : 'normal';
            addWrappedText(paragraph, 12, 18, style);
        });

        doc.setFont('times', 'italic');
        doc.setFontSize(9);
        doc.text('This letter was generated electronically by the Popgum Boarding House system.', left, pageHeight - 32);
        doc.save(fileName);
    } catch (error) {
        alert(error.message || 'Could not generate the approval letter PDF.');
    }
}

function openApprovalEmailDraft(app) {
    if (!app) return;
    const studentName = app.studentName || `${app.personal?.firstName || ''} ${app.personal?.lastName || ''}`.trim() || 'Student';
    const subject = `Accommodation Approval - ${app.id || 'Application'} - ${studentName}`;
    const body = [
        `Dear ${studentName},`,
        '',
        'Congratulations. Your accommodation application has been approved.',
        `Application Reference: ${app.id || 'N/A'}`,
        `Assigned Room: ${app.assignedRoomName || 'To be confirmed'}`,
        '',
        'Please download your formal approval letter in PDF format from your student portal dashboard.',
        '',
        'Yours faithfully,',
        'Landlord',
        DB.getHouseInfo().name || 'Popgum Boarding House'
    ].join('\n');

    const to = encodeURIComponent(app.studentEmail || (app.personal && app.personal.email) || '');
    const mailto = `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    window.open(mailto, '_blank');
}

// ---- Date formatting ----
function formatDate(isoString) {
    if (!isoString) return '—';
    const d = new Date(isoString);
    return d.toLocaleDateString('en-ZA', { day: '2-digit', month: 'short', year: 'numeric' });
}

function formatDateTime(isoString) {
    if (!isoString) return '—';
    const d = new Date(isoString);
    return d.toLocaleDateString('en-ZA', { day: '2-digit', month: 'short', year: 'numeric' }) +
        ' ' + d.toLocaleTimeString('en-ZA', { hour: '2-digit', minute: '2-digit' });
}

// ---- Status badge ----
function statusBadge(status) {
    const map = {
        pending: { cls: 'badge-pending', label: 'Pending' },
        under_review: { cls: 'badge-review', label: 'Under Review' },
        approved: { cls: 'badge-approved', label: 'Approved' },
        rejected: { cls: 'badge-rejected', label: 'Rejected' }
    };
    const s = map[status] || { cls: 'badge-pending', label: status };
    return `<span class="badge ${s.cls}">${s.label}</span>`;
}

// ---- Navbar hamburger toggle ----
function initHamburger() {
    const burger = document.querySelector('.hamburger');
    const navLinks = document.querySelector('.nav-links');
    if (burger && navLinks) {
        burger.addEventListener('click', () => navLinks.classList.toggle('open'));
    }
}

// ---- Populate nav user info if logged in ----
function updateNavForStudent() {
    const student = DB.getCurrentStudent();
    const navLogout = document.getElementById('navStudentLogout');
    const navApply = document.getElementById('navApply');
    const navDashboard = document.getElementById('navDashboard');
    const navLogin = document.getElementById('navLogin');
    const navRegister = document.getElementById('navRegister');

    if (student) {
        if (navLogout) { navLogout.style.display = 'inline-flex'; }
        if (navApply) { navApply.style.display = 'inline-flex'; }
        if (navDashboard) { navDashboard.style.display = 'inline-flex'; }
        if (navLogin) { navLogin.style.display = 'none'; }
        if (navRegister) { navRegister.style.display = 'none'; }

        if (navLogout) {
            navLogout.addEventListener('click', (e) => {
                e.preventDefault();
                DB.logoutStudent();
                window.location.href = 'index.html';
            });
        }
    } else {
        if (navLogout) { navLogout.style.display = 'none'; }
        if (navApply) { navApply.style.display = 'none'; }
        if (navDashboard) { navDashboard.style.display = 'none'; }
        if (navLogin) { navLogin.style.display = 'inline-flex'; }
        if (navRegister) { navRegister.style.display = 'inline-flex'; }
    }
}

// ---- Password strength indicator ----
function checkPasswordStrength(password) {
    let strength = 0;
    if (password.length >= 8) strength++;
    if (/[A-Z]/.test(password)) strength++;
    if (/[0-9]/.test(password)) strength++;
    if (/[^A-Za-z0-9]/.test(password)) strength++;
    if (strength <= 1) return { level: 'Weak', color: '#ef4444' };
    if (strength === 2) return { level: 'Fair', color: '#f59e0b' };
    if (strength === 3) return { level: 'Good', color: '#3b82f6' };
    return { level: 'Strong', color: '#22c55e' };
}

// ---- File to base64 for storage ----
function fileToBase64(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = reject;
        reader.readAsDataURL(file);
    });
}

// ---- Truncate string ----
function truncate(str, n) {
    if (!str) return '';
    return str.length > n ? str.slice(0, n) + '…' : str;
}

// ---- Room capacity label ----
function capacityLabel(n) {
    const map = { 1: 'Single', 2: 'Double', 3: 'Triple', 4: 'Quad', 5: 'Quint' };
    return map[n] || `${n}-person`;
}

// Run on every page
document.addEventListener('DOMContentLoaded', () => {
    initHamburger();
    updateNavForStudent();
});