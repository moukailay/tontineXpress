export const translations = {
    en: {
      home: "Home",
      about: "About",
      support: "Support",
      login: "Log In",
      signup: "Sign Up",
      noAccount: "No account?",
      registerHere: "Register here",
      alreadyHaveAccount: "Already have an account?",
      loginHere: "Login here",
    },
    fr: {
      home: "Accueil",
      about: "À propos",
      support: "Support",
      login: "Se connecter",
      signup: "S'inscrire",
      noAccount: "Pas de compte?",
      registerHere: "S'inscrire ici",
      alreadyHaveAccount: "Déjà un compte?",
      loginHere: "Se connecter ici",
    },
  } as const; // Utilise "as const" pour rendre les valeurs immuables
  
  export const defaultLanguage = "fr"; // Définit la langue par défaut
  
  // TypeScript : Types pour les clés des langues et des traductions
  export type Language = keyof typeof translations; // "en" | "fr"
  export type TranslationKey = keyof typeof translations["en"]; // "home" | "about" | ...
  
  