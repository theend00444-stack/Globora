// assets/js/contact.js
document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('contactForm');
  const status = document.getElementById('contactStatus');
  const submitBtn = form.querySelector('button[type="submit"]');

  // OPTIONAL: If you want real email delivery via Formspree,
  // set your endpoint here and uncomment the fetch block in submit handler.
  // const FORMSPREE_ENDPOINT = 'https://formspree.io/f/yourformid';

  // Mobile nav toggle
  const navToggle = document.getElementById('navToggle');
  const mainNav = document.getElementById('mainNav');
  navToggle && navToggle.addEventListener('click', () => {
    const expanded = navToggle.getAttribute('aria-expanded') === 'true';
    navToggle.setAttribute('aria-expanded', String(!expanded));
    mainNav.classList.toggle('show');
  });

  function showStatus(msg, isError = false) {
    status.textContent = msg;
    status.style.color = isError ? '#ff6b6b' : 'var(--neon)';
    // auto-clear after a while
    setTimeout(() => { status.textContent = ''; }, 5000);
  }

  function validateForm(fd) {
    if (!fd.get('name') || !fd.get('email')) return 'Please provide your name and email.';
    const email = fd.get('email');
    const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRe.test(email)) return 'Please provide a valid email address.';
    return null;
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = new FormData(form);
    const err = validateForm(fd);
    if (err) { showStatus(err, true); return; }

    // UI feedback
    const origText = submitBtn.textContent;
    submitBtn.disabled = true;
    submitBtn.textContent = 'Sending...';

    try {
      // If you want to actually send to Formspree, uncomment the fetch block and set FORMSPREE_ENDPOINT above.
      /*
      const resp = await fetch(FORMSPREE_ENDPOINT, {
        method: "POST",
        headers: { 'Accept': 'application/json' },
        body: fd
      });
      if (!resp.ok) throw new Error('Network response was not ok');
      */

      // Demo: simulate network delay
      await new Promise(r => setTimeout(r, 800));
      showStatus('Message sent — thank you!');
      form.reset();
    } catch (err) {
      console.error(err);
      showStatus('Error sending message. Try again later.', true);
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = origText;
    }
  });
});
