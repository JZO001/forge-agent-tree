# Poznámky k vydaniam

## 0.2.1 (2026-12-01)

Predvolené nastavenia stránky kontextu, dve zmeny Tokenovej diéty a veľké tematické súbory bázy znalostí.

- **Optimalizátor delí veľké tematické súbory:** `► plán` teraz vezme aj každý tematický súbor nad jeho limitom veľkosti a rozdelí ho po sekciách, slovo za slovom, do súborov rovnakej úrovne; mapa jadra uvedie každý nový súbor v riadku jeho rodiča. Súbor, ktorý sa nedá rozdeliť, súbor, ktorý by rozdelenie nechalo nad limitom, a rozdelenie, ktoré vynecháte, sa ponechajú celé a znova sa nenavrhnú, kým nenarastú o desatinu. `plan` s cestou k súboru ho naplánuje znova (pozri [KNOWLEDGE_BASE.md](KNOWLEDGE_BASE.sk.md)).
- **Kontrola sa ustáli po jednom uprataní:** nadpisy a hlavičkový riadok rozdeleného súboru sa už nepočítajú ako opakovania a nález, ktorý upratanie zámerne ponechá, sa zaznamená a verdikt ho vynecháva, kým sa jeho text nezmení.
- **Stránka bázy znalostí hovorí, čo robí:** riadky optimalizátora menujú delenie tematických súborov a to, že celý priechod len preformuluje; `► plán` pulzuje pri tematickom súbore nad jeho limitom; rozpor stojí pod poslednou kontrolou ako váš na rozhodnutie, a kde je jednou jeho stranou riadok učenia v zásadách, stránka menuje riadok `Učenie`, ktorý ho rozhodne. Kým beží kolo Clauda, na stránke nič nepulzuje.
- **Jadro bez pravidla učenia už stránku nezamyká:** sprevádzaný začiatok skončí, len čo existuje jadro so zásadami. Modrý riadok hovorí, že Claude sa potom učí len na požiadanie. Po `write`, ktorý nič nezapísal, sa `► zapísať` vráti len raz.

- **Zhustenie predvolene samo:** pri prahu mod teraz spustí `/compact` sám na konci kola (prepínač `Samo` na stránke kontextu je zapnutý). Ak ho vypnete, príde namiesto toho tip. Zhustenie stojí jedno volanie zhrnutia a podrobnosti sa stratia.
- **Predvolene platia nastavenia tejto relácie:** nová relácia začne so zvolenou možnosťou `Táto relácia` na stránke kontextu, takže zmena urobená tam zostane v tej relácii. Ak chcete zmeniť nastavenia aj pre nové relácie, najprv zvoľte `Globálne`, alebo ich nastavte v `/config`.
- **Pomocník stránky kontextu** to hovorí.
- **Tokenová diéta sa drží priečinka projektu:** keď sa zmenilo nastavenie, kým Claude pracoval v podpriečinku projektu, mod považoval tento podpriečinok za projekt. Stránka `Tokenová diéta` potom nemerala žiadne relácie a neukazovala nič ako vynechané, pričom vynechané nástroje sa vrátili do relácie, kým sa znova nespustila. Mod sa teraz drží priečinka, v ktorom sa relácia spustila.
- **Tokenová diéta, všetko naraz:** na stránke `Tokenová diéta` `► vynechať všetky` vedľa názvu skupiny vynechá všetky návrhy tejto skupiny a `↺ vrátiť všetky` vedľa `Vynechané` ich všetky vráti.
- **Videá:** štyri krátke videá s anglickým komentárom ukazujú strom agentov, bázu znalostí, stránku kontextu a Tokenovú diétu. README a tri príručky na ne odkazujú.

## 0.2.0 (2026-11-30)

Skilly bázy znalostí, stránka optimalizácií, Tokenová diéta a zhustenie z panela.

