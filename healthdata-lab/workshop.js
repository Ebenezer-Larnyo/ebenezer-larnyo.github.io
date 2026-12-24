// Use only the public Google Forms responder link after the date is confirmed.
// Do not add a response sheet, editor link, account token or participant list here.
const workshop = {
  registrationOpen: false,
  formURL: '',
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
  const ready = workshop.registrationOpen && /^https:\/\/(forms\.gle\/[\w-]+|docs\.google\.com\/forms\/d\/(e\/)?[\w-]+\/viewform)(\?.*)?$/.test(workshop.formURL);
  const ended = Date.now() >= Date.parse(workshop.end);
  if (ended) {
    el('#announcement').textContent = el('#reg-state').textContent = 'Registration for this workshop has ended.';
    el('#next-step').hidden = el('.calendar').hidden = true;
  } else if (ready) {
    el('#reg-state').textContent = 'Complete the Google Form to register. Only the organizer can view the response list. Please omit any private health information.';
    el('#announcement').textContent = 'Registration is open for this free online workshop.';
    const link = el('#next-step');
    link.href = workshop.formURL; link.removeAttribute('download');
    link.target = '_blank'; link.rel = 'noopener noreferrer';
    link.textContent = 'Open registration form';
    all('[data-signup]').forEach(b=>b.textContent=b.classList.contains('topRegister')?'Register now':'Register for free');
  }
  function register() { if (!modal.open) modal.showModal(); }
  all('[data-signup]').forEach(b=>b.onclick=register);
  modal.addEventListener('click', e=> {if(e.target===modal)modal.close()});
  el('a[href="#privacy"]').onclick=()=>el('#privacy').open=true;
  function openHash(){
    if (location.hash==='#privacy') el('#privacy').open=true;
    if (location.hash==='#register'){
      register();
      history.replaceState(null,'',location.pathname+location.search);
    }
  }
  openHash();
  window.addEventListener('hashchange',openHash);
})();
