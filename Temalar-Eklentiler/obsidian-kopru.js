// Obsidian Uyumluluk Katmanı (Deneysel): basit Obsidian API çağrılarını panter.* API'sine çevirir
class ObsidianNotice {
  constructor(msg, timeout = 3000) {
    panter.bildir(String(msg), timeout);
  }
}

class ObsidianPlugin {
  constructor(app, manifest) {
    this.app = app;
    this.manifest = manifest || { id: 'uyumsuz-eklenti', name: 'Obsidian Eklentisi' };
  }
  addCommand(cmd) {
    if (cmd && cmd.name && typeof cmd.callback === 'function') {
      panter.komut(cmd.name, cmd.callback);
    }
  }
  addRibbonIcon(icon, title, callback) {
    if (typeof callback === 'function') {
      panter.dugme(icon || '🔌', callback, title || 'Obsidian Eklentisi');
    }
  }
  async loadData() {
    return panter.ayar('obs_' + this.manifest.id, {});
  }
  async saveData(data) {
    panter.ayarKaydet('obs_' + this.manifest.id, data);
  }
  onload() {}
  onunload() {}
}

const obsidianApp = {
  vault: {
    getMarkdownFiles() {
      return panter.dosyalar().filter(p => /\.(md|txt|markdown)$/i.test(p)).map(path => ({ path }));
    },
    async read(file) {
      return panter.oku(typeof file === 'string' ? file : file.path) || '';
    },
    async modify(file, newText) {
      const p = typeof file === 'string' ? file : file.path;
      await panter.yaz(p, newText);
    },
    async create(path, text = '') {
      await panter.yaz(path, text);
      return { path };
    }
  },
  workspace: {
    getActiveFile() {
      const d = panter.dosya();
      return d ? { path: d.yol, basename: d.ad } : null;
    }
  }
};

window.obsidian = { Notice: ObsidianNotice, Plugin: ObsidianPlugin, App: function () { return obsidianApp; } };
window.require = window.require || function (mod) {
  if (mod === 'obsidian') return window.obsidian;
  throw new Error('Desteklenmeyen modül: ' + mod);
};

panter.komut('Obsidian köprü durumunu göster', () => {
  panter.bildir('Obsidian uyumluluk katmanı aktif (temel API desteği)');
});
