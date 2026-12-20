/**
 * Kitap ekranlari: Ana, Bolum, Hatirla, Bilemediklerim, Kod.
 * Kararlar: NOTLAR.md "ONLINE KARARI" / "HATIRLAMA KARARI" (20 Ara).
 * Her sey istege bagli; "Bitti" yok, "Calistim" elle, alistirma sayaci.
 */
import { useEffect, useRef, useState } from 'react';
import { Giris } from '../components/Giris';
import { logAnswer } from '../db';
import { seslendir, sesDosyasi } from '../speech';
import type { Card } from '../types';
import type { Uye } from '../uyelik';
import { bugun, calistimGeriAl, calistimIsaretle, yapilanSayisi, type KitapDurum } from './durum';
import { kodKullan } from './erisim';
import { Cumle, KITAP_AL, KitapKart, KucukKart, SesIkon, Ust } from './Parcalar';
import {
  ALISTIRMALAR,
  BOLUM_SAYISI,
  BOLUM_NO,
  bolumKartlari,
  hatirlaGerekli,
  hatirlaKartlari,
} from './veri';
import type { Sayfa } from './yol';
import { CARD_BY_ID } from '../content';

type Ortak = {
  durum: KitapDurum | undefined;
  acik: (n: number) => boolean;
  git: (s: Sayfa) => void;
  ustSag: React.ReactNode;
};

const aralik = (n: number) => `Bölüm ${n - 3}-${n - 1}`;

/* ---------------------------------------------------------------- ANA */

export function Ana({
  durum,
  acik,
  git,
  ustSag,
  erisim,
  yanlisSayisi,
}: Ortak & { erisim: boolean; yanlisSayisi: number }) {
  const b = bugun(durum);
  const calisilan = Object.values(durum ?? {}).filter((d) => d.c).length;
  const listeRef = useRef<HTMLDivElement>(null);

  const satirlar: React.ReactNode[] = [];
  for (let n = 1; n <= BOLUM_SAYISI; n++) {
    const d = durum?.[n];
    const kilitli = !acik(n);
    if (hatirlaGerekli(n)) {
      satirlar.push(
        <button key={`h${n}`} className="k-hatirla-satir" disabled={kilitli} onClick={() => git({ t: 'hatirla', n })}>
          <span>↻</span> Hatırla · {aralik(n)}
        </button>,
      );
    }
    const y = yapilanSayisi(d);
    satirlar.push(
      <button
        key={n}
        id={`b${n}`}
        className={`k-bolum-satir${kilitli ? ' kilitli' : ''}`}
        onClick={() => git({ t: 'bolum', n })}
      >
        <i className={`k-nokta${d?.c ? ' calisti' : b?.bolum === n ? ' sirada' : ''}`} />
        Bölüm {n}
        <small>{kilitli ? <KilitIkon /> : y > 0 ? `${y}/4 alıştırma` : n === 1 && !erisim ? 'Ücretsiz' : ''}</small>
      </button>,
    );
  }

  return (
    <div className="k-sayfa genis">
      <Ust sag={ustSag} />
      <div className="k-ana">
        <div className="k-ana-sol">
          {erisim ? (
            <div className="k-koyu-kutu">
              <p className="k-etiket">Bugün</p>
              {b ? (
                <>
                  <h2 className="k-bugun">Bölüm {b.bolum}</h2>
                  {b.hatirla && (
                    <button className="k-dugme cizgi-sari" style={{ marginTop: '1rem' }} onClick={() => git({ t: 'hatirla', n: b.bolum })}>
                      Önce hatırla: {aralik(b.bolum)}
                    </button>
                  )}
                  <button className="k-dugme sari" style={{ marginTop: '0.75rem' }} onClick={() => git({ t: 'bolum', n: b.bolum })}>
                    Bölüm {b.bolum}'e git
                  </button>
                </>
              ) : (
                <h2 className="k-bugun">Bütün bölümleri çalıştın</h2>
              )}
              <p className="k-ilerleme">
                {calisilan} / {BOLUM_SAYISI} bölüm çalışıldı
              </p>
            </div>
          ) : (
            <>
              <div className="k-koyu-kutu">
                <p className="k-etiket">Ücretsiz dene</p>
                <h2 className="k-bugun">Bölüm 1</h2>
                <p className="k-koyu-alt">12 kelime, sesleri ve 4 online alıştırma</p>
                <button className="k-dugme sari" style={{ marginTop: '1rem' }} onClick={() => git({ t: 'bolum', n: 1 })}>
                  Bölüm 1'i aç
                </button>
              </div>
              <div className="k-kutu sari" style={{ marginTop: '1rem' }}>
                <b className="k-kutu-baslik">Kitabı aldın mı?</b>
                <p className="k-kutu-metin">Kitapla gelen kodu gir, bütün bölümler açılsın.</p>
                <button className="k-dugme koyu" style={{ marginTop: '0.8rem' }} onClick={() => git({ t: 'kod' })}>
                  Kodum var
                </button>
                <a className="k-dugme cizgi" style={{ marginTop: '0.6rem' }} href={KITAP_AL}>
                  Kitabı al
                </a>
              </div>
            </>
          )}
          <button className="k-bilemedik" onClick={() => git({ t: 'bilemediklerim' })}>
            <b>Bilemediklerim</b>
            <span>{yanlisSayisi > 0 ? `${yanlisSayisi} kelime` : 'Henüz yok'}</span>
          </button>
        </div>
        <div className="k-ana-sag">
          <p className="k-etiket k-liste-baslik">Bölümler</p>
          <div className="k-satirlar" ref={listeRef}>
            {satirlar}
          </div>
        </div>
      </div>
    </div>
  );
}

