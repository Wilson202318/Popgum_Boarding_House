/**
 * POPGUM BOARDING HOUSE SYSTEM
 * Home page — slideshow + dynamic content
 * home.js
 */

document.addEventListener('DOMContentLoaded', () => {

    // ---- SLIDESHOW ----
    const slides = document.querySelectorAll('.slide');
    const dots = document.querySelectorAll('.dot');
    let current = 0;
    let timer = null;

    function goToSlide(idx) {
        slides[current].classList.remove('active');
        dots[current].classList.remove('active');
        current = (idx + slides.length) % slides.length;
        slides[current].classList.add('active');
        dots[current].classList.add('active');
    }

    function startAuto() {
        timer = setInterval(() => goToSlide(current + 1), 5000);
    }

    function resetAuto() {
        clearInterval(timer);
        startAuto();
    }

    document.getElementById('slidePrev').addEventListener('click', () => { goToSlide(current - 1);
        resetAuto(); });
    document.getElementById('slideNext').addEventListener('click', () => { goToSlide(current + 1);
        resetAuto(); });

    dots.forEach(dot => {
        dot.addEventListener('click', () => { goToSlide(+dot.dataset.index);
            resetAuto(); });
    });

    // Swipe support
    let touchStartX = 0;
    const sw = document.getElementById('slideshow');
    sw.addEventListener('touchstart', e => { touchStartX = e.touches[0].clientX; });
    sw.addEventListener('touchend', e => {
        const dx = e.changedTouches[0].clientX - touchStartX;
        if (Math.abs(dx) > 50) { goToSlide(dx < 0 ? current + 1 : current - 1);
            resetAuto(); }
    });

    startAuto();

    // ---- HOUSE INFO ----
    const info = DB.getHouseInfo();

    const nameHeading = document.getElementById('houseNameHeading');
    const descEl = document.getElementById('houseDesc');
    const infoList = document.getElementById('houseInfoList');
    const footerText = document.getElementById('footerText');

    if (nameHeading) nameHeading.textContent = 'Welcome to ' + info.name;
    if (descEl) descEl.textContent = info.description;
    if (footerText) footerText.textContent = `© ${new Date().getFullYear()} ${info.name}. All rights reserved.`;

    if (infoList) {
        infoList.innerHTML = `
      <li>
        <div class="info-icon">📍</div>
        <div><strong>Physical Address</strong><span>${info.address}</span></div>
      </li>
      <li>
        <div class="info-icon">📞</div>
        <div><strong>Phone / WhatsApp</strong><span>${info.phone} &nbsp;|&nbsp; ${info.whatsapp}</span></div>
      </li>
      <li>
        <div class="info-icon">✉️</div>
        <div><strong>Email Address</strong><span><a href="mailto:${info.email}">${info.email}</a></span></div>
      </li>
    `;
    }

    // ---- ROOMS PREVIEW ----
    const roomsGrid = document.getElementById('homepageRoomsGrid');
    const roomsLoading = document.getElementById('roomsLoading');
    const rooms = DB.getRooms();

    if (roomsGrid) {
        if (roomsLoading) roomsLoading.remove();

        if (rooms.length === 0) {
            roomsGrid.innerHTML = '<p class="text-muted text-center" style="grid-column:1/-1">No rooms configured yet. Please check back soon.</p>';
        } else {
            // Group by gender then show one card per type
            const groups = {};
            rooms.forEach(r => {
                const key = `${r.gender}-${r.capacity}`;
                if (!groups[key]) groups[key] = {...r, count: 0, available: 0 };
                groups[key].count++;
                if (r.occupied < r.capacity) groups[key].available++;
            });

            roomsGrid.innerHTML = Object.values(groups).map(g => {
                const genderClass = g.gender === 'female' ? 'girls' : 'boys';
                const genderLabel = g.gender === 'female' ? '👩 Female Wing' : '👨 Male Wing';
                const availBadge = g.available > 0 ?
                    `<span class="tag-sm" style="background:#dcfce7;color:#166534">✔ Spaces Available</span>` :
                    `<span class="tag-sm" style="background:#fee2e2;color:#991b1b">✖ Full</span>`;

                return `
          <div class="room-card">
            <div class="room-card-img ${genderClass}">🛏️</div>
            <div class="room-card-body">
              <h3>${capacityLabel(g.capacity)} Room (${genderLabel})</h3>
              <p>${g.description || ''}</p>
              <div class="room-meta">
                <span class="tag-sm">👥 ${g.capacity} ${g.capacity === 1 ? 'Person' : 'People'}</span>
                <span class="tag-sm">${g.count} room${g.count > 1 ? 's' : ''}</span>
                ${availBadge}
              </div>
            </div>
          </div>`;
            }).join('');
        }
    }

    // ---- CONTACT CARDS ----
    const contactGrid = document.getElementById('contactGrid');
    if (contactGrid) {
        contactGrid.innerHTML = `
      <div class="contact-card">
        <span class="c-icon">📍</span>
        <h3>Our Address</h3>
        <p>${info.address}</p>
      </div>
      <div class="contact-card">
        <span class="c-icon">📞</span>
        <h3>Phone</h3>
        <p><a href="tel:${info.phone.replace(/\s/g,'')}">${info.phone}</a></p>
      </div>
      <div class="contact-card">
        <span class="c-icon">💬</span>
        <h3>WhatsApp</h3>
        <p><a href="https://wa.me/${info.whatsapp.replace(/[^0-9]/g,'')}" target="_blank" rel="noopener noreferrer">${info.whatsapp}</a></p>
      </div>
      <div class="contact-card">
        <span class="c-icon">✉️</span>
        <h3>Email</h3>
        <p><a href="mailto:${info.email}">${info.email}</a></p>
      </div>
    `;
    }

    // ---- Smooth scroll for anchor links ----
    document.querySelectorAll('a[href^="#"]').forEach(a => {
        a.addEventListener('click', e => {
            const target = document.querySelector(a.getAttribute('href'));
            if (target) {
                e.preventDefault();
                target.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        });
    });
});