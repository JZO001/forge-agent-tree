# Poznámky k vydání

## 0.1.1 (2026-11-23)

Opravy podle živé zkoušky prvního vydání a nový jazyk.

- **Změny motivu se promítnou do HUD hned.** Vzhled (motiv, omezený pohyb) se čte každou sekundu, takže `/theme` přebarví Forge HUD do sekundy místo až do 10.
- **Řádek nad promptem** (při zavřeném panelu) je přepsán podle řádku token-weather: slovo o počasí, podíl kontextu, sparkline a změna za poslední kolo, s pruhem kontextu místo pruhů token-weather. Když je na obrazovce vlastní řádek token-weather, ten náš ustoupí; část s agenty se ukazuje, jen když něco pracuje nebo čeká.
- **Listování klávesnicí drží zaměřovací rámeček na tlačítkách listování.** Opakovaný stisk `▼` listuje dál, `+ n další` dopadne na `▼` a rámeček už neskáče na `✎` řádku ani na řádek kláves.
- **Nová volba, Odstup oznámení** (stránka oznámení a `/config`): doba mezi dvěma oznámeními jednoho druhu, `0`, `5`, `10` (výchozí), `20`, `30` nebo `60` s. Dříve byla pevných 30 s, což druhé „Konec kola“ drželo příliš dlouho. Podržení na straně hostitele se řídí odstupem.
- **Konec hlavního kola oznamuje a zní jen u kola, které jste spustili vy.** Esc, probuzení úlohou na pozadí či naplánovaným promptem ukončí kolo potichu.
- **Práce, která běží přes `/clear` nebo `/resume`, se už neztratí.** Běžící běhy workflow (celé, s dokončenými agenty) a běžící agenti se přesunou do nového stromu.
- **Agent čekající na vaše povolení se nyní ukazuje jako čekající.** Seznam enginu hlásí takového agenta jako běžícího po celou dobu dialogu, takže řádek držel spinner. Nyní řádek asi sekundu po otevření dialogu ukáže žluté blikající `‖`, se záznamem v logu, sonarem a oznámením „Agent čeká“, a po vaší odpovědi se vrátí k práci. V režimu auto rozhodnutí klasifikátoru žádné čekání neukazují.
- **Chorvatština** (`hr`) se přidává k jazykům: celkem 24.
- Poznámky k vydání (tento soubor) a řádek s verzí v nápovědě.

## 0.1.0 (2026-11-20)

První vydání.

- Boční panel **Agent Tree // Forge**: agenti relace jako živý strom, s hlavičkou (model, effort, kontext, limity, advisor, tým), logem a řádkem kláves.
- Panely s výběrem pro hlavní model, effort a advisora, pro nové subagenty a pro běžícího subagenta; zprávy subagentovi.
- Běhy workflow jako jeden řádek každý, složené či otevřené; celý strom po stránkách.
- Vzhled Forge HUD s pohybem a sci-fi zvuky.
- Oznámení (vlastní kanál uživatele, oznámení Windows tam, kde ho Claude Code nemá), každá událost s vlastním přepínačem.
- 23 jazyků, světlý a tmavý motiv, přepínač omezeného pohybu.
- Volitelná denní kontrola novější verze, vypnutelná volbou Automatická aktualizace.
