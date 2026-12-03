#!/usr/bin/env python3
"""Yedek JSON dosyalarindan Supabase SQL Editor'e yapistirilacak geri yukleme SQL'i uretir.
Anahtar gerekmez, internete baglanmaz. Kullanim:
    python3 tools/geri_yukle_sql.py <yedek-klasoru> <cikti-klasoru>
Her tablo icin ayri dosya yazar (01-athletes.sql, 02-permissions.sql, ...). Sirayla calistir.
Mevcut satirlar GUNCELLENIR (ayni id), olmayanlar EKLENIR. Hicbir sey silinmez.
Hesaplar (profiles, staff_access) bilerek dahil degil: Supabase hesaplari yerinde duruyorsa roller de duruyordur.
"""
import json, os, sys

# (tablo, birincil anahtar sutunlari) - dis anahtar sirasina gore
SIRA = [("athletes", ["id"]), ("permissions", ["athlete_id"]), ("program_days", ["day"]),
        ("program_exercises", ["id"]), ("test_records", ["id"]), ("gps_sessions", ["id"]),
        ("drills", ["id"]), ("injuries", ["athlete_id"]), ("exercise_done", ["athlete_id", "d", "exercise_id"]),
        ("surveys", ["id"]), ("settings", ["key"]), ("athlete_matches", ["athlete_id", "match_id"]),
        ("announcement", ["id"])]

def main(yedek, cikti):
    os.makedirs(cikti, exist_ok=True)
    n = 0
    for tablo, pk in SIRA:
        yol = os.path.join(yedek, tablo + ".json")
        if not os.path.exists(yol):
            print("atlandi (dosya yok):", tablo); continue
        satirlar = json.load(open(yol, encoding="utf-8"))
        if not satirlar:
            print("bos:", tablo); continue
        cols = sorted({k for r in satirlar for k in r})
        js = json.dumps(satirlar, ensure_ascii=False)
        etiket = "yedek"
        while "$" + etiket + "$" in js:
            etiket += "x"
        guncel = ", ".join(f'"{c}" = excluded."{c}"' for c in cols if c not in pk)
        sql = (f"-- {tablo}: {len(satirlar)} satir\n"
               f'insert into public."{tablo}" ({", ".join(chr(34)+c+chr(34) for c in cols)})\n'
               f'select {", ".join(chr(34)+c+chr(34) for c in cols)} from jsonb_populate_recordset(null::public."{tablo}", ${etiket}${js}${etiket}$::jsonb)\n'
               f'on conflict ({", ".join(chr(34)+c+chr(34) for c in pk)}) do ' + (f"update set {guncel};\n" if guncel else "nothing;\n"))
        n += 1
        ad = os.path.join(cikti, "%02d-%s.sql" % (n, tablo))
        open(ad, "w", encoding="utf-8").write(sql)
        print("yazildi:", ad, len(satirlar), "satir")

if __name__ == "__main__":
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    main(sys.argv[1], sys.argv[2])
