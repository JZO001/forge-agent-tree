# Kontext

> **Nové ve 0.2.0.** Stránka kontextu v panelu: kontext konverzace na první pohled, zhuštění na stisk a, jakmile kontext naroste tak, že se zhuštění vyplatí, rovnou samo zhuštění, nebo po vypnutí přepínače jen tip. Čte, co Claude Code hlásí o relaci. Od 0.2.1 je jeho automatický režim ve výchozím stavu zapnutý: spouští `/compact`, volání shrnutí, které stojí tokeny. Když ho vypnete, stránka nespustí nic, co stojí tokeny, pokud nepotvrdíte zhuštění.

<p align="center"><a href="https://youtu.be/N6A0VEofMAQ"><img src="video-context.jpg" width="560" alt="Video: stránka kontextu, 1 minuta 4 sekundy"></a><br>Video o délce 1:04 s anglickým komentářem.</p>

Každý požadavek, který Claude Code posílá, nese celou konverzaci. Cache promptů dělá každý token levným, ale konverzace se čte znovu při každém požadavku, takže dlouhá konverzace stojí s každým kolem víc. Zhuštění nahradí konverzaci shrnutím a každý požadavek po něm nese méně. Claude Code zhušťuje sám jen blízko limitu kontextového okna nebo asi po hodině nečinnosti. V okně 1M tak zbývá dlouhý úsek, kdy každý požadavek platí za několik set tisíc tokenů.

