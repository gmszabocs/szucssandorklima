// Mobilmenü
const menu = document.querySelector('#menu');
const menuGomb = document.querySelector('.menu-gomb');

function menuAllapot(nyitva) {
  menu.classList.toggle('nyitva', nyitva);
  menuGomb.setAttribute('aria-expanded', nyitva);
}

document.addEventListener('click', event => {
  menuAllapot(menuGomb.contains(event.target) && !menu.classList.contains('nyitva'));
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.classList.contains('nyitva')) {
    menuAllapot(false);
    menuGomb.focus();
  }
});

// Referenciafotók nagyítása
const nagyitas = document.querySelector('#kep');
const foto = nagyitas?.querySelector('img');
document.querySelectorAll('.galeria button').forEach(gomb => {
  gomb.addEventListener('click', () => {
    const eredeti = gomb.querySelector('img');
    foto.src = eredeti.src;
    foto.alt = eredeti.alt;
    nagyitas.showModal();
  });
});

document.querySelectorAll('dialog').forEach(ablak => {
  ablak.addEventListener('click', event => {
    if (event.target === ablak || event.target.matches('.bezar')) ablak.close();
  });
});

// Az ajánlatkérés a látogató levelezőprogramjában fejezhető be.
const level = document.querySelector('#level');
const email = document.querySelector('#email');
const urlap = document.querySelector('form');
urlap?.addEventListener('submit', event => {
  event.preventDefault();
  const adat = new FormData(event.target);
  const targy = 'Ajánlatkérés – ' + adat.get('munka');
  const szoveg = [
    'Szia!',
    'Ajánlatot szeretnék kérni az alábbi munkára.',
    '',
    'Szolgáltatás: ' + adat.get('munka'),
    'Helyszín: ' + adat.get('hely').trim(),
    adat.get('uzenet').trim(),
    '',
    'Név: ' + adat.get('nev').trim(),
    'Telefonszám: ' + adat.get('telefon').trim()
  ].join('\n');
  level.querySelector('#cimzett').textContent = 'Címzett: ' + email.textContent;
  level.querySelector('pre').textContent = szoveg;
  level.querySelector('#kuldes').href = email.href + '?subject=' + encodeURIComponent(targy)
    + '&body=' + encodeURIComponent(szoveg);
  level.showModal();
});
if (urlap) urlap.querySelector('button').disabled = false;
