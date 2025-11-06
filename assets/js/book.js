// assets/js/book.js
document.addEventListener('DOMContentLoaded', () => {
  // Sample hotel & room data (you can fetch this from server later)
  const hotels = [
    {
      id: 'h1',
      name: 'Grand Aurora Hotel',
      city: 'New York',
      rooms: [
        { id: 'r1', name: 'Standard Room', price: 120, capacity: 2 },
        { id: 'r2', name: 'Deluxe Room', price: 180, capacity: 3 },
        { id: 'r3', name: 'Suite', price: 300, capacity: 4 }
      ]
    },
    {
      id: 'h2',
      name: 'Riverside Inn',
      city: 'New York',
      rooms: [
        { id: 'r4', name: 'Classic', price: 90, capacity: 2 },
        { id: 'r5', name: 'Family', price: 150, capacity: 4 }
      ]
    },
    {
      id: 'h3',
      name: 'City Center Lodge',
      city: 'London',
      rooms: [
        { id: 'r6', name: 'Single', price: 80, capacity: 1 },
        { id: 'r7', name: 'Double', price: 140, capacity: 2 }
      ]
    }
  ];

  // Cached DOM
  const hotelSelect = document.getElementById('hotelSelect');
  const searchForm = document.getElementById('searchForm');
  const roomsList = document.getElementById('roomsList');
  const resultsPanel = document.getElementById('resultsPanel');
  const searchStatus = document.getElementById('searchStatus');

  const summary = document.getElementById('summary');
  const priceBreakdown = document.getElementById('priceBreakdown');
  const priceTotal = document.getElementById('priceTotal');

  const bookingForm = document.getElementById('bookingForm');
  const bookingStatus = document.getElementById('bookingStatus');
  const checkoutPanel = document.getElementById('checkoutPanel');
  const confirmModal = document.getElementById('confirmModal');
  const modalClose = document.getElementById('modalClose');

  // selected booking state
  let state = {
    hotel: null,
    room: null,
    checkin: null,
    checkout: null,
    nights: 0,
    rooms: 1,
    guests: 2,
    extras: { breakfast: false, airport: false, tour: false },
    total: 0
  };

  // populate hotels dropdown
  function populateHotels() {
    hotelSelect.innerHTML = '<option value="">— choose a hotel —</option>';
    hotels.forEach(h => {
      const opt = document.createElement('option');
      opt.value = h.id;
      opt.textContent = `${h.name} — ${h.city}`;
      hotelSelect.appendChild(opt);
    });
  }

  populateHotels();

  // helper: days difference
  function daysBetween(a, b) {
    const da = new Date(a);
    const db = new Date(b);
    const diff = Math.ceil((db - da) / (1000 * 60 * 60 * 24));
    return diff > 0 ? diff : 0;
  }

  // search submit
  searchForm.addEventListener('submit', (e) => {
    e.preventDefault();
    searchStatus.textContent = '';
    roomsList.innerHTML = '';
    resultsPanel.querySelector('h3').scrollIntoView({behavior: 'smooth'});

    const form = new FormData(searchForm);

    // honeypot check
    if (form.get('website') && form.get('website').trim() !== '') {
      // bot — fake success
      searchStatus.textContent = 'Search complete.';
      return;
    }

    const city = form.get('city').trim();
    const hotelId = form.get('hotel');
    const checkin = form.get('checkin');
    const checkout = form.get('checkout');
    const roomsCount = parseInt(form.get('rooms') || 1, 10);
    const guests = parseInt(form.get('guests') || 1, 10);

    if (!city || !hotelId || !checkin || !checkout) {
      searchStatus.style.color = '#ff6b6b';
      searchStatus.textContent = 'Please fill destination, hotel and both dates.';
      setTimeout(()=> searchStatus.textContent = '', 4000);
      return;
    }

    const nights = daysBetween(checkin, checkout);
    if (nights <= 0) {
      searchStatus.style.color = '#ff6b6b';
      searchStatus.textContent = 'Check-out must be after check-in.';
      setTimeout(()=> searchStatus.textContent = '', 4000);
      return;
    }

    // update state basics
    state.hotel = hotels.find(h => h.id === hotelId);
    state.checkin = checkin;
    state.checkout = checkout;
    state.nights = nights;
    state.rooms = roomsCount;
    state.guests = guests;
    state.extras.breakfast = !!form.get('breakfast');
    state.extras.airport = !!form.get('airport');
    state.extras.tour = !!form.get('tour');

    // list rooms from selected hotel that fit capacity (simple filter)
    const available = state.hotel.rooms.filter(r => r.capacity >= Math.ceil(guests / roomsCount) || true); // keep all but show capacity

    if (!available.length) {
      roomsList.innerHTML = '<p class="muted">No rooms available for selected criteria.</p>';
      return;
    }

    // render rooms
    available.forEach(room => {
      const card = document.createElement('div');
      card.className = 'room-card';
      card.innerHTML = `
        <div class="room-meta">
          <b>${room.name}</b>
          <small class="muted">Capacity: ${room.capacity} • $${room.price}/night</small>
        </div>
        <div class="room-actions">
          <button data-room="${room.id}" class="select-room">Select</button>
        </div>
      `;
      roomsList.appendChild(card);
    });

    searchStatus.style.color = 'var(--neon)';
    searchStatus.textContent = `${available.length} room type(s) found.`;
    // clear previous selection
    clearSelectionUI();
  });

  // clear UI helper
  function clearSelectionUI(){
    state.room = null;
    updateSummary();
    checkoutPanel.style.display = 'none';
    priceBreakdown.innerHTML = '<li class="muted">No price yet.</li>';
    priceTotal.textContent = '—';
  }

  // delegate select room clicks
  roomsList.addEventListener('click', (e) => {
    if (e.target.matches('.select-room')) {
      const roomId = e.target.dataset.room;
      const selected = state.hotel.rooms.find(r => r.id === roomId);
      if (!selected) return;
      state.room = selected;
      // calculate prices
      calculateTotal();
      // show booking form
      populateSummary();
      checkoutPanel.style.display = 'block';
      // scroll to summary
      document.getElementById('summary').scrollIntoView({behavior:'smooth'});
    }
  });

  // calculate price breakdown
  function calculateTotal(){
    if (!state.room || state.nights <= 0) return;
    const roomBase = state.room.price * state.nights * state.rooms;
    const breakfast = state.extras.breakfast ? (15 * state.nights * state.rooms) : 0;
    const airport = state.extras.airport ? 40 : 0;
    const tour = state.extras.tour ? 60 : 0;
    const subtotal = roomBase + breakfast + airport + tour;
    const tax = Math.round(subtotal * 0.12); // 12% tax
    const total = subtotal + tax;

    state.total = total;

    // render breakdown
    priceBreakdown.innerHTML = '';
    const items = [
      {label: `${state.room.name} x ${state.rooms} room(s) • ${state.nights} night(s)`, value: `$${roomBase}`},
      ...(breakfast ? [{label:'Breakfast', value:`$${breakfast}`}] : []),
      ...(airport ? [{label:'Airport pickup', value:`$${airport}`}] : []),
      ...(tour ? [{label:'City tour', value:`$${tour}`}] : []),
      {label:'Tax (12%)', value:`$${tax}`}
    ];
    items.forEach(it => {
      const li = document.createElement('li');
      li.innerHTML = `<span>${it.label}</span><span>${it.value}</span>`;
      priceBreakdown.appendChild(li);
    });
    priceTotal.textContent = `$${total}`;
  }

  // populate summary panel
  function populateSummary(){
    if (!state.room) {
      summary.innerHTML = '<p class="muted">No selection yet.</p>';
      return;
    }
    summary.innerHTML = `
      <p><strong>Hotel:</strong> ${state.hotel.name}</p>
      <p><strong>Room:</strong> ${state.room.name}</p>
      <p><strong>Dates:</strong> ${state.checkin} → ${state.checkout} (${state.nights} night(s))</p>
      <p><strong>Rooms:</strong> ${state.rooms} • <strong>Guests:</strong> ${state.guests}</p>
      <p><strong>Extras:</strong> ${Object.entries(state.extras).filter(([k,v])=>v).map(([k])=>k).join(', ') || 'None'}</p>
    `;
    calculateTotal();
  }

  function updateSummary(){
    populateSummary();
  }

  // booking form submit (confirm)
  bookingForm && bookingForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!state.room) {
      bookingStatus.style.color = '#ff6b6b';
      bookingStatus.textContent = 'Please select a room first.';
      setTimeout(()=> bookingStatus.textContent = '', 4000);
      return;
    }

    const fd = new FormData(bookingForm);
    // honeypot
    if (fd.get('hp2') && fd.get('hp2').trim() !== '') {
      bookingStatus.textContent = 'Booking submitted.';
      return;
    }
    if (!fd.get('fullname') || !fd.get('email')) {
      bookingStatus.style.color = '#ff6b6b';
      bookingStatus.textContent = 'Please enter name and email.';
      setTimeout(()=> bookingStatus.textContent = '', 4000);
      return;
    }
    if (!document.getElementById('consent').checked) {
      bookingStatus.style.color = '#ff6b6b';
      bookingStatus.textContent = 'Please agree to the Privacy Policy.';
      setTimeout(()=> bookingStatus.textContent = '', 4000);
      return;
    }

    // show sending UI
    const confirmBtn = document.getElementById('confirmBtn');
    const origText = confirmBtn.textContent;
    confirmBtn.disabled = true;
    confirmBtn.textContent = 'Submitting...';

    try {
      // Here you would send booking to your backend / Formspree / API
      // Example pseudo:
      // await fetch('/api/book', { method: 'POST', body: JSON.stringify({ state, guest: ... }) });

      // emulate delay
      await new Promise(r => setTimeout(r, 900));

      // success: show modal and reset basic UI
      document.getElementById('modalText').textContent =
        `Thank you, ${fd.get('fullname')}! Your request for ${state.room.name} at ${state.hotel.name} (${state.nights} nights) has been received. Total: $${state.total}. We will contact you at ${fd.get('email')}.`;
      openModal();
      bookingForm.reset();
      // clear selection so user can search new
      clearSelectionUI();
    } catch (err) {
      console.error(err);
      bookingStatus.style.color = '#ff6b6b';
      bookingStatus.textContent = 'Error submitting booking. Try again later.';
    } finally {
      confirmBtn.disabled = false;
      confirmBtn.textContent = origText;
    }
  });

  // modal functions
  function openModal(){
    confirmModal.setAttribute('aria-hidden', 'false');
  }
  function closeModal(){
    confirmModal.setAttribute('aria-hidden', 'true');
  }
  modalClose.addEventListener('click', () => closeModal());
  confirmModal.addEventListener('click', (e) => {
    if (e.target === confirmModal) closeModal();
  });

  // initial UI state
  (function init(){
    // If you want to preselect first hotel:
    // hotelSelect.value = hotels[0].id;
    // or keep empty
    clearSelectionUI();
  })();
});
