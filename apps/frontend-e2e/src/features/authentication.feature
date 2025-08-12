# language: fr
Fonctionnalité: Authentification utilisateur
  En tant qu'utilisateur
  Je veux pouvoir me connecter avec Discord
  Afin d'accéder aux fonctionnalités de l'application

  Contexte:
    Étant donné que je suis sur la page d'accueil
    Et que je ne suis pas encore connecté

  Scénario: Connexion réussie avec Discord
    Quand je clique sur le bouton "Se connecter avec Discord"
    Alors je suis redirigé vers la page d'accueil
    Et je vois mon nom d'utilisateur "Test User E2E"
    Et le bouton de connexion a disparu
    Et je vois les informations de mon profil

  Scénario: Déconnexion de l'utilisateur
    Étant donné que je suis connecté
    Quand je clique sur mon profil utilisateur
    Et je clique sur "Se déconnecter"
    Alors je suis déconnecté
    Et le bouton "Se connecter avec Discord" réapparaît
    Et mes informations de profil disparaissent

  Scénario: Recherche de jeu en étant connecté
    Étant donné que je suis connecté
    Quand je recherche le jeu "Cyberpunk"
    Alors je vois les résultats de recherche
    Et je peux créer une annonce pour ce jeu