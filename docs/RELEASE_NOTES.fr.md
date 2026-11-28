# Notes de version

## 0.1.1 (2026-11-23)

Correctifs issus d’un test en conditions réelles de la première version, plus une nouvelle langue.

- **Les changements de thème atteignent le HUD aussitôt.** Le look (thème, mouvement réduit) est lu chaque seconde, si bien que `/theme` recolore le Forge HUD en une seconde au lieu de 10 au plus.
- **La ligne au-dessus du prompt** (panneau fermé) est réécrite à la suite de celle de token-weather : le mot météo, la part du contexte, la courbe et le changement du dernier tour, avec la barre de contexte à la place des bandes de token-weather. Quand la ligne propre à token-weather est à l’écran, la nôtre s’efface ; la partie des agents ne s’affiche que tant que quelque chose travaille ou attend.
- **La pagination au clavier garde l’anneau de focus sur les boutons de pagination.** Appuyer plusieurs fois sur `▼` fait avancer les pages, `+ n autres` atterrit sur `▼`, et l’anneau ne saute plus sur le `✎` d’une ligne ni sur la ligne des touches.
- **Une nouvelle option, Intervalle des notifications** (page des notifications et `/config`) : le temps entre deux notifications d’un même type, `0`, `5`, `10` (par défaut), `20`, `30` ou `60` s. C’était un 30 s fixe, qui retenait trop longtemps un second « Tour terminé ». La retenue de l’hôte suit l’intervalle.
- **La fin du tour principal ne notifie et ne sonne que pour un tour que vous avez lancé.** Appuyer sur Échap, ou le réveil d’une tâche d’arrière-plan ou d’un prompt planifié, termine un tour en silence.
- **Le travail qui traverse `/clear` ou `/resume` n’est plus perdu.** Les exécutions de workflow en cours (entières, avec leurs agents terminés) et les agents en cours passent dans le nouvel arbre.
- **Un agent qui attend votre permission s’affiche désormais comme en attente.** La liste du moteur signale un tel agent comme en cours pendant tout le dialogue, si bien que la ligne gardait le spinner. Maintenant la ligne affiche le `‖` jaune clignotant environ une seconde après l’ouverture du dialogue, avec l’entrée du journal, le sonar et la notification « Agent en attente », et reprend le travail quand vous répondez. En mode auto, les décisions du classificateur n’affichent aucune attente.
- **Le croate** (`hr`) rejoint les langues : 24 au total.
- Notes de version (ce fichier) et la ligne de version de l’aide.

## 0.1.0 (2026-11-20)

Première version.

- Le panneau latéral **Agent Tree // Forge** : les agents de la session en arbre vivant, avec l’en-tête (modèle, effort, contexte, limites, advisor, équipe), le journal et la ligne des touches.
- Des panneaux de choix pour le modèle principal, l’effort et l’advisor, pour les nouveaux sous-agents, et pour un sous-agent en cours ; des messages à un sous-agent.
- Les exécutions de workflow en une ligne chacune, repliées ou ouvertes ; tout l’arbre page par page.
- Le look Forge HUD avec son mouvement, et des sons sci-fi.
- Des notifications (le canal de notification propre à la personne, une notification Windows là où Claude Code n’en a pas), chaque événement avec son propre interrupteur.
- 23 langues, des thèmes clair et sombre, un interrupteur de mouvement réduit.
- Une vérification quotidienne facultative d’une version plus récente, désactivée avec l’option Mise à jour auto.
