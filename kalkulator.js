const kalkulator = document.getElementById('kalkulator');
const mezo = id => document.getElementById(id);
const formazo = new Intl.NumberFormat('hu-HU', { maximumFractionDigits: 0 });
const formatum = ertek => formazo.format(ertek);

function adat(id) {
  const bemenet = mezo(id);
  const szoveg = bemenet.value.trim().replace(/\s/g, '').replace(',', '.');
  const szam = Number(szoveg);
  const maximum = id.endsWith('szazalek') ? 100 : 100000000;
  const jo = /^\d+(\.\d+)?$/.test(szoveg) && szam >= 0.001 && szam <= maximum;
  bemenet.setAttribute('aria-invalid', !jo);
  return jo ? szam : NaN;
}

function mutat(id, lathato) {
  mezo(id).hidden = !lathato;
}

function mezokFrissitese() {
  const mod = kalkulator.querySelector('input[name="futes"]:checked').value;
  const vegyes = mod === 'vegyes';
  const keverek = mezo('keverek').value;
  const vanGaz = mod === 'gaz' || (vegyes && keverek === 'gaz');
  const vanFa = mod !== 'gaz';
  const masTuzelo = vegyes && !vanGaz;
  const gazMennyiseg = vanGaz && (vegyes || mezo('gazar').value === 'mj');
  const faAr = mod === 'fa' && mezo('faadat').value === 'ar';

  mutat('gaz-valasztas', mod === 'gaz');
  mutat('fa-valasztas', mod === 'fa');
  mutat('vegyes-valasztas', vegyes);
  mutat('gaz-mezo', gazMennyiseg);
  mutat('fa-mezo', vanFa && !faAr);
  mutat('faar-mezo', faAr);
  mutat('mas-mezo', masTuzelo);
  mutat('gaz-hatas', vanGaz);
  mutat('fa-hatas', vanFa);
  mutat('fa-ertek', vanFa);
  mutat('fa-info', vanFa);
  mutat('mas-ertek', masTuzelo);
  mutat('egyedi-mezo', mezo('sav').value === 'sajat');

  if (masTuzelo && mezo('masertek').dataset.tipus !== keverek) {
    const szen = keverek === 'szen';
    const nev = szen ? 'Szén' : 'Pellet';
    mezo('mas-nev').textContent = nev + ' (kg)';
    mezo('mas-fajta').textContent = nev + ' (kWh/kg)';
    mezo('maskg').value = '';
    mezo('masertek').value = szen ? '8' : '4,8';
    mezo('masertek').dataset.tipus = keverek;
  }

  const tanacs = {
    gaz: 'Csak a fűtés gázdíját add meg, alapdíj, főzés és meleg víz nélkül. Ha két ársáv szerepel a számlán, válaszd a fogyasztást MJ-ban.',
    fa: 'Az adott hónapban elégetett fa értékével számolj. Egy mázsa 100 kg.',
    vegyes: 'A havi költséghez a két tüzelő árát add össze. A mennyiségeket ugyanarra a hónapra add meg.'
  };
  mezo('utmutato').textContent = tanacs[mod];
  return { vanGaz, vanFa, gazMennyiseg, faAr, masTuzelo };
}

function haviHo(koltseg, beallitas) {
  let ho = 0;
  if (beallitas.vanGaz) {
    const mj = beallitas.gazMennyiseg ? adat('gazmj') : koltseg / Number(mezo('gazar').value);
    ho += mj / 3.6 * adat('gazszazalek') / 100;
  }
  if (beallitas.vanFa) {
    const kg = beallitas.faAr ? koltseg / adat('faar') : adat('fakg');
    let energia = kg * adat('faertek');
    if (beallitas.masTuzelo) energia += adat('maskg') * adat('masertek');
    ho += energia * adat('faszazalek') / 100;
  }
  return ho;
}

function szamolas() {
  const beallitas = mezokFrissitese();
  const terulet = adat('terulet');
  const koltseg = adat('koltseg');
  const aram = haviHo(koltseg, beallitas) / adat('scop');
  const a1 = mezo('sav').value === 'sajat' ? adat('egyedi') : Number(mezo('sav').value);
  const osszegek = { most: koltseg, normal: aram * a1, kedvezmenyes: aram * adat('har') };
  const legnagyobb = Math.max(...Object.values(osszegek));
  const ervenyes = Number.isFinite(legnagyobb) && Number.isFinite(terulet);
  mutat('becsles', ervenyes);
  mutat('hiba', !ervenyes);
  if (!ervenyes) {
    const reszletesHiba = mezo('reszletek').querySelector('label:not([hidden]) input[aria-invalid="true"]');
    mezo('hiba').textContent = reszletesHiba
      ? 'Ellenőrizd az áramárakat és a hatásfokokat a lenyitható részben. Pozitív számokat adj meg, a fűtés hatásfoka legfeljebb 100% lehet.'
      : 'A számításhoz töltsd ki a jelölt mezőket pozitív számokkal.';
    return;
  }

  for (const [id, osszeg] of Object.entries(osszegek)) {
    const sor = mezo(id);
    sor.querySelector('strong').textContent = formatum(osszeg) + ' Ft';
    sor.querySelector('i').style.width = (osszeg / legnagyobb * 100) + '%';
    let reszlet = formatum(osszeg / terulet) + ' Ft/m²';
    if (id !== 'most') {
      const elteres = Math.round(osszeg) - Math.round(koltseg);
      if (elteres === 0) reszlet += ' · Azonos költség';
      else reszlet += ' · ' + formatum(Math.abs(elteres)) + (elteres < 0 ? ' Ft-tal kevesebb' : ' Ft-tal több');
    }
    sor.querySelector('small').textContent = reszlet;
  }
  mezo('aramigeny').textContent = 'A klíma becsült áramfogyasztása kb. ' + formatum(aram) + ' kWh ebben a hónapban.';
}

kalkulator.addEventListener('input', szamolas);
szamolas();
