
import { FileText, Users, PiggyBank, BellRing, Calendar, TrendingUp, Search, Filter, Grid, Plus, ChevronRight, Settings, Award, RefreshCw, BarChart2, DollarSign } from 'lucide-react';
import { fetchActiveGroupsCount } from '../services/Apis';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import JoinGroupSection from '../group/JoinGroupSection';
import DashboardWelcomeSection from './DashboardWelcomeSection';

export default function MainContent() {
  const [groupsCount, setGroupsCount] = useState<number>(0);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [activeView, setActiveView] = useState<'home' | 'activity' | 'stats'>('home');
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  
  const navigate = useNavigate();
  const username = localStorage.getItem('username');
  
  // Données  pour visualisation TODO: remplacer par des appels API réels
  const recentActivities = [
    { id: 1, type: 'payment', title: 'Cotisation reçue', group: 'Tontine Familiale', amount: 200, time: '2 heures', status: 'completed' },
    { id: 2, type: 'join', title: 'Nouveau membre', group: 'Épargne Collective', user: 'Sarah L.', time: '4 heures', status: 'info' },
    { id: 3, type: 'deadline', title: 'Échéance prochaine', group: 'Projet Immobilier', daysLeft: 2, time: '1 jour', status: 'warning' },
    { id: 4, type: 'payout', title: 'Tirage effectué', group: 'Club Investissement', winner: 'Thomas M.', amount: 1200, time: '2 jours', status: 'success' },
    { id: 5, type: 'payment', title: 'Cotisation reçue', group: 'Coopérative', amount: 150, time: '3 jours', status: 'completed' },
  ];
  
  // Statistiques  pour la vue Statistiques TODO: remplacer par des appels API réels
  const monthlyData = [
    { month: 'Jan', invested: 300, return: 0 },
    { month: 'Fév', invested: 600, return: 0 },
    { month: 'Mar', invested: 900, return: 320 },
    { month: 'Avr', invested: 1200, return: 450 },
    { month: 'Mai', invested: 1500, return: 680 },
    { month: 'Juin', invested: 1800, return: 920 },
  ];
  
  const groupsData = [
    { name: 'Tontine Familiale', contribution: 200, members: 12, cycle: 30, progress: 75 },
    { name: 'Épargne Collective', contribution: 150, members: 8, cycle: 15, progress: 60 },
    { name: 'Projet Immobilier', contribution: 500, members: 5, cycle: 60, progress: 40 },
  ];

  useEffect(() => {
    async function loadData() {
      setIsLoading(true);
      try {
        const results = await Promise.allSettled([
          fetchActiveGroupsCount(),
        ]);

        if (results[0].status === 'fulfilled') {
          setGroupsCount(results[0].value);
        }
      } catch (error) {
        console.error("Erreur de chargement :", error);
      } finally {
        setIsLoading(false);
      }
    }
    loadData();
  }, []);
  
  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      const count = await fetchActiveGroupsCount();
      setGroupsCount(count);
    } catch (error) {
      console.error("Erreur lors du rafraîchissement :", error);
    } finally {
      setTimeout(() => setIsRefreshing(false), 800); // Animation de rafraîchissement
    }
  };
  
  // Animation variants pour les transitions
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { 
      opacity: 1,
      transition: { 
        staggerChildren: 0.1
      }
    }
  };
  
  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: { 
      y: 0, 
      opacity: 1,
      transition: { type: 'spring', stiffness: 300, damping: 24 }
    }
  };
  
  // Fonctions de rendu pour chaque vue
  const renderHomeView = () => (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-6"
    >
      {/* Statistiques rapides */}
      <motion.div 
        variants={itemVariants}
        className="grid grid-cols-2 lg:grid-cols-4 gap-4"
      >
        <div className="bg-white rounded-xl shadow-sm p-4 flex flex-col">
          <div className="flex justify-between items-start">
            <div className="p-2 rounded-lg bg-indigo-50">
              <Users className="h-5 w-5 text-indigo-600" />
            </div>
            <span className="text-xs text-gray-400">Total</span>
          </div>
          <h3 className="mt-2 text-xs font-medium text-gray-500">Groupes actifs</h3>
          <div className="mt-1 flex items-end justify-between">
            <p className="text-2xl font-bold text-gray-800">{groupsCount}</p>
            <button 
              onClick={() => navigate('/groups')} 
              className="text-xs text-indigo-600 flex items-center hover:text-indigo-800"
            >
              Voir <ChevronRight className="w-3 h-3 ml-0.5" />
            </button>
          </div>
        </div>
        
        <div className="bg-white rounded-xl shadow-sm p-4 flex flex-col">
          <div className="flex justify-between items-start">
            <div className="p-2 rounded-lg bg-green-50">
              <PiggyBank className="h-5 w-5 text-green-600" />
            </div>
            <span className="text-xs text-gray-400">Total</span>
          </div>
          <h3 className="mt-2 text-xs font-medium text-gray-500">Cotisations</h3>
          <div className="mt-1 flex items-end justify-between">
            <p className="text-2xl font-bold text-gray-800">15 000€</p>
            <span className="text-xs text-green-600 flex items-center">
              +5% <TrendingUp className="w-3 h-3 ml-0.5" />
            </span>
          </div>
        </div>
        
        <div className="bg-white rounded-xl shadow-sm p-4 flex flex-col">
          <div className="flex justify-between items-start">
            <div className="p-2 rounded-lg bg-amber-50">
              <Calendar className="h-5 w-5 text-amber-600" />
            </div>
            <span className="text-xs text-gray-400">Prochain</span>
          </div>
          <h3 className="mt-2 text-xs font-medium text-gray-500">Échéance</h3>
          <div className="mt-1 flex items-end justify-between">
            <p className="text-2xl font-bold text-gray-800">2j</p>
            <span className="text-xs text-amber-600">Tontine Familiale</span>
          </div>
        </div>
        
        <div className="bg-white rounded-xl shadow-sm p-4 flex flex-col">
          <div className="flex justify-between items-start">
            <div className="p-2 rounded-lg bg-blue-50">
              <FileText className="h-5 w-5 text-blue-600" />
            </div>
            <span className="text-xs text-gray-400">En attente</span>
          </div>
          <h3 className="mt-2 text-xs font-medium text-gray-500">Transactions</h3>
          <div className="mt-1 flex items-end justify-between">
            <p className="text-2xl font-bold text-gray-800">5</p>
            <button className="text-xs text-blue-600 flex items-center hover:text-blue-800">
              Détails <ChevronRight className="w-3 h-3 ml-0.5" />
            </button>
          </div>
        </div>
      </motion.div>
      
      {/* Prochains paiements */}
      <motion.div variants={itemVariants} className="bg-white rounded-xl shadow-sm overflow-hidden">
        <div className="px-4 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 flex justify-between items-center">
          <h2 className="text-white font-medium">Prochains paiements</h2>
          <span className="text-xs bg-white bg-opacity-20 text-white px-2 py-1 rounded-full">3 à venir</span>
        </div>
        <div className="divide-y divide-gray-100">
          {groupsData.map((group, index) => (
            <div key={index} className="p-4 hover:bg-gray-50 transition-colors">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="font-medium text-gray-800">{group.name}</h3>
                  <p className="text-sm text-gray-500">Échéance dans {Math.floor(Math.random() * 10) + 1} jours</p>
                </div>
                <span className="font-bold text-gray-800">{group.contribution}€</span>
              </div>
              <div className="mt-2">
                <div className="w-full bg-gray-100 rounded-full h-1.5 mb-1">
                  <div 
                    className="h-1.5 rounded-full bg-gradient-to-r from-indigo-500 to-purple-500"
                    style={{ width: `${group.progress}%` }}
                  ></div>
                </div>
                <div className="flex justify-between items-center text-xs text-gray-500">
                  <span>Progression: {group.progress}%</span>
                  <span>{Math.floor(group.members * group.progress / 100)}/{group.members} membres</span>
                </div>
              </div>
            </div>
          ))}
        </div>
        <div className="p-4 bg-gray-50 text-center">
          <button 
            onClick={() => navigate('/payments')}
            className="text-indigo-600 text-sm font-medium hover:text-indigo-800"
          >
            Voir tous les paiements
          </button>
        </div>
      </motion.div>
      
      {/* Widget Rejoindre un Groupe */}
      <motion.div variants={itemVariants} className="bg-white rounded-xl shadow-sm overflow-hidden">
        <JoinGroupSection />
      </motion.div>
      
      {/* Activités récentes résumées */}
      <motion.div variants={itemVariants} className="bg-white rounded-xl shadow-sm overflow-hidden">
        <div className="flex justify-between items-center px-4 py-3 border-b border-gray-100">
          <h2 className="font-medium text-gray-800">Activités récentes</h2>
          <button 
            onClick={() => setActiveView('activity')}
            className="text-sm text-indigo-600 flex items-center"
          >
            Tout voir <ChevronRight className="w-4 h-4 ml-1" />
          </button>
        </div>
        <div className="divide-y divide-gray-100">
          {recentActivities.slice(0, 3).map((activity) => (
            <div key={activity.id} className="p-4 flex items-start gap-3">
              <div className={`p-2 rounded-full flex-shrink-0 ${
                activity.type === 'payment' ? 'bg-green-100 text-green-600' :
                activity.type === 'join' ? 'bg-blue-100 text-blue-600' :
                activity.type === 'deadline' ? 'bg-amber-100 text-amber-600' :
                'bg-purple-100 text-purple-600'
              }`}>
                {activity.type === 'payment' && <DollarSign className="w-4 h-4" />}
                {activity.type === 'join' && <Users className="w-4 h-4" />}
                {activity.type === 'deadline' && <Calendar className="w-4 h-4" />}
                {activity.type === 'payout' && <Award className="w-4 h-4" />}
              </div>
              <div className="flex-1">
                <p className="font-medium text-gray-800">{activity.title}</p>
                <p className="text-sm text-gray-500">{activity.group}</p>
                <div className="flex justify-between items-center mt-1">
                  <span className="text-xs text-gray-400">Il y a {activity.time}</span>
                  <span className={`text-xs px-2 py-0.5 rounded-full ${
                    activity.status === 'completed' ? 'bg-green-100 text-green-800' :
                    activity.status === 'warning' ? 'bg-amber-100 text-amber-800' :
                    activity.status === 'info' ? 'bg-blue-100 text-blue-800' :
                    'bg-purple-100 text-purple-800'
                  }`}>
                    {activity.status === 'completed' ? 'Complété' :
                     activity.status === 'warning' ? 'Urgent' :
                     activity.status === 'info' ? 'Nouveau' :
                     'Succès'}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </motion.div>
    </motion.div>
  );
  
  const renderActivityView = () => (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-6"
    >
      <motion.div variants={itemVariants} className="flex justify-between items-center">
        <h2 className="text-xl font-bold text-gray-800">Activités récentes</h2>
        <div className="flex items-center gap-2">
          <button className="p-2 bg-white rounded-full shadow-sm text-gray-600 hover:text-indigo-600">
            <Filter className="w-4 h-4" />
          </button>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input 
              type="text" 
              placeholder="Rechercher..." 
              className="pl-9 pr-4 py-2 bg-white rounded-full shadow-sm text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
        </div>
      </motion.div>
      
      <motion.div variants={itemVariants} className="bg-white rounded-xl shadow-sm overflow-hidden">
        <div className="divide-y divide-gray-100">
          {recentActivities.map((activity) => (
            <div key={activity.id} className="p-4 hover:bg-gray-50 transition-colors">
              <div className="flex items-start gap-4">
                <div className={`p-3 rounded-full ${
                  activity.type === 'payment' ? 'bg-green-100 text-green-600' :
                  activity.type === 'join' ? 'bg-blue-100 text-blue-600' :
                  activity.type === 'deadline' ? 'bg-amber-100 text-amber-600' :
                  'bg-purple-100 text-purple-600'
                }`}>
                  {activity.type === 'payment' && <DollarSign className="w-5 h-5" />}
                  {activity.type === 'join' && <Users className="w-5 h-5" />}
                  {activity.type === 'deadline' && <Calendar className="w-5 h-5" />}
                  {activity.type === 'payout' && <Award className="w-5 h-5" />}
                </div>
                <div className="flex-1">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="font-medium text-gray-800">{activity.title}</h3>
                      <p className="text-sm text-gray-500">{activity.group}</p>
                    </div>
                    <span className={`text-xs px-2 py-0.5 rounded-full ${
                      activity.status === 'completed' ? 'bg-green-100 text-green-800' :
                      activity.status === 'warning' ? 'bg-amber-100 text-amber-800' :
                      activity.status === 'info' ? 'bg-blue-100 text-blue-800' :
                      'bg-purple-100 text-purple-800'
                    }`}>
                      {activity.status === 'completed' ? 'Complété' :
                       activity.status === 'warning' ? 'Urgent' :
                       activity.status === 'info' ? 'Nouveau' :
                       'Succès'}
                    </span>
                  </div>
                  
                  <div className="mt-3 text-sm">
                    {activity.type === 'payment' && (
                      <p>Cotisation de <span className="font-medium">{activity.amount}€</span> reçue pour le groupe {activity.group}.</p>
                    )}
                    {activity.type === 'join' && (
                      <p><span className="font-medium">{activity.user}</span> a rejoint le groupe {activity.group}.</p>
                    )}
                    {activity.type === 'deadline' && (
                      <p>Échéance dans <span className="font-medium">{activity.daysLeft} jours</span> pour le groupe {activity.group}.</p>
                    )}
                    {activity.type === 'payout' && (
                      <p><span className="font-medium">{activity.winner}</span> a reçu un paiement de <span className="font-medium">{activity.amount}€</span>.</p>
                    )}
                  </div>
                  
                  <div className="mt-2 flex justify-between items-center">
                    <span className="text-xs text-gray-400">Il y a {activity.time}</span>
                    <button className="text-xs text-indigo-600 hover:text-indigo-800">Détails</button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
        
        <div className="p-4 bg-gray-50 text-center">
          <button className="text-indigo-600 text-sm font-medium hover:text-indigo-800">
            Charger plus d'activités
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
  
  const renderStatsView = () => (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-6"
    >
      <motion.div variants={itemVariants} className="flex justify-between items-center">
        <h2 className="text-xl font-bold text-gray-800">Statistiques</h2>
        <div className="flex items-center gap-2">
          <select className="px-3 py-2 bg-white rounded-lg shadow-sm text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500">
            <option>Cette année</option>
            <option>6 derniers mois</option>
            <option>30 derniers jours</option>
          </select>
        </div>
      </motion.div>
      
      {/* Graphique Performance */}
      <motion.div variants={itemVariants} className="bg-white rounded-xl shadow-sm p-4 overflow-hidden">
        <div className="flex justify-between items-center mb-4">
          <h3 className="font-medium text-gray-800">Performance</h3>
          <div className="flex items-center gap-3 text-sm">
            <div className="flex items-center">
              <div className="w-3 h-3 rounded-full bg-indigo-500 mr-1"></div>
              <span className="text-gray-600">Investissements</span>
            </div>
            <div className="flex items-center">
              <div className="w-3 h-3 rounded-full bg-green-500 mr-1"></div>
              <span className="text-gray-600">Retours</span>
            </div>
          </div>
        </div>
        
        <div className="h-60 md:h-72">
          {/* Ici nous simulons un graphique - dans un vrai projet, utilisez Recharts ou autre */}
          <div className="w-full h-full flex items-end space-x-4 pt-4">
            {monthlyData.map((data, i) => (
              <div key={i} className="flex-1 flex flex-col items-center">
                <div className="relative flex flex-col items-center w-full h-full">
                  <div 
                    className="absolute bottom-0 w-full max-w-[30px] rounded-t-md bg-indigo-500"
                    style={{ height: `${(data.invested / 2000) * 100}%` }}
                  ></div>
                  <div 
                    className="absolute bottom-0 w-full max-w-[30px] rounded-t-md bg-green-500 left-[60%]"
                    style={{ height: `${(data.return / 2000) * 100}%` }}
                  ></div>
                </div>
                <span className="mt-2 text-xs text-gray-600">{data.month}</span>
              </div>
            ))}
          </div>
        </div>
      </motion.div>
      
      {/* Statistiques par groupe */}
      <motion.div variants={itemVariants} className="bg-white rounded-xl shadow-sm overflow-hidden">
        <div className="px-4 py-3 border-b border-gray-100">
          <h3 className="font-medium text-gray-800">Statistiques par groupe</h3>
        </div>
        <div className="divide-y divide-gray-100">
          {groupsData.map((group, index) => (
            <div key={index} className="p-4 hover:bg-gray-50 transition-colors">
              <div className="flex justify-between items-start">
                <div>
                  <h4 className="font-medium text-gray-800">{group.name}</h4>
                  <div className="mt-1 flex items-center gap-4 text-xs text-gray-500">
                    <div className="flex items-center gap-1">
                      <Users className="w-3 h-3" />
                      <span>{group.members} membres</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      <span>Cycle de {group.cycle} jours</span>
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-bold text-gray-800">{group.contribution}€</div>
                  <div className="text-xs text-gray-500">par cycle</div>
                </div>
              </div>
              
              <div className="mt-3">
                <div className="w-full bg-gray-100 rounded-full h-1.5 mb-1">
                  <div 
                    className="h-1.5 rounded-full bg-gradient-to-r from-indigo-500 to-purple-500"
                    style={{ width: `${group.progress}%` }}
                  ></div>
                </div>
                <div className="flex justify-between items-center text-xs text-gray-500">
                  <span>Progression: {group.progress}%</span>
                  <span>{Math.floor(group.members * group.progress / 100)}/{group.members} membres</span>
                </div>
              </div>
              
              <div className="mt-3 grid grid-cols-3 gap-2 text-center">
                <div className="bg-gray-50 rounded-lg p-2">
                  <div className="text-xs text-gray-500">Total investi</div>
                  <div className="font-medium text-gray-800">{group.contribution * 6}€</div>
                </div>
                <div className="bg-gray-50 rounded-lg p-2">
                  <div className="text-xs text-gray-500">Retour estimé</div>
                  <div className="font-medium text-gray-800">{Math.round(group.contribution * 6 * 1.2)}€</div>
                </div>
                <div className="bg-gray-50 rounded-lg p-2">
                  <div className="text-xs text-gray-500">Tour restant</div>
                  <div className="font-medium text-gray-800">{Math.ceil(Math.random() * group.members)}e</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </motion.div>
    </motion.div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-indigo-50 pb-20">
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Section Bienvenue */}
        <DashboardWelcomeSection
          username={username || ''}
          className="sticky top-0 z-50 -mx-4 sm:mx-0 px-4 sm:px-6 mb-8"
        />
        
        {/* Header avec actions */}
        <div className="flex justify-between items-center mb-6">
          <div className="flex items-center gap-6">
            <button 
              onClick={() => setActiveView('home')} 
              className={`font-medium ${activeView === 'home' ? 'text-indigo-600' : 'text-gray-500'}`}
            >
              Tableau de bord
            </button>
            <button 
              onClick={() => setActiveView('activity')} 
              className={`font-medium ${activeView === 'activity' ? 'text-indigo-600' : 'text-gray-500'}`}
            >
              Activités
            </button>
            <button 
              onClick={() => setActiveView('stats')} 
              className={`font-medium ${activeView === 'stats' ? 'text-indigo-600' : 'text-gray-500'}`}
            >
              Statistiques
            </button>
          </div>
          
          <div className="flex items-center gap-2">
            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={handleRefresh}
              className={`p-2 rounded-full text-gray-400 hover:text-indigo-600 hover:bg-white transition-colors ${isRefreshing ? 'animate-spin text-indigo-600' : ''}`}
              disabled={isRefreshing}
            >
              <RefreshCw className="w-5 h-5" />
            </motion.button>
            <motion.button
              whileTap={{ scale: 0.9 }}
              className="p-2 rounded-full text-gray-400 hover:text-indigo-600 hover:bg-white transition-colors"
            >
              <Settings className="w-5 h-5" />
            </motion.button>
          </div>
        </div>
        
        {/* Contenu dynamique en fonction de la vue active */}
        <AnimatePresence mode="wait">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-12">
              <div className="w-12 h-12 border-t-2 border-b-2 border-indigo-600 rounded-full animate-spin mb-4"></div>
              <p className="text-gray-600">Chargement des données...</p>
            </div>
          ) : (
            activeView === 'home' ? renderHomeView() :
            activeView === 'activity' ? renderActivityView() :
            renderStatsView()
          )}
        </AnimatePresence>
      </main>
      
      {/* Barre de navigation mobile fixe */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 py-2 px-6 z-20 md:hidden">
        <div className="flex justify-between items-center">
          <button 
            onClick={() => setActiveView('home')}
            className={`flex flex-col items-center p-2 ${activeView === 'home' ? 'text-indigo-600' : 'text-gray-500'}`}
          >
            <Grid className="w-5 h-5" />
            <span className="text-xs mt-1">Accueil</span>
          </button>
          <button 
            onClick={() => setActiveView('activity')}
            className={`flex flex-col items-center p-2 ${activeView === 'activity' ? 'text-indigo-600' : 'text-gray-500'}`}
          >
            <BellRing className="w-5 h-5" />
            <span className="text-xs mt-1">Activités</span>
          </button>
          <button 
            onClick={() => navigate('/create-group')}
            className="flex flex-col items-center p-2 text-white bg-gradient-to-r from-indigo-600 to-purple-600 rounded-full shadow-lg -mt-6"
          >
            <Plus className="w-6 h-6" />
          </button>
          <button 
            onClick={() => setActiveView('stats')}
            className={`flex flex-col items-center p-2 ${activeView === 'stats' ? 'text-indigo-600' : 'text-gray-500'}`}
          >
            <BarChart2 className="w-5 h-5" />
            <span className="text-xs mt-1">Stats</span>
          </button>
          <button 
            onClick={() => navigate('/groups')}
            className="flex flex-col items-center p-2 text-gray-500"
          >
            <Users className="w-5 h-5" />
            <span className="text-xs mt-1">Groupes</span>
          </button>
        </div>
      </div>
      
      {/* Bouton d'action flottant (visible sur desktop uniquement) */}
      <motion.div
        className="fixed bottom-6 right-6 hidden md:block z-10"
        initial={{ opacity: 0, scale: 0 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.5 }}
      >
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => navigate('/create-group')}
          className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-full shadow-lg"
        >
          <Plus className="w-5 h-5" />
          <span className="font-medium">Créer un groupe</span>
        </motion.button>
      </motion.div>
      
      {/* Notifications */}
      <div className="fixed bottom-20 right-6 z-20 space-y-2">
        {/* Ici vous pouvez ajouter des notifications toast si nécessaire */}
      </div>
    </div>
  );
}