Stránka kontextu ukazuje, kde konverzace stojí, a říká, kdy by zhuštění ušetřilo víc, než stojí. Jak jsme ho ocenili na skutečných přepisech, je v [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.cs.md#zhuštění-u-prahu).

## Obsah

- [Co dělá zhuštění](#co-dělá-zhuštění)
- [První kroky](#první-kroky)
- [Jak to funguje](#jak-to-funguje)
  - [Práh a základ](#práh-a-základ)
  - [Kdy čeká](#kdy-čeká)
  - [Tip](#tip)
  - [Samo](#samo)
- [Nastavení](#nastavení)
  - [Globálně, nebo pro tuto relaci](#globálně-nebo-pro-tuto-relaci)
- [Co získáte a kdy](#co-získáte-a-kdy)
- [Stránka v panelu](#stránka-v-panelu)
- [Rizika](#rizika)
- [Co nedělá](#co-nedělá)
- [Cena a data](#cena-a-data)

## Co dělá zhuštění

- **Každý požadavek čte celou konverzaci** z cache promptů. U Claude Opus 5.5 stojí čtení z cache $0.20 za milion tokenů, takže konverzace o 450k tokenech stojí asi $0.09 na požadavek jen za přečtení, ještě před jakoukoli prací.
- **`/compact` jednou pošle konverzaci modelu a požádá o shrnutí.** Konverzace pokračuje od shrnutí. V naší živé kontrole se z 452 567 tokenů stalo 17 005 za 48 sekund, asi za $0.41.
- **Co požadavek nese hned po něm, je základ:** nástroje, instrukce a shrnutí. V našich přepisech to bylo 67–139k tokenů.
- **Zhuštění má svou cenu:** volání shrnutí, nový základ zapsaný do cache, čekání (83 sekund v mediánu našich přepisů) a podrobnosti, které se ztratí, takže Claude možná bude znovu číst soubory.
- **Claude Code zhušťuje sám** blízko limitu okna (v našich přepisech při 93–97 %) a asi po hodině nečinnosti, těsně předtím, než cache vyprší.

## První kroky

Stiskněte v panelu `t`, pak `Kontext`. Není co nastavovat: ve výchozím stavu panel zhušťuje sám při 50 %, s vlastním nastavením této relace.

1. První řádek stránky, `Kontext`, ukazuje podíl a tokeny. Stiskem konverzaci hned zhustíte: panel vás požádá o potvrzení (`► zhustit teď`).
2. U prahu panel na konci kola spustí `/compact`; log to zaznamená.
3. Chcete-li rozhodovat sami, vypněte `Samo`: místo toho přijde tip (toast, klesající zvonkohra, pulzující `▾` v hlavičce) a vy otevřete stránku a rozhodnete se.

`▾` před podílem kontextu v hlavičce otevře totéž potvrzení ze stromu.

## Jak to funguje

### Práh a základ

Na konci každého hlavního kola panel přečte kontext, který Claude Code pro to kolo změřil, a porovná ho s bodem:

- **Bod** je větší ze dvou hodnot: podíl okna daný prahem (ve výchozím stavu 50 %) a poslední základ plus 200k tokenů.
- **Nikdy nad 90 %:** tam má přednost vlastní zhuštění Claude Code, takže ho panel nechá být.

Tři příklady, se základem 78k tokenů:

| Okno | Práh | Bod |
|---|---|---|
| 1M | 50 % | 500k tokenů (práh) |
| 1M | 20 % | 278k tokenů (základ + 200k) |
| 200k | jakýkoli | žádný: základ + 200k leží nad 90 %, takže vlastní zhuštění Claude Code stačí |

**Základ** je první změřený požadavek po zhuštění. Dokud žádné zhuštění nebylo vidět, je to první měření relace, nejvýš 100k tokenů (obnovená nebo znovu načtená relace nejdřív změří celou konverzaci). Mezi zhuštěním a dalším požadavkem ještě žádný není: stránka říká `změří se při dalším požadavku`.

### Kdy čeká

Panel rozhoduje jen na konci kola, a jen když platí všechno z tohoto:

- kontext je změřený, ne odhad `~`, který Claude Code dává před odpovědí;
- nepracuje žádný subagent ani běh workflow: jeho výsledek by přišel do konverzace, která už je shrnutá;
- žádné zhuštění nečeká ani neběží;
- poslední zhuštění bylo nejméně před 10 minutami.

Zapnutí `Samo` tedy samo o sobě nic nespustí: rozhodne konec další odpovědi. Jakmile kontext překročí bod, řádek `Další` na stránce říká, co přijde: `na konci kola: zhuštění`, `na konci kola: tip`, nebo `dosaženo`, když tip už přišel.

### Tip

S vypnutým `Samo` jednou za cyklus, tedy do dalšího zhuštění, panel řekne, že se zhuštění vyplatí:

- **toast:** `Kontext 52%: zhuštění teď ušetří ~$0.08 na požadavek · ▾ v záhlaví`;
- **klesající zvonkohra** (`Zhuštění` na stránce zvuků);
- **`▾` v hlavičce** před podílem kontextu pulzuje, až do zhuštění;
- **stránka kontextu** ukazuje podíl na řádku `Kontext` žlutě s `▲` a pod ním `▲ stojí za to zhustit: o ~$0.08 méně na požadavek`; řádek `Kontext` na stránce optimalizací a `t` v řádku kláves ukážou `▲` také.

Úspora jsou tokeny nad základem za cenu čtení z cache daného modelu. Je to odhad, před tím, co zhuštění ztratí.

### Samo

Se zapnutým `Samo` (výchozí stav) panel v bodě sám spustí `/compact` na konci kola, jako byste ho napsali. Nepřijde žádný toast ani zvuk; log to zaznamená (`kontext zhuštěn (samo · 45%)`). Pokud se příkaz nespustí, toast řekne proč.

## Nastavení

Na stránce kontextu, pod jejím stavem:

| Nastavení | Výchozí | |
|---|---|---|
| `Práh` | 50 % | Podíl okna, od kterého se zhuštění vyplatí: 20 % až 90 % po krocích 5, nebo vypnuto. |
| `Samo` | zapnuto | V bodě panel sám spustí `/compact` na konci kola, místo tipu. Stojí to jedno volání shrnutí. |
| `Zvuk` | zapnuto | Zvonkohra tipu, jednou za cyklus. Přepíná ji i stránka zvuků (`Zhuštění`). |
| `Toast` | zapnuto | Toast tipu, jednou za cyklus. |

S vypnutým prahem ostatní tři čekají: jsou ztlumené a drží si své hodnoty. Se zapnutým `Samo` čekají zvuk a toast. V `/config` jsou to volby `compactAt`, `compactAuto`, `soundCompact` a `compactToast`.

### Globálně, nebo pro tuto relaci

Řádek nad nimi, `Nastavení  ○ Globální  ● Tato relace`, volí, které nastavení v této relaci platí:

- **Globální:** volby výše, stejné v každé relaci, jak je drží `/config`. Změna zde jde do `/config`.
- **Tato relace:** vlastní nastavení relace, nezávislé na `/config`. Ve výchozím stavu platí ono (od 0.2.1), takže změna zde zůstane v této relaci.
- **Relace začíná s oběma stejnými**, převzatými z globálních voleb, jak právě stojí, přičemž platí její vlastní, a drží si je ve svém záznamu: `/resume` s nimi pokračuje. Změna provedená v jiné relaci dorazí do nových relací, jen pokud šla do globálních.

## Co získáte a kdy

Přehrání našich vlastních místních přepisů ocenilo pravidlo dřív, než se postavilo (metoda a tabulky jsou v [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.cs.md#zhuštění-u-prahu)):

- **Při 50 %** ušetřilo 15.2 % nákladů hlavních konverzací v repozitáři, který jsme měřili, a přidalo 18 zhuštění a 24 minut čekání za 60 dní; napříč všemi projekty na stejném počítači 17.5 %.
- **Při 40 %** ušetřilo asi o pět procentních bodů víc, ale s přibližně o polovinu více zhuštěními a o polovinu delším čekáním (28 zhuštění místo 18). Pod 40 % úspora skoro neroste.
- **Jedno zhuštění se v dlouhé konverzaci rychle vrátí.** V naší živé kontrole stálo přečtení požadavku při 452k tokenech asi $0.09 a jednoho při novém základu 78k asi $0.016. Zhuštění za asi $0.41 se vrátilo asi po šesti požadavcích.

Nejvíc se vyplatí v dlouhých konverzacích v okně 1M, které po zhuštění pokračují. Málo nebo vůbec se nevyplatí v krátké konverzaci, v relaci, která se chýlí ke konci, nebo v okně 200k, kde ho pojistka drží vypnuté. A může stát víc, než ušetří, tam, kde práce potřebuje právě probrané podrobnosti: dlouhé vlákno ladění, rozdělaná úprava napříč mnoha soubory.

Čísla přehrání jsou horní mez pro peníze: nevidí soubory čtené znovu po zhuštění, ztracené podrobnosti ani kvalitu odpovědí. Kde na nich záleží víc, vypněte `Samo`: panel pak dává jen tip.

## Stránka v panelu

Stiskněte `t`, pak `Kontext`. Stránka, shora:

| Řádek | Co ukazuje |
|---|---|
| `Kontext` | Podíl a tokeny vůči oknu (`~`, dokud jde o odhad), `▲` a žlutý podíl od 75 % nebo s tipem. Stiskem zhustíte, po potvrzení. Když zhuštění čeká nebo běží: `‖ ve frontě`, pak `zhušťuje se`. |
| `▲ stojí za to zhustit` | S tipem: kolik zhuštění teď ušetří na požadavek. |
| `Základ` | Co požadavek nesl hned po posledním zhuštění, nebo `změří se při dalším požadavku`. |
| `Další` | Kde leží bod (`od ~500.0k`); jakmile ho kontext překročí, co přijde na konci kola; `vlastní zhuštění Claude Code, u limitu`, kde bod leží nad 90 %. |
| `Poslední zhuštění` | Před jak dlouhou dobou, ať ho spustil kdokoli. |
| `Nastavení` | Které nastavení platí: `Globální`, nebo `Tato relace`. |
| `Práh`, `Samo`, `Zvuk`, `Toast` | Platná nastavení, každé s řádkem o sobě. |

`h` otevře nápovědu stránky, která vysvětluje každý řádek; `t` vede zpět na stránku optimalizací.

## Rizika

- **Zhuštění odebere podrobnosti.** Model možná bude znovu číst soubory, znovu se ptát a občas udělá chybu. Ve výchozím stavu panel zhušťuje sám a jeho nápověda říká, co to stojí; kde práce potřebuje podrobnosti, vypněte `Samo` a místo toho dostanete tip.
- **Čekání.** Zhuštění trvá asi 80 sekund. Začíná na konci kola a zpráva, kterou mezitím napíšete, čeká ve frontě.
- **Tip by mohl obtěžovat**, kdyby přicházel často. Pojistka nad základem a odstup 10 minut ho prořídí a přichází jednou za cyklus.
- **Claude Code může své vlastní zhuštění změnit.** Strop 90 % a měření základu nezávisí na tom, jak zhušťuje.

## Co nedělá

- **Několik pevných úrovní.** Nahrazuje je pojistka nad posledním základem, v jakémkoli okně.
- **Zhušťovat subagenty.** Jen hlavní konverzaci.
- **Zhušťovat během kola.** Jen na konci kola.
- **Měnit nastavení nebo proměnné prostředí Claude Code.** Volby, které používá, jsou vlastní volby modu, v `/config`.
- **Zhušťovat při nečinnosti.** To Claude Code dělá sám, asi po hodině.

## Cena a data

- **Stránka nestojí nic.** Čte využití, které Claude Code hlásí pro relaci; žádné volání modelu, žádné volání sítě.
- **Zhuštění stojí volání shrnutí**, spuštěné ve vaší relaci, jako byste ho napsali: v naší živé kontrole asi $0.41 při 452k tokenech na Claude Opus 5.5 (v cenách API).
- **Co ukládá:** globální volby v uživatelském nastavení Claude Code (`/config`) a dvě sady nastavení této relace v záznamu relace ve vlastním úložišti modu. Žádný text konverzace.
