# Gelistirici notlari

`index.html` tek dosya olarak yayinlanir (GitHub Pages). Okumasi ve duzenlemesi kolay olsun diye
ayni dosyanin parcali hali `src/` klasorunde durur. Parcalar birlestirilince `index.html` BIREBIR ayni cikar.

## Calisma sirasi
1. `git pull`  (TFF otomatik maci `index.html`'e ekler, hep once cek)
2. `python3 tools/split.py`   -> `index.html` icinden `src/` yeniden uretilir
3. `src/` icinde ilgili parcayi duzenle (ornegin `*-gym-hareket-havuzu-*.js`)
4. `python3 tools/build.py`   -> `src/` parcalarindan `index.html` uretilir
5. `sw.js` icindeki surum numarasini (`pp-vNNN`) 1 artir, commit, push

`python3 tools/build.py --check` : `index.html` ile `src/` ayni mi diye bakar (degistirmez).

## Parcalar
- `NNN-html.html`: sayfanin HTML iskeleti (script/style etiketleri dahil)
- `NNN-*.js`, `NNN-*.css`: kod; "// ---- Baslik" satirlarindan bolunur
- Buyuk gorsel/veri parcalari (vucut haritasi, taktik tahtasi, tohum veriler) kendi dosyalarinda durur

## Diger
- `scripts/tff_update.py` + `.github/workflows/tff-mac.yml`: her gun TFF'den maclari `index.html` icindeki `MATCH_SEED`'e ekler.
- Toplu veri duzeltmeleri `runMig('ad', fn)` ile yazilir (isaret kaydedilir + otomatik kopya).
- Supabase SQL dosyalari bu depoda degil, ayrica tutulur. Yedek: `performans-yedek` (ozel depo).

## Yedekten geri yukleme (felaket durumu)
Yedek ozel `performans-yedek` deposundaki `yedek/*.json` dosyalaridir.
1. Depodan `yedek` klasorunu indir (ZIP).
2. `python3 tools/geri_yukle_sql.py <yedek-klasoru> <cikti-klasoru>` calistir (internet ve anahtar gerekmez).
3. Uretilen `01-...sql`, `02-...sql` dosyalarini SIRAYLA Supabase > SQL Editor'de calistir.
Var olan satirlar guncellenir, olmayanlar eklenir; hicbir sey silinmez. Gercek PostgreSQL 16'da denendi:
tablolar bosaltilip geri yuklenince ozetler birebir ayni cikti, tekrar calistirmak da degistirmedi.
Hesaplar (profiles, staff_access) ve Storage dosyalari yedekte yoktur.
