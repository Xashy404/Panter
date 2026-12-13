// Hızlı Taslak: anında yeni bir taslak notu açar
panter.komut('Hızlı günlük/taslak notu oluştur', async () => {
  const gun = new Date().toISOString().slice(0, 10);
  const yol = `Taslaklar/taslak-${gun}-${Date.now().toString().slice(-4)}.md`;
  await panter.yaz(yol, `# Taslak (${gun})\n\n`);
  await panter.ac(yol);
  panter.bildir('Yeni taslak oluşturuldu');
});
