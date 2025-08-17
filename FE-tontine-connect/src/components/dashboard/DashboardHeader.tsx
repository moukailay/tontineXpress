
import { UserCircle2, LogOut, Settings, Menu as MenuIcon } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import UserSettingsModal from './UserSettingsModal';
import AnnouncementBanner from './AnnouncementBanner';

interface HeaderProps {
  toggleSidebar: () => void;
  groupName?: string;
}

export default function Header({ toggleSidebar, groupName = "Mon Groupe" }: HeaderProps) {
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showUserSettings, setShowUserSettings] = useState(false);
  const [username, setUserName] = useState<string | null>(null);
  const navigate = useNavigate();


  useEffect(() => {
    const storedUserName = localStorage.getItem('username');
    if (storedUserName) {
      setUserName(storedUserName);

    }
  }, []);


  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('userId'); // Supprime le nom d'utilisateur
    navigate('/');
  };



  return (
    <header className="bg-white border-b border-gray-200 fixed w-full z-30">
      <div className="px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          {/* Section gauche */}
          <div className="flex">
            {/* Bouton pour basculer la sidebar */}
            <button
              onClick={toggleSidebar}
              className="px-4 text-gray-500 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-indigo-500 md:hidden"
            >
              <MenuIcon className="h-6 w-6" />
            </button>
            {/* Titre de l'application */}
            <div className="flex-shrink-0 flex items-center">
              <h1 className="text-2xl font-bold text-indigo-600">TontineHub</h1>
            </div>
            {/* Nom du groupe */}
            <div className="hidden md:ml-6 md:flex md:items-center">
              <span className="text-gray-900 font-medium">{groupName}</span>
            </div>
          </div>
          {/* Bannière d'annonce */}
          <AnnouncementBanner />
          {/* Section utilisateur */}
          <div className="flex items-center">
            <div className="relative flex items-center space-x-2">
              {/* Icône utilisateur */}
              <button
                onClick={() => setShowUserMenu(!showUserMenu)}
                className="flex items-center max-w-xs rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
              >
                <UserCircle2 className="h-8 w-8 text-gray-400" />
              </button>



              {/* Nom de l'utilisateur */}
              {username && (
                <span className="text-gray-900 font-medium">{username}</span>
              )}


              {/* Menu déroulant utilisateur */}
              {showUserMenu && (
                <div className="origin-top-right absolute right-0 mt-2 w-48 rounded-md shadow-lg bg-white ring-1 ring-black ring-opacity-5">
                  <div className="py-1">
                    {/* Bouton Paramètres */}
                    <button
                      onClick={() => {
                        setShowUserMenu(false);
                        setShowUserSettings(true);
                      }}
                      className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                    >
                      <Settings className="h-4 w-4 mr-3" />
                      Paramètres
                    </button>
                    {/* Bouton Déconnexion */}
                    <button
                      onClick={handleLogout}
                      className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                    >
                      <LogOut className="h-4 w-4 mr-3" />
                      Déconnexion
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Modale de paramètres utilisateur */}
      {showUserSettings && <UserSettingsModal onClose={() => setShowUserSettings(false)} />}
    </header>
  );
}
