import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { loadStripe } from '@stripe/stripe-js';
import { Elements } from '@stripe/react-stripe-js';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

// Importation des composants
import HomePage from './components/pages/HomePage';
import LoginForm from './components/home-page/LoginForm';
import Dashboard from './components/pages/Dashboard';
import RegisterForm from './components/home-page/RegisterForm';
import GroupDetails from './components/group/GroupDetails';
import GroupList from './components/group/GroupList';
import GroupForm from './components/group/GroupForm';

// Import du nouveau service de notification
import notificationService, { Notification } from './components/services/NotificationService';

// Importation du composant de notification
import NotificationComponent from './components/notifications/NotificationComponent';

// Ajoutez ces styles pour les animations
import './components/styles/animations.css';

// On charge la clé publique Stripe depuis le .env
const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLIC_KEY);

function App() {
  // Fonction pour vérifier si l'utilisateur est connecté
  const isAuthenticated = () => {
    return !!localStorage.getItem('token'); // Retourne true si le token existe
  };

  // Gestion des notifications
  const [notifications, setNotifications] = useState<Notification[]>([]);

  useEffect(() => {
    // Initialiser le service de notification seulement si l'utilisateur est authentifié
    if (isAuthenticated()) {
      // Initialiser le service de notification
      notificationService.initialize().catch(error => {
        console.error("Échec de l'initialisation du service de notification:", error);
      });

      // Écouter les notifications
      const unsubscribe = notificationService.onNotification(notification => {
        // Ajouter la notification à l'état
        setNotifications(prev => [notification, ...prev].slice(0, 5)); // Garder les 5 plus récentes

        // Jouer un son (optionnel) - avec gestion d'erreur améliorée
        try {
          const audio = new Audio('/notification-sound.mp3');
          audio.play().catch(e => {
            console.error('Erreur de lecture audio:', e);
            // Silencieusement continuer si le fichier audio n'est pas trouvé
          });
        } catch (error) {
          console.error('Erreur avec l\'audio:', error);
        }
      });

      // Nettoyer à la déconnexion
      return () => {
        unsubscribe();
        notificationService.disconnect();
      };
    }
    return () => { };
  }, []);

  // Afficher un centre de notifications
  const renderNotificationCenter = () => (
    <div className="fixed top-20 right-4 z-50 w-80">
      {notifications.map((notification, index) => (
        <div
          key={index}
          className="bg-white rounded-lg shadow-lg p-4 mb-2 border-l-4 border-indigo-500 animate-slide-in"
        >
          <h4 className="font-bold">{notification.title || 'Notification'}</h4>
          <p className="text-sm text-gray-600">{notification.content || ''}</p>
          <div className="text-xs text-gray-500 mt-2">
            {notification.timestamp ? new Date(notification.timestamp).toLocaleTimeString() : 'Maintenant'}
          </div>
          {notification.actionUrl && (
            <button
              onClick={() => {
                if (notification.actionUrl) { // Vérification supplémentaire pour TypeScript
                  window.location.href = notification.actionUrl;
                }
              }}
              className="text-xs text-indigo-600 hover:underline mt-1"
            >
              Voir
            </button>
          )}
        </div>
      ))}
    </div>
  );

  return (
    // Enveloppe globale avec <Elements />
    <Elements stripe={stripePromise}>
      <div className="min-h-screen bg-white">
        <ToastContainer />
        <BrowserRouter>
          {/* Ajout du composant de notification dans la barre de navigation */}
          {isAuthenticated() && (
            <div className="fixed top-4 right-4 z-50">
              <NotificationComponent />
            </div>
          )}

          <Routes>
            {/* Page d'accueil */}
            <Route path="/" element={<HomePage />} />

            {/* Page de connexion */}
            <Route path="/login" element={<LoginForm onLoginSuccess={() => { }} />} />

            {/* Page d'inscription */}
            <Route path="/register" element={<RegisterForm onRegisterSuccess={() => { }} />} />

            {/* Dashboard - Route protégée */}
            <Route
              path="/dashboard"
              element={isAuthenticated() ? <Dashboard /> : <Navigate to="/" replace />}
            />

            {/* Page de détails d'un groupe */}
            <Route
              path="/group/:groupId"
              element={<GroupDetails />}
            />

            {/* Page de liste des groupes */}
            <Route path="/groups" element={isAuthenticated() ? <GroupList /> : <Navigate to="/" replace />} />

            {/* page créer un groupe */}
            <Route
              path="/create-group"
              element={
                isAuthenticated() ? (
                  <GroupForm
                    onClose={() => { }}
                    onSuccess={() => { }}
                    onGroupCreated={() => { }}
                    onCreateGroupClick={() => { }}
                  />
                ) : (
                  <Navigate to="/" replace />
                )
              }
            />

            {/* Redirection par défaut */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>

        {/* Centre de notifications */}
        {renderNotificationCenter()}
      </div>
    </Elements>
  );
}

export default App;