import { createContext, useContext, useState, useEffect, type ReactNode } from 'react';
import { translations, defaultLanguage, Language, TranslationKey } from '../translations';

// Créer le contexte

// Cette interface définit la structure du contexte de langue avec :
// - language: la langue actuelle de l'application
// - setLanguage: une fonction pour changer la langue
// - t: une fonction de traduction qui prend une clé et retourne le texte traduit
interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void; 
  t: (key: TranslationKey) => string;
}

const LanguageContext = createContext<LanguageContextType>({
  language: defaultLanguage as Language, // Définit la langue par défaut comme valeur initiale
  setLanguage: () => {}, // Fonction vide qui sera remplacée par la vraie fonction pour changer la langue
  t: (key) => key, // Fonction de traduction par défaut qui retourne simplement la clé
});

// Fournisseur de langue
export const LanguageProvider = ({ children }: { children: ReactNode }) => {
  const [language, setLanguage] = useState<Language>(defaultLanguage as Language);

  // Charger la langue depuis localStorage au démarrage
  useEffect(() => {
    const savedLanguage = (localStorage.getItem('language') as Language) || defaultLanguage;
    setLanguage(savedLanguage);
  }, []);

  // Sauvegarder la langue dans localStorage quand elle change
  useEffect(() => {
    localStorage.setItem('language', language);
  }, [language]);

  // Fonction pour traduire un texte
  const t = (key: TranslationKey): string => translations[language][key];

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

// Hook personnalisé pour utiliser le contexte
export const useLanguage = () => useContext(LanguageContext);
