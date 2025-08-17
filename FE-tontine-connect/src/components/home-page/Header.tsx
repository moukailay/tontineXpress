import { Menu, Search, Globe, X } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import LoginForm from './LoginForm';
import RegisterForm from './RegisterForm';

export default function Header() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const [showLanguageMenu, setShowLanguageMenu] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [isLoginMode, setIsLoginMode] = useState(true);
  const [showMobileMenu, setShowMobileMenu] = useState(false);

  const changeLanguage = (lang: 'fr' | 'en') => {
    i18n.changeLanguage(lang);
    setShowLanguageMenu(false);
  };

  const handleAuthSuccess = (success: boolean) => {
    if (success) {
      setShowAuthModal(false);
      if (isLoginMode) {
        navigate('/dashboard');
      } else {
        setIsLoginMode(true);
      }
    }
  };

  return (
    <header className="bg-white/80 backdrop-blur-md shadow-sm fixed w-full top-0 z-50">
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          <div className="flex items-center">
            <motion.div
              className="flex-shrink-0"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <h1 className="text-2xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
                TontineHub
              </h1>
            </motion.div>
            <div className="hidden md:block ml-10">
              <div className="flex items-center space-x-4">
                {['home', 'about', 'support'].map((item) => (
                  <motion.a
                    key={item}
                    href={`#${item}`}
                    className="text-gray-600 hover:text-indigo-600 px-3 py-2 rounded-md text-sm font-medium relative group"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    {t(item)}
                    <motion.div
                      className="absolute bottom-0 left-0 w-full h-0.5 bg-indigo-600 scale-x-0 group-hover:scale-x-100 transition-transform"
                      initial={false}
                    />
                  </motion.a>
                ))}
              </div>
            </div>
          </div>

          <div className="hidden md:flex items-center space-x-4">
            <motion.button
              className="text-gray-500 hover:text-indigo-600 p-2 rounded-full hover:bg-gray-100"
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
            >
              <Search className="h-5 w-5" />
            </motion.button>

            <div className="relative">
              <motion.button
                className="text-gray-500 hover:text-indigo-600 p-2 rounded-full hover:bg-gray-100"
                onClick={() => setShowLanguageMenu(!showLanguageMenu)}
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
              >
                <Globe className="h-5 w-5" />
              </motion.button>

              <AnimatePresence>
                {showLanguageMenu && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="absolute right-0 mt-2 w-48 rounded-md shadow-lg bg-white ring-1 ring-black ring-opacity-5"
                  >
                    {['fr', 'en'].map((lang) => (
                      <motion.button
                        key={lang}
                        className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-indigo-50"
                        onClick={() => changeLanguage(lang as 'fr' | 'en')}
                        whileHover={{ backgroundColor: '#EEF2FF' }}
                      >
                        {lang === 'fr' ? 'Français' : 'English'}
                      </motion.button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <motion.button
              onClick={() => setShowAuthModal(true)}
              className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white px-6 py-2 rounded-full text-sm font-medium hover:shadow-lg transition-shadow"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              {t('login')}
            </motion.button>
          </div>

          <div className="md:hidden">
            <motion.button
              onClick={() => setShowMobileMenu(!showMobileMenu)}
              className="text-gray-500 hover:text-indigo-600 p-2"
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
            >
              <Menu className="h-6 w-6" />
            </motion.button>
          </div>
        </div>
      </nav>

      <AnimatePresence>
        {showMobileMenu && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden bg-white border-t"
          >
            <div className="px-2 pt-2 pb-3 space-y-1">
              {['home', 'about', 'support'].map((item) => (
                <motion.a
                  key={item}
                  href={`#${item}`}
                  className="block px-3 py-2 rounded-md text-base font-medium text-gray-700 hover:text-indigo-600 hover:bg-indigo-50"
                  whileHover={{ x: 10 }}
                >
                  {t(item)}
                </motion.a>
              ))}
              <motion.button
                onClick={() => {
                  setShowAuthModal(true);
                  setShowMobileMenu(false);
                }}
                className="w-full text-left block px-3 py-2 rounded-md text-base font-medium text-white bg-indigo-600 hover:bg-indigo-700"
                whileHover={{ x: 10 }}
              >
                {t('login')}
              </motion.button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showAuthModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black bg-opacity-10 z-50 flex items-center justify-center"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white w-full max-w-md p-6 rounded-lg shadow-lg relative border-l-indigo-600"
              style={{
                maxHeight: '70vh',
                overflowY: 'auto',
                marginTop: '100px',
                marginBottom: 'auto',
              }}
            >
              {/* Titre et bouton "Fermer" */}
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold text-gray-800">
                  {isLoginMode ? t('login') : t('register')}
                </h2>
                <button
                  onClick={() => setShowAuthModal(false)}
                  className="text-gray-500 hover:text-gray-700"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Contenu du formulaire */}
              {isLoginMode ? (
                <LoginForm onLoginSuccess={handleAuthSuccess} />
              ) : (
                <RegisterForm onRegisterSuccess={handleAuthSuccess} />
              )}

              {/* Lien pour basculer entre Connexion et Inscription */}
              <div className="mt-4 text-center">
                <p className="text-sm text-gray-600">
                  {isLoginMode ? t('pas encore inscrit?') : t('dejaInscrit')}{' '}
                  <button
                    onClick={() => setIsLoginMode(!isLoginMode)}
                    className="text-indigo-600 hover:text-indigo-800 font-medium"
                  >
                    {isLoginMode ? t('sinscrire') : t('loginHere')}
                  </button>
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>


    </header>
  );
}