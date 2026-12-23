(() => {
  const menu = document.getElementById('menu');
  const burger = document.querySelector('.burger');
  const items = [...menu.querySelectorAll('.has-menu')];
  const wide = matchMedia('(min-width:1080px)');

  const toggle = (item, open) => {
    item.querySelector('button').setAttribute('aria-expanded', open);
    item.querySelector('.panel-menu').hidden = !open;
  };
  const isOpen = (item) => item.querySelector('button').getAttribute('aria-expanded') === 'true';
  const closeAll = (except) => items.forEach((i) => i !== except && toggle(i, false));
  const setMenu = (open) => {
    menu.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', open);
    if (!open) closeAll();
  };

  burger.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
  items.forEach((item) => {
    let timer;
    let hovered = false;
    item.querySelector('button').addEventListener('click', () => {
      closeAll(item);
      // With a mouse the panel is already open from hovering, so a click keeps it open.
      toggle(item, hovered || !isOpen(item));
    });
    item.addEventListener('pointerenter', (e) => {
      if (!wide.matches || e.pointerType !== 'mouse') return;
      clearTimeout(timer);
      hovered = true;
      closeAll(item);
      toggle(item, true);
    });
    item.addEventListener('pointerleave', (e) => {
      if (!wide.matches || e.pointerType !== 'mouse') return;
      hovered = false;
      timer = setTimeout(() => toggle(item, false), 180);
    });
    item.addEventListener('focusout', (e) => {
      if (wide.matches && e.relatedTarget && !item.contains(e.relatedTarget)) toggle(item, false);
    });
  });
  document.addEventListener('click', (e) => { if (!e.target.closest('.top')) setMenu(false); });
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    const open = items.find(isOpen);
    if (open) { toggle(open, false); open.querySelector('button').focus(); }
    else if (menu.classList.contains('open')) { setMenu(false); burger.focus(); }
  });
  wide.addEventListener('change', () => setMenu(false));

  const form = document.querySelector('.form');
  if (!form) return;
  const status = form.querySelector('.status');
  const button = form.querySelector('button');
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    button.disabled = true;
    status.className = 'status';
    status.textContent = '';
    try {
      const res = await fetch(form.action, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } });
      if (!res.ok) throw new Error(res.status);
      form.reset();
      status.classList.add('ok');
      status.textContent = 'Thank you, your message is on its way. We will be in touch soon.';
    } catch {
      status.classList.add('bad');
      status.textContent = 'That did not go through. Please try again or call (551) 236-4157.';
    } finally {
      button.disabled = false;
    }
  });
})();
