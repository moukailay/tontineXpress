import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  fetchAdminGroupRequests, 
  processJoinRequest, 
  fetchGroupTotalPaid, 
  checkUserPaymentStatus,
  fetchMemberStatuses,
  fetchGroupStatistics
} from '../services/Apis';
import { GroupJoinRequestDTO } from '../types';
import PaymentModal from '../payment/PaymentModal';
import OrderPassage from '../pages/OrderPassageProps';
import AddMemberToGroup from './AddMemberToGroup';
import { CreditCard } from 'lucide-react';
import DisbursementsTab from '../pages/DisbursementsTab';
import ChatSection from '../chat/ChatSection';

// Icons
import {
  ArrowLeft, Calendar, DollarSign, Users, Clock,
  CheckCircle, AlertCircle, XCircle, Plus, Settings, RefreshCw,
  BarChart2, ChevronDown, Gift, Award, Sliders
} from 'lucide-react';

interface GroupDetailsProps {
  name: string;
  cycleDuration: number;
  amountToContribute: number;
  adminUsername: string;
  memberUsernames: string[];
}

// Types pour les statistiques et statuts
type MemberStatus = 'paid' | 'pending' | 'overdue';

interface MemberStatusData {
  [username: string]: MemberStatus;
}

interface GroupStatistics {
  totalCollected: number;
  participationRate: number;
  completedCycles: number;
  totalCycles: number;
  nextCycleDays: number;
  averageContribution: number;
}

