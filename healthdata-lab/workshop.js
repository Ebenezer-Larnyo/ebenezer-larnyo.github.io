const workshop = {
  start: '2027-01-30T16:00:00Z',
  end: '2027-01-30T18:00:00Z'
};

(() => {
  'use strict';
  const el = s => document.querySelector(s);
  const all = s => [...document.querySelectorAll(s)];
  const toggle = el('.hamb');
  const nav = el('#primary');
  function setMenu(open) {
    nav.classList.toggle('shown', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }
  toggle.onclick = () => setMenu(!nav.classList.contains('shown'));
  document.addEventListener('click', e => {
    if (!toggle.contains(e.target)) setMenu(false);
  });
  window.addEventListener('keydown', e => {
    if (e.key === 'Escape' && nav.classList.contains('shown')) {
      setMenu(false); toggle.focus();
    }
  });
  const links = all('#primary a');
  function track() {
    let current = links[0];
    links.forEach(a => {
      if (el(a.hash).getBoundingClientRect().top < 162) current = a;
    });
    if (current.hasAttribute('aria-current')) return;
    links.forEach(a => a.removeAttribute('aria-current'));
    current.setAttribute('aria-current','location');
  }
  track();
  window.addEventListener('scroll', track, {passive:true});

  const zone = el('.zone select');
  const local = Intl.DateTimeFormat().resolvedOptions().timeZone;
  if (local && ![...zone.options].some(o=>o.value===local)) {
    zone.add(new Option('Local time',local));
  }
  function updateTime() {
    const f = (iso, options) => new Intl.DateTimeFormat('en-US',{...options,timeZone:zone.value}).format(new Date(iso));
    const date = iso => f(iso,{weekday:'short',month:'short',day:'numeric',year:'numeric'});
    const time = iso => f(iso,{hour:'numeric',minute:'2-digit',hour12:true});
    el('.zone').firstChild.nodeValue = zone.selectedOptions[0].text;
    el('.facts b').textContent = date(workshop.start);
    const crossesMidnight = date(workshop.start) !== date(workshop.end);
    el('.zone + b').textContent = time(workshop.start)+' – '+time(workshop.end)+(crossesMidnight?' (+1 day)':'');
  }
  zone.addEventListener('change',updateTime);
  updateTime();

  all('[data-view]').forEach(b => {
    b.onclick = () => {
      all('[data-view]').forEach(tab=>tab.setAttribute('aria-pressed',String(tab===b)));
      all('[data-section]').forEach(s=>s.hidden=s.dataset.section!==b.dataset.view);
    };
  });
  const search = el('#library input');
  const topic = el('#library select');
  const allData = all('[data-topic]');
  function filter() {
    const needle = search.value.trim().toLowerCase();
    let total = 0;
    allData.forEach(row => {
      const words = row.textContent + ' ' + row.dataset.topic;
      row.hidden = (topic.selectedIndex>0 && topic.value!==row.dataset.topic)
        || !words.toLowerCase().includes(needle);
      if (!row.hidden) total++;
    });
    el('#empty').hidden = total>0;
  }
  search.oninput = topic.onchange = filter;
  el('#empty button').onclick = () => {
    search.value=''; topic.selectedIndex=0; filter(); search.focus();
  };
  filter();

  const modal = el('#registration');

  const signup = el('#signup');
  const submit = el('#signup [type=submit]');
  function register() {
    setMenu(false);
    if (modal.open) return;
    modal.showModal();
    modal.scrollTop = 0;
  }
  all('[data-signup]').forEach(button => button.addEventListener('click', register));
  el('#registration .close').onclick = () => modal.close();
  modal.addEventListener('click', event => { if (event.target === modal) modal.close(); });
  modal.addEventListener('close', () => {
    if (location.hash === '#register') history.replaceState(null, '', location.pathname + location.search);
  });
  // Keep Other answers paired with the same public Google Forms question.
  const updateChoices = () => {
    all('#signup select').forEach(select => {
      const other = signup.elements.namedItem(select.name + '.other_option_response');
      if (!other) return;
      const active = select.value === '__other_option__';
      other.disabled = other.closest('label').hidden = !active;
      other.required = active;
    });
  };
  signup.addEventListener('change', updateChoices);
  signup.addEventListener('invalid', event => {
    const section = event.target.closest('details');
    if (section) section.open = true;
  }, true);
  updateChoices();
  // Native POST keeps details out of URLs. Let Google return the actual
  // acceptance or validation result, including when responses are paused.
  signup.addEventListener('submit', event => {
    if (submit.disabled) { event.preventDefault(); return; }
    submit.disabled = true;
    submit.textContent = 'Submitting…';
  });
  window.addEventListener('pageshow', () => {
    updateChoices();
    submit.disabled = false;
    submit.textContent = 'Submit registration';
  });
  function openHash() {
    if (location.hash === '#privacy') el('#privacy').open = true;
    if (location.hash === '#register') register();
  }
  el('a[href="#privacy"]').onclick = () => el('#privacy').open = true;
  openHash();
  window.addEventListener('hashchange', openHash);
})();
