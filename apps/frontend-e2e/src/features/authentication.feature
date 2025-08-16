# language: fr
Fonctionnalité: Authentification utilisateur
  En tant qu'utilisateur
  Je veux pouvoir me connecter avec Discord
  Afin d'accéder aux fonctionnalités de l'application

  Contexte:
    Étant donné que je ne suis pas encore connecté

  Scénario: Connexion réussie avec Discord
    Quand je clique sur le bouton de connexion Discord
    Alors je vois mon nom d'utilisateur "Test User E2E"
    Et le bouton de connexion a disparu
    Et je vois les informations de mon profil
