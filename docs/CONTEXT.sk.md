# Kontext

> **Nové vo verzii 0.2.0.** Stránka kontextu v paneli: kontext konverzácie na prvý pohľad, zhustenie na stlačenie a, keď kontext narastie tak, že sa zhustenie oplatí, samotné zhustenie, alebo po prepnutí prepínača len tip. Číta, čo Claude Code hlási o relácii. Od verzie 0.2.1 je jej automatický režim predvolene zapnutý: spúšťa `/compact`, volanie zhrnutia, ktoré stojí tokeny. Keď ho vypnete, stránka nespustí nič, čo stojí tokeny, pokiaľ nepotvrdíte zhustenie.

<p align="center"><a href="https://youtu.be/N6A0VEofMAQ"><img src="video-context.jpg" width="560" alt="Video: stránka kontextu, 1 minúta 4 sekundy"></a><br>Video dĺžky 1:04 s anglickým komentárom.</p>

Každá požiadavka, ktorú Claude Code pošle, nesie celú konverzáciu. Cache promptov robí každý token lacným, ale konverzácia sa číta znova pri každej požiadavke, takže dlhá konverzácia stojí s každým kolom viac. Zhustenie nahradí konverzáciu zhrnutím a každá požiadavka po ňom nesie menej. Claude Code zhusťuje sám len blízko limitu kontextového okna alebo po približne hodine nečinnosti. Pri okne 1M tak zostáva dlhý úsek, v ktorom každá požiadavka platí za niekoľko stoviek tisíc tokenov.

