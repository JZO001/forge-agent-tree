# Note de versiune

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
