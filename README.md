# virtual-lab
Interactive laboratory for physics and electrical engineering

Virtuální laboratoř fyziky — aplikace 1.0.

[Telefonní zobrazení a jeho testy](tools/telefon/README.md) jsou součástí vývoje. Telefonní kopie se odvozuje z aktuálního sestavení a zachovává nabídku pokusů a cvičení.

Web: https://hifyziko.github.io/virtual-lab/

## Grafické podklady

[Varianty vzhledu a uložený vizuální standard](docs/grafika/README.md).
Výchozí zůstává původní vzhled; tmavý laboratorní styl je uchovaný návrh
pro případné budoucí přepnutí, včetně zdrojů a samostatného náhledu.

## Úpravy na novém počítači

Pro aktuální zdroje potřebujete Node.js 24 a Git. Nejprve přečtěte `AGENTS.md`,
`PREDANI_PROJEKTU.md` a `PREDANI-AKTUALNI.md`.

```sh
git clone https://github.com/hifyziko/virtual-lab.git
cd virtual-lab
git config --local core.autocrlf false
git config --local pull.ff only
node tools/build-release.cjs
node tools/project/check.cjs
```

Otevřete `versions/aktualni/web/index.html`. Běžná práce: Pull → úpravy zdrojů
→ sestavení a kontrola → místní Commit → **Push až na výslovný pokyn**. GitHub Actions publikuje pouze
vybraný hotový web při pushi do `main`. Pracovní větve se nepublikují.

Repozitář obsahuje upravitelné zdroje a minimální potřebná data. Literatura,
skeny, soukromá předání a výsledkové databáze FEM jsou mimo veřejný Git.
Soukromý přenosový balíček se vytváří podle `PREDANI_PROJEKTU.md`.
Git LFS slouží k obnově starších větví a soukromých předávek.

## Vyhledávání a Google Search Console

Publikační krok `node tools/project/prepare-web.cjs` sestaví `sitemap.xml`
a HTML stránky oblastí, témat a pokusů přímo z katalogu hotové aplikace.
Stránky pokusů přebírají popis a dostupný výklad a odkazují na spuštění
simulace v laboratoři. Nová položka katalogu se promítne při další publikaci.

Ověřovací značka pro předponu `https://hifyziko.github.io/virtual-lab/` je součástí
publikačního sestavení. Po publikaci v Search Console potvrďte ověření metodou
**Značka HTML** a jednou odešlete `sitemap.xml` v sekci Soubory Sitemap.
Pokud se ověřovací hodnota v budoucnu změní, lze ji přepsat proměnnou GitHub
Actions `GOOGLE_SITE_VERIFICATION` v **Settings → Secrets and variables → Actions → Variables**.
[Nápověda Google](https://support.google.com/webmasters/answer/9008080)

Pravidla procházení adresy `/virtual-lab/` určuje soubor
`https://hifyziko.github.io/robots.txt` v kořeni hostitele. Pokud tam někdy vznikne,
musí povolit přístup k laboratoři i jejím prostředkům. [Pravidla Google pro robots.txt](https://developers.google.com/search/docs/crawling-indexing/robots/intro)
