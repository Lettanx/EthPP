// Gerekli kütüphaneleri içeri aktarıyoruz
const express = require('express');
const fs = require('fs');
const path = require('path');

// Express uygulamasını başlatıyoruz
const app = express();
const port = 3000;

// Sunucunun 'public' klasöründeki statik dosyaları sunmasını sağlıyoruz
app.use(express.static('public'));
// Gelen JSON verilerini okuyabilmek için
app.use(express.json());

const positionFilePath = path.join(__dirname, 'position.json');

// API: Kayıtlı konumu GETİR
app.get('/api/position', (req, res) => {
    fs.readFile(positionFilePath, 'utf8', (err, data) => {
        if (err) {
            // Eğer dosya yoksa, başlangıç konumu gönder
            return res.json({ top: '60px', left: '40px' });
        }
        res.json(JSON.parse(data));
    });
});

// API: Yeni konumu KAYDET
app.post('/api/position', (req, res) => {
    const { position } = req.body;

    fs.writeFile(positionFilePath, JSON.stringify(position, null, 2), (err) => {
        if (err) {
            return res.status(500).json({ message: 'Hata oluştu' });
        }
        res.json({ message: 'Konum başarıyla kaydedildi' });
    });
});

// Sunucuyu başlatıyoruz
app.listen(port, () => {
    console.log(`Sunucu http://localhost:${port} adresinde çalışıyor`);
});