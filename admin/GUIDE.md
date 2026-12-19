# Espace admin Prism Up — mode d'emploi

Adresse : **https://prism-up.fr/admin** (fonctionne sur téléphone et ordinateur).

Ce que tu peux y modifier sans toucher au code :

| Rubrique | Ce qu'on y trouve |
|---|---|
| **Accueil** | Bandeau d'alerte, surprise (cadeau mystère), phrase d'accueil, articles de presse, partenaires |
| **Événements, stages et sorties** | Un événement par fiche : ajouter, dupliquer, chercher, filtrer |
| **Cours** | Planning, « Complet », tarifs, vacances, questions fréquentes |
| **L'association** | Membres du bureau, posts Instagram des profs |
| **Saisons** | Thèmes de Noël et d'Halloween (dates, neige, lutin, bandeau), noms des saisons passées |

> L'admin s'affiche en anglais ? Menu du compte (en haut à droite) → **Settings**
> → **Language** → **Français**.

Après **Enregistrer**, le site se met à jour en **1 à 2 minutes**.

---

## Qui peut modifier ?

Seules les personnes qui ont un compte GitHub **avec les droits sur le dépôt**
`prismup-thumeries/prism-up`. Un visiteur qui tombe sur /admin ne peut rien faire.

Chaque modification est enregistrée dans l'historique GitHub (qui, quoi, quand) :
en cas d'erreur, on peut toujours revenir en arrière.

---

## 1re connexion — pour toi (compte prismup-thumeries)

À faire **une seule fois par appareil** :

1. Sur GitHub (connecté avec le compte de l'asso) : photo de profil → **Settings**
   → tout en bas **Developer settings** → **Personal access tokens**
   → **Fine-grained tokens** → **Generate new token**.
2. Remplis :
   - **Token name** : `Admin site Prism Up`
   - **Expiration** : 1 an (tu en recréeras un l'an prochain)
   - **Repository access** : *Only select repositories* → `prism-up`
   - **Permissions → Repository permissions → Contents** : **Read and write**
3. **Generate token**, puis **copie** le code (il ne s'affiche qu'une fois).
4. Va sur **prism-up.fr/admin** → **Se connecter avec un jeton d'accès** → colle le code.

C'est tout : l'appareil reste connecté.

## Donner l'accès à un membre de l'asso

1. Le membre crée un compte gratuit sur github.com.
2. Toi : dépôt `prism-up` sur GitHub → **Settings** → **Collaborators**
   → **Add people** → son pseudo GitHub. Il accepte l'invitation reçue par e-mail.
3. Le membre crée sa clé : **Settings** → **Developer settings** →
   **Personal access tokens** → **Tokens (classic)** → **Generate new token (classic)** :
   - **Note** : `Admin site Prism Up`
   - **Expiration** : 1 an
   - **Scope** : coche seulement **public_repo**
     (ou **repo** si le dépôt est privé)
4. Il colle la clé sur **prism-up.fr/admin** → **Se connecter avec un jeton d'accès**.

**Retirer un accès** : Settings → Collaborators → **Remove**. Effet immédiat.

> ⚠️ Une clé d'accès, c'est comme un mot de passe : ne jamais la partager
> ni l'envoyer par message. Si elle fuite : GitHub → Personal access tokens → **Delete**.

---

## Agenda des parents (abonnement)

Sur la page Cours, chaque fiche a un bouton **« Ajouter ce cours à mon agenda »**
(et la page Événements propose l'agenda des événements). Les parents s'abonnent
une fois ; ensuite leur agenda se met à jour **tout seul**.

Ce qui le met à jour, depuis l'admin → **Cours** → **Planning des cours** :

- **Premier / dernier jour de cours** : début et fin de la saison.
- **Jours sans cours** : ajoute les vacances scolaires, jours fériés, jour du gala…
  Ils disparaissent automatiquement de l'agenda des parents.
- Les **événements** ajoutés dans **Événements** apparaissent aussi.

Après un enregistrement, GitHub régénère les agendas (1 à 3 minutes), puis
chaque téléphone les relit à son rythme (souvent dans l'heure, parfois jusqu'à
une journée sur Google Agenda).

> Ne renomme pas l'**identifiant** d'un cours : il sert d'adresse à l'agenda
> des parents abonnés.

## Les événements

- **Nouveau** (en haut à droite) crée une fiche vide.
- **Repartir d'un ancien événement** : ouvre-le → menu **⋯** → **Dupliquer**,
  change la date et le titre, puis **Enregistrer**.
- **Trier** → *Date, du plus récent au plus ancien* (l'admin s'en souvient).
- **Filtrer** → *À venir*, *Passés*, *Stages*… (les filtres se cumulent :
  décoche-les pour tout revoir). **Grouper** → par *Année* ou par *Type*.
- **Afficher sur le site en ligne** (en haut de la fiche) ouvre l'événement sur
  le site. Pour un nouvel événement, attends 1 à 2 minutes après l'enregistrement.
- Les nouvelles affiches sont rangées dans le dossier `images/evenements`.
- Un champ mal rempli (lien sans https://, heure « 17.30 » au lieu de « 17h30 »)
  est signalé en rouge et bloque l'enregistrement : rien ne casse sur le site.

## Boutique (t-shirt)

Rubrique **Boutique → T-shirt** :
- **Vente ouverte au public** : coche-la le jour où tout le monde peut acheter. Le message « réservé aux adhérents » disparaît.
- **Lien HelloAsso** : le formulaire de commande HelloAsso s'affiche directement en bas de la page.
- **Modèles** (Adulte, Enfant) : prix, couleur, photos (la 1re est la principale) et tableau des tailles.

## Thèmes de saison

Dans **Saisons** → **Thèmes de saison** : dates de début et de fin (format JJ/MM,
ex. 20/11), et des interrupteurs pour couper la neige, le lutin ou le bandeau.
Pour voir un thème à n'importe quelle date : `prism-up.fr/?theme=noel`
(ou `?theme=halloween`, et `?theme=aucun` pour revenir à la normale).

## Astuces

- **Bandeau d'alerte** : mets toujours une date dans « Afficher jusqu'au ».
  Le bandeau disparaît tout seul le lendemain, même si tu oublies de l'enlever.
- **Affiches** : envoie l'image telle quelle, elle est affichée en entier.
  Les photos sont réduites automatiquement à l'envoi.
- **Photos d'événement** : évite les photos posées au milieu d'un grand cadre
  vide (exports Canva) ; recadre-les avant.
- **Événement du même jour** : ils sont mis en avant côte à côte automatiquement.
- **Partenaires** : un logo sur fond clair (PNG) ; ajoute le lien de leur site
  pour qu'il soit cliquable. L'ordre de la liste est l'ordre d'affichage.
