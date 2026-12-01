# Contexte

> **Nouveau dans la 0.2.0.** La page du contexte dans le panneau : le contexte de la conversation d’un coup d’œil, un compactage sur simple appui, et, une fois que le contexte a grandi au point où compacter paie, le compactage lui-même, ou, avec un interrupteur, seulement un conseil. Elle lit ce que Claude Code rapporte sur la session. Depuis la 0.2.1, son mode automatique est activé par défaut : il lance `/compact`, un appel de résumé qui coûte des tokens. Désactivé, la page ne lance rien qui coûte des tokens, sauf si vous confirmez un compactage.

<p align="center"><a href="https://youtu.be/N6A0VEofMAQ"><img src="video-context.jpg" width="560" alt="Vidéo : la page du contexte, 1 minute 4 secondes"></a><br>Une vidéo de 1:04, commentée en anglais.</p>

Chaque requête qu’envoie Claude Code porte toute la conversation. Le cache de prompt rend chaque token bon marché, mais la conversation est relue à chaque requête, si bien qu’une longue conversation coûte plus cher à chaque tour. Un compactage remplace la conversation par un résumé, et chaque requête qui suit porte moins. Claude Code ne compacte de lui-même que près de la limite de la fenêtre de contexte, ou après environ une heure d’inactivité. Sur une fenêtre de 1M, cela laisse une longue période où chaque requête paie pour plusieurs centaines de milliers de tokens.

