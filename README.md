<<<<<<< HEAD
<<<<<<< HEAD
# 🛡️ FusTool - Professional Security Scanner

FusTool, Nessus tarzında profesyonel bir güvenlik tarama aracıdır. Port taraması, versiyon tespiti ve CVE zafiyet analizi yapabilen modern bir web uygulamasıdır.

## ✨ Özellikler

- 🔍 **Akıllı Port Taraması**: Hedef sistemdeki açık portları tespit eder (nmap entegrasyonu)
- 🛡️ **WAF/Firewall Tespiti**: Güvenlik cihazlarını tespit eder ve tarama stratejisini ayarlar
- �� **Versiyon Tespiti**: Servislerin versiyonlarını belirler (banner grabbing)
- 🔐 **CVE Taraması**: NVD API üzerinden gerçek zamanlı zafiyet analizi
- 🔗 **Exploit Linkleri**: CVE detayları için NVD, Exploit-DB ve CVE Details linkleri
- 📊 **Detaylı Raporlama**: Genel bakış, port listesi ve zafiyet detayları
- 🎨 **Modern Arayüz**: Koyu tema ile profesyonel görünüm
- 💾 **Tarama Geçmişi**: Önceki taramaları kaydet ve tekrar görüntüle
- 📈 **Gerçek Zamanlı İlerleme**: Tarama sürecini canlı takip edin

## 🚀 Hızlı Başlangıç

### Otomatik Başlatma (Windows)

1. **Backend'i başlat**: `start_backend.bat` dosyasına çift tıklayın
2. **Frontend'i başlat**: `start_frontend.bat` dosyasına çift tıklayın
3. Tarayıcınızda http://localhost:3000 adresine gidin

### Manuel Kurulum

#### Backend (FastAPI)

1. Backend dizinine gidin:
```bash
cd backend
```

2. Virtual environment oluşturun (opsiyonel ama önerilir):
```bash
python -m venv .venv
.venv\Scripts\activate  # Windows
# veya
source .venv/bin/activate  # Linux/Mac
```

3. Gerekli paketleri yükleyin:
```bash
pip install -r requirements.txt
```

4. **Nmap kurulumu** (opsiyonel ama önerilir):
   - Windows: https://nmap.org/download.html adresinden indirin
   - Linux: `sudo apt-get install nmap`
   - Mac: `brew install nmap`

