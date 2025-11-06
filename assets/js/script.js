document.addEventListener('DOMContentLoaded', () => {
  // === Theme-matched filtering + search ===
  const currentUser = JSON.parse(localStorage.getItem("currentUser"));
  const signInBtn = document.querySelector(".nav-register");
  const logoutBtn = document.getElementById("logoutBtn"); // Кнопка выхода

  // === Если пользователь вошёл или только что зарегистрировался ===
  if (currentUser && signInBtn) {
    signInBtn.textContent = currentUser.name; // Показываем имя
    signInBtn.href = "#"; // Блокируем переход
    if (logoutBtn) logoutBtn.style.display = "inline-block"; // Показываем кнопку выхода
  } else {
    // Если никто не вошёл
    signInBtn.textContent = "Sign In";
    signInBtn.href = "signin.html";
    if (logoutBtn) logoutBtn.style.display = "none"; // Прячем кнопку выхода
  }

  // === Обработчик кнопки Log Out ===
  if (logoutBtn) {
    logoutBtn.addEventListener("click", () => {
      if (confirm("Do you want to log out?")) {
        localStorage.removeItem("currentUser");
        alert("You have logged out.");
        window.location.reload();
      }
    });
  }
   const bookBtn = document.querySelector('.gl-btn-primary'); // кнопка "Book Now"
  
  if (bookBtn) {
    bookBtn.addEventListener('click', (e) => {
      e.preventDefault(); // чтобы не срабатывала стандартная ссылка
      
      const currentUser = JSON.parse(localStorage.getItem('currentUser'));
      
      if (currentUser) {
        // Пользователь вошёл — переходим на страницу бронирования
        window.location.href = 'book.html';
      } else {
        // Не вошёл — отправляем на страницу входа
        alert('Please sign in to book your trip.');
        window.location.href = 'signin.html';
      }
    });
  }
  const bookBt = document.querySelector('.nav-cta'); // кнопка "Book Now"
  
  if (bookBt) {
    bookBt.addEventListener('click', (e) => {
      e.preventDefault(); // чтобы не срабатывала стандартная ссылка
      
      const currentUser = JSON.parse(localStorage.getItem('currentUser'));
      
      if (currentUser) {
        // Пользователь вошёл — переходим на страницу бронирования
        window.location.href = 'book.html';
      } else {
        // Не вошёл — отправляем на страницу входа
        alert('Please sign in to book your trip.');
        window.location.href = 'signin.html';
      }
    });
  }
  (function() {
    let btns = Array.from(document.querySelectorAll('.country-btn'));
    let grid = document.getElementById('catalogGrid');
    let cards = Array.from(grid.querySelectorAll('.gl-theme-card'));
    let input = document.getElementById('catalogSearch');

    // initial stagger delays
    cards.forEach((c, i) => c.style.setProperty('--d', (i * 35) + 'ms'));

    function filter(country = 'all', q = '') {
      let query = (q || '').trim().toLowerCase();
      let visible = 0;
      let idx = 0;

      cards.forEach(card => {
        let c = card.getAttribute('data-country');
        let title = card.getAttribute('data-title') || '';
        let text = (title + ' ' + (card.querySelector('.gl-sub')?.textContent || '')).toLowerCase();
        let matchCountry = (country === 'all') || (c === country);
        let matchQuery = !query || text.includes(query);

        if (matchCountry && matchQuery) {
          card.classList.remove('hidden');
          card.style.setProperty('--d', (idx * 40) + 'ms');
          card.classList.remove('fade-up');
          void card.offsetWidth;
          card.classList.add('fade-up');
          visible++;
          idx++;
        } else {
          card.classList.add('hidden');
        }
      });
    }

    btns.forEach(b => {
      b.addEventListener('click', () => {
        btns.forEach(x => x.classList.remove('active'));
        b.classList.add('active');
        let country = b.getAttribute('data-country');
        filter(country, input.value);
      });
    });

    let t;
    input.addEventListener('input', (e) => {
      clearTimeout(t);
      t = setTimeout(() => {
        let active = document.querySelector('.country-btn.active');
        let country = active ? active.getAttribute('data-country') : 'all';
        filter(country, e.target.value);
      }, 200);
    });

    document.addEventListener('keydown', (e) => {
      if (!['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
      let idx = btns.findIndex(b => b.classList.contains('active'));
      if (idx === -1) return;
      let next = idx + (e.key === 'ArrowRight' ? 1 : -1);
      next = Math.max(0, Math.min(btns.length - 1, next));
      btns[next].click();
    });

    // show all initially
    filter('all', '');
  })();


  // === Reviews section ===
  let stars = document.querySelectorAll('.stars span');
  let rating = 0;

  stars.forEach(star => {
    star.addEventListener('click', () => {
      rating = star.dataset.value;
      stars.forEach(s => s.classList.toggle('active', s.dataset.value <= rating));
    });
  });

  let reviewForm = document.getElementById('reviewForm');
  reviewForm.addEventListener('submit', (e) => {
    e.preventDefault();
    let name = document.getElementById('reviewName').value.trim();
    let text = document.getElementById('reviewText').value.trim();

    if (!name || !text || rating === 0) {
      alert('Please fill all fields and choose a rating.');
      return;
    }

    let reviewGrid = document.querySelector('.reviews-grid');
    let newCard = document.createElement('div');
    newCard.classList.add('review-card', 'fade-up');
    newCard.innerHTML = `
      <div class="review-header">
        <img src="assets/img/default-avatar.png" alt="avatar" class="review-avatar">
        <div>
          <h4 class="review-name">${name}</h4>
          <div class="review-stars">${'★'.repeat(rating)}${'☆'.repeat(5 - rating)}</div>
        </div>
      </div>
      <p class="review-text">${text}</p>
    `;
    reviewGrid.appendChild(newCard);

    e.target.reset();
    stars.forEach(s => s.classList.remove('active'));
    rating = 0;
  });


  // === Q&A Section ===
  let qaForm = document.getElementById('qaForm');
  let qaGrid = document.getElementById('qaGrid');

  if (qaForm && qaGrid) {
    qaForm.addEventListener('submit', (e) => {
      e.preventDefault();
      let name = document.getElementById('qaName').value.trim();
      let text = document.getElementById('qaText').value.trim();

      if (!name || !text) {
        alert('Please fill in all fields.');
        return;
      }

      let card = document.createElement('div');
      card.classList.add('qa-card', 'fade-up');

      // создаём вопрос сразу
      card.innerHTML = `
        <div class="qa-name">${name} asks:</div>
        <div class="qa-text">${text}</div>
        <div class="qa-answer hidden">
          <strong>Globora Team:</strong> Thanks for your question, ${name}! 
          Our team will get back to you soon 🌍
        </div>
      `;

      qaGrid.prepend(card);
      qaForm.reset();

      // имитация задержки ответа
      setTimeout(() => {
        let answer = card.querySelector('.qa-answer');
        answer.classList.remove('hidden');
        answer.style.animation = "fadeUpIn 0.6s ease forwards";
      }, 1000);
    });
  }

});
