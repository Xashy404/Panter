// Slash (/) Komut Menüsü: editörde "/" yazınca açılan hızlı komut penceresi
const ed = document.getElementById('ed');
const wrap = document.getElementById('edwrap');

panter.css(`
  #slashMenu {
    position: absolute; left: 10px; right: 10px; bottom: 8px; z-index: 25;
    background: var(--panel); border: 1px solid var(--accent); border-radius: 12px;
    max-height: 220px; overflow-y: auto; padding: 6px;
    box-shadow: 0 8px 26px rgba(0,0,0,.5); display: none; flex-direction: column; gap: 4px;
  }
  #slashMenu button {
    display: flex; justify-content: space-between; align-items: center; width: 100%;
    padding: 9px 12px; border-radius: 8px; text-align: left; font-size: .9rem;
    color: var(--fg); background: transparent;
  }
  #slashMenu button.sel, #slashMenu button:active {
    background: var(--hi); color: var(--accent);
  }
  #slashMenu small { color: var(--muted); font-size: .76rem; }
`);

const menu = panter.h('div', { id: 'slashMenu' });
wrap.append(menu);

const KOMUTLAR = [
  { ad: 'h1', aciklama: 'Ana Başlık (#)', calistir: () => panter.ekle('# ') },
  { ad: 'h2', aciklama: 'Alt Başlık (##)', calistir: () => panter.ekle('## ') },
  { ad: 'h3', aciklama: 'Küçük Başlık (###)', calistir: () => panter.ekle('### ') },
  { ad: 'sahne', aciklama: 'Sahne ayracı (✦ ✦ ✦)', calistir: () => panter.ekle('\n✦ ✦ ✦\n\n') },
  { ad: 'alinti', aciklama: 'Alıntı bloğu (>)', calistir: () => panter.ekle('> ') },
  { ad: 'liste', aciklama: 'Madde listesi (-)', calistir: () => panter.ekle('- ') },
  { ad: 'diyalog', aciklama: 'Diyalog tiresi (— )', calistir: () => panter.ekle('— ') },
  { ad: 'tirnak', aciklama: 'Konuşma tırnağı (“”)', calistir: () => panter.ekle('“”') },
  { ad: 'tarih', aciklama: 'Bugünün tarihi', calistir: () => panter.ekle(new Date().toLocaleDateString('tr')) },
  { ad: 'saat', aciklama: 'Şu anki saat', calistir: () => panter.ekle(new Date().toLocaleTimeString('tr', { hour: '2-digit', minute: '2-digit' })) },
  { ad: 'not', aciklama: 'Not bağlantısı ([[]])', calistir: () => panter.ekle('[[]]') },
  { ad: 'ozellik', aciklama: 'Üst bilgi (YAML frontmatter)', calistir: () => panter.ekle('---\ntür: \n---\n\n') }
];

let aktif = false, secili = 0, baslangic = -1, filtreli = [];

function kapat() {
  aktif = false;
  baslangic = -1;
  menu.style.display = 'none';
}

function uygula(item) {
  if (baslangic < 0) return;
  const son = ed.selectionStart;
  ed.focus();
  ed.setSelectionRange(baslangic, son);
  if (!document.execCommand('insertText', false, '')) {
    ed.setRangeText('', baslangic, son, 'end');
  }
  kapat();
  item.calistir();
}

function ciz() {
  menu.innerHTML = '';
  if (!filtreli.length) return kapat();
  filtreli.forEach((it, i) => {
    menu.append(panter.h('button', {
      class: i === secili ? 'sel' : '',
      onmousedown: e => e.preventDefault(),
      onclick: () => uygula(it)
    }, panter.h('span', {}, '/' + it.ad), panter.h('small', {}, it.aciklama)));
  });
  menu.style.display = 'flex';
}

ed.addEventListener('input', () => {
  const pos = ed.selectionStart;
  const onceki = ed.value.slice(Math.max(0, pos - 30), pos);
  const m = onceki.match(/(?:^|\s)\/([a-zA-ZçğıöşüÇĞİÖŞÜ0-9_-]*)$/);
  if (!m) return kapat();

  const q = m[1].toLocaleLowerCase('tr');
  baslangic = pos - m[1].length - 1;
  filtreli = KOMUTLAR.filter(k => k.ad.includes(q) || k.aciklama.toLocaleLowerCase('tr').includes(q));
  secili = 0;
  aktif = true;
  ciz();
});

ed.addEventListener('keydown', e => {
  if (!aktif) return;
  if (e.key === 'ArrowDown') {
    e.preventDefault();
    secili = (secili + 1) % filtreli.length;
    ciz();
  } else if (e.key === 'ArrowUp') {
    e.preventDefault();
    secili = (secili - 1 + filtreli.length) % filtreli.length;
    ciz();
  } else if (e.key === 'Enter' || e.key === 'Tab') {
    if (filtreli[secili]) { e.preventDefault(); uygula(filtreli[secili]); }
  } else if (e.key === 'Escape') {
    kapat();
  }
});

ed.addEventListener('blur', () => setTimeout(kapat, 150));
