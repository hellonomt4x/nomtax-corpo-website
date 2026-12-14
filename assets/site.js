// Tailwind theme (loaded after the Tailwind CDN script)
tailwind.config = {
  theme: {
    extend: {
      colors: {
        navy: '#0B1F2D',
        charcoal: '#1E293B',
        paper: '#F8FAFC',
        gold: '#D3AE36',
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
    },
  },
};

document.addEventListener('DOMContentLoaded', () => {
  // Gentle reveal on scroll
  const items = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: 0.12 });
    items.forEach((el) => io.observe(el));
  } else items.forEach((el) => el.classList.add('in'));

  // Mobile menu
  const btn = document.getElementById('menu-btn');
  const menu = document.getElementById('mobile-menu');
  if (btn && menu) {
    btn.addEventListener('click', () => {
      const open = menu.classList.toggle('hidden') === false;
      btn.setAttribute('aria-expanded', String(open));
    });
    menu.querySelectorAll('a').forEach((a) =>
      a.addEventListener('click', () => {
        menu.classList.add('hidden');
        btn.setAttribute('aria-expanded', 'false');
      })
    );
  }

  // Contact form -> Formspree (free plan). Set the form's action to https://formspree.io/f/<your-form-id>.
  // If no ID has been set yet, or the request fails, it falls back to the visitor's email app.
  const form = document.getElementById('contact-form');
  if (form) {
    const status = document.getElementById('form-status');
    const btn = form.querySelector('button[type="submit"]');
    const show = (msg, ok) => {
      status.textContent = msg;
      status.className = 'text-sm p-3 border ' + (ok ? 'bg-white border-slate-300 text-slate-700' : 'bg-red-50 border-red-300 text-red-800');
    };
    const mailFallback = (d) => {
      const subject = 'Discovery call request — ' + d.get('company');
      const body = ['Name: ' + d.get('name'), 'Work email: ' + d.get('email'), 'Company: ' + d.get('company'), '', 'Project scope:', d.get('scope')].join('\n');
      window.location.href = 'mailto:hello@nomtax.com?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
      show('Your email app should now open with your request ready to send. If it does not, write to hello@nomtax.com.', true);
    };
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!form.checkValidity()) { form.reportValidity(); return; }
      const d = new FormData(form);
      if (d.get('_gotcha')) return; // honeypot
      const action = form.getAttribute('action') || '';
      if (!action || action.includes('YOUR_FORM_ID')) { mailFallback(d); return; }
      btn.disabled = true;
      const label = btn.textContent;
      btn.textContent = 'Sending…';
      try {
        const r = await fetch(action, { method: 'POST', body: d, headers: { Accept: 'application/json' } });
        if (!r.ok) throw new Error('status ' + r.status);
        form.reset();
        show('Thank you. Your inquiry has been received and we will reply within two business days.', true);
      } catch (err) {
        show('We could not send your message. Please email hello@nomtax.com directly.', false);
      } finally {
        btn.disabled = false;
        btn.textContent = label;
      }
    });
  }
});
