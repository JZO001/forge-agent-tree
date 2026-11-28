# Poznámky k vydaniam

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
