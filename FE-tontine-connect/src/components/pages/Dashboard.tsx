import { useRef, useState } from 'react';
import { FiArrowLeft, FiX } from 'react-icons/fi';
import DashboardHeader from '../dashboard/DashboardHeader';
import Sidebar from '../dashboard/Sidebar';
import MainContent from '../dashboard/DashboardMainContent';
import GroupForm from '../group/GroupForm';
import GroupList from '../group/GroupList';


const Dashboard: React.FC = () => {
  const groupListRef = useRef<{ fetchGroups: () => void } | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showGroupForm, setShowGroupForm] = useState(false);
  const [view, setView] = useState<string>(''); // Contrôle la vue actuelle

  const username = localStorage.getItem('username');

  /**
   * Ouvrir la modal pour créer un groupe
   */
  const handleCreateGroup = () => {
    setShowGroupForm(true);
  };

  /**
   * Fermer la modal et rafraîchir la liste des groupes
   */
  const handleGroupCreated = () => {
    setShowGroupForm(false);
    groupListRef.current?.fetchGroups();
  };

  /**
   * Gestion du retour (quitte la vue "list-groups" pour revenir au dashboard principal)
   */
  const handleGoBack = () => {
    setView('');
  };

  return (
    <div className="h-screen flex flex-col">
      {/* En-tête du tableau de bord */}
      <DashboardHeader
        toggleSidebar={() => setSidebarOpen(!sidebarOpen)}
        groupName={`TABLEAU DE BORD DE ${username?.toUpperCase()}`}
      />

      {/* Contenu principal */}
      <div className="flex flex-1 pt-16">
        {/* Sidebar */}
        <Sidebar
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
          onListGroupsClick={() => setView('list-groups')}
          onCreateGroupClick={handleCreateGroup}
        />

        {/* Zone centrale */}
        <div className="flex-1 p-6">
          {view === 'list-groups' ? (
            <div>
              {/* Bouton "Retour" */}
              <button
                onClick={handleGoBack}
                className="flex items-center text-indigo-500 hover:text-indigo-700 font-medium mb-4"
              >
                <FiArrowLeft className="mr-2" />
                Retour au tableau de bord
              </button>

              {/* Liste des groupes */}
              <GroupList ref={groupListRef} />
            </div>
          ) : (
            // Sinon, on affiche le contenu principal
            <MainContent />
          )}

          {/* Bouton flottant pour créer un groupe */}
          <button
            onClick={handleCreateGroup}
            type="button"
            className="fixed bottom-4 right-6 px-6 py-3 bg-indigo-500 text-white rounded-full hover:bg-indigo-600 shadow-md cursor-pointer z-40"
          >
            + Créer un groupe
          </button>
        </div>
      </div>

      {/* Modal de création de groupe */}
      {showGroupForm && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
          aria-labelledby="create-group-title"
          aria-modal="true"
          role="dialog"
        >
          <div className="w-full max-w-lg bg-white rounded-lg shadow-lg p-6 relative">
            {/* Bouton pour fermer le modal */}
            <button
              onClick={() => setShowGroupForm(false)}
              className="absolute top-4 right-4 text-gray-500 hover:text-gray-700"
              aria-label="Fermer le formulaire"
            >
              <FiX size={24} />
            </button>

            {/* Titre du formulaire */}
            <h2 id="create-group-title" className="text-xl font-bold text-center mb-4">
              Créer un nouveau groupe
            </h2>

            {/* Formulaire de création de groupe */}
            <GroupForm
              onClose={() => setShowGroupForm(false)}
              onSuccess={handleGroupCreated}
              onGroupCreated={handleGroupCreated}
              onCreateGroupClick={handleCreateGroup}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
