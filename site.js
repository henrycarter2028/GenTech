const toggle = document.querySelector('.menu-toggle');
const navigation = document.querySelector('#navigation');
const compact = window.matchMedia('(max-width: 58rem)');

function showMenu(open) {
  toggle.setAttribute('aria-expanded', String(open));
  navigation.hidden = compact.matches && !open;
}

function updateNavigation() {
  toggle.hidden = !compact.matches;
  showMenu(false);
}

toggle.addEventListener('click', () => showMenu(navigation.hidden));
navigation.addEventListener('click', (event) => {
  if (compact.matches && event.target.closest('a')) showMenu(false);
});
document.querySelector('.header').addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
    showMenu(false);
    toggle.focus();
  }
});
compact.addEventListener('change', updateNavigation);
updateNavigation();

function openLinkedGuide() {
  const guide = document.getElementById(window.location.hash.slice(1));
  if (guide instanceof HTMLDetailsElement) guide.open = true;
}

document.querySelectorAll('[data-guide]').forEach((link) => {
  link.addEventListener('click', () => {
    const guide = document.getElementById(link.hash.slice(1));
    guide.open = true;
    guide.querySelector('summary').focus({ preventScroll: true });
  });
});
window.addEventListener('hashchange', openLinkedGuide);
openLinkedGuide();

const interest = document.querySelector('#interest');
document.querySelectorAll('[data-interest]').forEach((link) => {
  link.addEventListener('click', () => {
    interest.value = link.dataset.interest;
  });
});
