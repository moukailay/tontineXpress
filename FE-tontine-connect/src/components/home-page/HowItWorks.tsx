import { Users, Banknote, Award } from 'lucide-react';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';

export default function HowItWorks() {
  useTranslation();
  
  const steps = [
    {
      title: 'Rejoignez une tontine',
      description: 'Choisissez le type de tontine qui vous convient et rejoignez un groupe.',
      icon: Users,
      color: 'from-blue-500 to-blue-600'
    },
    {
      title: 'Cotisez régulièrement',
      description: 'Participez aux versements selon la fréquence définie par le groupe.',
      icon: Banknote,
      color: 'from-green-500 to-green-600'
    },
    {
      title: 'Recevez vos gains',
      description: 'Bénéficiez des retours sur investissement selon le type de tontine choisi.',
      icon: Award,
      color: 'from-purple-500 to-purple-600'
    }
  ];

  const containerVariants = {
    hidden: {}, 
    visible: {
      transition: {
        staggerChildren: 0.2
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 }
  };

  return (
    <section id="howto" className="py-24 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          className="text-center"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <h2 className="text-4xl font-extrabold text-gray-900 sm:text-5xl">
            Comment ça marche ?
          </h2>
          <p className="mt-4 max-w-2xl mx-auto text-xl text-gray-600">
            Trois étapes simples pour commencer votre parcours d'investissement
          </p>
        </motion.div>

        <motion.div
          className="mt-20 grid gap-8 md:grid-cols-3"
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
        >
          {steps.map((step, index) => {
            const Icon = step.icon;
            return (
              <motion.div
                key={index}
                className="relative group"
                variants={itemVariants}
                transition={{ duration: 0.5 }}
              >
                <div className="h-full bg-white rounded-2xl p-8 shadow-lg hover:shadow-xl transition-shadow">
                  <div className="absolute inset-0 rounded-2xl bg-gradient-to-r opacity-0 group-hover:opacity-5 transition-opacity" />
                  <motion.div
                    className={`inline-flex p-3 rounded-xl bg-gradient-to-r ${step.color} bg-opacity-10`}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <Icon className={`h-8 w-8 text-gradient-to-r ${step.color}`} />
                  </motion.div>
                  <h3 className="mt-6 text-2xl font-semibold text-gray-900">{step.title}</h3>
                  <p className="mt-4 text-gray-600 leading-relaxed">{step.description}</p>
                  <div className="mt-6">
                    <motion.button
                      className="inline-flex items-center text-sm font-medium text-indigo-600 hover:text-indigo-500"
                      whileHover={{ x: 5 }}
                      transition={{ type: "spring", stiffness: 400, damping: 10 }}
                    >
                      En savoir plus
                      <svg className="ml-1 h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                      </svg>
                    </motion.button>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
}