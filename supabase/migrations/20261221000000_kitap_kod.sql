-- KITAP ERISIMI (21 Ara). Istemci: src/kitap/erisim.ts
--
-- Kitabi alan kisiye tek kullanimlik bir kod gider (tools/kod-uret.mjs).
-- Kod ilk girildigi hesaba baglanir; erisim suresiz. Kodsuz kullanici
-- uygulamada yalniz Bolum 1'i gorur.
--
-- Istemci kod tablosunu GOREMEZ (select politikasi yok): kodlar ancak
-- `kod_kullan` uzerinden, tek tek ve dogru yazilinca ise yarar.

create table if not exists public.kitap_kod (
  kod text primary key,
  urun text not null default 'genel',
  kullanan uuid references auth.users (id) on delete set null,
  kullanildi timestamptz,
  olusturuldu timestamptz not null default now(),
  not_ text
);

comment on table public.kitap_kod is
  'Kitap erisim kodlari (tek kullanimlik). Uretim: tools/kod-uret.mjs. Istemci okuyamaz.';

alter table public.kitap_kod enable row level security;

create table if not exists public.kitap_erisim (
  kullanici uuid primary key references auth.users (id) on delete cascade,
  kod text not null references public.kitap_kod (kod),
  baslangic timestamptz not null default now()
);

comment on table public.kitap_erisim is
  'Kitap erisimi olan hesaplar. Istemci yalniz kendi satirini okur. Yazma yalniz kod_kullan ile.';

alter table public.kitap_erisim enable row level security;

create policy "kendi erisimini okur"
  on public.kitap_erisim for select
  using ((select auth.uid()) = kullanici);

-- Kodu cagiranin hesabina baglar. Kod bossa ve kullanicinin erisimi yoksa
-- true; erisimi zaten varsa da true (ikinci kodu harcamaz). Aksi halde false.
create or replace function public.kod_kullan(girilen text)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  ben uuid := auth.uid();
  temiz text := upper(regexp_replace(coalesce(girilen, ''), '[^A-Za-z0-9]', '', 'g'));
begin
  if ben is null then
    return false;
  end if;
  if exists (select 1 from public.kitap_erisim where kullanici = ben) then
    return true;
  end if;
  update public.kitap_kod
     set kullanan = ben, kullanildi = now()
   where kod = temiz and kullanan is null;
  if not found then
    return false;
  end if;
  insert into public.kitap_erisim (kullanici, kod) values (ben, temiz);
  return true;
end;
$$;

revoke all on function public.kod_kullan(text) from public, anon;
grant execute on function public.kod_kullan(text) to authenticated;