La page du contexte montre où en est la conversation, et dit quand un compactage économiserait plus qu’il ne coûte. Comment nous l’avons chiffré sur de vraies transcriptions se trouve dans [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.fr.md#compactage-à-partir-dun-seuil).

## Sommaire

- [Ce que fait un compactage](#ce-que-fait-un-compactage)
- [Premiers pas](#premiers-pas)
- [Comment cela fonctionne](#comment-cela-fonctionne)
  - [Le seuil et le plancher](#le-seuil-et-le-plancher)
  - [Quand le panneau attend](#quand-le-panneau-attend)
  - [Le conseil](#le-conseil)
  - [Tout seul](#tout-seul)
- [Les réglages](#les-réglages)
  - [Global ou cette session](#global-ou-cette-session)
- [Ce que vous gagnez, et quand](#ce-que-vous-gagnez-et-quand)
- [La page du panneau](#la-page-du-panneau)
- [Risques](#risques)
- [Ce qu’il ne fait pas](#ce-quil-ne-fait-pas)
- [Coût et données](#coût-et-données)

## Ce que fait un compactage

- **Chaque requête lit toute la conversation** depuis le cache de prompt. Sur Claude Opus 5.5, une lecture du cache coûte $0.20 le million de tokens, si bien qu’une conversation de 450k tokens coûte environ $0.09 par requête rien que pour être lue, avant tout travail.
- **`/compact` envoie la conversation au modèle une fois et demande un résumé.** La conversation repart du résumé. Dans notre test en direct, 452 567 tokens sont devenus 17 005 en 48 secondes, pour environ $0.41.
- **Ce que porte une requête juste après, c’est le plancher :** les outils, les instructions et le résumé. Dans nos transcriptions, il était de 67–139k tokens.
- **Un compactage a son prix :** l’appel de résumé, le nouveau plancher écrit dans le cache, une attente (83 secondes en médiane dans nos transcriptions), et des détails perdus, si bien que Claude peut relire des fichiers.
- **Claude Code compacte de lui-même** près de la limite de la fenêtre (à 93–97% dans nos transcriptions), et après environ une heure d’inactivité, juste avant que le cache n’expire.

## Premiers pas

Appuyez sur `t` dans le panneau, puis `Contexte`. Il n’y a rien à configurer : par défaut, le panneau compacte tout seul à 50%, avec les réglages propres à cette session.

1. La première ligne de la page, `Contexte`, montre la part et les tokens. Appuyez dessus pour compacter maintenant : un panneau vous demande de confirmer (`► compacter maintenant`).
2. Au seuil, le panneau lance `/compact` à la fin du tour ; le journal le note.
3. Pour décider vous-même, désactivez `Tout seul` : un conseil arrive à la place (un toast, un carillon descendant, le `▾` de l’en-tête qui pulse), et vous ouvrez la page et décidez.

Le `▾` devant la part du contexte dans l’en-tête ouvre la même confirmation depuis l’arbre.

## Comment cela fonctionne

### Le seuil et le plancher

À la fin de chaque tour principal, le panneau lit le contexte que Claude Code a mesuré pour ce tour, et le compare à un point :

- **Le point** est le plus grand de deux : la part de la fenêtre fixée par le seuil (50% par défaut), et le dernier plancher plus 200k tokens.
- **Jamais au-dessus de 90% :** là, le compactage propre de Claude Code passe en premier, et le panneau le lui laisse.

Trois exemples, avec un plancher de 78k tokens :

| Fenêtre | Seuil | Le point |
|---|---|---|
| 1M | 50% | 500k tokens (le seuil) |
| 1M | 20% | 278k tokens (le plancher + 200k) |
| 200k | quelconque | aucun : le plancher + 200k se situe au-dessus de 90%, donc le compactage propre de Claude Code suffit |

**Le plancher** est la première requête mesurée après un compactage. Tant qu’aucun compactage n’a été vu, c’est la première mesure de la session, au plus 100k tokens (une session reprise ou rechargée mesure d’abord toute la conversation). Entre un compactage et la requête suivante, il n’y en a pas encore : la page indique `mesuré à la prochaine requête`.

### Quand le panneau attend

Le panneau ne décide qu’à la fin d’un tour, et seulement quand tout ceci est vrai :

- le contexte est mesuré, et non l’estimation `~` que Claude Code donne avant une réponse ;
- aucun sous-agent ni aucune exécution de workflow n’est au travail : son résultat arriverait dans une conversation déjà résumée ;
- aucun compactage n’attend ni ne tourne ;
- le dernier compactage date d’au moins 10 minutes.

Activer `Tout seul` ne lance donc rien par soi-même : c’est la fin de la réponse suivante qui décide. Une fois le contexte au-delà du point, la ligne `Suivant` de la page dit ce qui vient : `en fin de tour : compactage`, `en fin de tour : conseil`, ou `atteint` quand le conseil est déjà venu.

### Le conseil

Avec `Tout seul` désactivé, une fois par cycle, c’est-à-dire jusqu’au compactage suivant, le panneau dit que compacter paie :

- **un toast :** `Contexte 52 % : compacter maintenant économise ~$0.08 par requête · ▾ dans l’en-tête` ;
- **un carillon descendant** (`Compactage` sur la page des sons) ;
- **le `▾` de l’en-tête** devant la part du contexte pulse, jusqu’à un compactage ;
- **la page du contexte** affiche en jaune la part de la ligne `Contexte` avec `▲`, et en dessous `▲ compacter vaut le coup : ~$0.08 de moins par requête` ; la ligne `Contexte` de la page des optimisations, et `t` dans la ligne des touches, affichent aussi un `▲`.

L’économie correspond aux tokens au-dessus du plancher, au prix de lecture du cache du modèle. C’est une estimation, avant ce que perd le compactage.

### Tout seul

Avec `Tout seul` activé (par défaut), au point, le panneau lance lui-même `/compact` à la fin du tour, comme si vous l’aviez tapé. Ni toast ni son ne viennent ; le journal le note (`contexte compacté (auto · 45 %)`). Si la commande ne s’exécute pas, un toast dit pourquoi.

## Les réglages

Sur la page du contexte, sous son état :

| Réglage | Par défaut | |
|---|---|---|
| `Seuil` | 50% | La part de la fenêtre à partir de laquelle compacter paie : de 20% à 90% par pas de 5, ou désactivé. |
| `Tout seul` | on | Au point, le panneau lance lui-même `/compact` à la fin du tour, au lieu du conseil. Cela coûte un appel de résumé. |
| `Son` | on | Le carillon du conseil, une fois par cycle. La page des sons l’active ou le désactive aussi (`Compactage`). |
| `Toast` | on | Le toast du conseil, une fois par cycle. |

Avec le seuil désactivé, les trois autres attendent : ils sont estompés et gardent leurs valeurs. Avec `Tout seul` activé, le son et le toast attendent. Dans `/config`, les options sont `compactAt`, `compactAuto`, `soundCompact` et `compactToast`.

### Global ou cette session

La ligne au-dessus d’eux, `Réglages  ○ Global  ● Cette session`, choisit quels réglages s’appliquent à cette session :

- **Global :** les options ci-dessus, les mêmes dans chaque session, telles que `/config` les garde. Un changement ici va dans `/config`.
- **Cette session :** ceux propres à la session, à part de `/config`. Ils s’appliquent par défaut (depuis la 0.2.1), donc un changement fait ici reste dans cette session.
- **Une session démarre avec les deux identiques**, pris des options globales telles qu’elles sont à ce moment-là, ses propres réglages s’appliquant, et les garde dans son enregistrement : un `/resume` continue avec eux. Un changement fait dans une autre session n’atteint les nouvelles sessions que là où il est allé dans les réglages globaux.

## Ce que vous gagnez, et quand

Un rejeu de nos propres transcriptions locales a chiffré la règle avant qu’elle soit construite (la méthode et les tableaux sont dans [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.fr.md#compactage-à-partir-dun-seuil)) :

- **À 50%**, elle a économisé 15.2% du coût des conversations principales dans le dépôt que nous avons mesuré, en ajoutant 18 compactages et 24 minutes d’attente sur 60 jours ; sur tous les projets de la même machine, 17.5%.
- **À 40%**, elle a économisé environ cinq points de pourcentage de plus, mais avec environ moitié plus de compactages et d’attente (28 compactages au lieu de 18). En dessous de 40%, l’économie ne grandit presque plus.
- **Un compactage se rentabilise vite dans une longue conversation.** Dans notre test en direct, une requête à 452k tokens coûtait environ $0.09 de lecture, et une au nouveau plancher de 78k environ $0.016. Le compactage, environ $0.41, était remboursé après environ six requêtes.

Il paie le plus dans les longues conversations sur une fenêtre de 1M qui continuent après le compactage. Il paie peu ou rien dans une conversation courte, dans une session sur le point de finir, ou sur une fenêtre de 200k, où le garde-fou le tient à l’écart. Et il peut coûter plus qu’il n’économise là où le travail a besoin des détails tout juste discutés : un long fil de débogage, une modification à moitié faite sur de nombreux fichiers.

Les chiffres du rejeu sont une borne supérieure pour l’argent : il ne voit pas les fichiers relus après un compactage, les détails perdus ni la qualité des réponses. Là où ils comptent davantage, désactivez `Tout seul` : le panneau ne donne alors qu’un conseil.

## La page du panneau

Appuyez sur `t`, puis `Contexte`. La page, de haut en bas :

| Ligne | Ce qu’elle montre |
|---|---|
| `Contexte` | La part et les tokens rapportés à la fenêtre (`~` tant que c’est estimé), `▲` et une part en jaune dès 75% ou avec le conseil. Appuyez dessus pour compacter, après une confirmation. Pendant qu’un compactage attend ou tourne : `‖ en attente`, puis `compactage`. |
| `▲ compacter vaut le coup` | Avec le conseil : ce que compacter maintenant économise par requête. |
| `Plancher` | Ce que portait une requête juste après le dernier compactage, ou `mesuré à la prochaine requête`. |
| `Suivant` | Où se trouve le point (`dès ~500.0k`) ; une fois le contexte au-delà, ce qui vient à la fin du tour ; `celui de Claude Code, près de la limite` là où le point se situe au-dessus de 90%. |
| `Dernier compactage` | Il y a combien de temps, quel que soit celui qui l’a lancé. |
| `Réglages` | Quels réglages s’appliquent : `Global` ou `Cette session`. |
| `Seuil`, `Tout seul`, `Son`, `Toast` | Les réglages en vigueur, chacun avec une ligne à son sujet. |

`h` ouvre l’aide de la page, qui explique chaque ligne ; `t` revient à la page des optimisations.

## Risques

- **Un compactage retire des détails.** Le modèle peut relire des fichiers, redemander, et parfois se tromper. Le panneau compacte tout seul par défaut, et son aide dit ce que cela coûte ; là où le travail a besoin des détails, désactivez `Tout seul` pour avoir un conseil à la place.
- **L’attente.** Un compactage prend environ 80 secondes. Il commence à la fin d’un tour, et un message que vous tapez entre-temps attend dans la file.
- **Le conseil pourrait devenir agaçant** s’il venait souvent. Le garde-fou au-dessus du plancher et l’écart de 10 minutes l’espacent, et il vient une fois par cycle.
- **Claude Code peut changer son propre compactage.** Le plafond de 90% et la mesure du plancher ne dépendent pas de la façon dont il compacte.

## Ce qu’il ne fait pas

- **Plusieurs niveaux fixes.** Le garde-fou au-dessus du dernier plancher les remplace, sur n’importe quelle fenêtre.
- **Compacter les sous-agents.** Seulement la conversation principale.
- **Compacter pendant un tour.** Seulement à la fin d’un tour.
- **Changer les réglages ou les variables d’environnement de Claude Code.** Ses propres options sont celles du mod, dans `/config`.
- **Compacter en cas d’inactivité.** Claude Code le fait lui-même, après environ une heure.

## Coût et données

- **La page ne coûte rien.** Elle lit la consommation que Claude Code rapporte pour la session ; aucun appel de modèle, aucun appel réseau.
- **Un compactage coûte un appel de résumé**, lancé dans votre session comme s’il était tapé : environ $0.41 à 452k tokens sur Claude Opus 5.5 dans notre test en direct (aux prix de l’API).
- **Ce qu’il garde :** les options globales dans les réglages utilisateur de Claude Code (`/config`), et les deux jeux de réglages de cette session dans l’enregistrement de la session, dans le stockage propre du mod. Aucun texte de la conversation.
