(() => {
  'use strict';
  document.documentElement.classList.add('js');
  const cards = [...document.querySelectorAll('.recipe-card')];
  const grid = document.querySelector('#recipe-grid');
  const search = document.querySelector('#search');
  const storageKey = 'hugohunger-favorites-v1';
  let filter = new URLSearchParams(location.search).get('filter') === 'favorites' ? 'favorites' : 'all';
  let favorites = new Set();
  try {
    const stored = JSON.parse(localStorage.getItem(storageKey) || '[]');
    if (Array.isArray(stored)) favorites = new Set(stored.map(String));
  } catch {}
  const normalize = s => String(s || '').toLocaleLowerCase('de').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  function apply() {
    document.querySelectorAll('[data-favorite]').forEach(button => {
      const saved = favorites.has(button.dataset.favorite);
      button.setAttribute('aria-pressed', String(saved));
      button.setAttribute('aria-label', saved ? 'Aus Favoriten entfernen' : 'Als Favorit speichern');
      button.classList.toggle('saved', saved);
    });
    const total = document.querySelector('#favorite-total');
    if (total) total.textContent = favorites.size;
    if (!grid) return;
    const query = normalize(search?.value);
    let count = 0;
    for (const card of cards) {
      const matches = (filter === 'all' || filter === card.dataset.category || (filter === 'favorites' && favorites.has(card.dataset.id))) && normalize(card.dataset.search).includes(query);
      card.hidden = !matches;
      if (matches) count++;
    }
    const result = document.querySelector('#result-count');
    if (result) result.textContent = count + ' ' + (count === 1 ? 'Eintrag' : 'Einträge') + ' in der Sammlung';
    const empty = document.querySelector('#empty');
    if (empty) empty.hidden = count !== 0;
    const title = document.querySelector('#empty-title');
    const message = document.querySelector('#empty-message');
    if (title) title.textContent = filter === 'favorites' ? 'Deine Lieblingsrezepte.' : cards.length ? 'Keine passenden Rezepte.' : 'Hier beginnt dein Kochbuch.';
    if (message) message.textContent = filter === 'favorites' ? 'Mit dem Herz am Rezept sammelst du hier deine Favoriten.' : cards.length ? 'Probiere einen anderen Suchbegriff oder Filter.' : 'Mit dem ersten Rezept beginnt unsere Sammlung.';
    const note = document.querySelector('#favorites-note');
    if (note) note.hidden = filter !== 'favorites';
    document.querySelectorAll('[data-filter]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.filter === filter)));
  }
  document.querySelectorAll('[data-filter]').forEach(button => button.addEventListener('click', () => { filter = button.dataset.filter; apply(); }));
  document.querySelector('#nav-favorites')?.addEventListener('click', () => { filter = 'favorites'; apply(); grid?.scrollIntoView({block: 'center'}); });
  document.querySelector('#reset')?.addEventListener('click', () => { filter = 'all'; if (search) search.value = ''; apply(); });
  document.querySelectorAll('[data-favorite]').forEach(button => button.addEventListener('click', () => {
    const id = button.dataset.favorite;
    if (favorites.has(id)) favorites.delete(id); else favorites.add(id);
    try { localStorage.setItem(storageKey, JSON.stringify([...favorites])); } catch {}
    apply();
  }));
  document.querySelector('#reader-print')?.addEventListener('click', () => window.print());
  search?.addEventListener('input', apply);
  apply();
})();
