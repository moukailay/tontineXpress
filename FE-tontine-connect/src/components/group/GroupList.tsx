

import { forwardRef, useEffect, useImperativeHandle, useState } from 'react';
import axios from 'axios';
import MemberDetailsModal from './MemberDetailsModal';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';

// Icons
import {
  Users, Search, Plus, Clock, DollarSign,
  ChevronRight, Filter, RefreshCw,
  Shield, ArrowUpDown, AlertCircle, X
} from 'lucide-react';

// 1. Interface reçue depuis l'API (brut)
interface RawGroup {
  tontineGroupResponseId: number;
  name: string;
  cycleDuration: number;
  amountToContribute: number;
  adminId: number;
  adminUsername: string;
  memberUsernames: string[];
}

// 2. Interface utilisée en interne (pour éviter de tout renommer)
interface Group {
  groupId: number; // On garde groupId...
  name: string;
  cycleDuration: number;
  amountToContribute: number;
  adminId: number;
  adminUsername: string;
  memberUsernames: string[];
}

// Types pour les filtres et le tri
type SortField = 'name' | 'cycleDuration' | 'amountToContribute' | 'adminUsername';
type SortDirection = 'asc' | 'desc';
type GroupView = 'card' | 'list';

const GroupList = forwardRef((_, ref) => {
  const [groups, setGroups] = useState<Group[]>([]);
  const [filteredGroups, setFilteredGroups] = useState<Group[]>([]);
  const [selectedGroup, setSelectedGroup] = useState<Group | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sortField, setSortField] = useState<SortField>('name');
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc');
  const [viewMode, setViewMode] = useState<GroupView>('card'); // Par défaut, vue en cartes (plus adaptée mobile)
  const [showFilters, setShowFilters] = useState<boolean>(false);
  const [adminFilter, setAdminFilter] = useState<boolean>(false); // Filtre pour voir uniquement les groupes administrés
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);

  // Pour la navigation programmatique
  const navigate = useNavigate();

  const currentUsername = localStorage.getItem('username');

  /**
   * Fonction pour récupérer les groupes via l'API backend.
   * Cette méthode récupère à la fois les groupes administrés par l'utilisateur
   * et ceux où il est membre.
   */
  const fetchGroups = async () => {
    try {
      setLoading(true);
      setError(null);

      const token = localStorage.getItem('token');
      if (!token) {
        setError('Token non disponible. Veuillez vous reconnecter.');
        setLoading(false);
        return;
      }

      // On indique qu'on va recevoir un tableau d'objets RawGroup
      const response = await axios.get<RawGroup[]>(
        'http://localhost:8080/groups/my-groups',
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      // 3. Mapping : on transforme la propriété
      // tontineGroupResponseId en groupId pour notre interface Group
      const mappedGroups: Group[] = response.data.map((raw) => ({
        groupId: raw.tontineGroupResponseId, // <- on recopie
        name: raw.name,
        cycleDuration: raw.cycleDuration,
        amountToContribute: raw.amountToContribute,
        adminId: raw.adminId,
        adminUsername: raw.adminUsername,
        memberUsernames: raw.memberUsernames,
      }));

      // Filtrer les doublons par groupId
      const uniqueGroups = mappedGroups.filter(
        (group, index, self) =>
          index === self.findIndex((g) => g.groupId === group.groupId)
      );

      setGroups(uniqueGroups);
      setFilteredGroups(uniqueGroups);
      setLoading(false);
    } catch (err) {
      console.error('Erreur lors de la récupération des groupes:', err);
      setError('Impossible de charger vos groupes. Veuillez réessayer.');
      setLoading(false);
    }
  };

  // Permet d'appeler fetchGroups depuis un composant parent
  useImperativeHandle(ref, () => ({
    fetchGroups,
  }));

  // Fonction pour rafraîchir la liste des groupes
  const handleRefresh = async () => {
    setIsRefreshing(true);
    await fetchGroups();
    setTimeout(() => {
      setIsRefreshing(false);
    }, 800); // Attendre un peu pour montrer l'animation
  };

  // Récupérer les groupes au chargement du composant
  useEffect(() => {
    fetchGroups();
  }, []);

  // Filtrer et trier les groupes lorsque les critères changent
  useEffect(() => {
    let result = [...groups];

    // Appliquer la recherche
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      result = result.filter(group =>
        group.name.toLowerCase().includes(query) ||
        group.adminUsername.toLowerCase().includes(query) ||
        group.memberUsernames.some(member => member.toLowerCase().includes(query))
      );
    }

    // Appliquer le filtre admin
    if (adminFilter) {
      result = result.filter(group => group.adminUsername === currentUsername);
    }

    // Appliquer le tri
    result.sort((a, b) => {
      const valueA = a[sortField] as string | number;
      const valueB = b[sortField] as string | number;

      // Comparaison
      if (valueA < valueB) return sortDirection === 'asc' ? -1 : 1;
      if (valueA > valueB) return sortDirection === 'asc' ? 1 : -1;
      return 0;
    });

    setFilteredGroups(result);
  }, [groups, searchQuery, sortField, sortDirection, adminFilter, currentUsername]);

  // Gestion du tri des colonnes
  const handleSort = (column: SortField) => {
    if (sortField === column) {
      // Inverser la direction si on clique sur la même colonne
      setSortDirection(prev => prev === 'asc' ? 'desc' : 'asc');
    } else {
      // Nouvelle colonne, tri ascendant par défaut
      setSortField(column);
      setSortDirection('asc');
    }
  };

  // Navigation vers les détails d'un groupe
  const handleGroupClick = (groupId: number) => {
    navigate(`/group/${groupId}`);
  };

  // Afficher les détails des membres
  const handleShowMembers = (e: React.MouseEvent, group: Group) => {
    e.stopPropagation(); // Empêcher la navigation
    setSelectedGroup(group);
  };

  // Vérifier si l'utilisateur est admin d'un groupe
  const isGroupAdmin = (group: Group): boolean => {
    return group.adminUsername === currentUsername;
  };

  // Générer une couleur basée sur le nom du groupe (pour la variété visuelle)
  const getGroupColor = (name: string): string => {
    const colors = [
      'from-blue-500 to-indigo-600',
      'from-purple-500 to-pink-600',
      'from-green-500 to-teal-600',
      'from-red-500 to-orange-600',
      'from-yellow-500 to-amber-600',
      'from-indigo-500 to-blue-600',
    ];

    // Utiliser une somme simple des codes de caractères pour choisir une couleur
    const hash = name.split('').reduce((sum, char) => sum + char.charCodeAt(0), 0);
    return colors[hash % colors.length];
  };

  // Détermine le badge de statut du groupe
  const getGroupStatusBadge = (group: Group) => {
    const isAdmin = isGroupAdmin(group);

    if (isAdmin) {
      return (
        <span className="flex items-center gap-1 bg-purple-100 text-purple-800 px-2 py-0.5 rounded-full text-xs font-medium">
          <Shield className="w-3 h-3" />
          Admin
        </span>
      );
    }

    return (
      <span className="flex items-center gap-1 bg-blue-100 text-blue-800 px-2 py-0.5 rounded-full text-xs font-medium">
        <Users className="w-3 h-3" />
        Membre
      </span>
    );
  };

  // Rendu de la vue en cartes (mobile-friendly)
  const renderCardView = () => {
    if (filteredGroups.length === 0) {
      return (
        <div className="bg-white rounded-xl p-8 text-center">
          <AlertCircle className="w-12 h-12 text-gray-300 mx-auto mb-2" />
          <p className="text-gray-500 mb-2">Aucun groupe trouvé</p>
          <p className="text-sm text-gray-400">
            {searchQuery ? "Essayez de modifier votre recherche" : "Rejoignez ou créez un groupe pour commencer"}
          </p>
        </div>
      );
    }

    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredGroups.map((group) => (
          <motion.div
            key={group.groupId}
            whileHover={{ y: -5, transition: { duration: 0.2 } }}
            className="bg-white rounded-xl shadow-sm overflow-hidden cursor-pointer transform transition-all hover:shadow-md"
            onClick={() => handleGroupClick(group.groupId)}
          >
            {/* Header avec gradient */}
            <div className={`h-24 bg-gradient-to-r ${getGroupColor(group.name)} relative p-4 flex flex-col justify-between`}>
              <div className="flex justify-between items-start">
                <h3 className="text-white font-bold truncate">{group.name}</h3>
                {getGroupStatusBadge(group)}
              </div>
              <div className="flex items-center gap-2 text-white text-sm mt-auto">
                <DollarSign className="w-4 h-4" />
                <span>{group.amountToContribute} $</span>
                <span className="mx-1">•</span>
                <Clock className="w-4 h-4" />
                <span>{group.cycleDuration} jours</span>
              </div>
            </div>

            {/* Body avec membres */}
            <div className="p-4">
              <div className="flex justify-between items-center mb-2">
                <p className="text-sm text-gray-600">Membres ({group.memberUsernames.length})</p>
                {group.memberUsernames.length > 0 && (
                  <button
                    onClick={(e) => handleShowMembers(e, group)}
                    className="text-xs text-indigo-600 hover:text-indigo-800 font-medium"
                  >
                    Voir tous
                  </button>
                )}
              </div>

              <div className="flex flex-wrap gap-1 min-h-[32px]">
                {group.memberUsernames.slice(0, 3).map((member) => (
                  <span
                    key={`${group.groupId}-${member}`}
                    className="bg-indigo-50 text-indigo-700 px-2 py-1 rounded-full text-xs"
                  >
                    {member}
                  </span>
                ))}
                {group.memberUsernames.length > 3 && (
                  <span className="bg-gray-100 text-gray-700 px-2 py-1 rounded-full text-xs">
                    +{group.memberUsernames.length - 3}
                  </span>
                )}
              </div>
            </div>

            {/* Footer avec admin et action */}
            <div className="px-4 py-3 border-t border-gray-100 flex justify-between items-center bg-gray-50">
              <div className="flex items-center gap-1.5">
                <div className="w-6 h-6 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 text-xs font-bold">
                  {group.adminUsername.charAt(0).toUpperCase()}
                </div>
                <span className="text-xs text-gray-600">
                  {group.adminUsername === currentUsername ? 'Vous' : group.adminUsername}
                </span>
              </div>
              <ChevronRight className="w-4 h-4 text-gray-400" />
            </div>
          </motion.div>
        ))}
      </div>
    );
  };

  // Rendu de la vue en tableau (desktop-friendly)
  const renderTableView = () => {
    return (
      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th
                  scope="col"
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                  onClick={() => handleSort('name')}
                >
                  <div className="flex items-center gap-1">
                    Nom
                    {sortField === 'name' && (
                      <ArrowUpDown className={`w-3 h-3 ${sortDirection === 'asc' ? 'transform rotate-180' : ''}`} />
                    )}
                  </div>
                </th>
                <th
                  scope="col"
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                  onClick={() => handleSort('cycleDuration')}
                >
                  <div className="flex items-center gap-1">
                    Durée du cycle
                    {sortField === 'cycleDuration' && (
                      <ArrowUpDown className={`w-3 h-3 ${sortDirection === 'asc' ? 'transform rotate-180' : ''}`} />
                    )}
                  </div>
                </th>
                <th
                  scope="col"
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                  onClick={() => handleSort('amountToContribute')}
                >
                  <div className="flex items-center gap-1">
                    Montant
                    {sortField === 'amountToContribute' && (
                      <ArrowUpDown className={`w-3 h-3 ${sortDirection === 'asc' ? 'transform rotate-180' : ''}`} />
                    )}
                  </div>
                </th>
                <th
                  scope="col"
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                  onClick={() => handleSort('adminUsername')}
                >
                  <div className="flex items-center gap-1">
                    Administrateur
                    {sortField === 'adminUsername' && (
                      <ArrowUpDown className={`w-3 h-3 ${sortDirection === 'asc' ? 'transform rotate-180' : ''}`} />
                    )}
                  </div>
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Membres
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredGroups.length > 0 ? (
                filteredGroups.map((group) => (
                  <tr
                    key={group.groupId}
                    className="hover:bg-gray-50 transition-colors cursor-pointer"
                    onClick={() => handleGroupClick(group.groupId)}
                  >
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white bg-gradient-to-r ${getGroupColor(group.name)}`}>
                          {group.name.charAt(0).toUpperCase()}
                        </div>
                        <div className="ml-3">
                          <div className="text-sm font-medium text-gray-900">{group.name}</div>
                          {isGroupAdmin(group) && (
                            <div className="text-xs text-purple-600">Admin</div>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">{group.cycleDuration} jours</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">{group.amountToContribute} $</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">
                        {group.adminUsername === currentUsername ? (
                          <span className="font-medium">Vous</span>
                        ) : (
                          group.adminUsername
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex flex-wrap items-center gap-1">
                        {group.memberUsernames.slice(0, 2).map((member) => (
                          <span
                            key={`${group.groupId}-${member}`}
                            className="bg-indigo-100 text-indigo-800 px-2 py-0.5 rounded-full text-xs"
                          >
                            {member}
                          </span>
                        ))}
                        {group.memberUsernames.length > 2 && (
                          <button
                            onClick={(e) => handleShowMembers(e, group)}
                            className="text-xs text-indigo-600 hover:underline ml-1"
                          >
                            +{group.memberUsernames.length - 2} plus
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center">
                    <p className="text-gray-500">Aucun groupe ne correspond à vos critères.</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  const renderLoading = () => (
    <div className="flex flex-col items-center justify-center py-12">
      <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500 mb-4"></div>
      <p className="text-gray-600">Chargement de vos groupes...</p>
    </div>
  );

  const renderError = () => (
    <div className="bg-red-50 border border-red-200 rounded-lg p-6 mt-4 text-center">
      <AlertCircle className="w-8 h-8 text-red-500 mx-auto mb-2" />
      <p className="text-red-800 font-medium">{error}</p>
      <button
        onClick={fetchGroups}
        className="mt-4 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
      >
        Réessayer
      </button>
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-indigo-50 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* En-tête de page */}
        <div className="flex justify-between items-center flex-wrap gap-4 mb-6">
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Mes Groupes</h1>

          <div className="flex items-center gap-2">
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={handleRefresh}
              className={`p-2 rounded-full text-gray-500 hover:bg-white hover:text-indigo-600 transition-colors ${isRefreshing ? 'animate-spin' : ''}`}
              disabled={isRefreshing}
            >
              <RefreshCw className="w-5 h-5" />
            </motion.button>

            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={() => setViewMode(viewMode === 'card' ? 'list' : 'card')}
              className="p-2 rounded-full text-gray-500 hover:bg-white hover:text-indigo-600 transition-colors"
            >
              {viewMode === 'card' ? (
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="3" y1="6" x2="21" y2="6"></line>
                  <line x1="3" y1="12" x2="21" y2="12"></line>
                  <line x1="3" y1="18" x2="21" y2="18"></line>
                </svg>
              ) : (
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="3" width="7" height="7"></rect>
                  <rect x="14" y="3" width="7" height="7"></rect>
                  <rect x="14" y="14" width="7" height="7"></rect>
                  <rect x="3" y="14" width="7" height="7"></rect>
                </svg>
              )}
            </motion.button>

            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={() => setShowFilters(!showFilters)}
              className={`p-2 rounded-full transition-colors ${showFilters
                  ? 'bg-indigo-100 text-indigo-600'
                  : 'text-gray-500 hover:bg-white hover:text-indigo-600'
                }`}
            >
              <Filter className="w-5 h-5" />
            </motion.button>

            <div className="relative">
              <Search className="w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Rechercher un groupe..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-white h-10 pl-10 pr-4 rounded-full border border-gray-300 w-40 sm:w-64 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Filtres */}
        <AnimatePresence>
          {showFilters && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden mb-6"
            >
              <div className="bg-white p-4 rounded-xl shadow-sm">
                <div className="flex flex-wrap gap-4 items-center">
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      id="admin-filter"
                      checked={adminFilter}
                      onChange={() => setAdminFilter(!adminFilter)}
                      className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                    />
                    <label htmlFor="admin-filter" className="text-sm text-gray-700">
                      Seulement mes groupes administrés
                    </label>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-sm text-gray-700">Trier par:</span>
                    <select
                      value={sortField}
                      onChange={(e) => handleSort(e.target.value as SortField)}
                      className="text-sm border border-gray-300 rounded px-2 py-1 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    >
                      <option value="name">Nom</option>
                      <option value="cycleDuration">Durée du cycle</option>
                      <option value="amountToContribute">Montant</option>
                      <option value="adminUsername">Administrateur</option>
                    </select>

                    <button
                      onClick={() => setSortDirection(prev => prev === 'asc' ? 'desc' : 'asc')}
                      className="p-1 text-gray-500 hover:text-indigo-600"
                    >
                      {sortDirection === 'asc' ? (
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M12 5v14M19 12l-7 7-7-7" />
                        </svg>
                      ) : (
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M12 19V5M5 12l7-7 7 7" />
                        </svg>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Stats rapides */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
          <div className="bg-white rounded-xl shadow-sm p-4 flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-indigo-100 flex items-center justify-center">
              <Users className="w-6 h-6 text-indigo-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Total groupes</p>
              <p className="text-2xl font-bold text-gray-800">{groups.length}</p>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm p-4 flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-purple-100 flex items-center justify-center">
              <Shield className="w-6 h-6 text-purple-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Groupes administrés</p>
              <p className="text-2xl font-bold text-gray-800">
                {groups.filter(g => g.adminUsername === currentUsername).length}
              </p>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm p-4 flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center">
              <DollarSign className="w-6 h-6 text-green-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Montant total</p>
              <p className="text-2xl font-bold text-gray-800">
                {groups.reduce((total, group) => total + group.amountToContribute, 0)} $
              </p>
            </div>
          </div>
        </div>

        {/* Contenu principal */}
        {/* Contenu principal */}
        {loading ? (
          renderLoading()
        ) : error ? (
          renderError()
        ) : (
          <>
            {viewMode === 'card' ? renderCardView() : renderTableView()}

            {/* Message si aucun groupe n'est disponible (après filtres) */}
            {filteredGroups.length === 0 && groups.length > 0 && (
              <div className="bg-white rounded-xl p-8 text-center mt-4">
                <AlertCircle className="w-12 h-12 text-gray-300 mx-auto mb-2" />
                <p className="text-gray-500 mb-2">Aucun groupe ne correspond à vos critères</p>
                <button
                  onClick={() => {
                    setSearchQuery('');
                    setAdminFilter(false);
                  }}
                  className="mt-2 text-indigo-600 hover:text-indigo-800 font-medium"
                >
                  Réinitialiser les filtres
                </button>
              </div>
            )}

            {/* Message si aucun groupe n'est disponible (général) */}
            {groups.length === 0 && (
              <div className="bg-white rounded-xl p-8 text-center">
                <div className="mb-6">
                  <motion.div
                    animate={{
                      y: [0, -10, 0],
                      transition: { repeat: Infinity, duration: 2 }
                    }}
                  >
                    <Users className="w-16 h-16 text-indigo-200 mx-auto" />
                  </motion.div>
                </div>
                <h3 className="text-xl font-semibold text-gray-800 mb-2">Aucun groupe trouvé</h3>
                <p className="text-gray-500 mb-8 max-w-md mx-auto">
                  Commencez par créer un groupe ou rejoignez-en un existant pour organiser vos épargnes collectives.
                </p>
                <button
                  onClick={() => navigate('/create-group')}
                  className="px-6 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-full hover:from-indigo-700 hover:to-purple-700 transition-all shadow-md"
                >
                  Créer mon premier groupe
                </button>
              </div>
            )}
          </>
        )}

        {/* Bouton flottant pour créer un groupe */}
        <motion.button
          initial={{ opacity: 0, scale: 0 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.5 }}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => navigate('/create-group')}
          className="fixed bottom-6 right-6 w-14 h-14 rounded-full bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-lg flex items-center justify-center"
        >
          <Plus className="w-6 h-6" />
        </motion.button>
      </div>

      {/* Footer avec actions rapides */}
      <div className="fixed bottom-0 left-0 right-0 bg-white shadow-lg border-t border-gray-200 z-10 p-2">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="grid grid-cols-4 w-full">
            <button
              onClick={() => navigate('/dashboard')}
              className="flex flex-col items-center px-3 py-2 text-gray-600 hover:text-indigo-600"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
                <polyline points="9 22 9 12 15 12 15 22"></polyline>
              </svg>
              <span className="text-xs mt-1">Accueil</span>
            </button>

            <button
              className="flex flex-col items-center px-3 py-2 text-indigo-600 border-b-2 border-indigo-600"
            >
              <Users className="w-5 h-5" />
              <span className="text-xs mt-1">Groupes</span>
            </button>

            <button
              onClick={() => handleRefresh()}
              className="flex flex-col items-center px-3 py-2 text-gray-600 hover:text-indigo-600"
            >
              <RefreshCw className="w-5 h-5" />
              <span className="text-xs mt-1">Actualiser</span>
            </button>

            <button
              onClick={() => navigate('/create-group')}
              className="flex flex-col items-center px-3 py-2 text-gray-600 hover:text-indigo-600"
            >
              <Plus className="w-5 h-5" />
              <span className="text-xs mt-1">Créer</span>
            </button>
          </div>
        </div>
      </div>

      {/* Modal pour afficher les détails des membres */}
      <AnimatePresence>
        {selectedGroup && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 overflow-y-auto bg-black bg-opacity-50 flex items-center justify-center p-4"
            onClick={() => setSelectedGroup(null)}
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="bg-white rounded-xl shadow-xl max-w-md w-full max-h-[80vh] overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <div className={`p-4 bg-gradient-to-r ${getGroupColor(selectedGroup.name)} text-white`}>
                <div className="flex justify-between items-center">
                  <h3 className="text-lg font-bold">{selectedGroup.name}</h3>
                  <button
                    onClick={() => setSelectedGroup(null)}
                    className="text-white hover:text-white/80"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
                <p className="text-white/80 text-sm">{selectedGroup.memberUsernames.length} membres</p>
              </div>

              <MemberDetailsModal
                group={selectedGroup}
                onClose={() => setSelectedGroup(null)}
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
});

export default GroupList;
