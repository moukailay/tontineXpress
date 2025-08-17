import React, { useState, useEffect } from 'react';
import { Combobox } from '@headlessui/react';
import { SearchIcon, UserCheck, Users, Clock, Coins, AlertCircle } from 'lucide-react';
import { searchGroups, submitJoinRequest } from '../services/Apis';
import { GroupSearchResult, GroupJoinRequestDTO } from '../types';
import Loader from '../pages/Loader';
import SuccessModal from '../modals/SuccessModal';
import ErrorModal from '../modals/ErrorModal';
//import { fetchUserRequests } from '../services/Apis';

const JoinGroupSection = () => {
  const [selectedGroup, setSelectedGroup] = useState<GroupSearchResult | null>(null);
  const [groups, setGroups] = useState<GroupSearchResult[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<{ message: string; details?: string } | null>(null);
  const [success, setSuccess] = useState(false);
  const [,] = useState<GroupJoinRequestDTO[]>([]);

  const handleSearch = async (query: string) => {
    try {
      setIsLoading(true);
      const results = await searchGroups(query);
      setGroups(results || []); // Garantit un tableau vide si undefined
    } catch (err) {
      setError({ message: 'Erreur de recherche', details: 'Impossible de charger les groupes' });
      setGroups([]); // Réinitialisation sécurisée
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async () => {
    if (!selectedGroup) return;

    try {
      const userId = Number(localStorage.getItem('userId'));
      await submitJoinRequest(selectedGroup.groupId, userId);
      setSuccess(true);
      setSelectedGroup(null);
      setSearchQuery('');
    } catch (err: any) {
      setError({
        message: 'Échec de la demande',
        details: err.response?.data?.message || 'utilisateur déjà membre ou demande en attente',
      });
    }
  };

  useEffect(() => {
    if (searchQuery.length >= 2) {
      const debounceTimer = setTimeout(() => {
        handleSearch(searchQuery);
      }, 300);

      return () => clearTimeout(debounceTimer);
    } else {
      setGroups([]); // Réinitialisation lorsque la recherche est trop courte
    }
  }, [searchQuery]);

  return (
    <div className="bg-white shadow-xl rounded-2xl p-8 mb-8 transition-all duration-300 hover:shadow-2xl">
      <dl>
        <dt className="text-md text-bold font-medium text-indigo-700 truncate">
          <UserCheck className="h-6 w-6 text-gray-400 m-3" />
          Rejoindre une tontine
        </dt>
      </dl>

      <Combobox value={selectedGroup} onChange={setSelectedGroup}>
        <div className="relative mt-4">
          <div className="flex items-center bg-gray-50 rounded-lg px-4 py-2 border border-gray-200 focus-within:border-indigo-500">
            <SearchIcon className="h-5 w-5 text-gray-400" />
            <Combobox.Input
              className="w-full bg-transparent border-0 focus:ring-0 text-gray-700 ml-2 py-2"
              displayValue={(group: GroupSearchResult) => group?.name || ''}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Rechercher une tontine..."
            />
          </div>

          <Combobox.Options className="absolute z-20 mt-2 w-full bg-white shadow-lg rounded-xl overflow-hidden">
            {isLoading ? (
              <div className="p-4 flex justify-center">
                <Loader size="small" />
              </div>
            ) : groups?.length === 0 ? ( // Gestion sécurisée avec optional chaining
              <div className="p-4 text-gray-500 flex items-center gap-2">
                <AlertCircle className="h-4 w-4" />
                {searchQuery.length > 2 ? 'Aucun groupe trouvé' : 'Tapez au moins 3 caractères'}
              </div>
            ) : (
              groups?.map((group) => ( // Optional chaining pour la sécurité
                <Combobox.Option
                  key={group.groupId}
                  value={group}
                  className={({ active }) =>
                    `p-4 cursor-pointer transition-colors ${active ? 'bg-indigo-50' : 'hover:bg-gray-50'
                    }`
                  }
                >
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-gray-900">{group.name}</span>
                    <div className="flex items-center gap-2 text-sm text-gray-500">
                      <Users className="h-4 w-4" />
                      {group.members?.length || 0}/{group.maxMembers} {/* Gestion sécurisée */}
                    </div>
                  </div>
                </Combobox.Option>
              ))
            )}
          </Combobox.Options>
        </div>
      </Combobox>

      {selectedGroup && (
        <div className="mt-6 space-y-4 animate-fade-in">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <DetailItem
              icon={<Coins className="h-5 w-5" />}
              label="Cotisation"
              value={`${selectedGroup.amountToContribute} €`}
            />
            <DetailItem
              icon={<Clock className="h-5 w-5" />}
              label="Fréquence"
              value={`Tous les ${selectedGroup.cycleDuration} jours`}
            />
            <DetailItem
              icon={<Users className="h-5 w-5" />}
              label="Participants"
              value={`${selectedGroup.members?.length || 0} / ${selectedGroup.maxMembers}`}
            />
            <DetailItem
              icon={<AlertCircle className="h-5 w-5" />}
              label="Conditions"
              value="Solde suffisant et engagement mensuel"
            />
          </div>

          <button
            onClick={handleSubmit}
            className="w-full bg-indigo-600 text-white py-3 rounded-lg hover:bg-indigo-500 transition-all 
                     flex items-center justify-center gap-2 font-medium"
          >
            Envoyer la demande
          </button>
        </div>
      )}

      <ErrorModal
        isOpen={!!error}
        message={error?.message || ''}
        details={error?.details}
        onClose={() => setError(null)}
      />

      <SuccessModal
        isOpen={success}
        title="Demande envoyée !"
        message="Votre demande d'adhésion a bien été enregistrée et est en attente de validation."
        onClose={() => setSuccess(false)}
      />
    </div>
  );
};

const DetailItem = ({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) => (
  <div className="flex items-start gap-3 p-4 bg-gray-50 rounded-lg">
    <div className="text-indigo-600 mt-1">{icon}</div>
    <div>
      <div className="text-sm font-medium text-gray-500">{label}</div>
      <div className="text-gray-900 font-semibold">{value}</div>
    </div>
  </div>
);

export default JoinGroupSection;