5. Backend'i başlatın:
```bash
python -m uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

Backend şimdi http://localhost:8000 adresinde çalışıyor.

#### Frontend (React)

1. Yeni bir terminal açın ve frontend dizinine gidin:
```bash
cd frontend
```

2. Bağımlılıkları yükleyin:
```bash
npm install
```

3. Frontend'i başlatın:
```bash
npm start
```

Frontend şimdi http://localhost:3000 adresinde çalışıyor ve tarayıcınızda otomatik açılacak.

## 📖 Kullanım

### Yeni Tarama

1. **Hedef Belirleme**: IP adresi veya domain adı girin (örn: `192.168.1.1` veya `example.com`)
2. **Tarama Tipi Seçimi**: 
   - **Hızlı Tarama**: Temel portları tarar
   - **Tam Tarama**: Standart port aralığını tarar (1-1000)
   - **Derin Tarama**: Kapsamlı analiz yapar
3. **Port Aralığı**: 
   - Aralık: `1-1000` veya `1-65535`
   - Belirli portlar: `80,443,8080,3306`
4. **Taramayı Başlat**: Butona tıklayın ve sonuçları bekleyin

### Tarama Geçmişi

- Sol taraftaki sidebar'da önceki taramalarınızı görebilirsiniz
- Bir taramaya tıklayarak detaylarını tekrar görüntüleyebilirsiniz
- Geçmiş otomatik olarak kaydedilir (son 50 tarama)

### Algoritma Akışı

1. **Hedef Doğrulama**: Girilen IP/domain çözümlenir
2. **WAF/Firewall Tespiti**: Güvenlik cihazları tespit edilir
3. **Akıllı Port Tarama**: 
   - WAF varsa: Yavaş ve dikkatli tarama (-T2, scan-delay)
   - WAF yoksa: Hızlı tarama (-T4)
4. **Servis ve Versiyon Tespiti**: 
   - Nmap ile detaylı versiyon taraması
   - Banner grabbing ile ek bilgi toplama
5. **CVE Analizi**: 
   - NVD API'den gerçek zamanlı CVE sorgulaması
   - Servis ve versiyon bazlı zafiyet tespiti
6. **Sonuç Kaydetme**: Tarama sonuçları JSON dosyasına kaydedilir

## 🎯 Tarama Sonuçları

### Genel Bakış
- Hedef bilgileri
- Tarama zamanı ve tipi
- Özet istatistikler
- WAF/Firewall tespit durumu

### Açık Portlar
- Port numarası
- Servis adı
- Versiyon bilgisi
- Durum (Open/Closed)

### Zafiyetler
- **CVE ID**: Zafiyet kimlik numarası
- **Başlık ve Açıklama**: Detaylı zafiyet bilgisi
- **Önem Seviyesi**: Critical, High, Medium, Low
- **CVSS Skoru**: 0-10 arası güvenlik skoru
- **Etkilenen Port ve Servis**
- **Exploit Linkleri**:
  - 🔗 NVD: Resmi CVE detayları
  - 💣 Exploit-DB: Exploit kodları ve PoC'ler
  - 📊 CVE Details: İstatistikler ve timeline
  - 🔗 Referanslar: Ek kaynaklar

## 🔧 Teknolojiler

### Backend
- **FastAPI**: Modern, hızlı Python web framework
- **Uvicorn**: ASGI server
- **Python 3.8+**
- **python-nmap**: Nmap entegrasyonu
- **Requests**: HTTP istekleri için
- **Socket**: Port tarama için

### Frontend
- **React 18**: Modern UI library
- **React Hooks**: State management
- **Fetch API**: Backend iletişimi
- **Inline Styles**: Koyu tema tasarımı

### Dış Servisler
- **NVD API**: CVE veritabanı
- **Nmap**: Port ve servis taraması

## 📝 API Endpoints

- `GET /` - API bilgileri ve durum
- `GET /health` - Sağlık kontrolü
- `GET /scan` - Güvenlik taraması
  - Query params: 
    - `target`: IP veya domain (zorunlu)
    - `scan_type`: quick/full/deep (varsayılan: full)
    - `port_range`: Port aralığı (varsayılan: 1-1000)
    - `real_scan`: true/false (varsayılan: true)
- `GET /scan/history` - Tüm tarama geçmişini listele
- `GET /scan/history/{scan_id}` - Belirli bir tarama detayını getir
- `DELETE /scan/history/{scan_id}` - Belirli bir taramayı sil
- `DELETE /scan/history` - Tüm geçmişi temizle

## ⚠️ Önemli Notlar

- **Gerçek Tarama**: Bu araç gerçek port taraması ve CVE analizi yapar
- **Nmap Gereksinimi**: En iyi sonuçlar için nmap kurulumu önerilir
- **NVD API**: CVE bilgileri NVD API'den gerçek zamanlı çekilir (rate limit olabilir)
- **Yasal Uyarı**: Sadece yetkili olduğunuz sistemleri tarayın
- **Etik Hacking**: Etik hacking kurallarına ve yasalara uyun
- **Performans**: Büyük port aralıkları tarama süresini artırır
- **WAF Bypass**: WAF tespit edildiğinde otomatik olarak yavaş tarama modu aktif olur

## 🔮 Gelecek Özellikler

- [x] Gerçek port tarama motoru (nmap entegrasyonu) ✅
- [x] CVE veritabanı entegrasyonu (NVD API) ✅
- [x] Tarama geçmişi kaydetme ✅
- [x] WAF/Firewall tespiti ✅
- [x] Exploit linkleri ✅
- [ ] PDF rapor oluşturma
- [ ] Kullanıcı kimlik doğrulama
- [ ] PostgreSQL/MongoDB veritabanı entegrasyonu
- [ ] Zamanlanmış taramalar
- [ ] E-posta bildirimleri
- [ ] Metasploit entegrasyonu
- [ ] Shodan API entegrasyonu
- [ ] Çoklu hedef tarama
- [ ] Rapor karşılaştırma

## 📄 Lisans

Bu proje eğitim amaçlıdır.

## 👨‍💻 Geliştirici

FusTool - Professional Security Scanner

---

**Not**: Bu araç sadece eğitim ve yasal güvenlik testleri için tasarlanmıştır. Yetkisiz sistemleri taramak yasadışıdır.
=======
# fustool
>>>>>>> 1973f6e3ac6d5e3af13bc214506aba72c47be744
=======
# fustool
>>>>>>> 612002cfe3504b06fdd2d1d2ca72046d6ff13e65
