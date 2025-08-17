import { Wallet, TrendingUp, Home } from 'lucide-react';
import { motion } from 'framer-motion';
import TontineCard from './TontineCard';

export default function TontineOptions() {
  const tontines = [
    {
      title: 'Tontine Standard',
      description: 'Économisez avec vos proches et recevez des paiements en fonction du tirage.',
      Icon: Wallet,
      color: 'from-blue-500 to-blue-600',
      features: [
        'Versements mensuels flexibles',
        'Tirage au sort équitable',
        'Groupe de 10 à 20 personnes',
        'Durée de 6 à 12 mois'
      ]
    },
    {
      title: 'Tontine Financière',
      description: 'Investissez en bourse en réinvestissant vos gains dans des actions.',
      Icon: TrendingUp,
      color: 'from-green-500 to-green-600',
      features: [
        'Investissement en bourse',
        'Gestion de portefeuille',
        'Dividendes trimestriels',
        'Support d\'experts financiers'
      ]
    },
    {
      title: 'Tontine Immobilière',
      description: 'Achetez des parts d\'immeubles et générez des revenus passifs.',
      Icon: Home,
      color: 'from-purple-500 to-purple-600',
      features: [
        'Investissement immobilier',
        'Revenus locatifs mensuels',
        'Gestion locative incluse',
        'Plus-value immobilière'
      ]
    }
  ];

  return (
    <section id="options" className="py-24 bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          className="text-center"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <h2 className="text-4xl font-extrabold text-gray-900 sm:text-5xl">
            Nos Types de Tontines
          </h2>
          <p className="mt-4 max-w-2xl mx-auto text-xl text-gray-600">
            Choisissez la tontine qui correspond le mieux à vos objectifs d'investissement
          </p>
        </motion.div>

        <div className="mt-20 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          {tontines.map((tontine, index) => (
            <TontineCard key={index} {...tontine} />
          ))}
        </div>
      </div>
    </section>
  );
}