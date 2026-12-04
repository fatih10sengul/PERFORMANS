# LoadViser Pro ↔ PERFORMANS — Özellik Kıyası ve Yol Haritası

> Hazırlanma tarihi: 04.12.2026
> Amaç: loadviserpro.com'un tanıttığı özellikleri bu uygulamayla kıyaslamak, gerçek
> eksikleri tek kulüp (Fethiyespor U19) ve RPE toplamayan iş akışına göre önceliklendirmek.
> Kaynak: LoadViser'ın herkese açık tanıtım sayfaları + bu deponun `src/` kaynağı.

---

## 1. Sende zaten olanlar (LoadViser ile eşit ya da daha ileri)

| Alan | Durum | Kod |
|---|---|---|
| EWMA-ACWR (akut 7g / kronik 28g, üstel ağırlık) | ✅ Var, referansla birebir | `src/006` `ewma`, `src/023` `ewmaSeries` |
| Alt boyutlar (td, hsr, spr, player load, acc, dec, sprint sayısı) | ✅ Var | `src/008`, `src/021` |
| 28 günlük ısınma koruması (her ekranda) | ✅ Var (tutarlı) | `band()`, 009/020/091/097/098/099/025 |
| Sakatlık + 6 fazlı rehabilitasyon + dönüş kriterleri | ✅ Var | `src/025` `injCalc`, `planTable` |
| Hop simetrisi (LSI), kronik yük %'si (dönüşte) | ✅ Var | `src/025` |
| Test bataryası: CMJ, SJ, DJ (RSI), 10/20/30m sprint, 5-0-5, tek bacak hop, 30-15 IFT, MAS/ASR, vmax | ✅ Var | `src/004` M, `src/065` TPL |
| Durum triyajı (Müdahale/İzle/Sakat/Hazır) | ✅ Var | `src/097` `pStat` |
| MD bazlı hafta akışı, maç günü % hedefleri, tahmini ACWR | ✅ Var | `src/040`, `src/045`, `src/100` |
| HIIT mesafe hesaplama (ASR), SSG/MSG/LSG saha-ölçüsü oyun yükü | ✅ Var | `src/069`, `src/070`, `src/073` |
| Taktik tahtası, saha çizimi | ✅ Var | `src/072`, `src/075`, `src/095` |
| PDF raporlar (sporcu/takım/maç/GPS/anket) | ✅ Var | `src/021`, `src/103`, `src/104` |
| Web push bildirim | ✅ Var | `src/101` |
| Supabase senkron + yedek/geri yükleme | ✅ Var | `src/057`–`059`, `tools/geri_yukle_sql.py` |
| TFF maç otomatik çekme | ✅ Var (LoadViser'da yok) | `scripts/tff_update.py` |
| QR'lı antrenman programı PDF'leri | ✅ Var (LoadViser'da yok) | `src/084` |

---

## 2. Bu turda EKLENENLER

### 2.1 Günlük hazır-olma skoru (readiness) — ✅ eklendi
- **Nerede:** `src/102` → `rdyScore`, `readiness`, `rdyBand`, `rdyBlock`.
- **Girdi:** Mevcut `db.surveys` kaydı (uyku saati, yorgunluk 1-10, kas ağrısı 1-10, ağrı haritası).
- **Hesap:** Her alt başlık 0-100'e çevrilir, ağırlıklı ortalama alınır:
  - Uyku %25 — `(saat-4)/4*100`
  - Yorgunluk %30 — `(10-değer)/9*100`
  - Kas ağrısı %25 — `(10-değer)/9*100`
  - Ağrı %20 — en yüksek ağrı şiddetine göre; ağrı yoksa 100
  - Eksik alanlar ağırlıktan düşülüp yeniden normalize edilir.
- **Bantlar:** ≥80 İyi (yeşil) · 65-79 Orta (amber) · <65 Düşük (kırmızı).
- **Gösterim:** Profil (antrenör) üst blok, sporcu görünümü (kendi skoru), günlük takım raporunda <65 için uyarı.
- **Not:** RPE kullanılmıyor; skor yalnızca wellness alanlarına dayanır.

### 2.2 CMJ nöromüsküler yorgunluk takibi — ✅ eklendi
- **Nerede:** `src/102` → `cmjFx`, `cmjBand`, `cmjBlock`.
- **Girdi:** `series(aid,'cmjH')` — en az 3 CMJ ölçümü.
- **Hesap:** Taban = en iyi 3 ölçümün ortalaması. Son ölçüm / taban × 100.
- **Bantlar:** ≥%97 Taze · %90-97 Hafif düşüş · <%90 Belirgin düşüş (yorgunluk).
- **Gösterim:** Profilde eğilim grafiği (taban çizgili) + yüzde rozeti.

> `sw.js` sürümü her değişiklikte artırıldı (son: `pp-v170`).

---

## 3. Kalan gerçek eksikler (öneri sırası)

### Yüksek değer
1. **Hamstring (NordBord) + izometrik kuvvet testi.** Futbolda bir numaralı sakatlık-önleme
   metriği hamstring eksantrik kuvvetidir. Şu an yok. Çözüm: `M` metrik tablosuna
   `nordL/nordR` (N) ve asimetri alanları eklemek; test giriş formu + CSV eşleme zaten genel.
2. **InBody / vücut kompozisyonu.** Şu an sadece BMI var. Yağ %, kas kütlesi, segmental
   değerler alan olarak eklenebilir (`M` + `TPL`/`TALT` eşleme).

### İkincil
3. **FMS (fonksiyonel hareket taraması)** — 7 hareket skoru, isteğe bağlı.
4. **Hazır-olma → triyaja bağlama.** `pStat` şu an ağrı + ACWR kullanıyor; düşük readiness
   de "İzle"ye çekebilir. (Mevcut davranışı değiştireceği için bilinçli olarak ertelendi.)
5. **Paylaşım bağlantısı** (veliye/oyuncuya tek linkle rapor), **hastalık kayıtları**
   (sakatlıktan ayrı), **klinik not arşivi**.
6. **Pozisyona özgü referans aralıkları** (şu an ACWR oyuncunun kendi geçmişine göre — doğru;
   normatif aralık ek bir katman).

---

## 4. Bilerek KAPSAM DIŞI (bu kulübün durumuna uymaz)

- **İç yük / sRPE-ACWR** — RPE toplanmıyor. (Ankette `rpe` alanı atıl; istenirse kaldırılır.)
- **Vision: kamera analizi, 25 video testi, Pupil AI** — LoadViser'ın deneysel farkı; tek
  kulüp için orantısız mühendislik.
- **Çoklu kulüp / çoklu branş / hakem periyodizasyonu** — tek kulüp, tek branş (futbol).
- **Doğrudan cihaz API'leri (Catapult/STATSports/VALD)** — CSV içe aktarma bu cihazların
  çıktısını zaten okuyor; doğrudan API düşük getirili.

---

## 5. Mimari notlar (geliştirici)

- `index.html` tek dosya yayınlanır; düzenlenebilir parçalar `src/`'de. Akış:
  `split.py` (index→src) · düzenle · `build.py` (src→index) · `build.py --check` (senkron) ·
  `sw.js` sürümünü artır. Ayrıntı: `tools/README.md`.
- Üst-düzey `function`'lar global; bloklar arası erişilebilir (ör. `ewma`, `band`, `series`,
  ve bu turda `readiness`, `cmjFx`).
- Yeni yük/risk ekranları ACWR'ı `n>=28` olmadan sayısal göstermez.
