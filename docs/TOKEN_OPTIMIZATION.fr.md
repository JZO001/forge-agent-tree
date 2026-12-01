# Optimisation des tokens

Nous travaillons sur des moyens de dépenser moins de tokens dans Claude Code sans dégrader les réponses. Cette page consigne chaque technique ouvertement, pour que chacun puisse vérifier nos affirmations :
- ce que nous avons fait ;
- ce que nous avons mesuré ;
- ce que cela a coûté ;
- ce qui a mal tourné.

Les méthodes sont écrites pour n’importe quel projet. Les chiffres viennent des projets que nous avons mesurés, et sont présentés comme des exemples.

| Technique | État |
|---|---|
| [Optimisation de la base de connaissances](#optimisation-de-la-base-de-connaissances) | **Dans le mod depuis la 0.2.0.** Quatre skills et une page du panneau mettent en place la base de connaissances d’un projet, la contrôlent, la tiennent à jour et l’optimisent (voir [KNOWLEDGE_BASE.md](KNOWLEDGE_BASE.fr.md)). Un test de comportement sur de vraies tâches de codage a trouvé le découpage sûr pour la qualité, alors que son économie dépendait du projet ([Exemple 4](#exemple-4--tests-de-comportement-sur-de-vraies-tâches-de-codage-novembre-2026)), et une semaine de vrai travail après le découpage de ce dépôt a économisé 20% de son coût ([Exemple 5](#exemple-5--une-semaine-de-vrai-travail-après-le-découpage-novembre-2026)) ; l’optimiseur estime donc le bilan avant de découper ([Le bilan de l’optimiseur](#le-bilan-de-loptimiseur)). La méthode ci-dessous marche aussi à la main. Rien de ce qui coûte des tokens ne tourne sans que vous le lanciez, ou que vous activiez l’une de deux options désactivées par défaut. |
| [Régime de tokens](#régime-de-tokens) | **Dans le mod depuis la 0.2.0.** Une page du panneau mesure ce que chaque requête porte et que les sessions d’un projet n’utilisent jamais, propose d’écarter d’un appui les outils et serveurs MCP inutilisés, et signale un agent qui retombe sans cesse sur la même erreur (voir [TOKEN_DIET.md](TOKEN_DIET.fr.md)). Elle n’appelle aucun modèle et ne coûte aucun token. |
| [Compactage à partir d’un seuil](#compactage-à-partir-dun-seuil) | **Dans le mod depuis la 0.2.0.** À la fin d’un tour, là où le contexte a atteint un seuil (50% par défaut) et grandi de 200k tokens au-dessus du dernier plancher, le panneau compacte lui-même (activé par défaut depuis la 0.2.1), ou, avec cet interrupteur désactivé, dit que compacter paie (voir [CONTEXT.md](CONTEXT.fr.md)). Un rejeu de vraies transcriptions a chiffré l’économie à 15–18% du coût des conversations principales à 50%, avant ce que perd un compactage. |
| [Conseils de délégation : modèle et effort pour les sous-tâches](#conseils-de-délégation--modèle-et-effort-pour-les-sous-tâches) | **Recherche, terminée.** Trois étapes sont mesurées (novembre 2026). Le modèle suit le conseil quand il délègue, mais il délègue rarement, et sur des tâches d’un seul prompt déléguer n’a rien économisé. Sur des questions de recherche, le petit modèle à effort moyen est resté dans notre critère du grand modèle, à 3% du coût. Dans un test A/B sur des tâches réalistes, le modèle a délégué une fois en 60 sessions, et ni le conseil ni le routage par le mod n’ont baissé le coût ([Ce que le test A/B a montré](#ce-que-le-test-ab-a-montré)). Rien n’est construit. |

## Optimisation de la base de connaissances

### Le problème

Claude Code charge le fichier d’instructions d’un projet dans **chaque** session : `CLAUDE.md`, et `AGENTS.md` par son intermédiaire. Chaque sous-agent généraliste et chaque agent de workflow le charge de nouveau. Un tel fichier grossit avec le projet, jusqu’à ce que sa plus grande part ne concerne que quelques tâches. Dans le premier dépôt que nous avons mesuré, il avait atteint 91 KB, environ 30 000 tokens, chargés dans chaque session et chaque agent.

### L’approche

- **Un petit cœur** dont chaque tâche a besoin reste dans le fichier d’instructions.
- **Des fichiers thèmes** (`AI/*.md`) prennent le reste, un thème par fichier.
- **Une carte** dans le cœur indique, pour chaque fichier thème, les tâches avant lesquelles sa lecture est obligatoire.
- **« Always » (Toujours) :** quelques règles que chaque tâche doit respecter, et qui traversent les thèmes, reçoivent un résumé d’une ligne dans le cœur, avec un renvoi vers leur fichier.

La façon dont les skills du mod mettent cela en place et le gardent en forme est dans [KNOWLEDGE_BASE.md](KNOWLEDGE_BASE.fr.md). Ce chapitre couvre deux choses de plus :
- la méthode pour faire passer à cette organisation un fichier d’instructions existant devenu grand, sans rien perdre ;
- comment savoir si le déplacement a été rentable.

### La méthode

1. **Sauvegarder.** Chaque exécution copie d’abord les fichiers qu’elle va toucher. Les fichiers d’instructions sont souvent ignorés par git ou non commités, on ne peut donc pas compter sur git pour les restaurer.
2. **Dresser un inventaire avant.** Découpez la base de connaissances en éléments atomiques, chacun une règle, une décision, un fait, une leçon, une procédure ou une référence. Chaque élément a :
   - un énoncé d’une phrase ;
   - une force : must, should ou info ;
   - une citation exacte de la source, avec sa ligne ;
   - une date, qui l’a décidé, et la raison, quand le texte les donne.

   Un script vérifie que chaque citation existe mot pour mot dans la source et que chaque titre et chaque paragraphe est couvert.
3. **Phase 1 : déplacer à l’identique.** Les sections passent dans des fichiers thèmes sans changement. Seuls la carte du cœur, ses résumés d’une ligne (« Always ») et ses règles de travail sont du texte nouveau. Un script vérifie ensuite que chaque ligne non vide de l’ancien fichier existe encore, inchangée, dans les nouveaux fichiers.
4. **Comparer après.** Comme le déplacement est à l’identique, la ligne citée de chaque élément se retrouve mécaniquement. Sa condition de chargement vient de la carte :
   - **gardé dans le cœur :** toujours chargé ;
   - **rétrogradé :** chargé seulement sur son déclencheur ;
   - **inaccessible :** aucun déclencheur n’y mène ;
   - **perdu.**
5. **Phase 2 : condenser, avec soin.**
   - **Ce qui part :** les répétitions, le texte périmé, les références à une section par son seul titre, et le verbiage.
   - **Ce qui reste :**
     - une décision de conception, même quand le code l’applique, parce que le code ne montre pas que c’est une exigence ;
     - chaque règle, nombre, condition, raison et date.
   - **Le journal des changements :** chaque changement y entre, avec sa nature, l’ancien texte mot pour mot, le nouveau texte, et pourquoi.
   - **La vérification :** un script vérifie que chaque ligne des anciens fichiers est soit toujours là, soit justifiée dans le journal. Il rejoue ensuite le journal : chaque changement consigné, appliqué à l’ancien texte, doit donner exactement le nouveau.
6. **Passer l’examen de connaissances.** Les mêmes questions vont à l’ancienne et à la nouvelle base de connaissances, pour voir si le modèle trouve et applique encore les règles (détails plus bas).
   - Il vaut son coût après un découpage.
   - Après une condensation, ne le lancez que sur les fichiers qui ont rétréci d’au moins 10%.

#### L’examen de connaissances

- **Des questions tirées de l’ancien inventaire :** quelques-unes sur le cœur et sur chaque fichier thème. Notre premier examen avait 60 questions, 8 sur le cœur et 4 pour chaque fichier thème.
  - **Des questions de scénario** (44 sur 60) : une petite tâche réaliste dont la bonne réponse dépend d’une règle, sans la nommer. Par exemple : « vous ajoutez `started 3m ago` à une ligne d’agent : quelle couleur prennent `3m` et `ago` ? »
  - **Des questions de rappel** (16 sur 60).
  - Chaque question a une clé de réponse et une condition « faux si ».
- **Deux bacs à sable.** Ce sont deux clones locaux du dépôt, sans remote. L’un contient l’ancien fichier d’instructions, l’autre le nouveau cœur et les fichiers thèmes.
- **Des sessions sans interface, neuves.** Chaque question s’exécute dans une nouvelle session `claude -p` dans chaque bac à sable, deux fois :
  - seuls les outils Read, Grep et Glob sont disponibles ;
  - aucun serveur MCP, et aucune session enregistrée.

  Le journal de la session montre quels fichiers thèmes le modèle a lus.
- **Notation à l’aveugle.** Une session distincte, dans un dossier neutre, note les quatre réponses à chaque question d’après la clé. Elle les voit sous des étiquettes mélangées et ne sait jamais quelle base de connaissances a écrit laquelle.
- **Régression :** l’ancienne base de connaissances obtient au moins un demi-point de mieux en moyenne, en comptant réussi pour 1, partiel pour 0.5 et échec pour 0.

### Estimer l’économie

L’économie peut être estimée avant le découpage, à partir de l’historique propre du projet, sans appel de modèle. Claude Code garde une transcription locale de chaque session (`~/.claude/projects/<project>/`). Chaque requête de modèle y consigne ses tokens :
- écrits dans le cache de prompt ;
- lus depuis lui ;
- en entrée non mise en cache ;
- en sortie.

L’estimation rejoue ce travail passé comme si le cœur plus petit avait été en place.

- **La différence par chargement (Δ) :** de combien de tokens la partie toujours chargée est plus légère. La taille des fichiers donne une estimation gratuite ; deux courtes exécutions sans interface, une par organisation, la mesurent.
- **Quelles requêtes portent le fichier d’instructions :**
  - la session principale, les sous-agents généralistes et les agents de workflow le chargent ;
  - les agents de recherche intégrés (comme Explore et Plan) et les agents de guidage ne le chargent pas.
- **Écrit ou lu :**
  - Sur un démarrage à froid, le fichier est écrit dans le cache. Cela couvre une nouvelle session ou un nouvel agent, la première requête après un compactage, et un cache expiré. Avec la durée de vie d’une heure, une écriture coûte deux fois le prix d’entrée.
  - À chaque autre requête, il est lu, à une petite fraction du prix d’entrée.
  - L’usage de chaque requête montre lequel des deux.
- **L’advisor** lit la transcription transmise sans cache, si bien que chaque consultation paie le fichier au prix d’entrée du modèle de l’advisor.
- **Ce qui revient :**
  - Les fichiers thèmes qu’une tâche lit restent dans le reste de ce contexte.
  - Les lire peut demander des tours en plus, et chaque tour en plus relit tout le contexte.

**Sans historique** (un nouveau projet, ou un fichier d’instructions copié d’un autre projet), il n’y a rien à rejouer. Le contrôle affiche alors :
- le gain par événement : une requête en cache, un démarrage à froid, un nouvel agent, une consultation de l’advisor ;
- des sessions d’exemple génériques, présentées comme des exemples.

Il dit aussi qu’aucune donnée de projet n’existe encore, et qu’une vraie estimation vaut la peine d’être lancée après quelques jours de travail.

#### Exemple : le premier dépôt

C’est une projection, pas une mesure. Elle prend deux jours de travail sur le dépôt avant le découpage ($497 aux prix de l’API) et les recalcule avec les tailles de fichiers d’après.

| Fichiers thèmes lus par contexte | Économie nette | Reste positive tant que les lectures ajoutent moins de |
|---|---|---|
| aucun (la borne supérieure) | 6.0% | 12.8% de tours en plus |
| 2 | 5.0% | 10.7% de tours en plus |
| 4 | 4.0% | 8.6% de tours en plus |
| les 13 | −0.2% | jamais : elle perd même sans tours en plus |

- **La borne supérieure en tokens :**
  - 18% de tokens en moins écrits dans le cache ;
  - 6.5% de moins lus depuis lui ;
  - 6.8% de moins en entrée non mise en cache de l’advisor.
- **Les longues sessions principales gagnent peu.** Leur contexte atteint des centaines de milliers de tokens, si bien que 30 000 de moins est une petite part, et que les lectures du cache sont bon marché.
- **Les démarrages à froid gagnent le plus :** nouveaux agents, exécutions sans interface, cache expiré. Dans les courtes exécutions sans interface de l’examen, la nouvelle organisation a coûté 44% de moins par question.
- **Lire chaque fichier thème perd.** Le découpage ne rapporte que si les déclencheurs sont précis.
- **Le net dépend de deux choses pas encore mesurées sur du vrai travail :**
  - combien de fichiers thèmes un contexte lit ;
  - combien de tours cela ajoute.

  Une mesure ultérieure sur de vraies sessions avec la nouvelle organisation remplace ces hypothèses. Comme toute estimation ici, elle ne tourne que quand vous la demandez. Une semaine après le découpage, c’était chose faite : [Exemple 5](#exemple-5--une-semaine-de-vrai-travail-après-le-découpage-novembre-2026).

### Ce que nous avons appris (et ce qu’un outil doit faire)

1. **Déplacer à l’identique d’abord, condenser ensuite.** Un déplacement à l’identique peut être prouvé sans perte par un script : 502 lignes sur 502 dans notre premier découpage. Une reformulation ne peut pas l’être ainsi, elle vient donc en second, avec un journal des changements, une fois la première phase approuvée.
2. **Toujours sauvegarder.** Dans notre premier projet, les fichiers d’instructions étaient ignorés par git, qui ne les aurait donc pas restaurés.
3. **Donner aux évaluateurs de l’inventaire une seule grille.**
   - Nos six évaluateurs, chacun sur sa propre tranche, ont étiqueté « must » entre 12% et 85% d’un texte descriptif semblable, si bien que les comptes n’étaient pas comparables.
   - Tout réévaluer en une seule passe, avec une grille et des exemples partagés, l’a réglé : 703 must, 4 should, 254 info.
4. **« 0 inaccessible » ne prouve rien** quand la carte et les fichiers viennent de la même liste : chaque fichier est accessible par construction. Seuls les tests de comportement montrent si un déclencheur se déclenche pour une vraie tâche.
5. **Vérifier les lignes de résumé.** Les résumés d’une ligne du cœur sont du texte nouveau. Deux de nos sept premiers étaient inexacts par rapport à la source. Les règles qu’ils énonçaient mal :
   - les noms de modèles et les signes ne sont pas traduits ;
   - trois signes météo sont l’exception connue à la règle d’une cellule.
6. **Nommer un déclencheur par thème, pas seulement par fichiers.**
   - Notre examen a trouvé deux déclencheurs qui nommaient des fichiers mais pas le thème. Une question sur la journalisation des notifications n’a jamais ouvert le fichier des notifications, si bien que le modèle ne connaissait pas une règle qui interdit précisément ce hook.
   - Élargir les deux déclencheurs l’a réglé.
   - Pour une règle transversale coûteuse à enfreindre, un résumé « Always » d’une ligne dans le cœur a fonctionné même là où le fichier thème n’était pas ouvert.
7. **Une note unique peut cacher une lacune de connaissance.**
   - Sur une question, les deux versions ont échoué à la clé stricte. Mais l’ancienne citait la règle qui l’interdit et signalait le conflit, alors que la nouvelle ne connaissait pas du tout la règle.
   - Notez deux choses séparément : la réponse **connaît**-elle la règle, et la **respecte**-t-elle.
   - Quand la tâche est en conflit avec une règle, signaler le conflit et demander compte comme correct.
8. **L’examen trouve aussi la dérive entre la base de connaissances et le code.**
   - Dans notre examen, la nouvelle version a ouvert un test et rapporté ce qu’il fait vraiment : il teste 7 largeurs. Le fichier d’instructions disait « chaque largeur de 36 à 120 », et l’ancienne version l’a répété.
   - Cela ressemblait à une régression. C’était une règle fausse, et nous avons corrigé le texte.
   - Un outil doit rapporter de tels cas comme une catégorie à part : la base de connaissances et le code sont en désaccord.
9. **La notation est bruitée.** La même réponse a été notée « réussi » une fois et « partiel » une fois, selon les réponses notées à côté d’elle. Répétez chaque question, au moins deux fois par version, et ne comptez une régression que si elle est constante.
10. **Le lanceur doit respecter exactement le budget.**
    - Notre première relance a compté deux fois le coût des exécutions précédentes et s’est arrêtée après une exécution. Nous l’avons corrigé.
    - Lancer tous les premiers essais avant tout second essai fait qu’un arrêt de budget laisse chaque question répondue une fois dans les deux versions.
11. **Expérimenter dans un bac à sable.** Utilisez des clones locaux sans remote, aucun serveur MCP, et des outils en lecture seule, pour qu’aucune session de test ne puisse pousser, publier ou écrire où que ce soit.
12. **Les sous-agents ne peuvent pas remplacer des sessions neuves.**
    - Un sous-agent travaille dans le dossier du parent, reçoit les instructions comme le parent, et hérite de son cadrage.
    - Seule une session sans interface séparée montre comment une nouvelle session se comporte avec une base de connaissances donnée, et seule elle rapporte ses tokens et son coût exacts.
13. **Être honnête sur l’économie.**
    - Dans la conversation principale, le fichier d’instructions est lu dans le cache, ce qui coûte une fraction de centime par requête, si bien que l’économie y est faible.
    - Elle est plus grande là où beaucoup d’agents démarrent ou où le cache se refroidit, et chaque session gagne de la place de contexte.
    - Nous ne promettons pas de gain de qualité.
    - Avec un abonnement, nous ne pouvons pas dire de combien plus lentement les limites s’épuisent.
14. **Le grand gain est le découpage. La condensation est une correction.**
    - Dans les deux projets que nous avons mesurés, le découpage a réduit le texte toujours chargé de 86% et de 69%.
    - Une condensation soignée a gagné 0.6% et 2.2%.
    - Sa valeur est l’exactitude : le texte périmé, les contradictions et les références fausses disparaissent.
15. **Travaillez donc dans cet ordre :**
    1. contrôler ;
    2. découper, quand le cœur dépasse sa limite de taille et qu’une grande part n’appartient qu’à un seul thème ;
    3. puis ranger, à la main ou guidé.
16. **Une ligne de carte est payée dans chaque session.** Donnez-lui seulement le fichier et son déclencheur. Dans l’un de nos découpages, une description dans chaque ligne a coûté 6 KB pour sept lignes.
17. **Rejouer le journal des changements.** Un contrôle de lignes rate un changement qui court sur plusieurs lignes. Appliquer chaque changement consigné à l’ancien texte doit donner exactement le nouveau.
18. **Le découpage n’a pas nui à la qualité sur de vraies tâches de codage.** Sur 22 vraies tâches et 44 courtes questions dans deux projets, la version découpée a enfreint au plus 0.25 règle de plus par exécution, et n’a jamais raté une règle de façon constante. Deux de ses déclencheurs ne se sont pas déclenchés pour une tâche qu’ils auraient dû couvrir ; nous les avons resserrés, et une relance a lu les deux fichiers.
19. **Que le découpage économise de l’argent dépend de ce qu’une tâche relit.** L’économie est ce qui quitte le cœur ; le coût est ce qu’une tâche relit, plus un tour pour chaque fichier qu’elle lit. Là où 136 KB ont quitté le cœur, les vraies tâches ont coûté 20% de moins. Là où 35 KB ont quitté le cœur, et où deux petits fichiers en ont été lus à chaque exécution, elles ont coûté 15% de plus.
20. **Gardez dans le cœur ce dont la plupart des tâches ont besoin, et réunissez en un seul les petits fichiers lus ensemble.** Un petit fichier que chaque tâche lit n’économise rien : il finit dans le contexte de toute façon, et coûte un tour en plus.

### Exemple 1 : le premier découpage (ce dépôt, novembre 2026)

> Ce dépôt garde ses fichiers d’instructions, ses fichiers thèmes et le dossier de travail de l’optimisation en local (ignorés par git), si bien que les fichiers nommés ici ne sont pas sur GitHub. C’est inhabituel : la plupart des projets partagent leur base de connaissances dans le dépôt, et l’init du mod le fait par défaut.

Tous les chiffres viennent d’un seul dépôt, Claude Opus 5.5 aux réglages de l’utilisateur, et aux prix de l’API. Avec un abonnement, le même travail est compté à la place dans les limites d’usage.

| | Avant | Après |
|---|---|---|
| Fichier d’instructions toujours chargé | 91 340 bytes | 12 740 bytes (cœur) et 13 fichiers thèmes de 3–11 KB |
| Tokens de prompt d’une exécution sans interface minimale | 71 962 | 42 031 (**29 931 de moins par chargement**) |
| Note de l’examen, après les corrections des leçons ci-dessus | 0.96 | **1.00** |
| Coût de l’examen par question (moyenne) | $0.214 | **$0.12** (44% de moins), avec 5.5 tours au lieu de 3.1 |

- **Le chiffre des tokens de prompt est un plafond brut.** Il vient d’une exécution de chaque côté. L’économie nette par chargement est d’environ 29 900 tokens moins ce que la tâche lit dans les fichiers thèmes.
- **Claude Code écrit son cache de prompt avec la durée de vie d’une heure.** Sur Opus 5.5, cela coûte $8 par million de tokens, le double du prix d’entrée. Le coût d’une exécution l’a confirmé au centime près. Un démarrage à froid coûte donc environ $0.24 de moins avec le cœur plus petit.
- **Le modèle a lu le fichier thème auquel une question appartenait dans 74–76% des exécutions.** Là où il ne l’a pas fait, il a le plus souvent répondu correctement à partir du cœur ou du code.
- **Les 60 questions de l’examen sont de courtes tâches de question-réponse.** Une longue session de travail peut montrer un autre rapport.

**Ce qu’il a coûté de le découvrir :**
- **L’inventaire :** six agents en parallèle, environ 796 000 tokens au total, plus que notre estimation précédente pour toute une exécution.
- **Réévaluer la force en une passe :** environ 164 000 tokens.
- **Écrire l’examen :** environ 203 000 tokens.
- **Les deux exécutions de mesure :** $0.62.
- **L’examen :** environ $45, en comptant les exécutions, la notation, un test de fumée, et une tentative de relance défectueuse que nous avons écartée.

**Le coût ponctuel de l’inventaire et de l’examen est réel.** Que l’optimisation se rembourse elle-même doit être mesuré sur du vrai travail, pas supposé ; une semaine de ce travail est mesurée dans l’[Exemple 5](#exemple-5--une-semaine-de-vrai-travail-après-le-découpage-novembre-2026).

### Exemple 2 : condenser la même base de connaissances (novembre 2026)

Deux jours après le découpage, la base de connaissances avait grossi jusqu’à 115 KB. Nous y avons lancé la phase 2, avec soin, comme [la méthode](#la-méthode) le décrit, dans une copie en bac à sable : un appel de modèle par fichier, chacun rendant le nouveau texte et son journal des changements.

Ce qui en est sorti :
- **44 changements :** 16 références nomment désormais un fichier, 14 répétitions sont devenues un renvoi vers le fichier qui contient la règle, 9 passages périmés, et 5 verbeux.
  - L’un des passages périmés était une vraie erreur dans le cœur : il comptait encore les langues d’avant l’ajout de l’une d’elles.
- **Seulement 0.6% plus petite** (654 bytes sur 114 KB). Le cœur n’est pas devenu plus court du tout. Le gain est la qualité, pas les tokens.
- **Le contrôle de la base de connaissances l’avait prédit.** Ce contrôle est désormais le skill `forge-kb-check` (voir [KNOWLEDGE_BASE.md](KNOWLEDGE_BASE.fr.md)). Son verdict sur le cœur était « ranger à la main », pas « découper » ni « condenser ».
- **28 des 1 162 éléments de l’inventaire ont eu leur formulation touchée.** Une passe indépendante en a trouvé 27 dans le nouveau texte, reformulés ou fusionnés. Le 28e était une phrase d’historique, retirée exprès et consignée. Aucune règle n’a été affaiblie.
- **Nous avons sauté l’examen complet.** Par notre propre règle, il ne tourne que sur les fichiers qui rétrécissent d’au moins 10%, et aucun ne l’a fait.
- **Le coût :** $7.90 (l’inventaire de ce qui avait été ajouté depuis le découpage $1.45, la condensation $5.56, le contrôle indépendant $0.89).

**Ce que nous avons appris :** condenser une base de connaissances fraîchement découpée et entretenue à la main apporte peu. Nous nous attendions à ce que cela rapporte sur une base qui aurait grossi sans contrôle pendant longtemps. Sur un second projet, plus grand, ce n’a pas été le cas non plus (ci-dessous).

### Exemple 3 : un second projet, plus grand (novembre 2026)

Nous avons essayé les mêmes étapes sur une copie d’un second projet, plus grand. Il est privé, seuls des chiffres sont donc donnés ici ; ses fichiers, inventaires et rapports restent dans le bac à sable. Son fichier d’instructions du cœur avait grossi jusqu’à 50.8 KB, 3.3 fois la limite de taille par défaut de 15 KB. Ses fichiers thèmes contenaient encore 1.56 MB.
- **Phase 1 sur le cœur** (un déplacement à l’identique vers de nouveaux fichiers thèmes) :
  - La carte du découpage est venue des deux exécutions du contrôle de la base de connaissances, fusionnées et tranchées par un appel de modèle. Un script a ensuite déplacé le texte.
  - **Le cœur est passé de 50.8 KB à 15.5 KB (−69%).** Sept nouveaux fichiers thèmes ont pris le reste, et un contrôle de lignes a retrouvé les 368 lignes.
  - Le verdict du contrôle est passé de « découper encore » à « ranger ».
- **Une erreur en route.** À notre premier essai, le cœur est sorti à 19.3 KB, parce que chaque nouvelle ligne de la carte portait une longue description : 6 KB pour sept lignes. Une ligne de carte est payée dans chaque session, elle ne porte donc plus que le titre et le déclencheur.
- **Phase 2, soignée, sur un fichier thème de 25 KB : seulement 2.2% plus petit.**
  - 7 changements : 3 répétitions et 4 passages périmés. L’un d’eux était une vraie contradiction : une ancienne règle contre une décision postérieure, que le contrôle avait aussi signalée. La décision postérieure est restée, et le changement a été consigné.
  - Sur les 216 éléments d’inventaire du fichier, 9 ont eu leur formulation touchée : 7 sont là, et 2 ont été retirés exprès.
- **Un meilleur contrôle.** Notre contrôle de lignes a signalé 3 lignes comme non consignées. Seule la fin de chacune avait changé, et le changement consigné courait sur plusieurs lignes. Nous rejouons donc désormais aussi le journal. Il a donné exactement le nouveau texte, ici comme pour les 14 fichiers du premier dépôt.
- **Le coût :** $4.73 (la carte du découpage $1.06, le contrôle $0.45, la phase 2 $3.22).

**Ce que montrent les deux projets :**
- le découpage a apporté le grand gain : −69% du texte toujours chargé ici, −86% dans le premier dépôt ;
- une condensation soignée a gagné peu en tokens dans les deux cas (0.6% et 2.2%).

Les leçons 14 à 17 ci-dessus viennent de ces deux projets.

### Exemple 4 : tests de comportement sur de vraies tâches de codage (novembre 2026)

L’examen de l’Exemple 1 posait de courtes questions. Ce test a donné aux deux organisations de la même base de connaissances de vraies tâches de codage : le même commit, le même prompt, Claude Opus 5.5 à effort high, chaque tâche deux fois par organisation, chaque exécution dans une session sans interface neuve, dans son propre worktree git.

- **Les deux organisations :**
  - **un fichier :** le cœur avec chaque fichier thème ajouté à l’identique ; un contrôle de lignes a prouvé que chaque ligne y était ;
  - **découpé :** le cœur avec sa carte, et les fichiers thèmes à côté.
- **Ce que nous avons mesuré :**
  - **Est-ce que cela marche :** les propres contrôles du projet (ici vérification des types, validation et 711+ tests ; dans le second projet sa compilation et ses tests).
  - **A-t-il suivi les règles :** une liste de 8 à 12 règles par tâche, écrite avant les exécutions, notée par un appel de modèle à l’aveugle qui voyait les diffs sous des lettres aléatoires.
  - **Ce que cela a coûté,** et le plus grand contexte de l’exécution.
  - **Quels fichiers thèmes il a lus.**
- **La règle du verdict a été fixée à l’avance.** Le découpage « rapporte » s’il enfreint au plus 0.5 règle de plus par exécution, ne rate jamais une règle de façon constante (enfreinte dans ses deux exécutions alors que la version à un fichier ne l’enfreint dans aucune), ne marche pas moins bien, et ne coûte pas plus.

| | Ce dépôt | Le second projet |
|---|---|---|
| Cœur, un fichier / découpé | 151 KB / 15 KB | 50.8 KB / 15.5 KB |
| A quitté le cœur | 136 KB | 35 KB |
| Courtes questions (coût) | −44% (l’examen, Exemple 1) | −18% ; chaque organisation a donné 1 réponse plus faible sur 22 |
| Vraies tâches | 3 tâches × 2 organisations × 2 exécutions | 2 tâches × 2 organisations × 2 exécutions |
| Vraies tâches, coût | **−20%** | **+15%** |
| Vraies tâches, plus grand contexte | −29% | +9% |
| Règles enfreintes par exécution, découpé moins un fichier | +0.17 | +0.25 |
| Manques constants | aucun | aucun |
| Fonctionne | les 12 exécutions ont passé chaque contrôle | chaque exécution notée « bonne » |
| **Verdict** | **rapporte** | **ne rapporte pas, sur le seul coût** |

**Pourquoi le coût s’est inversé :**
- Dans ce dépôt, une tâche a lu 4 ou 5 fichiers thèmes, 27–46 KB, bien moins que les 136 KB que le découpage avait sortis du cœur.
- Dans le second projet, seuls 35 KB avaient quitté le cœur. Une tâche de backend en a relu 6 ou 7 fichiers, un à un, et a eu besoin de 12 à 22 tours en plus. Chaque tour relit de nouveau le contexte en cache : 1.35 million de tokens en cache au lieu de 1.0 million.
- Deux petits fichiers de règles, d’environ 3 KB chacun, ont été lus dans les quatre exécutions découpées, backend et frontend confondus. En pratique chaque tâche en a besoin ; dans le cœur, ils auraient coûté moins.
- Sur les courtes questions, le découpage a été moins cher dans les deux projets, parce qu’il y a peu de tours et que chaque appel porte le cœur plus petit.

**Deux déclencheurs ratés, puis corrigés.** Dans ce dépôt, deux fichiers thèmes n’ont été lus dans aucune des deux exécutions de la tâche à laquelle ils appartenaient : une tâche modifiait un hook existant sans en ajouter, l’autre modifiait une ligne que le second look du panneau dessine aussi. Aucun n’a causé plus de règles enfreintes que la version à un fichier. Nous avons élargi les deux déclencheurs pour nommer ces cas, et une relance des deux tâches a lu les deux fichiers ($4.10).

**Erreurs de mesure :**
- **Le correcteur coupait les longs diffs.** Les diffs d’une tâche faisaient environ 140 KB, parce que les mots d’une langue tiennent sur une longue ligne, et notre correcteur coupait son entrée à 60 KB. Au début, chaque exécution de cette tâche était notée avec 5 règles enfreintes, parce que le diff « ne montrait pas » le travail. Le lanceur associe désormais une longue ligne modifiée à son ancienne version par clé, et ne montre que les entrées qui ont changé (environ 31 KB, rien de coupé). Cette tâche a été notée de nouveau.
- **Un contrôle machine était trop strict.** Il attendait un fichier de langue modifié. Une exécution a réutilisé un mot existant à la place, ce que le correcteur à l’aveugle a, à raison, accepté.
- **Le résultat d’un essai à blanc se trouvait dans le vrai dossier de résultats,** si bien que la vraie série aurait sauté cette question. Les essais à blanc écrivent désormais dans leur propre dossier.
- **Une erreur de procédure, pas une lacune de connaissance :** à la relance, une exécution n’a pas lancé la vérification des types après sa dernière modification, et a laissé une erreur de type dans son propre nouveau test. La règle qu’elle a enfreinte est dans le cœur, dans les deux organisations.

**Le coût :** environ $65 aux prix de l’API : les vraies tâches et leur notation $26.0 ici et $19.6 dans le second projet, les courtes questions $13.7, la relance des déclencheurs $4.10, et la préparation environ $1.6.

**Ce que cela signifie pour un outil :** découper est sûr pour la qualité, mais son économie doit être estimée avant le découpage. L’estimation pèse ce qui quitte le cœur face à ce que les tâches du projet reliraient. Une partie dont la plupart des tâches ont besoin reste dans le cœur, et les petites parties lues ensemble vont dans un seul fichier.

### Exemple 5 : une semaine de vrai travail après le découpage (novembre 2026)

La projection de la partie [Estimer l’économie](#estimer-léconomie) devait supposer combien de fichiers thèmes un contexte lit, et combien de tours cela ajoute. Une semaine après le découpage de l’[Exemple 1](#exemple-1--le-premier-découpage-ce-dépôt-novembre-2026), nous avons rejoué le vrai travail de cette semaine dans ce dépôt à partir de ses transcriptions locales, sans appel de modèle. Chaque itération du modèle compte telle qu’elle a tourné, avec dans son contexte le cœur et les fichiers thèmes lus jusque-là. En face se tient le cœur en un seul fichier, qui porte chaque fichier thème à chaque itération, au prix que cette itération a payé pour son prompt.

| | Une semaine de vrai travail (2026-11-22 au 2026-11-29) |
|---|---|
| Contextes qui portent la base de connaissances | 125 : 34 sessions principales entre deux compactages, 82 sous-agents, 9 agents de workflow |
| Itérations du modèle | 5 339 |
| Leur coût réel, aux prix de l’API | $603.74, et $22.78 pour l’advisor |
| Itérations qui ont écrit le prompt dans le cache | 6.7% (3.4% dans les deux jours que la projection a rejoués) |
| Fichiers thèmes lus par une session principale | 2.5 en moyenne, 1 en médiane ; aucun dans la moitié d’entre elles |
| Fichiers thèmes lus par un sous-agent | au plus 1 ; aucun dans 34 sur 91 |
| Tours qui n’ont fait que lire des fichiers thèmes | 29, 0.5% des itérations, $3.20 |
| **Économie nette du découpage** | **$122.61, 20.3% du coût réel** (32.6% comme borne supérieure, avec chaque fichier thème à sa taille d’aujourd’hui) |

- **Trois à cinq fois la projection,** qui donnait 4–6%. La différence vient des démarrages à froid : les nouveaux sous-agents, et un cache expiré pendant une longue pause, ont écrit le prompt entier dans le cache deux fois plus souvent que dans les deux jours que la projection a rejoués. Une écriture coûte 25–40 fois une lecture pour les mêmes tokens.
- **Les lectures sont restées rares.** La moitié des sessions principales n’a lu aucun fichier thème, et les tours qui n’en lisaient qu’un ont représenté 0.5% du travail. Aucun des deux risques nommés par la projection ne s’est présenté en une semaine entière.
- **La part bouge avec le travail.** Après six jours, elle était de 23.8%. La longue conversation principale du dernier jour, à plusieurs centaines de milliers de tokens de contexte, portait la base de connaissances comme une petite part de son prompt, et quatorze agents de traduction ont lu chacun un fichier thème.
- **Ses limites :** les fichiers thèmes ont grandi pendant la semaine, et leur taille à chaque instant est estimée sur une droite entre trois points mesurés ; ce n’était pas une semaine moyenne (beaucoup de sous-agents, des tests en direct, des traductions) ; et ce rejeu mesure le coût, pas la qualité, que l’Exemple 4 a mesurée.

### Le bilan de l’optimiseur

Le skill `forge-kb-optimize` (0.2.0) intègre la leçon de l’Exemple 4. Avant de proposer un découpage, il estime le bilan pour une session du projet :
- **L’échantillon :** les 30 requêtes les plus récentes du projet, tirées de ses transcriptions locales. Le modèle dit quels fichiers prévus chaque tâche lirait ; une tâche dont le texte ne dit rien de son sujet est écartée. Sans travail enregistré, le modèle écrit lui-même 15 tâches types.
- **Le gain :** chaque fichier déplacé économise ses tokens à chaque requête d’une session qui ne le lit pas.
- **Le coût :** une session qui le lit paie **4 tours en plus**, chacun relisant le contexte de la session ; et la ligne de carte de chaque nouveau fichier est chargée dans chaque session.
- **Les règles :** un fichier que la moitié des tâches liraient reste dans le cœur ; les petits fichiers lus ensemble deviennent un seul.
- **Le verdict :** un découpage est proposé à partir d’une économie nette de 10% de ce que le cœur coûte à une session.

**Le calibrage, gratuit, sur les exécutions de l’Exemple 4.** Chaque exécution comptait comme une tâche de l’échantillon, avec les fichiers qu’elle a réellement lus :

| Tours en plus par lecture | Ce dépôt | Le second projet |
|---|---|---|
| 1 | +66% | +27% |
| 2 | +63% | +17% |
| 3 | +60% | +6% |
| **4** | **+57% : découper** | **−4.7% : laisser** |
| 6 | +52% | −26% |

- 4 est le plus petit entier qui donne aux deux projets leur signe mesuré. Les exécutions elles-mêmes ont pris 1.8 et 2.9 tours en plus par lecture.
- Avec les règles appliquées, le second projet a gardé ses deux fichiers de règles toujours lus dans le cœur et n’a proposé aucun découpage. Les trois tâches de codage de ce dépôt modifiaient toutes le panneau, si bien que trois fichiers thèmes étaient lus à chaque exécution, et les règles les auraient gardés dans le cœur.
- **Un échantillon de vrai travail compte.** Dans les propres sessions enregistrées de ce dépôt (24 d’entre elles), aucun fichier thème n’a été lu par plus de 21% des sessions. Trois tâches qui touchent toutes le même domaine font un mauvais échantillon.

**La validation** (exécutions sans interface, $3.23) :

| Cas | Résultat |
|---|---|
| L’ancien cœur à un fichier de ce dépôt (91 KB) | « découper », +49.6% : le cœur 89.5 → 10.3 KB, 8 nouveaux fichiers ; l’écriture a déplacé 509 lignes sur 509 mot pour mot |
| Le cœur d’origine du second projet (50.8 KB) | « laisser tel quel », +6.2% : les règles dont chaque tâche a besoin sont restées dans le cœur ; le conseil est de relever la limite de taille |
| Une petite base de connaissances rangée (2.9 KB) | rien à découper ; la passe complète n’a rien trouvé à corriger |
| La base de connaissances découpée de ce dépôt | le rangement a corrigé les 4 références périmées du contrôle avec 2 modifications ; le journal s’est rejoué exactement |

Quatre petits défauts que les exécutions ont montrés ont été corrigés : un script lancé par le mauvais outil de shell, un sous-agent qui a essayé une commande shell au lieu de lire, un message peu clair pour une liste vide de modifications, et une liste qui montrait les 80 premiers caractères d’une longue ligne, si bien qu’un changement en son milieu ne se voyait pas.

**Les fichiers thèmes au-delà de leur limite de taille (0.2.1).** Sur le second projet, le cœur était en ordre après le découpage, mais ses fichiers thèmes avaient grossi jusqu’à 1.7 MB, dont 14 au-delà de leur limite de taille de 25 KB, et aucun bouton n’y touchait. L’optimiseur les découpe désormais eux aussi, sur un seul niveau et par sections, comme une session l’avait d’abord fait à la main à la demande de l’utilisateur. Ce qu’ont montré le projet, ainsi que sa validation et son test en direct sur une copie prise avant ce découpage à la main :
- **La place du cœur compte.** Sur la copie, le premier plan a gardé chaque déplacement du découpage à la main et est allé bien plus loin : 62 nouveaux fichiers, dont les phrases de carte auraient fait passer le cœur au-delà de sa limite de taille. Quatre de ses éléments ont été écrits. Informé depuis de la place qu’il reste au cœur, le plan suivant a proposé 7 nouveaux fichiers : le cœur est passé de 19.1 à 19.6 KB, dans sa limite de 20 KB. Sur 13 fichiers au-delà de la limite, il en a découpé 5 et gardé 8 entiers, chacun avec sa raison (une seule section sans sous-section, ou lu par aucune session enregistrée).
- **Le découpage d’un fichier thème rapporte peu en tokens.** Un fichier thème n’est payé que quand une tâche le lit. Chacun des 5 découpages a été estimé comme une petite perte, entre 8k et 128k tokens par session ($0.00–0.03), et n’a été proposé que pour la limite de taille. La limite de taille a tout de même une raison : l’outil Read de Claude Code renvoie environ 25k tokens à la fois, si bien qu’un fichier plus grand n’est jamais lu en entier.
- **Le contrôle tournait en rond.** Sur le projet, après le découpage à la main, il a compté 67 répétitions : 42 étaient des titres qu’un découpage laisse en place exprès, 4 les lignes d’en-tête des nouveaux fichiers, 1 le renvoi d’une section déplacée, 19 des entrées de même forme que le rangement avait déjà gardées deux fois, et 1 une vraie répétition gardée exprès. Le contrôle laisse désormais de côté les titres et les lignes d’en-tête, et un constat que le rangement garde est enregistré et laissé hors du verdict jusqu’à ce que son texte change. Sur la copie, après les corrections, le verdict s’est stabilisé en un seul rangement.
- **Un seul cycle, pas deux.** Le premier plan en direct a laissé 5 fichiers au-delà de la limite après son découpage, si bien que le contrôle suivant a demandé un autre plan. Un découpage qui laisse un fichier au-delà de la limite doit désormais soit diviser davantage, soit dire pourquoi ce fichier reste entier, et un découpage que la personne écarte est enregistré comme gardé entier.
- **Le coût :** la validation sur une copie, $11.21 en exécutions sans interface ; le test en direct, environ $5.

### Limites de cette expérience

- **Un seul modèle.** L’examen posait de courtes questions ; le test de comportement (Exemple 4) a donné de vraies tâches de codage, mais seulement 2 ou 3 tâches par projet, chaque exécution deux fois par organisation.
- **L’examen n’a tourné que sur le premier dépôt.** Le second projet a été contrôlé par machine et par une passe de modèle indépendante, et a participé au test de comportement.
- **La phase 2 a tourné,** avec soin, sur la base de connaissances découpée du premier dépôt et sur un fichier thème du second projet.
- **L’estimation de l’économie est une projection du travail passé,** pas une mesure du travail fait avec la nouvelle organisation.
- **Le correcteur est lui-même un modèle.**
- **Le bilan de l’optimiseur est calibré sur deux projets** et une poignée d’exécutions. Après un découpage, la section « Topic file reads » du contrôle mesure les lectures réelles.
- **Ensuite :** de vraies sessions de travail avec la nouvelle organisation, mesurées à partir des transcriptions locales.

### Où vont les données

- **Tout tourne sur votre machine,** par votre propre Claude Code. Les appels de modèle sont ceux que Claude Code fait pour vous ; le mod n’envoie rien ailleurs.
- **L’estimation de l’économie** ne lit que les transcriptions locales de Claude Code du projet, et ne fait aucun appel de modèle.
- **Les sauvegardes, inventaires, rapports, estimations et résultats d’examen** restent dans le projet (`AI/.kb/`).
- **Rien n’est commité ni poussé** par la procédure.
- **Il en va de même pour les skills du mod** (voir [PRIVACY.md](../PRIVACY.md)).

## Régime de tokens

### Le problème

Chaque requête porte les outils de la session, pas seulement la conversation : les descriptions des outils intégrés, une ligne pour chaque outil qui peut être chargé à la demande (la plupart des outils des serveurs MCP), les instructions des serveurs MCP, la liste des skills, les agents personnalisés. Le cache de prompt rend cela bon marché après la première requête, pas gratuit : c’est lu dans le cache à chaque requête, réécrit chaque fois qu’une session ou un agent démarre ou que le cache expire, et chaque sous-agent en porte sa propre copie. Dans un projet donné, une bonne part n’est jamais utilisée.

### Ce que nous avons mesuré d’abord

Les transcriptions locales de Claude Code consignent, à côté de la conversation, la forme de chaque requête : ses blocs système, sa liste complète d’outils, et les listes qu’elle joint. Ce qu’un projet porte et ce qu’il utilise peut donc être mesuré gratuitement, sans requête à l’API.

Dans le dépôt que nous avons mesuré (30 sessions interactives sur dix jours, environ 12 900 requêtes), la requête la plus récente portait :

| Ce que chaque requête porte | Taille | Jamais utilisé dans ces sessions |
|---|---|---|
| Les schémas des outils (21) | ~24.2k tokens | 4 outils intégrés, ~3.6k tokens |
| La liste des outils chargés à la demande (366 noms) | ~3.9k tokens | 15 serveurs MCP entiers, environ 110 outils, ~1.2k tokens |
| Les instructions des serveurs MCP (5) | ~2.2k tokens | toutes |
| La liste des skills (47) | ~6.1k tokens | 42 d’entre eux |
| La liste des agents personnalisés (7) | ~1.1k tokens | la plupart |

Environ 4.8k tokens par requête pouvaient être écartés sans risque (les outils intégrés inutilisés et les lignes des serveurs inutilisés), environ 7k avec les instructions des serveurs. À environ 9 000 requêtes par semaine et au prix de lecture du cache du modèle utilisé, cela fait à peu près $9–13 par semaine, plus une écriture du cache par session. C’est une borne inférieure : les sous-agents portent les mêmes outils.

Les mêmes transcriptions montrent à quelle fréquence un agent s’est retrouvé bloqué : sur 142 sessions interactives dans 24 projets sur la même machine, un rejeu de notre règle de boucle a relevé **0.28 fenêtre « semble bloqué » par 10 sessions**. Sur les quatre, trois étaient réelles (le même délai dépassé MCP quatre ou cinq fois), une un cas limite. Et il n’a trouvé presque aucun fait d’environnement qui vaille d’être appris (un programme absent, et la forme qui marche) : pas un n’a été confirmé dans trois sessions. L’échantillon est le travail d’une personne soigneuse, surtout sur un grand modèle ; d’autres peuvent voir davantage de l’un et de l’autre.

Ainsi, avant de construire, nous avons fixé des nombres de décision : le signe de boucle ne recevrait un son et une notification qu’au-dessus d’une fenêtre bloquée par 10 sessions, et les faits d’environnement ne seraient construits que s’ils se formaient dans un tiers des projets de cinq sessions ou plus. Ni l’un ni l’autre ne s’est produit : seul le compteur du signe de boucle a été construit, et les faits attendent.

### Ce qu’écarter un outil fait au cache

Nous l’avons vérifié avec des exécutions sans interface sur un petit modèle, environ $0.04 en tout :

- **Un mod peut retirer un outil de la session** (son hook `tool.list`) : la requête suivante porte 3 schémas de moins, ou, pour un serveur MCP, les lignes de ses outils dans la liste à la demande (92 noms au lieu de 111). Les instructions des serveurs restent : elles ne peuvent qu’être mesurées.
- **Une conversation en cours garde les outils qu’elle a déjà déclarés** jusqu’à son prochain compactage, et son cache tient. Les outils qui n’étaient que listés quittent la liste au tour suivant, avec une courte note ajoutée à la conversation, pas une réécriture.
- **Une conversation reprise ne réécrit pas non plus son cache.**
- **Une ligne de la liste à la demande coûte 10–11 tokens** (40–45 caractères).

Les outils ne sont donc écartés que sur un appui, et la page dit que le changement s’applique dès la session ou le compactage suivant.

### Quand un outil est proposé

Un outil n’est proposé que lorsque, depuis sa dernière utilisation, au moins 10 sessions interactives sur au moins 14 jours s’en sont passées ; un outil rare et coûteux à regretter demande le triple. La surface de travail, les propres outils de la personne et le web ne sont jamais proposés.

**Une leçon de la construction :** la mesure garde les 30 sessions les plus récentes, et un projet actif remplit 30 sessions en une semaine environ (dix jours dans notre dépôt, huit dans un autre). Les « 14 jours » ne pouvaient donc jamais être atteints, et rien n’aurait jamais été proposé. L’historique complet est trop gros pour être relu sans cesse (de plusieurs centaines de mégaoctets à quelques gigaoctets de transcriptions par projet). La correction garde à la place un petit registre : chaque session lue, par son jour, et le dernier jour d’utilisation de chaque outil, pendant 60 jours. Il est rempli par la même lecture incrémentale, et laisse les preuves couvrir plus de jours que la fenêtre. Sur une installation neuve, la première proposition arrive quand deux semaines d’historique se sont accumulées.

**Ce que nous avons vu en direct :**

- La mesure a lu 362 MB de transcriptions en environ deux secondes ; la lecture suivante, sans rien de nouveau, a été instantanée.
- Un outil écarté a disparu de la liste d’outils d’une nouvelle session : le journal du moteur disait `6 removed`, et le compte d’outils MCP de la ventilation du contexte a baissé des cinq outils du serveur écarté.
- Un interrupteur agit aussitôt : avec des outils écartés, le démarrage ou le rechargement d’un mod redemande au moteur les outils de la session ; le compte a fait des allers-retours entre les deux nombres au fil de l’interrupteur.
- Deux comportements du moteur ont façonné le code : le moteur ne demande la liste d’outils qu’une fois par tour au plus, si bien qu’un outil rétabli juste après avoir été écarté ne revient qu’au tour suivant ; et la propre lecture de la liste d’outils par un mod saute le hook du mod lui-même, si bien que la mesure laisse de côté ce qui a été écarté d’après son propre registre.

### Preuves des règles pour la base de connaissances

L’apprentissage de la base de connaissances peut désormais donner à une règle sur une commande ou sur l’environnement un détecteur : des motifs sur les commandes shell et leur sortie pour quand la règle compte, quand elle a tenu, et quand elle n’a pas tenu. Le script de l’apprentissage ne prend un détecteur que là où il a tenu dans au moins deux sessions du projet, et le contrôle compte chacun dans les 30 sessions interactives les plus récentes (voir [KNOWLEDGE_BASE.md](KNOWLEDGE_BASE.fr.md#preuves-des-règles)).

Une validation payante sur un petit projet avec un piège ($0.76 en tout, novembre 2026) : deux sessions sur un petit modèle ont lancé les tests avec une commande qui y échoue, et ont trouvé la forme qui marche ; l’apprentissage, sur un grand modèle, a écrit l’entrée avec sa preuve et un détecteur, et le script l’a pris sur quatre sessions. La première formulation du skill faisait du motif « contredit » du détecteur l’échec même qui avait enseigné la règle, ce qui la confirme ; la formulation a été corrigée, et une relance a donné un détecteur correct. Quand les sessions n’ont rencontré aucun piège, l’apprentissage n’a rien écrit, comme son critère le dit.

### Ce qu’il ne fait pas

Il n’appelle aucun modèle, ne change rien sans un appui, ne touche jamais aux outils d’une conversation en cours, n’écrit aucun fichier pour eux, et n’arrête jamais un agent. Ce qu’il lit et conserve est dans [PRIVACY.md](../PRIVACY.md#the-token-diet).

## Compactage à partir d’un seuil

### Le problème

Chaque requête lit toute la conversation depuis le cache de prompt. Par token, c’est bon marché, mais c’est payé de nouveau à chaque requête, si bien qu’une longue conversation coûte plus cher à chaque tour. Un compactage remplace la conversation par un résumé, et chaque requête qui suit porte moins. Claude Code ne compacte de lui-même que près de la limite de la fenêtre (à 93–97% dans nos transcriptions) ou après environ une heure d’inactivité. Sur une fenêtre de 1M, une conversation peut porter plusieurs centaines de milliers de tokens bien avant.

Un compactage a aussi son prix : un appel de résumé, un nouveau plancher écrit dans le cache, une attente (83 secondes en médiane), et des détails perdus, si bien que Claude peut relire des fichiers. La question était de savoir si compacter plus tôt paie, et à partir de quel point.

### Ce que nous avons mesuré d’abord

Les transcriptions locales de Claude Code consignent la consommation de chaque requête, et chaque compactage avec les tokens d’avant et d’après. La règle pouvait donc être rejouée gratuitement, avant de construire quoi que ce soit :

- **Le rejeu :** chaque conversation principale, requête par requête, avec la règle vérifiée à la fin de chaque tour. Les compactages propres de Claude Code restent où ils étaient, comme de vraies remises à zéro.
- **Le prix d’un compactage inséré :** la lecture du contexte au prix de lecture du cache, un résumé de la taille médiane des vrais compactages (25k tokens) au prix de sortie, et l’écriture du nouveau plancher dans le cache.
- **Le plancher**, ce que porte une requête juste après un compactage (surtout les outils et les instructions) : la médiane des planchers observés après de vrais compactages, au moins la plus petite requête de la session plus le résumé. C’est le choix prudent ; ne compter que ce dernier a changé le résultat de moins d’un point de pourcentage.
- **L’économie :** chaque requête ultérieure ne paie pas les tokens que le compactage a retirés, au prix qu’elle les a réellement payés (lecture du cache, écriture du cache ou entrée), et de même pour les appels à l’advisor, jusqu’à leur propre entrée.

**Le dépôt que nous avons mesuré** (60 jours : 29 conversations principales, 6 362 requêtes, $961 aux prix de l’API avec l’advisor ; 26 vrais compactages) :

| Seuil | Nouveaux compactages | Leur prix | Économie (requêtes + advisor) | **Net** | Part du coût | Attente ajoutée |
|---|---|---|---|---|---|---|
| 20% (+100k) | 82 | $110 | $292 + $50 | **$231** | 24.1% | 109 min |
| 30% | 42 | $58 | $241 + $44 | **$227** | 23.6% | 56 min |
| 40% | 28 | $39 | $204 + $35 | **$201** | 20.9% | 37 min |
| **50%** | **18** | **$25** | **$149 + $22** | **$146** | **15.2%** | **24 min** |
| 60% | 11 | $16 | $126 + $17 | **$127** | 13.2% | 15 min |
| 75% | 9 | $13 | $76 + $16 | **$79** | 8.2% | 12 min |

**Tous les projets sur la même machine** (131 conversations principales, dont 80 sur une fenêtre de 1M, 78 778 requêtes, $11 811 aux prix de l’API ; 252 vrais compactages, dont 231 de Claude Code lui-même), avec un garde-fou de 200k tokens :

| Seuil | Nouveaux compactages | **Net** | Part du coût | Attente ajoutée |
|---|---|---|---|---|
| 30% | 499 | $2 741 | 23.2% | 665 min |
| 40% | 347 | $2 481 | 21.0% | 463 min |
| **50%** | **232** | **$2 062** | **17.5%** | **309 min** |
| 60% | 176 | $1 762 | 14.9% | 235 min |
| 75% | 129 | $1 024 | 8.7% | 172 min |

Nous avons fixé le chiffre de décision avant le rejeu : la fonction ne serait construite que si un seuil entre 30% et 60% économisait plus de 10% du coût des conversations principales. Tous l’ont fait. En dessous de 40%, l’économie ne grandit presque plus, tandis que les compactages et l’attente augmentent ; 50% reste la valeur par défaut.

**Ce que le rejeu ne voit pas :** les fichiers relus après un compactage, les détails perdus et la qualité des réponses. Ni les attentes de sous-agents au travail, qui ne font que réduire le nombre de compactages. Les chiffres sont donc une borne supérieure pour l’argent, et ne disent rien de la qualité. C’est pourquoi le panneau est d’abord sorti avec un conseil par défaut (0.2.0) ; depuis la 0.2.1, il compacte lui-même par défaut, et un interrupteur ramène le conseil.

### La règle

- **Le seuil :** une part de la fenêtre de contexte, 50% par défaut, de 20% à 90% par pas de 5, ou désactivé.
- **Le garde-fou :** le contexte doit aussi avoir grandi de 200k tokens au-dessus du dernier plancher. Dans le rejeu, le plancher était de 67–139k tokens, 7–14% d’une fenêtre de 1M, mais 35–70% d’une fenêtre de 200k, si bien que sans le garde-fou un seuil bas compacterait une fenêtre de 200k après chaque tour. Avec lui, une fenêtre de 200k ne remplit presque jamais les conditions, et le compactage propre de Claude Code y suffit. Sur une fenêtre de 1M, le garde-fou compte rarement au-dessus de 30%.
- **Jamais au-dessus de 90% :** là, le compactage propre de Claude Code passe en premier.
- **Seulement à la fin d’un tour, mesuré :** pas pendant qu’un sous-agent ou une exécution de workflow travaille (son résultat arriverait dans une conversation déjà résumée), pas pendant qu’un compactage attend ou tourne, et pas dans les 10 minutes qui suivent le dernier.
- **Par défaut, tout seul (depuis la 0.2.1) :** le mod lance lui-même `/compact`, sans son ni toast. Avec l’interrupteur automatique désactivé, un conseil : le `▾` de l’en-tête pulse, la page du contexte dit ce que compacter maintenant économise par requête (les tokens au-dessus du plancher au prix de lecture du cache), et un son et un toast arrivent une fois par cycle.
- **Deux profils :** les options globales, ou celles propres à la session, qui s’appliquent par défaut depuis la 0.2.1. Une session garde une copie des deux à son démarrage, si bien qu’un changement fait dans une autre session n’atteint que les nouvelles sessions, et qu’un `/resume` continue avec ce que la session avait.

### Ce que le test en direct a montré

Un test en direct sur une fenêtre de 1M a coûté environ $4.70 en tout, surtout pour remplir le contexte :

- **Une session neuve** a démarré à 77.8k tokens (8%), son plancher était donc de 77.8k, et aucun conseil ne pouvait venir en dessous d’environ 28% (plancher + 200k), quel que soit le seuil.
- **Remplir le contexte** en lisant trois gros fichiers source l’a porté à 452k tokens pour $3.42. Nous avions estimé environ 220k tokens et $2–2.50 : le lecteur de fichiers numérote chaque ligne, et le texte des fichiers de traduction est dense en tokens, si bien qu’on est arrivé à 374k.
- **Le conseil** est venu à la fin du tour suivant, à 45% avec un seuil de 40% : un toast disant que compacter économisait environ $0.07 par requête (374k tokens au-dessus du plancher à $0.20 le million), le son, le `▾` qui pulse et la ligne jaune sur la page. Le tour d’après n’a répété ni le toast ni le son.
- **Le compactage tout seul** a tourné à la fin du tour suivant une fois l’interrupteur activé : de 452 567 tokens à 17 005 en 48 secondes, pour environ $0.41. La requête suivante a mesuré le nouveau plancher, 78.1k.

Quatre choses qu’il nous a apprises, chacune corrigée avant la sortie :

- **Le mod ne décide qu’à la fin d’un tour**, là où arrive une mesure fraîche et où Claude est inactif. Activer le mode automatique ne faisait rien avant la fin de la réponse suivante, ce qui ressemblait à un défaut. La ligne `Suivant` de la page dit maintenant ce qui vient une fois le contexte au-delà du point (`en fin de tour : compactage`, `en fin de tour : conseil`, ou `atteint` une fois le conseil venu), pas seulement où se trouve le point.
- **Entre un compactage et la requête suivante**, il n’y a pas encore de plancher. La page disait `aucun encore`, ce qui se lisait comme une erreur ; elle dit maintenant `mesuré à la prochaine requête`.
- **Le `~` du contexte** (une estimation jusqu’à ce qu’une requête le mesure) avait disparu quand la ligne du contexte est passée sur la page, si bien que la page montrait l’estimation comme une mesure ; il est revenu.
- **Le son du conseil** suivait l’option globale au lieu du profil en vigueur, si bien que le profil propre d’une session ne pouvait pas le faire taire ; il suit maintenant le profil, comme le toast le faisait déjà.

### Ce qu’il ne fait pas

Il ne lit aucun fichier et ne fait aucun appel réseau. Sans l’interrupteur automatique, il ne lance rien : c’est à vous de confirmer le compactage. Avec lui, il lance `/compact` comme si vous le tapiez, seulement à la fin d’un tour, et jamais pendant qu’un agent travaille.

## Conseils de délégation : modèle et effort pour les sous-tâches

> **Recherche, terminée.** Rien n’est construit. Trois étapes du plan ci-dessous ont tourné : le test du porteur ([Ce que le test du porteur a montré](#ce-que-le-test-du-porteur-a-montré)), l’échelle de modèles et d’efforts ([Ce que l’échelle a montré](#ce-que-léchelle-a-montré)) et le test A/B sur des tâches réalistes ([Ce que le test A/B a montré](#ce-que-le-test-ab-a-montré)). Le test A/B n’a trouvé aucune économie, donc la dernière étape ne tourne pas.

### L’idée

Quand une requête peut être découpée, le modèle pourrait confier des parties à des sous-agents, et donner à chaque partie un modèle et un niveau d’effort qui lui conviennent. Une recherche dans des fichiers ou une base de données n’a pas besoin du modèle le plus capable à son effort le plus élevé.

Le conseil parviendrait au modèle de l’une de trois façons (voir plus bas) :
- avec la requête, comme une courte note que le mod ajoute ;
- dans les instructions du projet ;
- ou le mod l’applique lui-même, selon le type d’agent.

C’est l’inverse économe d’un mode « tout en parallèle » :
- il ne s’applique que quand découper a du sens ;
- il utilise peu d’agents ;
- chaque agent reçoit le réglage le moins cher qui fait encore bien sa part.

### Où va l’argent

Les chiffres viennent des journaux locaux de Claude Code de ce dépôt, aux prix de l’API, avant tout changement :
- **Environ 80% du coût était la conversation principale,** et environ 20% les sous-agents.
- **Plus de la moitié de tout le coût était la relecture du contexte depuis le cache de prompt.** L’écriture dans le cache en faisait environ un quart. Toute la sortie, réflexion comprise, environ un cinquième.
- **La réflexion des sous-agents représentait environ 4% du coût.**
- **Le modèle n’a jamais choisi de lui-même un modèle ni un effort pour un sous-agent.** Chaque sous-agent a hérité du modèle principal et de l’effort de la session.

Ce que cela signifie pour les gains possibles :
- **Baisser l’effort des sous-agents a un plafond bas à lui seul.** Il en a un plus haut seulement s’il réduit aussi les tours et la lecture, et nous ne le savons pas encore.
- **Un modèle moins cher pour les sous-agents de recherche a un plafond plus haut.** Les tokens d’un petit modèle coûtent une fraction de ceux d’un grand.
- **Une délégation qui garde petit le contexte principal vise le plus gros bloc,** mais c’est une hypothèse, pas un constat. Déléguer coûte aussi : chaque sous-agent démarre à froid, avec le prompt système et les instructions du projet.

### Trois façons de porter le conseil

1. **Une ligne dans le fichier d’instructions du projet.**
   - Les instructions d’outil de Claude Code laissent le modèle fixer l’effort d’un sous-agent seulement quand l’utilisateur, les instructions du projet ou un skill le demandent, c’est donc une source acceptée.
   - D’autres outils qui lisent `AGENTS.md` la voient aussi.
2. **Une courte note que le mod joint à un prompt qu’une personne a tapé.** Elle n’est jamais jointe aux propres messages du moteur, et elle reste dans la conversation, si bien que son propre coût est mesuré aussi.
3. **Un routage par le mod lui-même, par type d’agent, sans prompt :** par exemple, des agents de recherche sur un modèle plus petit. Il ne dépend pas du jugement du modèle.

Un workflow n’est lancé que lorsque l’utilisateur en demande un avec ses propres mots. Un conseil peut au plus faire que le modèle en propose un.

### Ce que nous mesurerons

**Hypothèses :**
- Les tâches de recherche sur un modèle plus petit ou à un effort plus bas reçoivent des réponses aussi correctes, à un coût total bien plus bas.
- Les trois porteurs diffèrent par la fréquence à laquelle le modèle fixe un modèle ou un effort là où il le devrait, et les laisse là où il ne le devrait pas.
- Avec le conseil, le modèle délègue les tâches qui se prêtent au découpage et pas les autres, sans augmenter le coût total.
- La délégation fait grossir plus lentement le contexte principal.
- La qualité ne baisse pas.

**Étapes :**
1. **Un test du porteur** (fait, voir plus bas) : le modèle fixe-t-il un modèle ou un effort, avec chaque porteur ? Cette étape n’a besoin d’aucune notation.
   - Il compare aussi un conseil à chaque prompt avec un conseil une fois par session.
   - Il vérifie si une permission donnée d’avance dans le panneau suffit à lancer un workflow.
2. **L’effet du compactage** (abandonnée après l’étape 1) : le modèle suit-il encore un conseil après que la conversation a été compactée ? Sinon, le mod pourrait répéter le conseil après un compactage.
3. **Une échelle de modèles et d’efforts** (faite, voir plus bas) :
   - plusieurs modèles et niveaux d’effort face à une référence sur des tâches de recherche ;
   - l’effort de la conversation principale sur des tâches simples.
4. **Un test A/B sur des tâches réalistes** (fait, voir plus bas) : qui se prêtent au découpage et qui non, avec et sans le conseil.
5. **Du vrai travail** avec l’option activée (abandonnée après l’étape 4 : il n’y a pas d’option).

**Règles pour chaque étape :**
- Le coût total par tâche compte (tours et lecture compris), pas les seuls tokens de réflexion.
- L’exactitude est notée à l’aveugle, et chaque cas tourne deux fois.
- Chaque étape a une règle d’arrêt, et son budget est approuvé avant qu’elle tourne.
- Les tests tournent dans une copie en bac à sable sans remote et sans serveur MCP.

Rien n’est livré à moins que les mesures montrent un gain sans perte de qualité. Si cela est livré, c’est une option, désactivée par défaut. Une vue du coût par modèle n’en fait pas partie.

### Ce que le test du porteur a montré

**Comment il s’est déroulé.**
- Dans une copie de ce dépôt sans remote et sans serveur MCP, par la ligne de commande de Claude Code (`claude -p`), sur le plus grand modèle à son réglage d’effort high, avec des outils en lecture seule.
- Le conseil tenait en un court paragraphe : répartir entre sous-agents les recherches indépendantes dans plusieurs fichiers ; la simple recherche et lecture sur le petit modèle à effort low ; juger ou modifier du code sur le modèle intermédiaire à effort medium ; le grand modèle pour le raisonnement difficile ; faire soi-même une tâche qui ne se découpe pas.
- Quatre configurations :
  - aucun conseil ;
  - le conseil comme ligne du fichier d’instructions du projet ;
  - le conseil joint à chaque prompt qu’une personne a tapé ;
  - le conseil joint une fois par session.
- Deux sortes de tâches :
  - des petites dans des sessions de six prompts : trois recherches dans des fichiers, trois questions sur un seul fichier ;
  - trois grandes tâches qui se découpent bien par fichier, chacune dans sa propre session, avec et sans le conseil, deux fois. C’étaient : lister chaque fonction exportée du dossier source, cartographier ce que couvre chaque fichier de test, et vérifier 21 fichiers de traduction pour des clés manquantes.
- Une permission donnée d’avance pour lancer un workflow a été essayée sur la tâche de traduction.
- **34 appels, $12.73 aux prix de l’API.**

| Configuration | Appels | Appels qui ont délégué | Sous-agents | Modèle et effort fixés | Coût |
|---|---|---|---|---|---|
| petites tâches, les quatre configurations | 20 | 0 | 0 | – | $4.00 |
| grandes tâches, aucun conseil | 6 | 0 | 0 | – | $3.39 |
| grandes tâches, conseil à chaque prompt | 6 | 2 | 9 | 9 sur 9 | $3.15 |
| tâche de traduction, workflow permis d’avance | 2 | 2 | 2 | 2 sur 2 | $2.20 |

**Ce que nous avons trouvé.**
- **Quand le modèle a délégué, il a toujours suivi le conseil.** Les 11 sous-agents ont été lancés avec le petit modèle et l’effort low, comme le conseil le disait. Dans les journaux antérieurs, pas un des 346 appels de sous-agent ne fixait un modèle ou un effort.
- **Il a rarement délégué.**
  - Sur les petites tâches, jamais. C’est un bon choix : quelques recherches y répondaient.
  - Sur les grandes tâches, il a délégué 2 fois sur 6, et pas sur la même tâche : la première exécution a divisé la liste de fonctions, la seconde la vérification des traductions.
- **Déléguer a coûté plus ici, pas moins.** Les deux appels délégués ont été 4% et 22% plus chers que la même tâche sans le conseil (la moyenne de deux exécutions), et plus lents.
  - Un agent de recherche intégré tourne déjà sur le petit modèle, le fixer n’a donc rien changé.
  - Chaque sous-agent démarre à froid, et cela a coûté plus que ce qu’économisait le contexte principal plus petit.
- **L’effet du conseil sur le coût était dans le bruit.**
  - La première série des grandes tâches était 27% moins chère avec le conseil, et la répétition 17% plus chère ; les deux ensemble, 7% moins cher.
  - La même configuration a varié de 25–40% entre deux exécutions.
- **Un workflow permis d’avance n’a jamais été lancé.** Le modèle a lancé un seul sous-agent à la place. Le défaut reste donc une proposition : le modèle peut suggérer un workflow, et la personne le lance.
- **Les réponses concordaient** dans chaque paire. L’exactitude n’a pas été notée dans cette étape.

**Ce que cela signifie.**
- Un conseil porte bien un modèle et un effort jusqu’aux sous-agents, ce que rien ne faisait avant.
- Sur des tâches qui tiennent en un prompt, il n’a pas baissé le coût. Un contexte principal plus petit ne peut rapporter que dans une longue session.
- C’est la question du test A/B sur des tâches réalistes (étape 4). L’étape du compactage (étape 2) a été abandonnée : avec une délégation si rare, un conseil qui s’estompe n’aurait pu être mesuré.

**Erreurs.**
- **Le compte du coût.** Notre lanceur de test a d’abord compté le coût de chaque appel repris tel que rapporté. Ce chiffre est le total cumulé de la session, si bien que le budget semblait dépensé à $4 et que le lanceur s’est arrêté tôt. Une configuration n’a exécuté que deux de ses six petits prompts. Corrigé : chaque appel compte désormais la différence.
- **Une conclusion précoce.** Nous avons lu les 27% de la première série comme une tendance ; la répétition a montré que c’était du bruit.

### Ce que l’échelle a montré

**Comment elle s’est déroulée.**
- Dans la même copie en bac à sable, chaque question dans une session sans interface neuve avec des outils en lecture seule, sur un modèle et un effort donnés (`--model`, `--effort`). Les modèles : Claude Haiku 5.5 (petit), Sonnet 5.5 (intermédiaire) et Opus 5.5 (grand).
- 20 questions de recherche sur ce dépôt (où se trouve une fonction, quelle est une valeur, ce que contient une liste), chacune avec une clé de réponse vérifiée contre le code.
- 10 tâches simples de conversation principale (la valeur d’une fonction pour une entrée, un résumé d’un fichier, une petite expression régulière ou fonction).
- Chaque question deux fois à chaque réglage ; les réponses notées à l’aveugle, toutes les réponses d’une question mélangées ensemble.
- **360 exécutions et 32 notations, environ $12.40.**

| Questions de recherche | Note | Coût par exécution | Durée |
|---|---|---|---|
| Petit modèle, effort low | 0.90 | $0.002 | 6 s |
| **Petit modèle, effort medium** | **0.95** | **$0.002** | 6 s |
| Modèle intermédiaire, effort low | 0.95 | $0.024 | 6 s |
| Modèle intermédiaire, effort medium | 0.95 | $0.015 | 6 s |
| Grand modèle, effort low | 1.00 | $0.051 | 8 s |
| Grand modèle, effort medium | 1.00 | $0.043 | 10 s |
| Grand modèle, effort xhigh (la référence) | 1.00 | $0.053 | 12 s |

Sur les tâches simples de conversation principale, le grand modèle a obtenu 1.00 aux efforts low, medium et high, et 0.95 à xhigh, où il a fait une vraie erreur. Medium était le moins cher, 27% sous xhigh.

**Ce que nous avons trouvé.**
- **Notre critère est le réglage le moins cher à moins de 0.05 de la référence.** Pour la recherche, c’est le petit modèle à effort medium : 97% moins cher et deux fois plus rapide.
- **Quand le petit modèle avait tort, il avait tort avec assurance.** Face à une question indirecte (où le panneau lance une commande comme si elle était tapée), il a répondu deux fois qu’il ne le fait jamais. Les ratés du modèle intermédiaire étaient des lacunes, pas des erreurs : une fonction manquante, un compte faux. Là où une erreur assurée coûte cher, le modèle intermédiaire est le choix le plus sûr, encore 55–73% moins cher.
- **L’effort n’a fait aucune différence pour le grand modèle sur la recherche.** Low et medium étaient aussi exacts que xhigh, avec moins de tours et moins de temps. Les écarts de coût entre eux (4–18%) sont dans le bruit : le réglage qui tourne en premier paie l’écriture du cache de prompt.
- **Sur les tâches simples de conversation principale, l’effort xhigh n’a pas aidé.**

**Ce que cela signifie.** Un modèle moins cher pour les sous-agents de recherche, et un effort plus bas, ont gardé la qualité sur ces questions. C’est l’argument pour l’étape suivante, le test A/B sur des tâches réalistes. Si cela tient aussi, l’option de routage du mod partirait de ces réglages. Elle serait désactivée par défaut, comme tout ici. Le test A/B n’a trouvé aucune économie : le modèle n’a presque jamais délégué ([Ce que le test A/B a montré](#ce-que-le-test-ab-a-montré)).

**Erreurs.**
- **Deux clés de réponse étaient trop strictes.** Elles pénalisaient les réponses plus complètes : l’une nommait une seconde fonction qui prend à juste titre part à la décision, l’autre listait aussi une valeur par défaut gardée dans le code. À la première notation, cela mettait la référence à 0.93, sous le modèle intermédiaire. Nous avons revérifié les deux clés contre le code, les avons corrigées (les anciennes sont gardées), et avons noté de nouveau ces deux questions pour environ $0.20. Une clé ne doit pas exclure une autre réponse correcte ; « faux si » ne doit nommer qu’une vraie erreur.

**Limites.** Un petit dépôt, de courtes questions, deux exécutions par réglage. Le coût de démarrage d’un sous-agent n’est pas dans ces chiffres ; le test du porteur l’a mesuré.

### Ce que le test A/B a montré

**Comment il s’est déroulé.**
- Chaque session dans une copie neuve de ce dépôt avec sa base de connaissances, sans remote et sans serveur MCP, par `claude -p`, sur le grand modèle à effort xhigh : le réglage que ce travail doit rendre moins cher. Les outils : la lecture, l’écriture, le shell pour les tests, et les sous-agents ; pas de workflow.
- Trois variantes :
  - **aucun conseil et aucun routage** (la référence) ;
  - **le conseil à chaque prompt qu’une personne a tapé,** avec les réglages de l’échelle : la recherche et la lecture sur le petit modèle à effort medium ; juger ou lire du code, là où une erreur assurée coûte cher, sur le modèle intermédiaire à effort medium ; une tâche qui ne se découpe pas, faite dans la conversation principale ;
  - **le routage par le mod, sans conseil :** si le modèle lance un sous-agent de lui-même, un mod de test fixe son modèle et son effort selon son type (agents de recherche : le petit modèle, agents généralistes : le modèle intermédiaire, tous deux à effort medium) ; les autres agents héritent.
- 10 tâches, chacune une session de deux ou trois prompts, calquées sur les vraies requêtes de ce dépôt :
  - 5 qui se découpent bien, des revues à travers le code : où le mod lance une commande ou un processus et ce qui se passe quand l’un échoue ; les règles des 24 langues ; ce qu’écrivent les outils de la base de connaissances ; ce que couvrent les tests ; les couleurs et l’animation. Leurs réponses ont été notées à l’aveugle contre des clés de réponse.
  - 5 qui changent une seule chose : déplacer une section du README, changer un libellé anglais, l’intervalle du ticker, ajouter un test, changer un libellé hongrois. Après chaque session, un script a vérifié le changement, la vérification des types et chaque test.
- Chaque tâche deux fois dans chaque variante : **60 sessions.** Les variantes ont tourné à tour de rôle, si bien que le cache de prompt n’en a favorisé aucune. Les six réponses à une question ont été notées ensemble, mélangées et étiquetées par lettre : 17 questions avaient une clé.
- **$44.88 pour les sessions et environ $2.67 pour la notation, environ $47.60 en tout,** sous un plafond strict de $80.

| Variante | Coût | Par session | Face à la référence | Tâches moins chères | Note | Sous-agents | Pic du contexte principal |
|---|---|---|---|---|---|---|---|
| Aucun conseil, aucun routage | $14.54 | $0.73 | – | – | 0.98 | 0 | 58k |
| Conseil à chaque prompt | $15.14 | $0.76 | 4% plus cher | 5 sur 10 | 0.97 | 1 | 59k |
| Routage par le mod | $15.20 | $0.76 | 5% plus cher | 4 sur 10 | 0.97 | 0 | 59k |

La note compte ensemble les notes à l’aveugle et les contrôles machine ; 1.00 signifie que tout est juste.

**Ce que nous avons trouvé.**
- **Le modèle a délégué une fois en 60 sessions.** Avec le conseil, au troisième prompt de la revue des couleurs et de l’animation, il a lancé un sous-agent sur le modèle intermédiaire à effort medium, comme le disait le conseil, pour $0.18. Sans le conseil, il n’a jamais délégué, si bien que le routage n’avait rien à router.
- **Aucune variante n’a été moins chère.** Les deux ont coûté 4–5% de plus que la référence, et chacune n’a été moins chère que dans 4 ou 5 des 10 tâches. Tâche par tâche, l’écart allait de 23% moins cher à 33% plus cher, dans les deux sens dans les deux variantes. C’est la dispersion entre deux exécutions qu’avait vue le test du porteur (25–40%), pas un effet de la variante.
- **La qualité a tenu.** Chaque contrôle machine a réussi dans les 60 sessions. Les notes à l’aveugle différaient d’une ou deux réponses incomplètes entre les variantes, ce qui reste dans la propre incohérence du correcteur (voir Erreurs).
- **Le contexte principal est resté petit,** 58–59k tokens à son pic dans chaque variante. On n’a pas pu voir si déléguer garde plus petit le contexte d’une longue session : il n’y a eu ni grand contexte ni délégation.

**Ce que cela signifie.**
- Selon notre règle d’arrêt (au moins 10% moins cher au total et dans au moins 6 des 10 tâches, la note au plus 0.05 plus basse, aucun contrôle machine cassé), ni le conseil ni le routage ne l’emporte. **Rien n’est construit,** et l’étape 5, du vrai travail avec l’option activée, ne tourne pas : il n’y a pas d’option à activer.
- Sur ce genre de travail, le grand modèle a choisi de faire le travail dans son propre contexte, et les réponses montrent qu’il avait raison. Une économie par la délégation demande de la délégation, et un court conseil ne l’a pas provoquée.
- Le constat de l’échelle tient pour qui délègue exprès : les sous-agents de recherche sur le petit modèle à effort medium ont répondu presque aussi bien pour une fraction du coût.

**Erreurs.**
- **Le format du correcteur.** Quatre des 17 appels de notation n’ont donné aucune note utilisable : le correcteur a répondu en texte simple au lieu de la structure demandée, et a étiqueté les réponses « Answer A » au lieu de « A ». Notre lanceur n’a lu ni l’un ni l’autre, si bien que le premier rapport reposait sur 13 questions. Le lanceur accepte désormais les deux, et nous avons noté de nouveau les quatre ; les appels perdus ont coûté environ $1.
- **La cohérence du correcteur.** Deux réponses à la même question, l’une de la référence et l’autre avec le conseil, ont fait le même faux pas : elles disaient que rien n’écrit `.gitignore`, alors que la mise en place y ajoute une ligne. La notation finale a marqué l’une incomplète et a validé l’autre ; une tentative antérieure, que nous avons écartée, avait recalé l’une d’elles. Une différence d’une ou deux réponses entre les variantes reste dans ce bruit.
- **La répartition entre la conversation principale et les sous-agents.** Une exécution d’essai a montré qu’un sous-agent qui travaille au premier plan n’écrit pas toujours ses propres messages dans le journal de la session, si bien que le journal seul peut sous-compter les sous-agents. Le total était juste. Le lanceur garde désormais aussi le coût par modèle que Claude Code rapporte à la fin.

**Limites.** Un seul dépôt, dix tâches, deux exécutions chacune, un seul modèle à un seul effort. Des sessions de deux ou trois prompts ne sont pas longues ; une longue session, ou des tâches plus grandes, peuvent déléguer plus souvent (dans le test du porteur, les grandes tâches ont délégué 2 fois sur 6). Le conseil accompagnait chaque prompt ; un conseil une fois par session n’a pas été essayé, puisque celui-ci n’a déjà amené presque aucune délégation.
