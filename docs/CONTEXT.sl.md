# Kontekst

> **Novo v 0.2.0.** Stran konteksta na plošči: kontekst pogovora na prvi pogled, stiskanje na pritisk in, ko kontekst zraste do točke, kjer se stiskanje izplača, stiskanje samo, ali ob stikalu le namig. Bere, kar Claude Code poroča o seji. Od 0.2.1 je njen samodejni način privzeto vklopljen: zažene `/compact`, klic povzetka, ki stane žetone. Ko je izklopljen, stran ne zažene ničesar, kar stane žetone, razen če potrdite stiskanje.

<p align="center"><a href="https://youtu.be/N6A0VEofMAQ"><img src="video-context.jpg" width="560" alt="Video: stran konteksta, 1 minuta 4 sekunde"></a><br>Video dolžine 1:04 z angleško pripovedjo.</p>

Vsaka zahteva, ki jo Claude Code pošlje, nosi ves pogovor. Predpomnilnik poizvedb naredi vsak žeton poceni, a pogovor se znova prebere pri vsaki zahtevi, zato dolg pogovor z vsakim krogom stane več. Stiskanje pogovor nadomesti s povzetkom in vsaka zahteva za njim nosi manj. Claude Code sam stisne le blizu meje kontekstnega okna ali po približno uri mirovanja. Na oknu 1M tako ostane dolg odsek, v katerem vsaka zahteva plača za več sto tisoč žetonov.

