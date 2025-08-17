import { motion } from 'framer-motion';

const DashboardWelcomeSection = ({ 
  username, 
  className 
}: { 
  username: string | null;
  className?: string;
}) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    className={`${className} bg-gradient-to-br from-indigo-600 to-purple-700 shadow-xl rounded-xl md:rounded-2xl p-6 md:p-8`}
  >
    <div className="relative overflow-hidden">
      {/* Éléments d'arrière-plan animés */}
      <div className="absolute inset-0 opacity-50">
        <motion.div
          className="absolute w-64 h-64 bg-purple-300/20 rounded-full -top-16 -right-16"
          animate={{ scale: [0.8, 1.2] }}
          transition={{ duration: 8, repeat: Infinity, repeatType: 'mirror' }}
        />
        <motion.div
          className="absolute w-64 h-64 bg-indigo-300/20 rounded-full -bottom-16 -left-16"
          animate={{ scale: [1, 0.8] }}
          transition={{ duration: 8, delay: 2, repeat: Infinity, repeatType: 'mirror' }}
        />
      </div>

      {/* Contenu principal */}
      <div className="relative z-10 text-center space-y-4">
        <h1 className="text-2xl md:text-3xl font-bold text-white">
          Bienvenue, <br />
          <span className="bg-clip-text text-transparent bg-gradient-to-r from-amber-300 to-yellow-400">
            {username?.toUpperCase()}
          </span>
        </h1>
        <p className="text-indigo-100/90 font-medium md:text-lg">
          Gérez vos tontines et suivez vos investissements en temps réel
        </p>
      </div>
    </div>
  </motion.div>
);

export default DashboardWelcomeSection;