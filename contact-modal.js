(() => {
  const EMAIL = 'alexey.yukhimets@gmail.com';
  const LINKS = {
    tg: 'https://t.me/lex_mets',
    li: 'https://www.linkedin.com/in/alexey-yukhimets/',
    mail: 'mailto:' + EMAIL,
  };

  let modal = null;
  let lastFocus = null;

  const isUk = () => document.documentElement.lang === 'uk';

  const copyText = () => (isUk()
    ? { title: 'Зв’язатися', sub: 'Оберіть зручний канал — зазвичай відповідаю протягом дня.', tg: 'Telegram', li: 'LinkedIn', email: 'Пошта', copy: 'Копіювати', copied: 'Скопійовано', close: 'Закрити' }
    : { title: 'Get in touch', sub: 'Pick the channel you prefer — I usually reply the same day.', tg: 'Telegram', li: 'LinkedIn', email: 'Email', copy: 'Copy', copied: 'Copied', close: 'Close' });

  function buildModal() {
    const el = document.createElement('div');
    el.className = 'cm-backdrop';
    el.hidden = true;
    el.innerHTML = `
      <div class="cm-dialog" role="dialog" aria-modal="true" aria-labelledby="cm-title">
        <div class="cm-head">
          <h2 id="cm-title" class="cm-title"></h2>
          <button type="button" class="cm-close" aria-label="Close">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg>
          </button>
        </div>
        <p class="cm-sub"></p>
        <div class="cm-list">
          <a class="cm-item" href="${LINKS.tg}" target="_blank" rel="noopener">
            <span class="cm-ico" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M20.665 3.717 2.935 10.554c-1.21.486-1.203 1.161-.222 1.462l4.552 1.42 10.532-6.645c.498-.303.953-.14.579.192l-8.533 7.701-.314 4.692c.46 0 .663-.211.921-.46l2.211-2.15 4.599 3.397c.848.467 1.457.227 1.668-.785l3.019-14.228c.309-1.239-.473-1.8-1.282-1.434Z"/></svg>
            </span>
            <span class="cm-meta">
              <strong data-cm="tg">Telegram</strong>
              <span>@lex_mets</span>
            </span>
            <span class="cm-arrow" aria-hidden="true">↗</span>
          </a>
          <a class="cm-item" href="${LINKS.li}" target="_blank" rel="noopener">
            <span class="cm-ico" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M6.94 5a2 2 0 1 1-4-.002 2 2 0 0 1 4 .002ZM7 8.48H3V21h4V8.48Zm6.32 0H9.34V21h3.94v-6.57c0-3.66 4.77-4 4.77 0V21H22v-7.93c0-6.17-7.06-5.94-8.72-2.91l.04-1.68Z"/></svg>
            </span>
            <span class="cm-meta">
              <strong data-cm="li">LinkedIn</strong>
              <span>alexey-yukhimets</span>
            </span>
            <span class="cm-arrow" aria-hidden="true">↗</span>
          </a>
          <button type="button" class="cm-item cm-item-mail">
            <span class="cm-mail-link">
              <span class="cm-ico" aria-hidden="true">
                <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>
              </span>
              <span class="cm-meta">
                <strong data-cm="email">Email</strong>
                <span>${EMAIL}</span>
              </span>
            </span>
            <span class="cm-copy" data-cm="copy">Copy</span>
          </button>
        </div>
      </div>`;

    el.addEventListener('click', (e) => {
      if (e.target === el) closeModal();
    });
    el.querySelector('.cm-close').addEventListener('click', closeModal);
    const mailRow = el.querySelector('.cm-item-mail');
    const copyBtn = el.querySelector('.cm-copy');
    let copyTimer = null;
    mailRow.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(EMAIL);
      } catch (e) {
        const tmp = document.createElement('textarea');
        tmp.value = EMAIL;
        tmp.style.position = 'fixed';
        tmp.style.opacity = '0';
        document.body.appendChild(tmp);
        tmp.select();
        document.execCommand('copy');
        tmp.remove();
      }
      copyBtn.textContent = copyText().copied;
      copyBtn.classList.add('is-copied');
      clearTimeout(copyTimer);
      copyTimer = setTimeout(() => {
        copyBtn.textContent = copyText().copy;
        copyBtn.classList.remove('is-copied');
      }, 1800);
    });

    document.body.appendChild(el);
    return el;
  }

  function syncLang() {
    if (!modal) return;
    const t = copyText();
    modal.querySelector('.cm-title').textContent = t.title;
    modal.querySelector('.cm-sub').textContent = t.sub;
    modal.querySelector('[data-cm="tg"]').textContent = t.tg;
    modal.querySelector('[data-cm="li"]').textContent = t.li;
    modal.querySelector('[data-cm="email"]').textContent = t.email;
    const copyBtn = modal.querySelector('.cm-copy');
    if (!copyBtn.classList.contains('is-copied')) copyBtn.textContent = t.copy;
    modal.querySelector('.cm-close').setAttribute('aria-label', t.close);
  }

  function openModal() {
    if (!modal) modal = buildModal();
    lastFocus = document.activeElement;
    syncLang();
    modal.hidden = false;
    requestAnimationFrame(() => modal.classList.add('is-open'));
    document.body.style.overflow = 'hidden';
    modal.querySelector('.cm-close').focus();
  }

  function closeModal() {
    if (!modal || modal.hidden) return;
    modal.classList.remove('is-open');
    document.body.style.overflow = '';
    setTimeout(() => {
      if (modal && !modal.classList.contains('is-open')) modal.hidden = true;
    }, 180);
    if (lastFocus && typeof lastFocus.focus === 'function') lastFocus.focus();
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeModal();
  });

  document.addEventListener('click', (e) => {
    const trigger = e.target.closest('[data-contact-open], .nav a[href="#contact"], .nav a[href$="#contact"]');
    if (!trigger) return;
    e.preventDefault();
    openModal();
  });
})();
