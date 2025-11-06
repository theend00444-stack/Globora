document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('flightForm');
  const resultsGrid = document.getElementById('resultsGrid');

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const fromCity = document.getElementById('fromCity').value.trim();
    const toCity = document.getElementById('toCity').value.trim();
    const departDate = document.getElementById('departDate').value;
    const returnDate = document.getElementById('returnDate').value;

    if (!fromCity || !toCity || !departDate) {
      alert("Please fill in all required fields.");
      return;
    }

    resultsGrid.innerHTML = `
      <div class="loading-text">Searching flights...</div>
    `;

    setTimeout(() => {
      resultsGrid.innerHTML = '';

      const flights = [
        { airline: "SkyLine Air", price: "$249", time: "09:30 AM" },
        { airline: "Aurora Express", price: "$278", time: "01:45 PM" },
        { airline: "StarJet", price: "$299", time: "04:15 PM" },
        { airline: "CosmoFly", price: "$315", time: "07:00 PM" }
      ];

      flights.forEach((f, i) => {
        const card = document.createElement('div');
        card.className = 'flight-card';
        card.style.animationDelay = `${i * 120}ms`;
        card.innerHTML = `
          <h4><strong>${f.airline}</strong></h4>
          <p>${fromCity} → ${toCity}</p>
          <p class="flight-date">Departure: ${departDate}${returnDate ? ` | Return: ${returnDate}` : ''}</p>
          <p>Time: ${f.time}</p>
          <p class="flight-price">${f.price}</p>
        `;
        resultsGrid.appendChild(card);
      });
    }, 1200);
  });
  const btn = document.querySelector('.btn-search');
btn.addEventListener('click', () => {
  btn.classList.add('clicked');
  setTimeout(() => btn.classList.remove('clicked'), 400);
});

});