- **Skilly bázy znalostí:** `/forge-kb-init`, `/forge-kb-check`, `/forge-kb-learn` a `/forge-kb-optimize` zriaďujú, kontrolujú, rozširujú a delia súbory inštrukcií, ktoré Claude Code načíta do každej relácie (pozri [KNOWLEDGE_BASE.md](KNOWLEDGE_BASE.sk.md)).
- **Stránka optimalizácií** (`t`): riadok pre každú techniku, bázu znalostí, kontext a Tokenovú diétu, každý otvára svoju stránku.
- **Stránka bázy znalostí:** čo načíta každá relácia, verdikt poslednej kontroly, tlačidlo pre každý skill, sprevádzaný začiatok pre novú bázu znalostí, vlastné limity veľkosti každého projektu a nastavenia na samočinnú kontrolu alebo učenie (predvolene vypnuté, lebo stoja tokeny).
- **Tokenová diéta:** meria, čo každá požiadavka nesie, hoci to projekt nikdy nepoužije, a nepoužívané nástroje a servery MCP vynechá stlačením (`► vynechať`, `↺ vrátiť`). Agent, ktorý stále naráža na tú istú chybu, dostane žltý `↻` a počet (pozri [TOKEN_DIET.md](TOKEN_DIET.sk.md)).
- **Dôkazy pre pravidlá:** učenie napíše pre každé pridané pravidlo malý detektor a kontrola hlási pravidlá, ktorým posledné relácie odporujú.
- **Zhustenie z panela:** `▾` pred podielom kontextu otvorí potvrdenie, `► zhustiť teraz`.
- **Zhustenie pri prahu:** stránka kontextu ukazuje, kedy sa zhustenie oplatí. Predvolene panel len naznačí (`▾` pulzuje, raz zaznie zvuk a objaví sa oznámenie); so zapnutým prepínačom mod zhustí sám na konci kola. Nastavenia môžu byť globálne alebo vlastné tejto relácii.
- **Každá stránka má vlastného pomocníka** a každý pomocník a stránka vyššie než panel sa listujú klávesmi `j` a `k`.
- **Farby stránok:** čo sa dá stlačiť, je azúrové so svojím znakom; výsledok má farbu toho, čo znamená.
- **Bežiace svetlo pruhov** je veľmi svetlý odtieň vlastnej farby pruhu, lepšie viditeľný.
- **Zhustenie sa zaznamená bez zavesenia sa na `session.compact`,** takže hák iného pluginu na túto udalosť už pri každom zhustení neprinesie oznámenie.
- **Sprievodcovia** sa presunuli do `docs/` a sú preložení do všetkých 24 jazykov panela, aj README, s riadkom jazykov na jeho vrchu; pomocník stránky odkazuje na sprievodcu v jazyku panela.

## 0.1.1 (2026-11-23)

Opravy zo živého testu prvého vydania a nový jazyk.

- **Zmeny témy sa dostanú do HUD hneď.** Vzhľad (téma, znížený pohyb) sa číta každú sekundu, takže `/theme` prefarbí Forge HUD do sekundy namiesto až 10.
- **Riadok nad promptom** (so zatvoreným panelom) sa prepisuje podľa riadku token-weather: slovo počasia, podiel kontextu, sparkline a zmena posledného kola, s pruhom kontextu namiesto pruhov token-weather. Keď je na obrazovke vlastný riadok token-weather, ten náš ustúpi; časť agentov sa zobrazuje, len kým niečo pracuje alebo čaká.
- **Listovanie klávesnicou drží prstenec fokusu na tlačidlách listovania.** Opakované stlačenie `▼` listuje ďalej, `+ n ďalšie` pristane na `▼` a prstenec už neskáče na `✎` riadku ani na riadok klávesov.
- **Nové nastavenie, Odstup oznámení** (stránka oznámení a `/config`): čas medzi dvoma oznámeniami jedného druhu, `0`, `5`, `10` (predvolené), `20`, `30` alebo `60` s. Bolo to pevných 30 s, čo zadržalo druhé „Turn complete“ príliš dlho. Podržanie hostiteľa sleduje odstup.
- **Koniec hlavného kola oznamuje a zvučí len pre kolo, ktoré ste spustili vy.** Stlačenie Esc alebo prebudenie úlohou na pozadí či naplánovaným promptom ukončí kolo ticho.
- **Práca, ktorá beží cez `/clear` alebo `/resume`, sa už nestráca.** Bežiace behy workflow (celé, s ich dokončenými agentmi) a bežiaci agenti sa presunú do nového stromu.
- **Agent čakajúci na vaše povolenie sa teraz zobrazuje ako čakajúci.** Zoznam enginu hlási takého agenta ako bežiaceho počas celého dialógu, takže riadok si ponechal spinner. Teraz riadok asi sekundu po otvorení dialógu ukáže žltý, blikajúci `‖`, so záznamom v logu, sonarom a oznámením „Agent waiting“, a keď odpoviete, vráti sa k práci. V automatickom režime rozhodnutia klasifikátora nezobrazujú žiadne čakanie.
- **Chorvátčina** (`hr`) sa pridáva k jazykom: spolu 24.
- Poznámky k vydaniam (tento súbor) a riadok verzie v pomocníkovi.

## 0.1.0 (2026-11-20)

Prvé vydanie.

- Bočný panel **Agent Tree // Forge**: agenti relácie ako živý strom, s hlavičkou (model, effort, kontext, limity, advisor, tím), logom a riadkom klávesov.
- Panely výberu pre hlavný model, effort a advisora, pre nových subagentov a pre bežiaceho subagenta; správy subagentom.
- Behy workflow ako jeden riadok každý, zložené alebo otvorené; celý strom po stranách.
- Vzhľad Forge HUD s jeho pohybom a sci-fi zvuky.
- Oznámenia (vlastný kanál človeka, oznámenie Windows tam, kde ho Claude Code nemá), každá udalosť s vlastným prepínačom.
- 23 jazykov, svetlá a tmavá téma, prepínač zníženého pohybu.
- Voliteľná denná kontrola novšej verzie, vypnutá nastavením Automatická aktualizácia.
