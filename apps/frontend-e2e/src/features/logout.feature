# language: fr
Fonctionnalité: Authentification utilisateur - Déconnexion
  En tant qu'utilisateur connecté
  Je veux pouvoir me déconnecter de l'application
  Afin de sécuriser ma session et protéger mes données

  Contexte:
    Étant donné que je suis connecté avec mon compte Discord

  Scénario: Déconnexion réussie de l'utilisateur
    Quand je clique sur mon profil utilisateur
    Et je clique sur "Déconnexion"
    Alors le bouton de connexion Discord réapparaît
    Et mes informations de profil disparaissent
    Et je vois un message de validation de ma déconnexion
