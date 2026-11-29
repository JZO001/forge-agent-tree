# Note de versiune

## 0.2.0 (2026-11-29)

Skill-urile bazei de cunoștințe, pagina de optimizări, Dieta de tokeni și compactarea din panou.

- **Skill-urile bazei de cunoștințe:** `/forge-kb-init`, `/forge-kb-check`, `/forge-kb-learn` și `/forge-kb-optimize` configurează, verifică, dezvoltă și împart fișierele de instrucțiuni pe care Claude Code le încarcă în fiecare sesiune (vezi [KNOWLEDGE_BASE.md](KNOWLEDGE_BASE.ro.md)).
- **Pagina de optimizări** (`t`): câte un rând pentru fiecare tehnică, baza de cunoștințe, contextul și Dieta de tokeni, fiecare deschizând pagina ei.
- **Pagina bazei de cunoștințe:** ce încarcă fiecare sesiune, verdictul ultimei verificări, un buton pentru fiecare skill, un început ghidat pentru o bază de cunoștințe nouă, limitele de dimensiune proprii fiecărui proiect și opțiuni pentru a verifica sau a învăța de la sine (oprite implicit, fiindcă costă tokeni).
- **Dieta de tokeni:** măsoară ce poartă fiecare cerere fără ca proiectul să folosească vreodată, și omite instrumentele și serverele MCP nefolosite la o apăsare (`► omite`, `↺ readu`). Un agent care dă mereu peste aceeași eroare primește un `↻` galben și numărul (vezi [TOKEN_DIET.md](TOKEN_DIET.ro.md)).
- **Dovezi pentru reguli:** învățarea scrie un mic detector pentru fiecare regulă pe care o adaugă, iar verificarea raportează regulile pe care sesiunile recente le contrazic.
- **Compactarea din panou:** `▾` dinaintea cotei de context deschide o confirmare, `► compactează acum`.
- **Compactarea la un prag:** pagina contextului arată când se merită compactarea. Implicit panoul dă un indiciu (`▾` pulsează, un sunet și o notificare, o singură dată); cu un comutator pornit, mod-ul compactează singur la sfârșitul unei ture. Setările pot fi globale sau proprii acestei sesiuni.
- **Fiecare pagină are un ajutor propriu,** iar fiecare ajutor și pagină mai înalte decât panoul se răsfoiesc cu `j` și `k`.
- **Culorile paginilor:** ce poate fi apăsat este cyan, cu semnul lui; un rezultat ia culoarea a ceea ce înseamnă.
- **Lumina curgătoare a barelor** este o nuanță foarte deschisă a culorii proprii a barei, mai ușor de văzut.
- **O compactare se vede fără a agăța `session.compact`,** așa că hook-ul altui plugin pe acel eveniment nu mai aduce o notificare la fiecare compactare.
- **Ghidurile** s-au mutat în `docs/` și sunt traduse în toate cele 24 de limbi ale panoului, la fel și README, cu un rând de limbi în capul lui; ajutorul unei pagini leagă ghidul în limba panoului.

## 0.1.1 (2026-11-23)

Corecturi dintr-un test live al primei versiuni, plus o limbă nouă.

- **Schimbările de temă ajung imediat la HUD.** Aspectul (tema, mișcarea redusă) este citit în fiecare secundă, așa că `/theme` recolorează Forge HUD în cel mult o secundă, în loc de până la 10.
- **Rândul de deasupra promptului** (cu panoul închis) este rescris după rândul token-weather: cuvântul vremii, cota contextului, sparkline-ul și schimbarea ultimei ture, cu bara de context în locul dungilor token-weather. Când rândul propriu al token-weather este pe ecran, al nostru se dă la o parte; partea agenților se arată doar cât ceva lucrează sau așteaptă.
- **Răsfoirea cu tastatura păstrează inelul de focus pe butoanele de răsfoire.** Apăsarea repetată a `▼` merge mai departe, `+ încă n` ajunge pe `▼`, iar inelul nu mai sare pe `✎` al unui rând sau pe rândul tastelor.
- **O opțiune nouă, Interval notificări** (pagina notificărilor și `/config`): timpul dintre două notificări de același tip, `0`, `5`, `10` (implicit), `20`, `30` sau `60` s. Era fix 30 s, ceea ce ținea prea mult pe loc un al doilea „Tură încheiată”. Reținerea gazdei urmează intervalul.
- **Sfârșitul turei principale notifică și sună doar pentru o tură pornită de tine.** Apăsarea Esc, sau trezirea unei sarcini din fundal sau a unui prompt programat, încheie o tură în liniște.
- **Munca ce rulează peste `/clear` sau `/resume` nu se mai pierde.** Rulările de workflow în curs (întregi, cu agenții lor terminați) și agenții în curs trec în arborele nou.
- **Un agent care așteaptă permisiunea ta se arată acum ca în așteptare.** Lista motorului raportează un astfel de agent ca rulând pe tot parcursul dialogului, așa că rândul păstra spinnerul. Acum rândul arată `‖` galben, clipitor, la cam o secundă după deschiderea dialogului, cu intrarea din jurnal, sonarul și notificarea „Agent în așteptare”, și revine la lucru când răspunzi. În modul auto, deciziile clasificatorului nu arată nicio așteptare.
- **Croata** (`hr`) se alătură limbilor: 24 în total.
- Notele de versiune (acest fișier) și rândul de versiune din ajutor.

## 0.1.0 (2026-11-20)

Prima versiune.

- Panoul lateral **Agent Tree // Forge**: agenții sesiunii ca un arbore live, cu antetul (model, effort, context, limite, advisor, echipă), jurnalul și rândul tastelor.
- Panouri de alegere pentru modelul principal, effort și advisor, pentru subagenții noi și pentru un subagent în curs; mesaje către un subagent.
- Rulări de workflow ca un singur rând fiecare, pliate sau deschise; tot arborele câte o pagină.
- Aspectul Forge HUD cu mișcarea lui și sunete sci-fi.
- Notificări (canalul propriu al persoanei, o notificare Windows acolo unde Claude Code nu are canal), fiecare eveniment cu comutatorul lui.
- 23 de limbi, teme deschise și întunecate, un comutator de mișcare redusă.
- O verificare zilnică opțională a unei versiuni mai noi, oprită cu opțiunea Actualizare automată.