Stran konteksta pokaže, kje je pogovor, in pove, kdaj bi stiskanje prihranilo več, kot stane. Kako smo ga ovrednotili na pravih prepisih, je v [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.sl.md#stiskanje-pri-pragu).

## Vsebina

- [Kaj naredi stiskanje](#kaj-naredi-stiskanje)
- [Prvi koraki](#prvi-koraki)
- [Kako deluje](#kako-deluje)
  - [Prag in dno](#prag-in-dno)
  - [Kdaj čaka](#kdaj-čaka)
  - [Namig](#namig)
  - [Samodejno](#samodejno)
- [Nastavitve](#nastavitve)
  - [Globalno ali ta seja](#globalno-ali-ta-seja)
- [Kaj pridobite in kdaj](#kaj-pridobite-in-kdaj)
- [Stran plošče](#stran-plošče)
- [Tveganja](#tveganja)
- [Česa ne naredi](#česa-ne-naredi)
- [Stroški in podatki](#stroški-in-podatki)

## Kaj naredi stiskanje

- **Vsaka zahteva prebere ves pogovor** iz predpomnilnika poizvedb. Pri Claude Opus 5.5 branje iz predpomnilnika stane $0.20 na milijon žetonov, zato pogovor s 450k žetoni stane okoli $0.09 na zahtevo samo za branje, še pred kakršnim koli delom.
- **`/compact` pogovor enkrat pošlje modelu in prosi za povzetek.** Pogovor se nadaljuje iz povzetka. V našem preizkusu v živo je 452 567 žetonov v 48 sekundah postalo 17 005, za okoli $0.41.
- **Kar zahteva nosi takoj za njim, je dno:** orodja, navodila in povzetek. V naših prepisih je bilo 67–139k žetonov.
- **Stiskanje ima svojo ceno:** klic povzetka, novo dno, zapisano v predpomnilnik, čakanje (83 sekund v mediani naših prepisov) in podrobnosti, ki se izgubijo, zato bo Claude morda znova bral datoteke.
- **Claude Code stisne sam** blizu meje okna (v naših prepisih pri 93–97%) in po približno uri mirovanja, tik preden predpomnilnik poteče.

## Prvi koraki

Na plošči pritisnite `t`, nato `Kontekst`. Ničesar ni treba nastaviti: privzeto plošča stiska sama pri 50%, z lastnimi nastavitvami te seje.

1. Prva vrstica strani, `Kontekst`, kaže delež in žetone. Pritisnite jo, da stisnete zdaj: plošča vas prosi za potrditev (`► stisni zdaj`).
2. Pri pragu plošča ob koncu kroga zažene `/compact`; dnevnik to zabeleži.
3. Če se želite odločati sami, izklopite `Samodejno`: namesto tega pride namig (toast, padajoče zvonjenje, utripajoči `▾` v glavi), vi pa odprete stran in se odločite.

`▾` pred deležem konteksta v glavi odpre isto potrditev z drevesa.

## Kako deluje

### Prag in dno

Ob koncu vsakega glavnega kroga plošča prebere kontekst, ki ga je Claude Code izmeril za ta krog, in ga primerja s točko:

- **Točka** je večja od dveh: delež okna, ki ga določa prag (privzeto 50%), in zadnje dno plus 200k žetonov.
- **Nikoli nad 90%:** tam ima prednost lastno stiskanje Claude Code, zato ga plošča prepusti njemu.

Trije primeri z dnom 78k žetonov:

| Okno | Prag | Točka |
|---|---|---|
| 1M | 50% | 500k žetonov (prag) |
| 1M | 20% | 278k žetonov (dno + 200k) |
| 200k | katerikoli | nobena: dno + 200k leži nad 90%, zato zadošča lastno stiskanje Claude Code |

**Dno** je prva izmerjena zahteva po stiskanju. Dokler stiskanje ni zaznano, je to prva meritev seje, največ 100k žetonov (nadaljevana ali znova naložena seja najprej izmeri ves pogovor). Med stiskanjem in naslednjo zahtevo ga še ni: stran kaže `izmeri se ob naslednji zahtevi`.

### Kdaj čaka

Plošča odloča le ob koncu kroga, in le ko drži vse to:

- kontekst je izmerjen, ne ocena `~`, ki jo Claude Code da pred odgovorom;
- ne dela noben podagent ali zagon workflowa: njegov rezultat bi prišel v pogovor, ki je že povzet;
- nobeno stiskanje ne čaka ali teče;
- zadnje stiskanje je bilo vsaj pred 10 minutami.

Vklop `Samodejno` torej sam ne zažene ničesar: odloči konec naslednjega odgovora. Ko je kontekst čez točko, vrstica `Naslednje` na strani pove, kaj pride: `ob koncu kroga: stiskanje`, `ob koncu kroga: namig` ali `doseženo`, ko je namig že prišel.

### Namig

Z izklopljenim `Samodejno` plošča enkrat na cikel, torej do naslednjega stiskanja, pove, da se stiskanje izplača:

- **toast:** `Kontekst 52 %: stiskanje zdaj prihrani ~$0.08 na zahtevo · ▾ v glavi`;
- **padajoče zvonjenje** (`Stiskanje` na strani zvokov);
- **`▾` v glavi** pred deležem konteksta utripa do stiskanja;
- **stran konteksta** pokaže delež vrstice `Kontekst` rumeno z `▲`, pod njo pa `▲ stiskanje se izplača: ~$0.08 manj na zahtevo`; vrstica `Kontekst` na strani optimizacij in `t` v vrstici tipk prav tako pokažeta `▲`.

Prihranek so žetoni nad dnom po modelovi ceni branja iz predpomnilnika. To je ocena, pred tem, kar stiskanje izgubi.

### Samodejno

Z vklopljenim `Samodejno` (privzeto) plošča pri točki ob koncu kroga sama zažene `/compact`, kot da bi ga vtipkali. Ne pride ne toast ne zvok; dnevnik to zabeleži (`stisnjen (samodejno · 45 %)`). Če se ukaz ne zažene, toast pove, zakaj.

## Nastavitve

Na strani konteksta, pod njegovim stanjem:

| Nastavitev | Privzeto | |
|---|---|---|
| `Prag` | 50% | Delež okna, od katerega se stiskanje izplača: od 20% do 90% v korakih po 5, ali izklop. |
| `Samodejno` | vklop | Pri točki plošča ob koncu kroga sama zažene `/compact`, namesto namiga. Stane en klic povzetka. |
| `Zvok` | vklop | Zvonjenje namiga, enkrat na cikel. Vklaplja ga tudi stran zvokov (`Stiskanje`). |
| `Toast` | vklop | Toast namiga, enkrat na cikel. |

Z izklopljenim pragom ostale tri čakajo: so zatemnjene in obdržijo svoje vrednosti. Z vklopljenim `Samodejno` čakata zvok in toast. V `/config` so to nastavitve `compactAt`, `compactAuto`, `soundCompact` in `compactToast`.

### Globalno ali ta seja

Vrstica nad njimi, `Nastavitve  ○ Globalno  ● Ta seja`, izbere, katere nastavitve veljajo za to sejo:

- **Globalno:** zgornje nastavitve, enake v vsaki seji, kot jih hrani `/config`. Sprememba tukaj gre v `/config`.
- **Ta seja:** lastne nastavitve seje, ločene od `/config`. Velja privzeto (od 0.2.1), zato sprememba tukaj ostane v tej seji.
- **Seja začne z obojimi enakimi**, prevzetimi iz globalnih nastavitev, kakršne so takrat, pri čemer veljajo njene lastne, in jih obdrži v svojem zapisu: `/resume` nadaljuje z njimi. Sprememba v drugi seji doseže nove seje le, če je šla v globalne nastavitve.

## Kaj pridobite in kdaj

Ponovitev naših lastnih lokalnih prepisov je pravilo ovrednotila, preden je bilo zgrajeno (metoda in tabele so v [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.sl.md#stiskanje-pri-pragu)):

- **Pri 50%** je prihranila 15.2% stroška glavnih pogovorov v repozitoriju, ki smo ga merili, z 18 dodanimi stiskanji in 24 minutami čakanja v 60 dneh; v vseh projektih na istem računalniku 17.5%.
- **Pri 40%** je prihranila okoli pet odstotnih točk več, a s približno pol več stiskanji in čakanja (28 stiskanj namesto 18). Pod 40% prihranek skoraj ne raste.
- **Eno stiskanje se v dolgem pogovoru hitro povrne.** V našem preizkusu v živo je zahteva pri 452k žetonih za branje stala okoli $0.09, zahteva pri novem dnu 78k pa okoli $0.016. Stiskanje, okoli $0.41, se je povrnilo po približno šestih zahtevah.

Najbolj se izplača v dolgih pogovorih na oknu 1M, ki se po stiskanju nadaljujejo. Malo ali nič se ne izplača v kratkem pogovoru, v seji tik pred koncem ali na oknu 200k, kjer ga varovalo drži izklopljenega. In lahko stane več, kot prihrani, kjer delo potrebuje podrobnosti, o katerih je bil pravkar govor: dolgo razhroščevanje, napol narejena sprememba v mnogih datotekah.

Številke ponovitve so zgornja meja za denar: ne vidi datotek, prebranih znova po stiskanju, izgubljenih podrobnosti ali kakovosti odgovorov. Kjer so ti bolj pomembni, izklopite `Samodejno`: plošča potem le da namig.

## Stran plošče

Pritisnite `t`, nato `Kontekst`. Stran, od vrha:

| Vrstica | Kaj kaže |
|---|---|
| `Kontekst` | Delež in žetone glede na okno (`~`, dokler je ocena), `▲` in rumen delež od 75% ali z namigom. Pritisnite jo, da stisnete, po potrditvi. Medtem ko stiskanje čaka ali teče: `‖ v vrsti`, nato `stiskanje`. |
| `▲ stiskanje se izplača` | Z namigom: koliko stiskanje zdaj prihrani na zahtevo. |
| `Dno` | Kar je zahteva nosila takoj po zadnjem stiskanju, ali `izmeri se ob naslednji zahtevi`. |
| `Naslednje` | Kje leži točka (`od ~500.0k`); ko je kontekst čez njo, kaj pride ob koncu kroga; `lastno stiskanje Claude Code, blizu meje`, kjer točka leži nad 90%. |
| `Zadnje stiskanje` | Pred koliko časa, ne glede na to, kdo ga je zagnal. |
| `Nastavitve` | Katere nastavitve veljajo: `Globalno` ali `Ta seja`. |
| `Prag`, `Samodejno`, `Zvok`, `Toast` | Veljavne nastavitve, vsaka z vrstico o sebi. |

`h` odpre pomoč strani, ki razloži vsako vrstico; `t` se vrne na stran optimizacij.

## Tveganja

- **Stiskanje odstrani podrobnosti.** Model bo morda znova bral datoteke, znova spraševal in se včasih zmotil. Plošča privzeto stiska sama, njena pomoč pa pove, koliko to stane; kjer delo potrebuje podrobnosti, izklopite `Samodejno` in namesto tega dobite namig.
- **Čakanje.** Stiskanje traja okoli 80 sekund. Začne se ob koncu kroga, sporočilo, ki ga medtem vtipkate, pa čaka v vrsti.
- **Namig bi lahko nadlegoval**, če bi prihajal pogosto. Varovalo nad dnom in 10-minutni presledek ga razredčita, pride pa enkrat na cikel.
- **Claude Code lahko spremeni svoje lastno stiskanje.** Strop 90% in meritev dna nista odvisna od tega, kako stiska.

## Česa ne naredi

- **Več stalnih ravni.** Nadomešča jih varovalo nad zadnjim dnom, na vsakem oknu.
- **Stiskanja podagentov.** Le glavnega pogovora.
- **Stiskanja med krogom.** Le ob koncu kroga.
- **Spreminjanja nastavitev ali okoljskih spremenljivk Claude Code.** Svoje lastne nastavitve ima kot nastavitve moda, v `/config`.
- **Stiskanja med mirovanjem.** To naredi Claude Code sam, po približno uri.

## Stroški in podatki

- **Stran ne stane nič.** Bere porabo, ki jo Claude Code poroča za sejo; noben klic modela, noben omrežni klic.
- **Stiskanje stane en klic povzetka**, zagnan v vaši seji, kot da bi ga vtipkali: okoli $0.41 pri 452k žetonih na Claude Opus 5.5 v našem preizkusu v živo (po cenah API).
- **Kaj hrani:** globalne nastavitve v uporabniških nastavitvah Claude Code (`/config`) in dva nabora nastavitev te seje v zapisu seje v lastni shrambi moda. Nobenega besedila pogovora.
