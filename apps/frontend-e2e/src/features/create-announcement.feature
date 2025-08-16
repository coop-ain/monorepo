# language: fr
Fonctionnalité: Création d'annonce Minecraft
  En tant qu'utilisateur connecté
  Je veux créer une annonce pour Minecraft
  Afin de trouver d'autres joueurs avec qui jouer

  Contexte:
    Soit je suis sur la page d'accueil
    Et je suis connecté

  Scénario: Créer une annonce Minecraft avec succès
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
