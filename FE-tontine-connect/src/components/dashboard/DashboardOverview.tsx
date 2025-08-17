import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { fetchUserGroups, fetchGroupTotalPaid } from '../services/Apis';
import { TrendingUp, Users, PiggyBank } from 'lucide-react';

interface Group {
  id: number;
  name: string;
  amountToContribute: number;
}

interface DashboardOverviewProps {
  groupsCount: number;
}

const DashboardOverview = ({ groupsCount }: DashboardOverviewProps) => {
  const [totalInvested, setTotalInvested] = useState<number>(0);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [userGroups, setUserGroups] = useState<Group[]>([]);

  useEffect(() => {
    async function loadFinancialData() {
      try {
        setIsLoading(true);
        
        // Récupérer la liste des groupes de l'utilisateur
        const groups = await fetchUserGroups();
        setUserGroups(groups);

        // Récupérer le total cotisé pour chaque groupe
        let totalAmount = 0;
        for (const group of groups) {
          const groupTotal = await fetchGroupTotalPaid(group.id);
          totalAmount += groupTotal;
        }
        
        setTotalInvested(totalAmount);
      } catch (error) {
        console.error("Erreur lors du chargement des données financières:", error);
      } finally {
        setIsLoading(false);
      }
    }

    loadFinancialData();
  }, []);

  // Calculer la cotisation mensuelle moyenne 
  const monthlyAverage = userGroups.reduce((sum, group) => sum + group.amountToContribute, 0);

  const stats = [
    {
      title: "Groupes actifs",
      value: groupsCount,
      icon: <Users className="h-5 w-5 text-indigo-600" />,
      bgColor: "bg-indigo-50"
    },
    {
      title: "Total investi",
      value: isLoading ? "..." : `${totalInvested.toLocaleString('fr-FR')} €`,
      icon: <PiggyBank className="h-5 w-5 text-green-600" />,
      bgColor: "bg-green-50"
    },
    {
      title: "Cotisation mensuelle",
      value: `${monthlyAverage.toLocaleString('fr-FR')} €`,
      icon: <TrendingUp className="h-5 w-5 text-purple-600" />,
      bgColor: "bg-purple-50"
    }
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {stats.map((stat, index) => (
          <motion.div
            key={stat.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className={`${stat.bgColor} rounded-lg p-6`}
          >
            <div className="flex items-center justify-between mb-4">
              <div className="p-2 rounded-lg bg-white bg-opacity-60">
                {stat.icon}
              </div>
            </div>
            <h3 className="text-gray-500 text-sm">{stat.title}</h3>
            <p className="text-2xl font-semibold mt-2">
              {isLoading && stat.title === "Total investi" ? (
                <div className="flex items-center gap-2">
                  <div className="w-5 h-5 border-t-2 border-indigo-600 rounded-full animate-spin"></div>
                  <span>Chargement...</span>
                </div>
              ) : (
                stat.value
              )}
            </p>
          </motion.div>
        ))}
      </div>

      {/* Intégrer le composant JoinGroupSection ici */}
    </div>
  );
};

export default DashboardOverview;
