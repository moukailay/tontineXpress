

import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

const resources = {
  en: {
    translation: {
      home: 'Home',
      about: 'About',
      support: 'Support',
      login: 'Login',
      register: 'Register',
      welcomeTitle: 'Welcome to TontineHub',
      welcomeSubtitle: 'The Future of Collaborative Savings',
      tontineSubtitle: 'Join our community and discover a modern way to save and invest together',
      exploreTontines: 'Explore Tontines',
      howItWorks: 'How it Works',
      email: 'Email',
      password: 'Password',
      confirmPassword: 'Confirm Password',
      loginHere: 'Login here',
      sinscrire: 'Register',
      'pas encore inscrit?': 'Not registered yet?',
      dejaInscrit: 'Already have an account?'
    }
  },
  fr: {
    translation: {
      home: 'Accueil',
      about: 'À propos',
      support: 'Support',
      login: 'Connexion',
      register: 'Inscription',
      welcomeTitle: 'Bienvenue sur TontineHub',
      welcomeSubtitle: 'L\'avenir de l\'épargne collaborative',
      tontineSubtitle: 'Rejoignez notre communauté et découvrez une façon moderne d\'épargner et d\'investir ensemble',
      exploreTontines: 'Explorer les Tontines',
      howItWorks: 'Comment ça marche',
      email: 'Email',
      password: 'Mot de passe',
      confirmPassword: 'Confirmer le mot de passe',
      loginHere: 'Se connecter',
      sinscrire: 'S\'inscrire',
      'pas encore inscrit?': 'Pas encore inscrit ?',
      dejaInscrit: 'Déjà inscrit ?'
    }
  }
};

i18n
  .use(initReactI18next)
  .init({
    resources,
    lng: 'fr',
    fallbackLng: 'en',
    interpolation: {
      escapeValue: false
    }
  });

export default i18n;