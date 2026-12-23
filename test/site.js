(() => {
  const nav = document.getElementById('nav');
  const menuBtn = document.querySelector('.menu-btn');
  const subBtns = [...nav.querySelectorAll('.has-sub > button')];

  const setSub = (btn, open) => {
    btn.setAttribute('aria-expanded', open);
    document.getElementById(btn.getAttribute('aria-controls')).hidden = !open;
  };
  const closeSubs = (except) => subBtns.forEach((b) => b !== except && setSub(b, false));
  const setMenu = (open) => {
    nav.classList.toggle('open', open);
    menuBtn.setAttribute('aria-expanded', open);
    if (!open) closeSubs();
  };

  menuBtn.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
  subBtns.forEach((btn) => btn.addEventListener('click', () => {
    closeSubs(btn);
    setSub(btn, btn.getAttribute('aria-expanded') !== 'true');
  }));
  nav.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('click', (e) => { if (!e.target.closest('.top')) setMenu(false); });
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    const openSub = subBtns.find((b) => b.getAttribute('aria-expanded') === 'true');
    if (openSub) { setSub(openSub, false); openSub.focus(); }
    else if (nav.classList.contains('open')) { setMenu(false); menuBtn.focus(); }
  });

  // Links such as #aws open the matching service row, then scroll to it.
  const openTarget = (hash) => {
    const el = hash.length > 1 && document.getElementById(hash.slice(1));
    if (el && el.tagName === 'DETAILS') { el.open = true; el.scrollIntoView(); }
  };
  document.addEventListener('click', (e) => {
    const link = e.target.closest('a[href^="#"]');
    if (link) setTimeout(() => openTarget(link.getAttribute('href')));
  });
  openTarget(location.hash);

  const form = document.getElementById('form');
  const status = form.querySelector('.status');
  const button = form.querySelector('button');
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    button.disabled = true;
    status.className = 'status full';
    status.textContent = '';
    try {
      const res = await fetch(form.action, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } });
      if (!res.ok) throw new Error(res.status);
      form.reset();
      status.classList.add('ok');
      status.textContent = 'Thank you. Your request was sent, and we will contact you within 24 hours.';
    } catch {
      status.classList.add('bad');
      status.textContent = 'That did not go through. Please try again or call (551) 236-4157.';
    } finally {
      button.disabled = false;
    }
  });
})();
