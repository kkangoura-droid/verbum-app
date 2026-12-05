VERBUM — VERSION DE DÉMARRAGE
=============================

Application web progressive (PWA) en français, nouvelle identité claire, crème et sable.
Fonctions incluses :
- accueil et verset du jour
- navigation dans les 66 livres et chapitres de la Louis Segond 1910
- favoris et carnet de prières enregistrés sur l'appareil
- passages par thèmes
- questionnaire de bienvenue : situation spirituelle, tradition chrétienne, niveau et objectifs
- profil modifiable et enregistré localement
- rappels personnalisables avec notifications du navigateur lorsque l’application peut s’exécuter
- cache des chapitres consultés et téléchargement complet facultatif
- installation sur Android et iPhone via le navigateur

TEXTE BIBLIQUE
Louis Segond 1910 : domaine public. Source d'édition indiquée par eBible.org.
Les textes sont chargés par chapitre depuis l'API Midvash (version lsg).
Une connexion est nécessaire au premier chargement des chapitres. Pour un usage
totalement hors ligne, ouvrez Paramètres > Télécharger la Bible complète et
laissez le téléchargement se terminer avant de couper Internet.

LANCEMENT EN LOCAL (ordinateur)
1. Décompresser le ZIP.
2. Ouvrir un terminal dans le dossier VERBUM.
3. Lancer : python -m http.server 8000
4. Ouvrir http://localhost:8000

Ne pas ouvrir index.html directement en double-cliquant : les PWA et les
service workers exigent un serveur HTTP(S).

INSTALLATION SUR TÉLÉPHONE
L'application doit être publiée sur une adresse HTTPS (par exemple GitHub Pages).
Android : ouvrir le lien dans Chrome puis menu ⋮ > Installer l'application.
iPhone : ouvrir le lien dans Safari > Partager > Sur l'écran d'accueil.

IMPORTANT
- La version actuelle est une première base fonctionnelle, pas encore publiée.
- Les prières et favoris sont stockés localement dans le navigateur et ne sont
  pas synchronisés entre plusieurs appareils.
- Les polices distantes sont décoratives ; l'application reste lisible sans elles.
- L'API biblique est un service externe indépendant ; ses conditions peuvent évoluer.
- Les rappels utilisent les notifications du navigateur et ne sont pas garantis à heure exacte lorsque l’application est fermée. Pour des notifications fiables en arrière-plan, il faudra ajouter un service push.
- Le widget natif iPhone (WidgetKit) et le widget Android natif ne sont pas inclus dans cette version web ; ils nécessitent des composants mobiles natifs.
- Les choix de tradition servent à personnaliser les préférences, sans jugement ni classement entre confessions.
