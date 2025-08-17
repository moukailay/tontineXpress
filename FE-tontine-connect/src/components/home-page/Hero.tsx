import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { useState } from 'react';
import RegisterModal from './RegisterModal';

export default function Hero() {
  const { t } = useTranslation();
  const [isRegisterModalOpen, setRegisterModalOpen] = useState<boolean>(false);

  const openModal = () => setRegisterModalOpen(true);
  const closeModal = () => setRegisterModalOpen(false);

  return (
    <div className="relative bg-black pt-16 pb-32 overflow-hidden">
      <video
        className="absolute top-0 left-0 w-full h-full object-cover z-0 opacity-60"
        src="src/assets/videoPub.mp4"
        autoPlay
        loop
        muted
        playsInline
      />
      <div className="absolute inset-0 bg-gradient-to-br from-black/70 via-black/50 to-transparent z-10"></div>

      <motion.div
        className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-16 text-center lg:pt-32 z-20"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
      >
        <motion.h1
          className="text-4xl tracking-tight font-extrabold text-white sm:text-5xl md:text-6xl lg:text-7xl"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.8 }}
        >
          <span className="block">{t('welcomeTitle')}</span>
          <span className="block bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">
            {t('welcomeSubtitle')}
          </span>
        </motion.h1>

        <motion.p
          className="mt-6 max-w-lg mx-auto text-xl text-gray-300 sm:max-w-3xl"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.8 }}
        >
          {t('tontineSubtitle')}
        </motion.p>

        <motion.div
          className="mt-10 flex flex-col sm:flex-row gap-4 justify-center items-center"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6, duration: 0.8 }}
        >
          <motion.a
            href="#options"
            className="w-full sm:w-auto px-8 py-3 text-base font-medium rounded-full text-white bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 shadow-lg hover:shadow-xl transition-all duration-300"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            {t('exploreTontines')}
          </motion.a>

          <motion.a
            href="#howto"
            className="w-full sm:w-auto px-8 py-3 text-base font-medium rounded-full text-gray-200 bg-white/10 hover:bg-white/20 backdrop-blur-sm transition-all duration-300"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            {t('howItWorks')}
          </motion.a>
        </motion.div>

        {/* Bouton S'inscrire */}
        <motion.div
          className="mt-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8, duration: 0.8 }}
        >
          <button
            onClick={openModal}
            className="px-8 py-3 text-lg font-bold text-white rounded-full bg-indigo-600 hover:bg-indigo-700 shadow-lg transition-all duration-300"
          >
            {t('sinscrire')}
          </button>
        </motion.div>
      </motion.div>

      {/* Modal d'inscription */}
      <RegisterModal
        open={isRegisterModalOpen}
        onClose={closeModal}
        onRegisterSuccess={(success) => {
          if (success) {
            console.log("Inscription réussie !");
          }
        }}
      />
    </div>
  );
}
