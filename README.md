# Kopi Sore — Film Pendek Interaktif (HTML5 Canvas & Web Audio)

Proyek ini adalah hasil pemisahan (*refactoring*) dari aplikasi *single-file* **Kopi Sore** menjadi struktur proyek web statis yang rapi dan terpisah antara HTML, CSS, dan modul JavaScript.

## Struktur Folder

```text
kopi-sore/
├── index.html          # Struktur utama halaman & antarmuka pemutar video
├── README.md           # Dokumentasi proyek
├── css/
│   └── style.css       # Gaya visual bioskop gelap, layout 16:9, poster, dan kontrol
└── js/
    ├── utils.js        # Konstanta, fungsi matematika/easing, palet langit, sprite cahaya, dan kamera
    ├── world.js        # Lapisan kota paralaks, karakter, warung kopi, properti, bokeh, dan HUD
    ├── scenes.js       # Seluruh 6 adegan animasi (0–41 detik), efek pasca-produksi, dan subtitel
    ├── audio.js        # Synthesizer musik latar dan efek suara berbasis Web Audio API
    └── player.js       # Kontrol pemutar, timeline, pintasan keyboard, dan loop animasi utama
```

## Cara Menjalankan

1. **Langsung di Browser:** Ekstrak file `.zip`, buka folder `kopi-sore`, lalu klik dua kali `index.html`.
2. **Melalui Local Server (Opsional):** Gunakan ekstensi *Live Server* di VS Code atau jalankan `python -m http.server 8000` di dalam folder `kopi-sore`.

## Pintasan Keyboard

- **`Spasi`**: Putar / Jeda film
- **`Panah Kanan (→)`**: Maju 5 detik
- **`Panah Kiri (←)`**: Mundur 5 detik