export function KilitIkon() {
  return (
    <svg viewBox="0 0 24 24" className="k-kilit" aria-label="Kilitli">
      <rect x="5" y="11" width="14" height="10" rx="2.5" fill="currentColor" />
      <path d="M8 11V8a4 4 0 0 1 8 0v3" fill="none" stroke="currentColor" strokeWidth="2.4" />
    </svg>
  );
}

/* -------------------------------------------------------------- BOLUM */

/** Bolumun 12 sesini arka arkaya calar (PDF'teki "Bolumun seslerini dinle"). */
function useSiraliSes(kartlar: Card[]) {
  const [calan, setCalan] = useState<number | null>(null);
  const ses = useRef<HTMLAudioElement | null>(null);
  const durdur = () => {
    ses.current?.pause();
    ses.current = null;
    setCalan(null);
  };
  useEffect(() => durdur, []);
  const cal = (i: number) => {
    if (i >= kartlar.length) return durdur();
    setCalan(i);
    document.getElementById(`kart-${kartlar[i].id}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    const url = sesDosyasi(kartlar[i].en);
    if (!url) {
      seslendir(kartlar[i].en);
      const z = setTimeout(() => cal(i + 1), 1800);
      ses.current = { pause: () => clearTimeout(z) } as unknown as HTMLAudioElement;
      return;
    }
    const a = new Audio(url);
    ses.current = a;
    a.onended = () => setTimeout(() => ses.current === a && cal(i + 1), 900);
    a.play().catch(durdur);
  };
  return { calan, baslat: () => cal(0), durdur };
}

export function Bolum({ n, durum, acik, git, ustSag }: Ortak & { n: number }) {
  const kartlar = bolumKartlari(n);
  const d = durum?.[n];
  const y = yapilanSayisi(d);
  const { calan, baslat, durdur } = useSiraliSes(kartlar);

  if (!acik(n)) return <Kilitli n={n} git={git} ustSag={ustSag} />;

  return (
    <div className="k-sayfa genis">
      <Ust onGeri={() => git({ t: 'ana' })} sag={ustSag} />
      <div className="k-bolum-bas">
        <p className="k-etiket k-kirmizi">Bölüm {n}</p>
        <h1 className="k-h1">12 kelime</h1>
        <button className={`k-dugme ${calan === null ? 'koyu' : 'cizgi'} k-hepsi`} onClick={calan === null ? baslat : durdur}>
          <SesIkon />
          {calan === null ? 'Bölümün seslerini dinle' : `Durdur (${calan + 1}/12)`}
        </button>
        {hatirlaGerekli(n) && !d?.c && (
          <button className="k-kutu sari k-once" onClick={() => git({ t: 'hatirla', n })}>
            <b>Önce hatırla</b>
            <span>{aralik(n)}'ten 9 kelime ›</span>
          </button>
        )}
      </div>

      <div className="k-kartlar">
        {kartlar.map((c, i) => (
          <div key={c.id} id={`kart-${c.id}`} className={calan === i ? 'k-caliyor' : ''}>
            <KitapKart card={c} />
          </div>
        ))}
      </div>

      <section className="k-online">
        <div className="k-online-bas">
          <h2 className="k-h2">Online alıştırmalar</h2>
          <span className="k-sayac">{y}/4</span>
        </div>
        <p className="k-alt">İstediğini yap, hepsi isteğe bağlı.</p>
        <div className="k-alistirmalar">
          {ALISTIRMALAR.map((a, i) => {
            const yapildi = d?.a?.includes(a.step);
            return (
              <button key={a.step} className={`k-alistirma${yapildi ? ' yapildi' : ''}`} onClick={() => git({ t: 'alistirma', n, step: a.step })}>
                <i>{yapildi ? '✓' : i + 1}</i>
                <span>
                  <b>{a.ad}</b>
                  {a.aciklama}
                </span>
                <em>›</em>
              </button>
            );
          })}
        </div>

        {d?.c ? (
          <div className="k-calistim">
            <span>✓ Bu bölümü çalıştın</span>
            <button onClick={() => void calistimGeriAl(n)}>Geri al</button>
          </div>
        ) : (
          <button className="k-dugme sari k-calistim-dugme" onClick={() => void calistimIsaretle(n)}>
            Çalıştım, işaretle
          </button>
        )}
      </section>

      <nav className="k-gezinti">
        {n > 1 ? <button onClick={() => git({ t: 'bolum', n: n - 1 })}>‹ Bölüm {n - 1}</button> : <span />}
        {n < BOLUM_SAYISI && <button onClick={() => git({ t: 'bolum', n: n + 1 })}>Bölüm {n + 1} ›</button>}
      </nav>
    </div>
  );
}

function Kilitli({ n, git, ustSag }: { n: number; git: (s: Sayfa) => void; ustSag: React.ReactNode }) {
  const ornek = bolumKartlari(n).slice(0, 6);
  return (
    <div className="k-sayfa">
      <Ust onGeri={() => git({ t: 'ana' })} sag={ustSag} />
      <p className="k-etiket k-kirmizi">Bölüm {n}</p>
      <h1 className="k-h1">Bu bölüm kitapla açılır</h1>
      <p className="k-alt">Kitabı aldıysan kodunu gir; bütün bölümler hesabında süresiz açık kalır.</p>
      <div className="k-onizleme">
        {ornek.map((c) => c.image && <img key={c.id} src={c.image} alt="" loading="lazy" />)}
      </div>
      <button className="k-dugme koyu" onClick={() => git({ t: 'kod' })}>
        Kodum var
      </button>
      <a className="k-dugme sari" style={{ marginTop: '0.6rem' }} href={KITAP_AL}>
        Kitabı al
      </a>
      <button className="k-dugme cizgi" style={{ marginTop: '0.6rem' }} onClick={() => git({ t: 'bolum', n: 1 })}>
        Bölüm 1'i ücretsiz dene
      </button>
    </div>
  );
}

/* ------------------------------------------------------------ HATIRLA */

type Cevap = 'bildi' | 'bilemedi';

export function Hatirla({
  n,
  acik,
  git,
  ustSag,
  onCalis,
}: Omit<Ortak, 'durum'> & { n: number; onCalis: (kartlar: Card[]) => void }) {
  const liste = hatirlaKartlari(n);
  const [acilan, setAcilan] = useState<Set<string>>(new Set());
  const [cevap, setCevap] = useState<Record<string, Cevap>>({});

  if (!acik(n)) return <Kilitli n={n} git={git} ustSag={ustSag} />;

  const isaretle = (c: Card, v: Cevap) => {
    if (cevap[c.id]) return;
    setCevap((x) => ({ ...x, [c.id]: v }));
    void logAnswer({ cardId: c.id, ok: v === 'bildi', step: null, ipucu: false, kaynak: 'egzersiz' });
  };
  const bilemedigi = liste.filter((x) => cevap[x.kart.id] === 'bilemedi').map((x) => x.kart);

  return (
    <div className="k-sayfa genis">
      <Ust onGeri={() => git({ t: 'bolum', n })} sag={ustSag} />
      <div className="k-bolum-bas">
        <p className="k-etiket k-kirmizi">Hatırla · Bölüm {n}'ten önce</p>
        <h1 className="k-h1">9 eski kelime</h1>
        <p className="k-alt">Kelimeyi oku, anlamını söyle, sonra bak.</p>
      </div>
      <div className="k-kartlar">
        {liste.map(({ bolum, kart }) => {
          const acildi = acilan.has(kart.id);
          return (
            <div key={kart.id} className="k-hatirla-kart">
              <p className="k-kaynak">Bölüm {bolum}</p>
              <KitapKart card={kart} gizli={!acildi} />
              {!acildi ? (
                <button className="k-dugme cizgi" onClick={() => setAcilan((s) => new Set(s).add(kart.id))}>
                  Anlamını gör
                </button>
              ) : (
                <>
                  <p className="k-anlam k-acilan">
                    <span>Anlamı:</span>
                    {kart.tr}
                  </p>
                  {kart.sentence && <Cumle card={kart} />}
                  <div className="k-iki">
                    <button className={`k-dugme ${cevap[kart.id] === 'bildi' ? 'yesil' : 'cizgi'}`} onClick={() => isaretle(kart, 'bildi')} disabled={cevap[kart.id] === 'bilemedi'}>
                      Bildim
                    </button>
                    <button className={`k-dugme ${cevap[kart.id] === 'bilemedi' ? 'koyu' : 'cizgi'}`} onClick={() => isaretle(kart, 'bilemedi')} disabled={cevap[kart.id] === 'bildi'}>
                      Bilemedim
                    </button>
                  </div>
                </>
              )}
            </div>
          );
        })}
      </div>
      <div className="k-son">
        {bilemedigi.length > 0 && (
          <button className="k-dugme koyu" onClick={() => onCalis(bilemedigi)}>
            Bilemediklerini çalış ({bilemedigi.length})
          </button>
        )}
        <button className="k-dugme sari" onClick={() => git({ t: 'bolum', n })}>
          Hatırladım, Bölüm {n}'e geç
        </button>
      </div>
    </div>
  );
}

/* ----------------------------------------------------- BILEMEDIKLERIM */

export function Bilemediklerim({
  idler,
  git,
  ustSag,
  onCalis,
}: {
  idler: string[];
  git: (s: Sayfa) => void;
  ustSag: React.ReactNode;
  onCalis: (kartlar: Card[]) => void;
}) {
  const kartlar = idler.map((id) => CARD_BY_ID.get(id)).filter((c): c is Card => Boolean(c));
  const gruplar = new Map<number, Card[]>();
  for (const c of kartlar) {
    const b = BOLUM_NO.get(c.id)!;
    gruplar.set(b, [...(gruplar.get(b) ?? []), c]);
  }
  return (
    <div className="k-sayfa">
      <Ust onGeri={() => git({ t: 'ana' })} sag={ustSag} />
      <h1 className="k-h1">Bilemediklerim</h1>
      {kartlar.length === 0 ? (
        <p className="k-alt">Alıştırmalarda bilemediğin kelimeler burada toplanır. Sonra doğru bildiğin kelime listeden kendiliğinden çıkar.</p>
      ) : (
        <>
          <p className="k-alt">{kartlar.length} kelime. Doğru bildiğin listeden çıkar.</p>
          <button className="k-dugme sari" style={{ margin: '1.2rem 0 0.4rem' }} onClick={() => onCalis(kartlar.slice(0, 12))}>
            {kartlar.length > 12 ? 'İlk 12 kelimeyi çalış' : 'Hepsini çalış'}
          </button>
          {[...gruplar].map(([b, liste]) => (
            <div key={b}>
              <p className="k-etiket k-grup">Bölüm {b}</p>
              <div className="k-kucukler">
                {liste.map((c) => (
                  <KucukKart key={c.id} card={c} />
                ))}
              </div>
            </div>
          ))}
        </>
      )}
    </div>
  );
}

/* ---------------------------------------------------------------- KOD */

export function KodGir({
  uye,
  erisim,
  git,
  onAcildi,
}: {
  uye: Uye | null;
  erisim: boolean;
  git: (s: Sayfa) => void;
  onAcildi: () => void;
}) {
  const [giris, setGiris] = useState(false);
  const [kod, setKod] = useState('');
  const [durum, setDurum] = useState<'bos' | 'bekliyor' | 'gecersiz' | 'hata' | 'tamam'>('bos');

  const gonder = async () => {
    if (!uye) return;
    setDurum('bekliyor');
    const s = await kodKullan(uye.id, kod);
    setDurum(s);
    if (s === 'tamam') onAcildi();
  };

  return (
    <div className="k-sayfa">
      <Ust onGeri={() => git({ t: 'ana' })} />
      {erisim || durum === 'tamam' ? (
        <>
          <h1 className="k-h1">Kitabın açık</h1>
          <p className="k-alt">Bütün bölümler hesabında süresiz açık. Başka cihazda aynı hesapla girmen yeter.</p>
          <button className="k-dugme sari" style={{ marginTop: '1.5rem' }} onClick={() => git({ t: 'ana' })}>
            Bölümlere git
          </button>
        </>
      ) : !uye ? (
        <>
          <h1 className="k-h1">Kodunu gir</h1>
          <p className="k-alt">Kod hesabına bağlanır; her cihazda aynı hesapla açılır. Önce giriş yap ya da hesap aç.</p>
          <button className="k-dugme koyu" style={{ marginTop: '1.5rem' }} onClick={() => setGiris(true)}>
            Giriş yap / Hesap aç
          </button>
          {giris && (
            <Giris
              baslik="Kitap hesabı"
              aciklama="Kodun bu hesaba bağlanacak."
              onKapat={() => setGiris(false)}
            />
          )}
        </>
      ) : (
        <>
          <h1 className="k-h1">Kodunu gir</h1>
          <p className="k-alt">Kitabı aldığında gelen kod. Örnek: HFZ-7K3M-Q9TD</p>
          <input
            className="k-girdi"
            style={{ marginTop: '1.5rem' }}
            value={kod}
            onChange={(e) => {
              setKod(e.target.value);
              if (durum !== 'bekliyor') setDurum('bos');
            }}
            onKeyDown={(e) => e.key === 'Enter' && void gonder()}
            placeholder="HFZ-____-____"
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
          />
          {durum === 'gecersiz' && <p className="k-hata">Bu kod geçersiz ya da daha önce kullanılmış.</p>}
          {durum === 'hata' && <p className="k-hata">Bağlantı kurulamadı. Biraz sonra tekrar dene.</p>}
          <button className="k-dugme sari" style={{ marginTop: '1rem' }} disabled={durum === 'bekliyor' || kod.trim().length < 8} onClick={() => void gonder()}>
            {durum === 'bekliyor' ? 'Bakılıyor…' : 'Kodu kullan'}
          </button>
          <p className="k-not">Kod tek kullanımlık. Bir kez girdiğinde hesabına bağlanır.</p>
        </>
      )}
    </div>
  );
}
