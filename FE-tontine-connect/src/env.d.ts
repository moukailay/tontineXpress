/// <reference types="vite/client" />

interface ImportMetaEnv {
    readonly VITE_STRIPE_PUBLIC_KEY: string;
    // Ajoute toutes tes autres variables d’environnement ici :
    
    // readonly VITE_API_URL: string;
    // ...
  }
  
  interface ImportMeta {
    readonly env: ImportMetaEnv;
  }
  