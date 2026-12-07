const filters = document.querySelector('.filters');
const papers = document.querySelectorAll('#research .papers article');
filters.hidden = false;
filters.addEventListener('click', event => {
  const selected = event.target.closest('button');
  if (!selected) return;
  for (const button of filters.querySelectorAll('button')) {
    button.setAttribute('aria-pressed', String(button === selected));
  }
  for (const paper of papers) {
    paper.hidden = selected.dataset.filter !== 'all' && selected.dataset.filter !== paper.dataset.topic;
  }
});
