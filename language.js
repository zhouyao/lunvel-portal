'use strict';

const languages = document.querySelector('.languages');
const summary = languages.querySelector('summary');

function keepSection() {
  for (const link of languages.querySelectorAll('a')) link.hash = location.hash;
}

keepSection();
window.addEventListener('hashchange', keepSection);
document.addEventListener('click', event => {
  if (!summary.contains(event.target)) languages.open = false;
});
document.addEventListener('focusin', event => {
  if (!languages.contains(event.target)) languages.open = false;
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && languages.open) {
    languages.open = false;
    summary.focus();
  }
});
