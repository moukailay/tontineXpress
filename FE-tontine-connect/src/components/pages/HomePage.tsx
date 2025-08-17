
import { useState, useEffect } from 'react';
import Header from '../home-page/Header';
import Hero from '../home-page/Hero';
import TontineOptions from '../home-page/TontineOptions';
import HowItWorks from '../home-page/HowItWorks';
import Footer from '../home-page/Footer';
import { ArrowUp } from 'lucide-react';

const HomePage = () => {
  const [showScrollButton, setShowScrollButton] = useState<boolean>(false);

  // Gestion du scroll pour afficher/masquer le bouton
  useEffect(() => {
    const handleScroll = () => {
      setShowScrollButton(window.scrollY > 300); // Affiche le bouton au-delà de 300px
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Fonction pour remonter en haut
  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    });
  };

  return (
    <div className="min-h-screen bg-white flex flex-col">
      {/* Header */}
      <Header />

      {/* Main Content */}
      <main className="flex-grow">
        <Hero />
        <TontineOptions />
        <HowItWorks />
      </main>

      {/* Footer */}
      <Footer />

      {/* Bouton Retour en Haut */}
      {showScrollButton && (
        <button
          onClick={scrollToTop}
          className="fixed bottom-6 right-6 z-50 w-12 h-12 flex items-center justify-center bg-indigo-600 text-white rounded-full shadow-lg hover:bg-indigo-700 transition-all duration-300"
          aria-label="Retour en haut"
        >
          <ArrowUp size={20} />
        </button>
      )}
    </div>
  );
};

export default HomePage;