const GroupDetails: React.FC = () => {
  // Récupération de l'id du groupe depuis l'URL
  const { groupId } = useParams<{ groupId: string }>();
  const [group, setGroup] = useState<GroupDetailsProps | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const navigate = useNavigate();
  const [isCreatingIntent, setIsCreatingIntent] = useState(false);
  const [, setDeleteGroup] = useState(false);
  const [, setError] = useState<string | null>(null);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [hasPaid, setHasPaid] = useState(false);
  const [pendingRequests, setPendingRequests] = useState<GroupJoinRequestDTO[]>([]);
  const [showBackToTop, setShowBackToTop] = useState(false);
  const [notifications, setNotifications] = useState<Array<{ id: number; message: string; type: 'success' | 'error'; }>>([]);
  const [totalPaid, setTotalPaid] = useState<number>(0);
  const [isAddMemberModalOpen, setIsAddMemberModalOpen] = useState(false);
  const [selectedMember, setSelectedMember] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'overview' | 'members' | 'schedule' | 'stats' | 'disbursements' | 'chat'>('overview');
  const [unreadMessagesCount, setUnreadMessagesCount] = useState<number>(0);
  
  // États pour les vraies données
  const [memberStatuses, setMemberStatuses] = useState<MemberStatusData>({});
  const [groupStatistics, setGroupStatistics] = useState<GroupStatistics>({
    totalCollected: 0,
    participationRate: 0,
    completedCycles: 0,
    totalCycles: 0,
    nextCycleDays: 0,
    averageContribution: 0
  });

  // État détaillé du statut de paiement
  const [paymentStatusDetails, setPaymentStatusDetails] = useState<{
    status: 'paid' | 'pending' | 'required';
    nextPaymentDate?: string;
    daysRemaining?: number;
  }>({ status: 'required' });

  const isAdmin = group?.adminUsername === localStorage.getItem('username');
  const username = localStorage.getItem('username');

  // Récupérer le montant total payé pour le groupe
  useEffect(() => {
    async function loadTotalPaid() {
      try {
        if (!groupId) return;
        const parsedId = parseInt(groupId, 10);
        if (isNaN(parsedId)) return;

        console.log(`Récupération du total payé pour le groupe ${parsedId}...`);
        const total = await fetchGroupTotalPaid(parsedId);
        console.log('Total payé récupéré:', total);
        setTotalPaid(total);
        
        // Mettre à jour aussi la statistique correspondante
        setGroupStatistics(prev => ({
          ...prev,
          totalCollected: total
        }));
      } catch (err) {
        console.error("Erreur lors de la récupération du total payé :", err);
      }
    }

    loadTotalPaid();

    // Polling toutes les 30s pour mettre à jour le total
    const intervalId = setInterval(() => {
      loadTotalPaid();
    }, 30000);

    return () => clearInterval(intervalId);
  }, [groupId]);

  // Vérifier si le groupe existe
  if (!groupId) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="bg-white p-8 rounded-xl shadow-lg">
          <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-center text-gray-800">Groupe non trouvé</h2>
          <p className="text-gray-600 mt-2 text-center">L'identifiant du groupe est manquant.</p>
          <button
            onClick={() => navigate('/dashboard')}
            className="mt-4 w-full bg-indigo-600 text-white py-2 rounded-lg hover:bg-indigo-700 transition-colors"
          >
            Retour au tableau de bord
          </button>
        </div>
      </div>
    );
  }

  // Écoute du scroll pour afficher le bouton "Retour en haut"
  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > window.innerHeight / 2) {
        setShowBackToTop(true);
      } else {
        setShowBackToTop(false);
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Charger les statuts des membres
  const fetchAllMemberStatuses = async (groupIdParam: number) => {
    try {
      // Si vous n'avez pas encore d'API pour cela, vous pouvez commenter cette ligne
      // et utiliser la solution temporaire ci-dessous
      const statuses = await fetchMemberStatuses(groupIdParam);
      setMemberStatuses(statuses);
      
      // Solution temporaire si l'API n'existe pas encore
      /*
      const tempStatuses: MemberStatusData = {};
      if (group) {
        group.memberUsernames.forEach(member => {
          // Par défaut, définir tous les membres comme non payés
          tempStatuses[member] = 'overdue';
        });
        
        // Si l'utilisateur actuel a payé, le marquer comme payé
        if (username && hasPaid) {
          tempStatuses[username] = 'paid';
        }
        
        setMemberStatuses(tempStatuses);
      }
      */
    } catch (error) {
      console.error("Erreur lors de la récupération des statuts des membres:", error);
    }
  };

  // Fonction pour récupérer les statistiques du groupe
  const fetchStatistics = async (groupIdParam: number) => {
    try {
      // Si vous n'avez pas encore d'API pour cela, vous pouvez commenter cette ligne
      // et utiliser la solution temporaire ci-dessous
      const stats = await fetchGroupStatistics(groupIdParam);
      setGroupStatistics(stats);
      
      // Solution temporaire si l'API n'existe pas encore
      if (group) {
        const paidMembers = Object.values(memberStatuses).filter(status => status === 'paid').length;
        const totalMembers = group.memberUsernames.length;
        const participationRate = totalMembers > 0 ? Math.round((paidMembers / totalMembers) * 100) : 0;
        
        const tempStats: GroupStatistics = {
          totalCollected: totalPaid,
          participationRate: participationRate,
          completedCycles: 4, // Valeur temporaire
          totalCycles: 12, // Valeur temporaire
          nextCycleDays: 8, // Valeur temporaire
          averageContribution: totalMembers > 0 ? totalPaid / totalMembers : 0
        };
        
        setGroupStatistics(tempStats);
      }
    } catch (error) {
      console.error("Erreur lors de la récupération des statistiques:", error);
    }
  };

  // Fonction pour récupérer le statut de paiement de l'utilisateur actuel
  const fetchPaymentStatus = async () => {
    try {
      if (!groupId) return;
      const parsedId = parseInt(groupId, 10);
      if (isNaN(parsedId)) return;

      // Utiliser l'API pour vérifier si l'utilisateur a payé
      console.log(`Vérification du statut de paiement pour le groupe ${parsedId}...`);
      const userHasPaid = await checkUserPaymentStatus(parsedId);
      console.log('Statut de paiement reçu:', userHasPaid);
      setHasPaid(userHasPaid);

      // Calculer la date du prochain paiement si l'utilisateur a payé
      if (userHasPaid && group) {
        // Date du prochain cycle (aujourd'hui + durée du cycle)
        const nextDate = new Date();
        nextDate.setDate(nextDate.getDate() + group.cycleDuration);

        setPaymentStatusDetails({
          status: 'paid',
          nextPaymentDate: nextDate.toLocaleDateString(),
          daysRemaining: group.cycleDuration
        });
        
        // Si l'utilisateur actuel a payé, mettre à jour son statut dans memberStatuses
        if (username) {
          setMemberStatuses(prev => ({
            ...prev,
            [username]: 'paid'
          }));
        }
      } else {
        // Dans le futur, vérifier s'il y a un paiement en attente
        setPaymentStatusDetails({
          status: 'required'
        });
        
        // Si l'utilisateur actuel n'a pas payé, mettre à jour son statut dans memberStatuses
        if (username) {
          setMemberStatuses(prev => ({
            ...prev,
            [username]: 'overdue'
          }));
        }
      }
    } catch (error) {
      console.error("Erreur lors de la récupération du statut de paiement:", error);
      setPaymentStatusDetails({ status: 'required' });
    }
  };

  // Charger les détails du groupe et les demandes d'adhésion
  useEffect(() => {
    if (!groupId) {
      setLoading(false);
      return;
    }

    const parsedId = parseInt(groupId, 10);
    if (isNaN(parsedId)) {
      setLoading(false);
      return;
    }

    const fetchGroupDetails = async () => {
      try {
        const token = localStorage.getItem('token');
        if (!token) return;

        console.log(`Récupération des détails du groupe ${parsedId}...`);
        const response = await fetch(`http://localhost:8080/groups/${parsedId}`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (!response.ok) {
          throw new Error('Erreur de récupération du groupe');
        }

        const data: GroupDetailsProps = await response.json();
        console.log('Détails du groupe reçus:', data);
        setGroup(data);

        // Charger le statut de paiement et autres informations une fois le groupe chargé
        await fetchPaymentStatus();
        await fetchAllMemberStatuses(parsedId);
        await fetchStatistics(parsedId);

        // Si l'utilisateur connecté est l'admin, charger les demandes en attente
        if (data.adminUsername === localStorage.getItem('username')) {
          const requests = await fetchAdminGroupRequests('PENDING');
          setPendingRequests(requests.filter(r => r.groupName === data.name));
        }
      } catch (error) {
        console.error("Erreur lors du chargement des détails du groupe:", error);
        setError("Impossible de charger les détails du groupe. Veuillez ressayer plus tard.");
      } finally {
        setLoading(false);
      }
    };

    fetchGroupDetails();
  }, [groupId, username]);

  // Actualiser le nombre de messages non lus
  const handleUnreadMessagesUpdate = (count: number) => {
    setUnreadMessagesCount(count);
  };

  // Actualiser le statut de paiement
  const handleRefreshStatus = () => {
    fetchPaymentStatus();
  };

  // Traiter une demande d'adhésion
  const handleRequestAction = async (requestId: number, status: 'APPROVED' | 'REJECTED') => {
    try {
      // Trouver la demande avant suppression
      const request = pendingRequests.find(req => req.requestId === requestId);
      if (!request) return;

      await processJoinRequest(requestId, status);

      // Mettre à jour la liste des demandes
      setPendingRequests(prev => prev.filter(req => req.requestId !== requestId));

      // Notification de succès
      const successMessage = status === 'APPROVED'
        ? `${request.applicantUsername} a bien été ajouté au groupe ${group?.name}`
        : `Demande de ${request.applicantUsername} rejetée`;

      const successNotification = {
        id: Date.now(),
        message: successMessage,
        type: 'success' as const
      };

      setNotifications(prev => [...prev, successNotification]);

      // Suppression automatique après 7s
      setTimeout(() => {
        setNotifications(prev => prev.filter(n => n.id !== successNotification.id));
      }, 7000);

    } catch (error) {
      // Notification d'erreur
      const errorMessage = error instanceof Error
        ? error.message
        : 'Erreur lors du traitement de la demande';

      const errorNotification = {
        id: Date.now(),
        message: errorMessage,
        type: 'error' as const
      };

      setNotifications(prev => [...prev, errorNotification]);

      setTimeout(() => {
        setNotifications(prev => prev.filter(n => n.id !== errorNotification.id));
      }, 5000);
    }
  };

  // Affichage d'un écran de chargement
  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-indigo-50 to-blue-50">
        <div className="w-16 h-16 relative animate-spin">
          <div className="absolute inset-0 rounded-full border-4 border-t-indigo-600 border-indigo-100"></div>
        </div>
        <p className="mt-4 text-lg font-medium text-indigo-800">Chargement des détails du groupe...</p>
      </div>
    );
  }

  // Message si aucun groupe n'est trouvé
  if (!group) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="bg-white p-8 rounded-xl shadow-lg max-w-md w-full">
          <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-center text-gray-800">Groupe non trouvé</h2>
          <p className="text-gray-600 mt-2 text-center">Aucun détail disponible pour ce groupe.</p>
          <button
            onClick={() => navigate('/dashboard')}
            className="mt-6 w-full bg-indigo-600 text-white py-3 rounded-lg hover:bg-indigo-700 transition-colors font-medium"
          >
            Retour au tableau de bord
          </button>
        </div>
      </div>
    );
  }

  // Suppression du groupe (action admin)
  const handleDeleteGroup = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        console.error('Token non disponible. Veuillez vous reconnecter.');
        return;
      }

      const response = await fetch(`http://localhost:8080/groups/${groupId}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error('Erreur lors de la suppression du groupe');
      }

      navigate('/dashboard');
      setDeleteGroup(true);
    } catch (error) {
      setError('Erreur lors de la suppression du groupe');
    }
  };

  // Détermine le style du badge selon le statut du membre
  const getStatusStyles = (username: string) => {
    const status = memberStatuses[username] || 'overdue';
    switch (status) {
      case 'paid':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'pending':
        return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'overdue':
      default:
        return 'bg-red-100 text-red-800 border-red-200';
    }
  };

  // Ouvre la modal de paiement
  const handleOpenPaymentModal = () => {
    if (!isCreatingIntent) {
      setIsCreatingIntent(true);
      setIsPaymentModalOpen(true);
    }
  };

  // Ferme la modal de paiement
  const handleClosePaymentModal = () => {
    setIsPaymentModalOpen(false);
    setIsCreatingIntent(false);
  };

  // Traitement en cas de succès du paiement
  const handlePaymentSuccess = () => {
    setHasPaid(true);
    setIsCreatingIntent(false);
    handleClosePaymentModal();
    
    // Mettre à jour le statut dans les données membres
    if (username) {
      setMemberStatuses(prev => ({
        ...prev,
        [username]: 'paid'
      }));
    }
    
    // Mettre à jour les détails du statut de paiement
    if (group) {
      const nextDate = new Date();
      nextDate.setDate(nextDate.getDate() + group.cycleDuration);
      
      setPaymentStatusDetails({
        status: 'paid',
        nextPaymentDate: nextDate.toLocaleDateString(),
        daysRemaining: group.cycleDuration
      });
    }
    
    // Afficher notification de succès
    const successNotification = {
      id: Date.now(),
      message: "Paiement réussi ! Votre cotisation a été enregistrée.",
      type: 'success' as const
    };
    setNotifications(prev => [...prev, successNotification]);
    setTimeout(() => {
      setNotifications(prev => prev.filter(n => n.id !== successNotification.id));
    }, 5000);
    
    // Rafraîchir les statistiques
    if (groupId) {
      const parsedId = parseInt(groupId, 10);
      if (!isNaN(parsedId)) {
        fetchGroupTotalPaid(parsedId).then(total => {
          setTotalPaid(total);
          fetchStatistics(parsedId);
        });
      }
    }
  };

  // Gérer l'ouverture de la modal d'ajout de membre
  const handleAddMemberClick = () => {
    setIsAddMemberModalOpen(true);
  };

  // Gérer la fermeture de la modal d'ajout de membre
  const handleCloseAddMemberModal = () => {
    setIsAddMemberModalOpen(false);
  };

  // Gérer l'ajout d'un membre
  const handleMemberAdded = (user: { id: number; name: string }) => {
    setIsAddMemberModalOpen(false);
    
    // Ajouter le nouveau membre à la liste et initialiser son statut
    if (group) {
      // Cette mise à jour ne sera pas immédiatement visible car nous devons recharger le groupe
      // depuis le serveur pour obtenir la liste mise à jour des membres
      setMemberStatuses(prev => ({
        ...prev,
        [user.name]: 'overdue' // Par défaut, un nouveau membre n'a pas encore payé
      }));
    }
    
    // Notification de succès
    const successNotification = {
      id: Date.now(),
      message: `${user.name} a été ajouté au groupe avec succès !`,
      type: 'success' as const
    };
    setNotifications(prev => [...prev, successNotification]);
    setTimeout(() => {
      setNotifications(prev => prev.filter(n => n.id !== successNotification.id));
    }, 5000);
    
    // Recharger les détails du groupe pour obtenir la liste mise à jour des membres
    if (groupId) {
      const parsedId = parseInt(groupId, 10);
      if (!isNaN(parsedId)) {
        const token = localStorage.getItem('token');
        if (token) {
          fetch(`http://localhost:8080/groups/${parsedId}`, {
            headers: { Authorization: `Bearer ${token}` },
          })
            .then(response => {
              if (response.ok) return response.json();
              throw new Error('Erreur lors du rechargement des détails du groupe');
            })
            .then((data: GroupDetailsProps) => {
              setGroup(data);
              fetchStatistics(parsedId);
            })
            .catch(error => {
              console.error("Erreur lors du rechargement des détails du groupe:", error);
            });
        }
      }
    }
  };

  // Navigation retour
  const handleBack = () => {
    navigate(-1);
  };

  // Calculer le taux de participation réel
  const calculateGroupProgress = (): number => {
    if (!group) return 0;
    
    // Utiliser les statistiques du groupe si disponibles
    if (groupStatistics && groupStatistics.participationRate > 0) {
      return groupStatistics.participationRate;
    }
    
    // Sinon, calculer à partir des statuts des membres
    const totalMembers = group.memberUsernames.length;
    if (totalMembers === 0) return 0;

    const paidMembers = group.memberUsernames.filter(
      username => memberStatuses[username] === 'paid'
    ).length;

    return Math.round((paidMembers / totalMembers) * 100);
  };

  const groupProgress = calculateGroupProgress();

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-blue-50">
      {/* Header avec effet parallaxe */}
      <motion.header
        className="relative bg-gradient-to-r from-indigo-600 to-purple-600 text-white py-6 px-4 sm:px-6 md:py-12 overflow-hidden"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5 }}
      >
        {/* Éléments décoratifs (cercles) */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-10 -left-10 w-40 h-40 bg-white opacity-10 rounded-full"></div>
          <div className="absolute top-20 right-10 w-20 h-20 bg-white opacity-10 rounded-full"></div>
          <div className="absolute bottom-5 left-1/4 w-30 h-30 bg-white opacity-5 rounded-full"></div>
        </div>

        {/* Contenu du header */}
        <div className="relative z-10 max-w-7xl mx-auto">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <button
              onClick={handleBack}
              className="flex items-center space-x-2 text-indigo-100 hover:text-white transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
              <span className="font-medium">Retour</span>
            </button>
            <div className="flex-grow"></div>
            {/* Statistiques */}
            <div className="flex items-center gap-2 px-4 py-2 bg-white bg-opacity-20 backdrop-blur-sm rounded-full">
              <Award className="w-5 h-5 text-yellow-300" />
              <span className="font-bold">{groupProgress}%</span>
              <span className="text-sm text-indigo-100">Progrès du groupe</span>
            </div>
            <div className="flex items-center gap-2 px-4 py-2 bg-white bg-opacity-20 backdrop-blur-sm rounded-full">
              <Sliders className="w-5 h-5 text-yellow-300" />
              <span className="font-bold">{group.memberUsernames.length}</span>
              <span className="text-sm text-indigo-100">Membres</span>
            </div>
            {totalPaid > 0 && (
              <div className="flex items-center gap-2 px-4 py-2 bg-white bg-opacity-20 backdrop-blur-sm rounded-full">
                <DollarSign className="w-5 h-5 text-yellow-300" />
                <span className="font-bold">{totalPaid} $</span>
                <span className="text-sm text-indigo-100">Total cotisé</span>
              </div>
            )}
          </div>
          <div className="mt-4 flex items-center gap-2">
            <div className="w-16 h-16 bg-gradient-to-br from-indigo-400 to-purple-400 rounded-full flex items-center justify-center text-white font-medium">
              {group.name.charAt(0).toUpperCase()}
            </div>
            <div className="text-sm text-gray-200">
              <p className="font-bold">{group.adminUsername}</p>
              <p>Administrateur</p>
            </div>
          </div>
          {/* Informations du groupe */}
          <div className="mt-6">
            <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold">
              {group.name}
            </h1>
            <div className="mt-3 flex flex-wrap gap-3">
              <div className="flex items-center gap-2 bg-white bg-opacity-20 px-3 py-1 rounded-full">
                <Clock className="w-4 h-4" />
                <span className="text-sm">{group.cycleDuration} jours/cycle</span>
              </div>
              <div className="flex items-center gap-2 bg-white bg-opacity-20 px-3 py-1 rounded-full">
                <DollarSign className="w-4 h-4" />
                <span className="text-sm">{group.amountToContribute} $ par cotisation</span>
              </div>
              <div className="flex items-center gap-2 bg-white bg-opacity-20 px-3 py-1 rounded-full">
                <Users className="w-4 h-4" />
                <span className="text-sm">{group.memberUsernames.length} membres</span>
              </div>
            </div>
          </div>

          {/* Barre de progression */}
          <div className="mt-6">
            <div className="flex justify-between text-sm mb-1">
              <span>Progression du groupe</span>
              <span>{groupProgress}%</span>
            </div>
            <div className="w-full bg-white bg-opacity-20 rounded-full h-2.5">
              <div
                className="bg-white rounded-full h-2.5 transition-all duration-1000"
                style={{ width: `${groupProgress}%` }}
              ></div>
            </div>
          </div>
        </div>
      </motion.header>

      {/* Navigation par onglets */}
      <div className="bg-white shadow-md sticky top-0 z-30">
        <div className="max-w-7xl mx-auto">
          <div className="flex overflow-x-auto scrollbar-hide">
            <button
              onClick={() => setActiveTab('overview')}
              className={`px-5 py-4 text-sm font-medium whitespace-nowrap ${activeTab === 'overview'
                ? 'text-indigo-600 border-b-2 border-indigo-600'
                : 'text-gray-600 hover:text-indigo-600'
                }`}
            >
              Vue d'ensemble
            </button>
            <button
              onClick={() => setActiveTab('members')}
              className={`px-5 py-4 text-sm font-medium whitespace-nowrap ${activeTab === 'members'
                ? 'text-indigo-600 border-b-2 border-indigo-600'
                : 'text-gray-600 hover:text-indigo-600'
                }`}
            >
              Membres
            </button>
            <button
              onClick={() => setActiveTab('schedule')}
              className={`px-5 py-4 text-sm font-medium whitespace-nowrap ${activeTab === 'schedule'
                ? 'text-indigo-600 border-b-2 border-indigo-600'
                : 'text-gray-600 hover:text-indigo-600'
                }`}
            >
              Calendrier
            </button>

            <button
              onClick={() => {
                setActiveTab('chat');
                // Réinitialiser le compteur quand on clique sur l'onglet
                setUnreadMessagesCount(0);
              }}
              className={`px-5 py-4 text-sm font-medium whitespace-nowrap relative ${activeTab === 'chat'
                ? 'text-indigo-600 border-b-2 border-indigo-600'
                : 'text-gray-600 hover:text-indigo-600'
                }`}
            >
              Discussion
              {unreadMessagesCount > 0 && activeTab !== 'chat' && (
                <span className="absolute top-2 right-0 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                  {unreadMessagesCount > 9 ? '9+' : unreadMessagesCount}
                </span>
              )}
            </button>

            <button
              onClick={() => setActiveTab('disbursements')}
              className={`px-5 py-4 text-sm font-medium whitespace-nowrap ${activeTab === 'disbursements'
                ? 'text-indigo-600 border-b-2 border-indigo-600'
                : 'text-gray-600 hover:text-indigo-600'
                }`}
            >
              <div className="flex items-center gap-1">
                <CreditCard className="w-4 h-4" />
                <span>Versements</span>
              </div>
            </button>

            <button
              onClick={() => setActiveTab('stats')}
              className={`px-5 py-4 text-sm font-medium whitespace-nowrap ${activeTab === 'stats'
                ? 'text-indigo-600 border-b-2 border-indigo-600'
                : 'text-gray-600 hover:text-indigo-600'
                }`}
            >
              Statistiques
            </button>
          </div>
        </div>
      </div>

      {/* Contenu principal */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <AnimatePresence mode="wait">
          {/* Vue d'ensemble */}
          {activeTab === 'overview' && (
            <motion.div
              key="overview"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="grid gap-6 md:grid-cols-2"
            >
              {/* Bloc d'actions rapides */}
              <div className="bg-white rounded-xl shadow-sm p-6 order-2 md:order-1">
                <h2 className="text-lg font-semibold text-gray-800 mb-4">Actions rapides</h2>

                <div className="space-y-3">
                  {!hasPaid && (
                    <button
                      onClick={handleOpenPaymentModal}
                      className="w-full flex items-center justify-between px-4 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-lg hover:from-indigo-700 hover:to-purple-700 transition-all"
                    >
                      <div className="flex items-center gap-3">
                        <DollarSign className="w-5 h-5" />
                        <span className="font-medium">Cotiser maintenant</span>
                      </div>
                      <span className="text-sm bg-white bg-opacity-20 px-2 py-1 rounded-full">{group.amountToContribute} $</span>
                    </button>
                  )}

                  {hasPaid && (
                    <div className="flex items-center gap-3 px-4 py-3 bg-green-50 border border-green-200 rounded-lg">
                      <CheckCircle className="w-5 h-5 text-green-500" />
                      <span className="text-green-800 font-medium">Vous avez déjà cotisé pour ce cycle</span>
                    </div>
                  )}

                  <button className="w-full flex items-center gap-3 px-4 py-3 bg-gray-50 text-gray-700 rounded-lg hover:bg-gray-100 transition-all">
                    <BarChart2 className="w-5 h-5 text-gray-500" />
                    <span className="font-medium">Voir l'historique des cotisations</span>
                  </button>

                  {isAdmin && (
                    <button className="w-full flex items-center gap-3 px-4 py-3 bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100 transition-all">
                      <Gift className="w-5 h-5 text-blue-500" />
                      <span className="font-medium">Effectuer un tirage</span>
                    </button>
                  )}
                </div>

                {isAdmin && pendingRequests.length > 0 && (
                  <div className="mt-6">
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-medium text-gray-700">Demandes en attente</h3>
                      <span className="bg-red-100 text-red-800 text-xs font-semibold px-2 py-1 rounded-full">{pendingRequests.length}</span>
                    </div>
                    <div className="mt-3 space-y-2">
                      {pendingRequests.map((request) => (
                        <div key={request.requestId} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                          <span className="font-medium text-gray-800">{request.applicantUsername}</span>
                          <div className="flex items-center space-x-2">
                            <button
                              onClick={() => handleRequestAction(request.requestId, 'APPROVED')}
                              className="p-1.5 bg-green-100 text-green-600 rounded-full hover:bg-green-200 transition-colors"
                            >
                              <CheckCircle className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleRequestAction(request.requestId, 'REJECTED')}
                              className="p-1.5 bg-red-100 text-red-600 rounded-full hover:bg-red-200 transition-colors"
                            >
                              <XCircle className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Bloc d'informations du groupe */}
              <div className="bg-white rounded-xl shadow-sm p-6 order-1 md:order-2">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-semibold text-gray-800">Informations du groupe</h2>
                  {isAdmin && (
                    <button className="p-2 text-gray-500 hover:text-indigo-600 rounded-full hover:bg-gray-100 transition-colors">
                      <Settings className="w-5 h-5" />
                    </button>
                  )}
                </div>

                <div className="space-y-4">
                  <div className="flex items-center gap-4 p-3 bg-gray-50 rounded-lg">
                    <div className="p-2 bg-indigo-100 text-indigo-600 rounded-full">
                      <Users className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Administrateur</p>
                      <p className="font-medium text-gray-800">{group.adminUsername}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 p-3 bg-gray-50 rounded-lg">
                    <div className="p-2 bg-indigo-100 text-indigo-600 rounded-full">
                      <Calendar className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Durée du cycle</p>
                      <p className="font-medium text-gray-800">{group.cycleDuration} jours</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 p-3 bg-gray-50 rounded-lg">
                    <div className="p-2 bg-indigo-100 text-indigo-600 rounded-full">
                      <DollarSign className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Montant à contribuer</p>
                      <p className="font-medium text-gray-800">{group.amountToContribute} $</p>
                    </div>
                  </div>
                </div>

                <div className="mt-6">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-sm font-medium text-gray-700">Votre statut</h3>
                    <button
                      onClick={handleRefreshStatus}
                      className="text-xs text-indigo-600 hover:text-indigo-800 font-medium flex items-center gap-1"
                    >
                      <RefreshCw className="w-3 h-3" />
                      Actualiser
                    </button>
                  </div>

                  {paymentStatusDetails.status === 'paid' ? (
                    <div className="flex items-center gap-3 p-3 bg-green-50 border border-green-200 rounded-lg">
                      <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0" />
                      <div>
                        <p className="font-medium text-green-800">Vous avez cotisé pour ce cycle</p>
                        <p className="text-sm text-green-600">
                          Prochain paiement {paymentStatusDetails.nextPaymentDate}
                          {paymentStatusDetails.daysRemaining && ` (dans ${paymentStatusDetails.daysRemaining} jours)`}
                        </p>
                      </div>
                    </div>
                  ) : paymentStatusDetails.status === 'pending' ? (
                    <div className="flex items-center gap-3 p-3 bg-orange-50 border border-orange-200 rounded-lg">
                      <Clock className="w-5 h-5 text-orange-500 flex-shrink-0" />
                      <div>
                        <p className="font-medium text-orange-800">Paiement en attente</p>
                        <p className="text-sm text-orange-600">Votre paiement est en cours de traitement</p>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center gap-3 p-3 bg-red-50 border border-red-200 rounded-lg">
                      <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0" />
                      <div>
                        <p className="font-medium text-red-800">Cotisation requise</p>
                        <p className="text-sm text-red-600">
                          Veuillez cotiser {group?.amountToContribute} $ pour ce cycle
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'members' && (
            <motion.div
              key="members"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="bg-white rounded-xl shadow-sm overflow-hidden"
            >
              <div className="p-6 flex justify-between items-center border-b border-gray-100">
                <h2 className="text-lg font-semibold text-gray-800">Membres du groupe</h2>
                {isAdmin && (
                  <button
                    onClick={handleAddMemberClick}
                    className="flex items-center gap-2 px-3 py-1.5 bg-indigo-100 text-indigo-700 rounded-lg hover:bg-indigo-200 transition-colors"
                  >
                    <Plus className="w-4 h-4" />
                    <span className="text-sm font-medium">Ajouter</span>
                  </button>
                )}
              </div>

              <div className="divide-y divide-gray-100">
                {group.memberUsernames.map((username, idx) => {
                  const statusClasses = getStatusStyles(username);
                  const isCurrentUser = username === localStorage.getItem('username');
                  const isUserAdmin = username === group.adminUsername;
                  const memberStatus = memberStatuses[username] || 'overdue';

                  return (
                    <div
                      key={`${username}-${idx}`}
                      className={`p-4 hover:bg-gray-50 transition-colors ${selectedMember === username ? 'bg-indigo-50' : ''}`}
                      onClick={() => setSelectedMember(selectedMember === username ? null : username)}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-gradient-to-br from-indigo-400 to-purple-400 rounded-full flex items-center justify-center text-white font-medium">
                            {username.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <p className="font-medium text-gray-800">{username}</p>
                              {isCurrentUser && (
                                <span className="text-xs px-2 py-0.5 bg-blue-100 text-blue-800 rounded-full">Vous</span>
                              )}
                              {isUserAdmin && (
                                <span className="text-xs px-2 py-0.5 bg-purple-100 text-purple-800 rounded-full">Admin</span>
                              )}
                            </div>
                            <p className="text-xs text-gray-500">Membre depuis avril 2023</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium border ${statusClasses}`}>
                            {memberStatus === 'paid'
                              ? 'Cotisé'
                              : memberStatus === 'pending'
                                ? 'En Attente'
                                : 'En Retard'}
                          </span>
                          <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform ${selectedMember === username ? 'rotate-180' : ''
                            }`} />
                        </div>
                      </div>

                      {/* Détails supplémentaires quand un membre est sélectionné */}
                      {selectedMember === username && (
                        <div className="mt-4 pl-13 ml-10 border-l-2 border-indigo-100 space-y-2">
                          <div className="flex justify-between text-sm">
                            <span className="text-gray-600">Cycles complétés:</span>
                            <span className="font-medium">{groupStatistics.completedCycles} / {groupStatistics.totalCycles}</span>
                          </div>
                          <div className="flex justify-between text-sm">
                            <span className="text-gray-600">Total cotisé:</span>
                            <span className="font-medium">{(memberStatus === 'paid' ? group.amountToContribute : 0).toFixed(2)} $</span>
                          </div>
                          <div className="flex justify-between text-sm">
                            <span className="text-gray-600">Prochain paiement:</span>
                            <span className="font-medium">
                              {new Date(Date.now() + group.cycleDuration * 24 * 60 * 60 * 1000).toLocaleDateString()}
                            </span>
                          </div>
                          <div className="flex justify-between text-sm">
                            <span className="text-gray-600">Tour de bénéfice:</span>
                            <span className="font-medium">Cycle {group.memberUsernames.indexOf(username) + 1}</span>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {group.memberUsernames.length === 0 && (
                <div className="p-8 text-center">
                  <Users className="w-12 h-12 text-gray-300 mx-auto mb-2" />
                  <p className="text-gray-500">Aucun membre dans ce groupe</p>
                </div>
              )}
            </motion.div>
          )}

          {/* Onglet du calendrier */}
          {activeTab === 'schedule' && (
            <motion.div
              key="schedule"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="bg-white rounded-xl shadow-sm p-6"
            >
              <h2 className="text-lg font-semibold text-gray-800 mb-6">Calendrier des paiements</h2>
              <OrderPassage groupId={parseInt(groupId, 10)} />
            </motion.div>
          )}

          {/* Section Chat */}
          {activeTab === 'chat' && (
            <motion.div
              key="chat"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="bg-white rounded-xl shadow-sm overflow-hidden"
            >
              <ChatSection
                groupId={parseInt(groupId, 10)}
                onUnreadMessagesUpdate={handleUnreadMessagesUpdate}
              />
            </motion.div>
          )}

          {/* Onglet Versements */}
          {activeTab === 'disbursements' && (
            <motion.div
              key="disbursements"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="bg-white rounded-xl shadow-sm overflow-hidden"
            >
              <div className="p-6">
                <DisbursementsTab groupId={parseInt(groupId, 10)} />
              </div>
            </motion.div>
          )}

          {/* Onglet des statistiques */}
          {activeTab === 'stats' && (
            <motion.div
              key="stats"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="space-y-6"
            >
              {/* Carte des statistiques principales */}
              <div className="bg-white rounded-xl shadow-sm p-6">
                <h2 className="text-lg font-semibold text-gray-800 mb-6">Statistiques du groupe</h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="p-4 bg-indigo-50 rounded-xl">
                    <div className="text-indigo-600 mb-1">Total collecté</div>
                    <div className="text-2xl font-bold text-gray-800">{totalPaid} $</div>
                    <div className="text-xs text-indigo-500 mt-1">+{group.amountToContribute} $ depuis le dernier cycle</div>
                  </div>

                  <div className="p-4 bg-purple-50 rounded-xl">
                    <div className="text-purple-600 mb-1">Taux de participation</div>
                    <div className="text-2xl font-bold text-gray-800">{groupProgress}%</div>
                    <div className="text-xs text-purple-500 mt-1">
                      {Object.values(memberStatuses).filter(status => status === 'paid').length} membres actifs
                    </div>
                  </div>

                  <div className="p-4 bg-blue-50 rounded-xl">
                    <div className="text-blue-600 mb-1">Cycles complétés</div>
                    <div className="text-2xl font-bold text-gray-800">
                      {groupStatistics.completedCycles} / {groupStatistics.totalCycles}
                    </div>
                    <div className="text-xs text-blue-500 mt-1">
                      Prochain cycle dans {groupStatistics.nextCycleDays} jours
                    </div>
                  </div>
                  
                  <div className="p-4 bg-green-50 rounded-xl">
                    <div className="text-green-600 mb-1">Montant moyen / membre</div>
                    <div className="text-2xl font-bold text-gray-800">
                      {group.memberUsernames.length > 0
                        ? (totalPaid / group.memberUsernames.length).toFixed(2)
                        : '0.00'} $
                    </div>
                    <div className="text-xs text-green-500 mt-1">Sur {group.memberUsernames.length} membres</div>
                  </div>
                </div>
              </div>

              {/* Actions d'administration (si l'utilisateur est admin) */}
              {isAdmin && (
                <div className="bg-white rounded-xl shadow-sm p-6">
                  <h2 className="text-lg font-semibold text-gray-800 mb-4">Administration du groupe</h2>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    <button className="p-4 flex items-center gap-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                      <Award className="w-5 h-5 text-indigo-500" />
                      <div className="text-left">
                        <div className="font-medium text-gray-800">Effectuer un tirage</div>
                        <div className="text-xs text-gray-500">Déterminer le prochain bénéficiaire</div>
                      </div>
                    </button>

                    <button
                      onClick={async () => {
                        try {
                          const token = localStorage.getItem('token');
                          await fetch(`http://localhost:8080/disbursements/${groupId}/trigger`, {
                            method: 'POST',
                            headers: {
                              'Authorization': `Bearer ${token}`
                            }
                          });
                          // Rafraîchir les données après le déclenchement
                          window.location.reload();
                        } catch (err) {
                          console.error("Erreur lors du déclenchement du versement:", err);
                        }
                      }}
                      className="p-4 flex items-center gap-3 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-lg transition-colors"
                    >
                      <DollarSign className="w-5 h-5 text-indigo-500" />
                      <div className="text-left">
                        <div className="font-medium">Déclencher un versement</div>
                        <div className="text-xs">Distribuer les fonds du cycle</div>
                      </div>
                    </button>

                    <button className="p-4 flex items-center gap-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                      <Sliders className="w-5 h-5 text-indigo-500" />
                      <div className="text-left">
                        <div className="font-medium text-gray-800">Modifier les paramètres</div>
                        <div className="text-xs text-gray-500">Changer le montant, la durée...</div>
                      </div>
                    </button>

                    <button
                      onClick={handleDeleteGroup}
                      className="p-4 flex items-center gap-3 bg-red-50 rounded-lg hover:bg-red-100 transition-colors"
                    >
                      <XCircle className="w-5 h-5 text-red-500" />
                      <div className="text-left">
                        <div className="font-medium text-red-800">Supprimer le groupe</div>
                        <div className="text-xs text-red-500">Action irréversible</div>
                      </div>
                    </button>
                  </div>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Modal de paiement */}
      {isPaymentModalOpen && groupId && !isNaN(parseInt(groupId, 10)) && (
        <PaymentModal
          groupId={parseInt(groupId, 10)}
          amount={group.amountToContribute}
          onClose={handleClosePaymentModal}
          onPaymentSuccess={handlePaymentSuccess}
        />
      )}

      {/* Modal d'ajout de membre */}
      {isAddMemberModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="bg-white rounded-xl shadow-xl max-w-md w-full p-6 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold text-gray-800">Ajouter un membre</h2>
              <button
                onClick={handleCloseAddMemberModal}
                className="p-2 text-gray-500 hover:text-gray-700 rounded-full hover:bg-gray-100"
              >
                <XCircle className="w-5 h-5" />
              </button>
            </div>

            <AddMemberToGroup
              groupId={parseInt(groupId, 10)}
              onUserAdded={handleMemberAdded}
            />
          </motion.div>
        </div>
      )}

      {/* Notifications */}
      <div className="fixed bottom-4 right-4 space-y-3 z-50">
        {notifications.map(notification => (
          <motion.div
            key={notification.id}
            initial={{ opacity: 0, y: 20, x: 20 }}
            animate={{ opacity: 1, y: 0, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            className={`p-4 rounded-lg shadow-lg flex items-center gap-3 max-w-md ${notification.type === 'success'
              ? 'bg-green-50 text-green-800 border-l-4 border-green-500'
              : 'bg-red-50 text-red-800 border-l-4 border-red-500'
              }`}
          >
            {notification.type === 'success' ? (
              <CheckCircle className="w-5 h-5 text-green-500" />
            ) : (
              <AlertCircle className="w-5 h-5 text-red-500" />
            )}
            <div className="flex-1">{notification.message}</div>
            <button
              onClick={() => setNotifications(prev => prev.filter(n => n.id !== notification.id))}
              className="p-1 text-gray-500 hover:text-gray-700 rounded-full"
            >
              <XCircle className="w-4 h-4" />
            </button>
          </motion.div>
        ))}
      </div>

      {/* Bouton "Retour en haut" */}
      {showBackToTop && (
        <button
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="fixed bottom-6 right-6 z-40 w-12 h-12 flex items-center justify-center bg-indigo-600 text-white rounded-full shadow-lg hover:bg-indigo-700 transition-all"
          aria-label="Retour en haut"
        >
          <ArrowLeft className="w-5 h-5 transform rotate-90" />
        </button>
      )}
    </div>
  );
};

export default GroupDetails;