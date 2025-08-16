# language: fr
Fonctionnalité: Recherche de jeux
  En tant qu'utilisateur
  Je veux rechercher des jeux
  Afin de trouver les jeux qui m'intéressent

  Contexte:
    Soit je suis sur la page d'accueil

  Scénario: Rechercher un jeu populaire
    Quand je recherche des jeux avec "Cyberpunk 2077"
    Et j'attends que les résultats se chargent
    Alors je devrais voir des résultats de jeux
    Et le premier résultat devrait contenir "Cyberpunk"

  Scénario: Rechercher un jeu qui n'existe pas
    Quand je recherche des jeux avec "NonExistentGameXYZ123"
    Et j'attends que les résultats se chargent
    Alors je ne devrais voir aucun résultat

  Scénario: Une recherche vide devrait afficher tous les jeux
    Quand je vide le champ de recherche
    Et j'attends que les résultats se chargent
    Alors je devrais voir tous les jeux de la première page