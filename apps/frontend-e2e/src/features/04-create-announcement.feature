# language: fr
Fonctionnalité: Création et annulation d'annonce Minecraft
  En tant qu'utilisateur connecté
  Je veux créer une annonce pour Minecraft et l'annuler
  Afin de trouver d'autres joueurs avec qui jouer et avoir le droit de changer d'avis

  Contexte:
    Soit je suis sur la page d'accueil
    Et je suis connecté

  Scénario: Créer et annuler une annonce Minecraft avec succès
    Quand je recherche le jeu "Minecraft"
    Et j'attends que les résultats se chargent
    Alors je devrais voir le jeu "Minecraft" dans les résultats
    Quand je clique sur le jeu "Minecraft"
    Alors je devrais être sur la page du jeu "Minecraft"
    Quand je clique sur le bouton créer une annonce
    Alors je devrais voir la modale de formulaire de création d'une annonce
    Quand je crée une annonce avec:
      | titre             | Session de construction créative |
      | description       | Construisons ensemble!           |
      | nbWantedPlayers   | 4                                |
      | sessionDate       | demain                           |
      | estimatedDuration | 3                                |
      | tags              | Casual,Ranked                    |
    Et je valide le formulaire d'annonce
    Alors je devrais voir un message de succès
    Et je devrais voir ma nouvelle annonce dans la liste
    Quand je clique sur mon annonce
    Alors je devrais voir la modale de formulaire d'édition d'une annonce
    Quand je clique sur le bouton annuler l'annonce
    Alors je devrais voir un message de confirmation
    Quand je clique sur oui
    Alors je devrais voir un message de succès
    Et je ne devrais plus voir mon annonce dans la liste
