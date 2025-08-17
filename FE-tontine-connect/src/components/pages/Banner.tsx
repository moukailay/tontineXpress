import React from 'react';
import { useNavigate } from 'react-router-dom';

interface BannerProps {
  groupName: string;
  totalPaid: number;
}

const Banner: React.FC<BannerProps> = ({ groupName, totalPaid }) => {
  const navigate = useNavigate();

  // Données fictives pour la démo
  const totalMembers = 20;
  const totalContributions = 75; // en pourcentage
  const currentCycle = 15; // en jours

  // Nombre fictif de notifications
  const notificationsCount = 3;

  return (
    <div className="fixed top-0 left-0 w-full bg-gradient-to-r from-indigo-600 to-blue-500 text-white shadow-lg z-50">
      {/* Barre supérieure : Bouton retour + Titre du groupe + Notification */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2 flex items-center justify-between">
        {/* Bouton Retour */}
        <button
          onClick={() => navigate('/dashboard')}
          className="text-white font-medium hover:underline"
        >
          ← Retour
        </button>

        {/* Nom du groupe */}
        <h1 className="text-lg sm:text-2xl font-bold text-white">
          Détails du Groupe : {groupName}
        </h1>

        {/* Icône de notifications */}
        <div className="relative">
          <svg
            className="w-6 h-6 cursor-pointer"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M15 17h5l-1.405-1.405A2.032 
              2.032 0 0118.5 14H18v-2a2 2 0 00-2-2h-2V9.5
              A2.5 2.5 0 0011.5 7H9"
            />
          </svg>
          {/* Pastille de notification (si > 0) */}
          {notificationsCount > 0 && (
            <span className="absolute -top-2 -right-2 bg-red-600 text-white rounded-full px-1 text-xs">
              {notificationsCount}
            </span>
          )}
        </div>
      </div>

      {/* Barre inférieure : Statistiques (plus compact) */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-2">
        <div className="flex flex-col sm:flex-row justify-between items-center">
          {/* Titre des stats */}
          <div className="mb-2 sm:mb-0">
            <h2 className="text-md sm:text-xl font-bold">Statistiques du Groupe</h2>
            <p className="text-xs sm:text-sm">Aperçu des performances</p>
          </div>

          {/* Chiffres clés */}
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex flex-col items-center">
              <span className="text-lg sm:text-2xl font-bold">{totalMembers}</span>
              <span className="text-xs sm:text-sm">Membres</span>
            </div>
            <div className="flex flex-col items-center">
              <span className="text-lg sm:text-2xl font-bold">{totalContributions}%</span>
              <span className="text-xs sm:text-sm">Cotisations</span>
            </div>
            <div className="flex flex-col items-center">
              <span className="text-lg sm:text-2xl font-bold">{currentCycle}j</span>
              <span className="text-xs sm:text-sm">Cycle Actuel</span>
            </div>
          </div>
        </div>
        <div className="flex flex-col items-center">
          <span className="text-lg sm:text-2xl font-bold bg-yellow-300 text-black px-2 py-1 rounded animate-pulse">{totalPaid} $</span>
          <span className="text-xs sm:text-sm">Total Cotisé</span>
        </div>
      </div>
    </div>
  );
};

export default Banner;
