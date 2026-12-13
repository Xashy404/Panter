// GitHub Yükleyici: raw GitHub URL'sinden .js eklenti veya .css tema indirip kaydeder
panter.komut('GitHub URL’sinden eklenti (.js) veya tema (.css) indir', async () => {
  const url = prompt('Ham (raw) GitHub .js veya .css bağlantısını girin:');
  if (!url) return;

  const hamUrl = url
    .replace('https://github.com/', 'https://raw.githubusercontent.com/')
    .replace('/blob/', '/');

  try {
    const res = await fetch(hamUrl);
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const kod = await res.text();

    const temizAd = (hamUrl.split('/').pop() || 'indirilen')
      .replace(/\?.*$/, '')
      .replace(/[^a-zA-Z0-9._-]/g, '_');

    if (temizAd.endsWith('.css')) {
      const ad = temizAd.replace(/\.css$/i, '');
      await panter.yaz(`.panter/css/${ad}.css`, kod);
      panter.bildir(`CSS tema kaydedildi: ${ad}.css (Özel CSS'ten açın)`);
    } else {
      const ad = temizAd.replace(/\.js$/i, '') || 'github-eklenti';
      await panter.yaz(`.panter/eklentiler/${ad}.js`, kod);
      panter.bildir(`Eklenti kaydedildi: ${ad}.js (Eklentiler'den yeniden yükleyin)`);
    }
  } catch (err) {
    panter.bildir('İndirme hatası: ' + err.message);
  }
});
