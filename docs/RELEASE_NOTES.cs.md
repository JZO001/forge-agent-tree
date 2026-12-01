# Poznámky k vydání

## 0.2.1 (2026-11-30)

Výchozí nastavení stránky kontextu, dvě změny Tokenové diety a velké soubory témat znalostní báze.

- **Optimalizátor dělí velké soubory témat:** `► plán` teď bere také každý soubor tématu nad jeho limitem velikosti a dělí ho po sekcích, slovo od slova, do souborů stejné úrovně; mapa jádra jmenuje každý nový soubor v řádku jeho rodiče. Soubor, který se rozdělit nedá, soubor, který by dělení nechalo nad limitem, a dělení, které vynecháte, zůstanou celé a znovu se nenavrhnou, dokud nevyrostou o desetinu. `plan` s cestou k souboru ho naplánuje znovu (viz [KNOWLEDGE_BASE.md](KNOWLEDGE_BASE.cs.md)).
- **Kontrola se ustálí po jednom úklidu:** nadpisy a hlavičkový řádek rozděleného souboru se už nepočítají jako opakování a nález, který úklid záměrně ponechá, se zaznamená a vynechá z verdiktu, dokud se jeho text nezmění.
- **Stránka znalostní báze říká, co dělá:** řádky optimalizátoru jmenují dělení souborů témat a to, že celý průchod jen přeformulovává; `► plán` pulzuje u souboru tématu nad jeho limitem; rozpor stojí pod poslední kontrolou jako rozhodnutí na vás, a kde je to řádek učení v zásadách, stránka jmenuje řádek `Učení`, který ho vyřeší. Zatímco běží kolo Claude, na stránce nic nepulzuje.
- **Jádro bez pravidla učení už stránku nezamyká:** vedený start skončí, jakmile existuje jádro se zásadami. Modrý řádek říká, že se Claude pak učí jen na požádání. Po `write`, který nic nezapsal, se `► zapsat` vrátí jen jednou.

- **Zhuštění ve výchozím stavu samo:** u prahu mod teď sám spustí `/compact` na konci kola (přepínač `Samo` na stránce kontextu je zapnutý). Vypněte ho a místo toho dostanete tip. Zhuštění stojí volání shrnutí a podrobnosti se ztratí.
- **Ve výchozím stavu platí nastavení této relace:** nová relace začíná s volbou `Tato relace` na stránce kontextu, takže změna provedená tam zůstane v té relaci. Chcete-li nastavení změnit i pro nové relace, vyberte nejdřív `Globální`, nebo je nastavte v `/config`.
- **Nápověda stránky kontextu** to říká.
- **Tokenová dieta se drží složky projektu:** když se změnila volba, zatímco Claude pracoval v podsložce projektu, mod považoval tu podsložku za projekt. Stránka `Tokenová dieta` pak nezměřila žádné relace a neukazovala nic vynechaného a vynechané nástroje se vrátily do relace až do jejího dalšího spuštění. Mod se teď drží složky, ve které relace začala.
- **Tokenová dieta, vše najednou:** na stránce `Tokenová dieta` vynechá `► vynechat vše` vedle názvu skupiny všechny návrhy této skupiny a `↺ vrátit vše` vedle `Vynecháno` je všechny vrátí zpět.
- **Videa:** čtyři krátká videa s anglickým komentářem ukazují strom agentů, znalostní bázi, stránku kontextu a Tokenovou dietu. README a tři průvodci na ně odkazují.

## 0.2.0 (2026-11-30)

Skilly znalostní báze, stránka optimalizací, Tokenová dieta a zhuštění z panelu.

- **Skilly znalostní báze:** `/forge-kb-init`, `/forge-kb-check`, `/forge-kb-learn` a `/forge-kb-optimize` zakládají, kontrolují, rozvíjejí a dělí instrukční soubory, které Claude Code načítá do každé relace (viz [KNOWLEDGE_BASE.md](KNOWLEDGE_BASE.cs.md)).
- **Stránka optimalizací** (`t`): řádek pro každou techniku, znalostní bázi, kontext a Tokenovou dietu, každý otevírá svou stránku.
- **Stránka znalostní báze:** co načítá každá relace, verdikt poslední kontroly, tlačítko pro každý skill, vedený start pro novou znalostní bázi, vlastní limity velikosti každého projektu a volby pro kontrolu či učení bez vyzvání (ve výchozím stavu vypnuté, protože stojí tokeny).
- **Tokenová dieta:** měří, co s sebou nese každý požadavek, aniž to projekt používá, a jedním stiskem vynechá nepoužívané nástroje a servery MCP (`► vynechat`, `↺ vrátit`). Agent, který stále naráží na stejnou chybu, dostane žlutý `↻` s počtem (viz [TOKEN_DIET.md](TOKEN_DIET.cs.md)).
- **Důkazy pro pravidla:** učení napíše ke každému přidanému pravidlu malý detektor a kontrola hlásí pravidla, která nedávné relace popírají.
- **Zhuštění z panelu:** `▾` před podílem kontextu otevře potvrzení, `► zhustit teď`.
- **Zhuštění při prahu:** stránka kontextu ukazuje, kdy se zhuštění vyplatí. Ve výchozím stavu panel dá nápovědu (`▾` pulzuje, jednou zazní zvuk a objeví se toast); se zapnutým přepínačem mod zhušťuje sám na konci kola. Nastavení mohou být globální nebo vlastní pro danou relaci.
- **Každá stránka má vlastní nápovědu** a každá nápověda a stránka vyšší než panel listuje klávesami `j` a `k`.
- **Barvy stránek:** co lze stisknout, je azurové se svým znakem; výsledek má barvu podle toho, co znamená.
- **Běžící světlo pruhů** je velmi světlý odstín vlastní barvy pruhu, lépe viditelný.
- **Zhuštění se pozná bez háčku na `session.compact`,** takže háček jiného pluginu na této události už nepřináší oznámení při každém zhuštění.
- **Průvodci** se přesunuli do `docs/` a jsou přeloženi do všech 24 jazyků panelu, také README, s řádkem jazyků nahoře; nápověda stránky odkazuje na svého průvodce v jazyce panelu.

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