Stránka kontextu ukazuje, kde konverzácia stojí, a povie, kedy by zhustenie ušetrilo viac, než stojí. Ako sme ho ocenili na skutočných prepisoch, je v [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.sk.md#zhustenie-pri-prahu).

## Obsah

- [Čo robí zhustenie](#čo-robí-zhustenie)
- [Prvé kroky](#prvé-kroky)
- [Ako to funguje](#ako-to-funguje)
  - [Prah a základ](#prah-a-základ)
  - [Kedy čaká](#kedy-čaká)
  - [Tip](#tip)
  - [Samo](#samo)
- [Nastavenia](#nastavenia)
  - [Globálne alebo táto relácia](#globálne-alebo-táto-relácia)
- [Čo získate a kedy](#čo-získate-a-kedy)
- [Stránka v paneli](#stránka-v-paneli)
- [Riziká](#riziká)
- [Čo nerobí](#čo-nerobí)
- [Náklady a dáta](#náklady-a-dáta)

## Čo robí zhustenie

- **Každá požiadavka číta celú konverzáciu** z cache promptov. Pri Claude Opus 5.5 stojí čítanie z cache $0.20 za milión tokenov, takže konverzácia s 450k tokenmi stojí asi $0.09 na požiadavku len za prečítanie, ešte pred akoukoľvek prácou.
- **`/compact` pošle konverzáciu modelu raz a požiada o zhrnutie.** Konverzácia pokračuje zo zhrnutia. V našej živej kontrole sa z 452 567 tokenov stalo 17 005 za 48 sekúnd, za asi $0.41.
- **To, čo požiadavka nesie hneď po ňom, je základ:** nástroje, inštrukcie a zhrnutie. V našich prepisoch to bolo 67–139k tokenov.
- **Zhustenie má svoju cenu:** volanie zhrnutia, nový základ zapísaný do cache, čakanie (83 sekúnd v mediáne našich prepisov) a podrobnosti, ktoré sa stratia, takže Claude môže súbory čítať znova.
- **Claude Code zhusťuje sám** blízko limitu okna (v našich prepisoch pri 93–97 %) a po približne hodine nečinnosti, tesne predtým, než cache vyprší.

## Prvé kroky

Stlačte v paneli `t`, potom `Kontext`. Nie je čo nastavovať: predvolene panel zhusťuje sám pri 50 %, s vlastnými nastaveniami tejto relácie.

1. Prvý riadok stránky, `Kontext`, ukazuje podiel a tokeny. Stlačením zhustíte hneď: panel vás požiada o potvrdenie (`► zhustiť teraz`).
2. Pri prahu panel spustí `/compact` na konci kola; log to zaznamená.
3. Ak sa chcete rozhodovať sami, vypnite `Samo`: namiesto toho príde tip (toast, klesajúca zvonkohra, pulzujúce `▾` v hlavičke) a vy otvoríte stránku a rozhodnete sa.

`▾` pred podielom kontextu v hlavičke otvorí to isté potvrdenie zo stromu.

## Ako to funguje

### Prah a základ

Na konci každého hlavného kola panel prečíta kontext, ktorý Claude Code pre to kolo zmeral, a porovná ho s bodom:

- **Bod** je väčší z dvoch: podiel okna daný prahom (predvolene 50 %) a posledný základ plus 200k tokenov.
- **Nikdy nad 90 %:** tam prvé príde vlastné zhustenie Claude Code, takže ho panel nechá tak.

Tri príklady so základom 78k tokenov:

| Okno | Prah | Bod |
|---|---|---|
| 1M | 50 % | 500k tokenov (prah) |
| 1M | 20 % | 278k tokenov (základ + 200k) |
| 200k | ľubovoľný | žiadny: základ + 200k leží nad 90 %, takže vlastné zhustenie Claude Code stačí |

**Základ** je prvá zmeraná požiadavka po zhustení. Kým sa žiadne zhustenie nezaznamená, je to prvé meranie relácie, najviac 100k tokenov (obnovená alebo znovu načítaná relácia najprv zmeria celú konverzáciu). Medzi zhustením a ďalšou požiadavkou zatiaľ žiadny nie je: stránka hovorí `zmeria sa pri ďalšej požiadavke`.

### Kedy čaká

Panel rozhoduje len na konci kola, a len keď platí všetko toto:

- kontext je zmeraný, nie odhad `~`, ktorý Claude Code dáva pred odpoveďou;
- nepracuje žiadny subagent ani beh workflow: jeho výsledok by prišiel do konverzácie, ktorá je už zhrnutá;
- žiadne zhustenie nečaká ani nebeží;
- posledné zhustenie bolo aspoň pred 10 minútami.

Zapnutie `Samo` teda samo osebe nič nespustí: rozhodne koniec ďalšej odpovede. Keď je kontext za bodom, riadok `Ďalšie` na stránke povie, čo príde: `na konci kola: zhustenie`, `na konci kola: tip`, alebo `dosiahnuté`, keď tip už prišiel.

### Tip

S vypnutým `Samo` panel raz za cyklus, teda do ďalšieho zhustenia, povie, že sa zhustenie oplatí:

- **toast:** `Kontext 52%: zhustenie teraz ušetrí ~$0.08 na požiadavku · ▾ v hlavičke`;
- **klesajúca zvonkohra** (`Zhustenie` na stránke zvukov);
- **`▾` v hlavičke** pred podielom kontextu pulzuje až do zhustenia;
- **stránka kontextu** ukazuje podiel riadku `Kontext` žltou s `▲` a pod ním `▲ oplatí sa zhustiť: o ~$0.08 menej na požiadavku`; riadok `Kontext` na stránke optimalizácií a `t` v riadku klávesov ukazujú tiež `▲`.

Úspora sú tokeny nad základom za cenu čítania z cache daného modelu. Je to odhad, pred tým, čo zhustenie stratí.

### Samo

So zapnutým `Samo` (predvolené) panel pri bode spustí `/compact` sám na konci kola, ako keby ste ho napísali. Nepríde žiadny toast ani zvuk; log to zaznamená (`kontext zhustený (samo · 45%)`). Ak sa príkaz nespustí, toast povie prečo.

## Nastavenia

Na stránke kontextu, pod jeho stavom:

| Nastavenie | Predvolené | |
|---|---|---|
| `Prah` | 50 % | Podiel okna, od ktorého sa zhustenie oplatí: od 20 % do 90 % po 5, alebo vypnutý. |
| `Samo` | zap. | Pri bode panel spustí `/compact` sám na konci kola, namiesto tipu. Stojí jedno volanie zhrnutia. |
| `Zvuk` | zap. | Zvonkohra tipu, raz za cyklus. Zapína ju aj stránka zvukov (`Zhustenie`). |
| `Toast` | zap. | Toast tipu, raz za cyklus. |

S vypnutým prahom ostatné tri čakajú: sú stlmené a ponechajú si svoje hodnoty. So zapnutým `Samo` čaká zvuk a toast. V `/config` sú to nastavenia `compactAt`, `compactAuto`, `soundCompact` a `compactToast`.

### Globálne alebo táto relácia

Riadok nad nimi, `Nastavenia  ○ Globálne  ● Táto relácia`, volí, ktoré nastavenia platia pre túto reláciu:

- **Globálne:** nastavenia vyššie, rovnaké v každej relácii, ako ich uchováva `/config`. Zmena tu sa dostane do `/config`.
- **Táto relácia:** vlastné nastavenia relácie, oddelené od `/config`. Platí predvolene (od verzie 0.2.1), takže zmena tu zostane v tejto relácii.
- **Relácia začne s oboma rovnakými**, prevzatými z globálnych nastavení, ako práve stoja, pričom platia jej vlastné, a uchová si ich vo svojom zázname: `/resume` s nimi pokračuje. Zmena urobená v inej relácii sa dostane k novým reláciám, len ak išla do globálnych nastavení.

## Čo získate a kedy

Prehranie našich vlastných miestnych prepisov ocenilo pravidlo skôr, než sa postavilo (metóda a tabuľky sú v [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.sk.md#zhustenie-pri-prahu)):

- **Pri 50 %** ušetrilo 15.2 % nákladov hlavných konverzácií v repozitári, ktorý sme merali, za 18 pridaných zhustení a 24 minút čakania za 60 dní; naprieč všetkými projektmi na tom istom počítači 17.5 %.
- **Pri 40 %** ušetrilo asi o päť percentuálnych bodov viac, ale s približne o polovicu viac zhusteniami a čakaním (28 zhustení namiesto 18). Pod 40 % úspora sotva rastie.
- **Jedno zhustenie sa v dlhej konverzácii rýchlo vráti.** V našej živej kontrole stála požiadavka pri 452k tokenoch asi $0.09 za čítanie a požiadavka pri novom základe 78k asi $0.016. Zhustenie, asi $0.41, sa vrátilo po približne šiestich požiadavkách.

Najviac sa oplatí v dlhých konverzáciách na okne 1M, ktoré po zhustení pokračujú. Málo alebo vôbec sa neoplatí v krátkej konverzácii, v relácii, ktorá sa chýli ku koncu, alebo na okne 200k, kde ho poistka drží vypnuté. A môže stáť viac, než ušetrí, keď práca potrebuje práve prebraté podrobnosti: dlhé ladenie, rozrobená úprava naprieč mnohými súbormi.

Čísla prehrania sú horná hranica peňazí: nevidí súbory čítané znova po zhustení, stratené podrobnosti ani kvalitu odpovedí. Kde na nich záleží viac, vypnite `Samo`: panel potom len dáva tip.

## Stránka v paneli

Stlačte `t`, potom `Kontext`. Stránka, od vrchu:

| Riadok | Čo ukazuje |
|---|---|
| `Kontext` | Podiel a tokeny z okna (`~`, kým je to odhad), `▲` a žltý podiel od 75 % alebo s tipom. Stlačením zhustíte, po potvrdení. Kým zhustenie čaká alebo beží: `‖ v rade`, potom `zhusťuje sa`. |
| `▲ oplatí sa zhustiť` | S tipom: čo zhustenie teraz ušetrí na požiadavku. |
| `Základ` | Čo požiadavka niesla hneď po poslednom zhustení, alebo `zmeria sa pri ďalšej požiadavke`. |
| `Ďalšie` | Kde leží bod (`od ~500.0k`); keď je kontext za ním, čo príde na konci kola; `vlastné zhustenie Claude Code, pri limite`, kde bod leží nad 90 %. |
| `Posledné zhustenie` | Pred akým časom, nech ho spustil ktokoľvek. |
| `Nastavenia` | Ktoré nastavenia platia: `Globálne` alebo `Táto relácia`. |
| `Prah`, `Samo`, `Zvuk`, `Toast` | Platné nastavenia, každé s riadkom o ňom. |

`h` otvorí pomocníka stránky, ktorý vysvetľuje každý riadok; `t` sa vráti na stránku optimalizácií.

## Riziká

- **Zhustenie odstráni podrobnosti.** Model môže súbory čítať znova, znova sa pýtať a niekedy urobiť chybu. Panel predvolene zhusťuje sám a jeho pomocník hovorí, čo to stojí; kde práca potrebuje podrobnosti, vypnite `Samo` a namiesto toho dostanete tip.
- **Čakanie.** Zhustenie trvá asi 80 sekúnd. Začne na konci kola a správa, ktorú medzitým napíšete, čaká v rade.
- **Tip by mohol otravovať**, keby prichádzal často. Poistka nad základom a 10-minútový odstup ho zriedia a príde raz za cyklus.
- **Claude Code môže svoje vlastné zhustenie zmeniť.** Strop 90 % a meranie základu nezávisia od toho, ako zhusťuje.

## Čo nerobí

- **Niekoľko pevných úrovní.** Nahrádza ich poistka nad posledným základom, na akomkoľvek okne.
- **Zhustenie subagentov.** Len hlavnej konverzácie.
- **Zhustenie počas kola.** Len na konci kola.
- **Zmenu nastavení alebo premenných prostredia Claude Code.** Svoje vlastné nastavenia má ako nastavenia modu, v `/config`.
- **Zhustenie pri nečinnosti.** To robí Claude Code sám, po približne hodine.

## Náklady a dáta

- **Stránka nestojí nič.** Číta využitie, ktoré Claude Code hlási pre reláciu; žiadne volanie modelu, žiadne sieťové volanie.
- **Zhustenie stojí jedno volanie zhrnutia**, spustené vo vašej relácii, ako keby ste ho napísali: asi $0.41 pri 452k tokenoch na Claude Opus 5.5 v našej živej kontrole (pri cenách API).
- **Čo uchováva:** globálne nastavenia v používateľských nastaveniach Claude Code (`/config`) a dve sady nastavení tejto relácie v jej zázname vo vlastnom úložisku modu. Žiadny text konverzácie.
