import React, { useState, useEffect, useRef } from 'react';
import { fetchNotifications, markNotificationAsRead, markAllNotificationsAsRead/* , sendTestNotification, sendTestGlobalNotification  */} from '../services/Apis';
import notificationService, { Notification } from '../services/NotificationService';
import './NotificationComponent.css';

const NotificationComponent: React.FC = () => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Charger les notifications existantes depuis l'API
    const loadNotifications = async () => {
      try {
        const data = await fetchNotifications();
        setNotifications(data);
        updateUnreadCount(data);
      } catch (error) {
        console.error('Erreur lors du chargement des notifications:', error);
      }
    };

    loadNotifications();

    // S'abonner aux nouvelles notifications via WebSocket
    const unsubscribe = notificationService.onNotification((newNotification) => {
      console.log('Nouvelle notification reçue dans le composant:', newNotification);
      
      // Ajouter la notification au début de la liste
      setNotifications(prev => {
        const updatedNotification = { 
          ...newNotification,
          read: newNotification.read === undefined ? false : newNotification.read
        };
        const updated = [updatedNotification, ...prev];
        updateUnreadCount(updated);
        return updated;
      });
    });

    // Fermer le dropdown lorsqu'on clique en dehors
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowDropdown(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);

    // Nettoyage
    return () => {
      unsubscribe();
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  // Mettre à jour le compteur de notifications non lues
  const updateUnreadCount = (notifList: Notification[]) => {
    const count = notifList.filter(n => n.read === false).length;
    setUnreadCount(count);
    
    // Mettre à jour le titre de la page si nécessaire
    if (count > 0) {
      document.title = `(${count}) Application`;
    } else {
      document.title = 'Application';
    }
  };

  // Marquer une notification comme lue
  const handleMarkAsRead = async (notification: Notification, index: number) => {
    if (notification.read) return;

    try {
      // Mettre à jour l'UI immédiatement
      const updatedNotifications = [...notifications];
      updatedNotifications[index] = { ...notification, read: true };
      setNotifications(updatedNotifications);
      updateUnreadCount(updatedNotifications);

      // Envoyer la mise à jour au serveur
      if (notification.id) {
        await markNotificationAsRead(notification.id);
      }
    } catch (error) {
      console.error('Erreur lors du marquage de la notification comme lue:', error);
    }
  };

  // Marquer toutes les notifications comme lues
  const handleMarkAllAsRead = async () => {
    try {
      // Mettre à jour l'UI immédiatement
      const updatedNotifications = notifications.map(n => ({ ...n, read: true }));
      setNotifications(updatedNotifications);
      setUnreadCount(0);

      // Envoyer la mise à jour au serveur
      await markAllNotificationsAsRead();
    } catch (error) {
      console.error('Erreur lors du marquage de toutes les notifications comme lues:', error);
    }
  };

  // Tester l'envoi d'un message global
  // const testGlobalMessage = async () => {
  //   try {
  //     await sendTestGlobalNotification();
  //     console.log("Test message global: Message global envoyé");
  //   } catch (error) {
  //     console.error("Erreur lors de l'envoi du message global de test:", error);
  //   }
  // };

  // Tester l'envoi d'un message utilisateur
  // const testUserMessage = async () => {
  //   try {
  //     const username = localStorage.getItem('username') || 'utilisateur';
  //     await sendTestNotification(username);
  //     console.log(`Test message utilisateur: Message utilisateur envoyé à ${username}`);
  //   } catch (error) {
  //     console.error("Erreur lors de l'envoi du message utilisateur de test:", error);
  //   }
  // };

  // Tester les abonnements WebSocket
  // const testSubscriptions = () => {
  //   notificationService.testSubscriptions();
  // };

  return (
    <div className="notification-component">
      {/* Icône de notification avec compteur */}
      <div 
        className="notification-icon-container" 
        onClick={() => setShowDropdown(!showDropdown)}
      >
        <i className="notification-icon">
          🔔
        </i>
        {unreadCount > 0 && (
          <span className="notification-badge">{unreadCount}</span>
        )}
      </div>

      {/* Menu déroulant des notifications */}
      {showDropdown && (
        <div className="notification-dropdown" ref={dropdownRef}>
          <div className="notification-header">
            <h3>Notifications</h3>
            {unreadCount > 0 && (
              <button onClick={handleMarkAllAsRead}>Tout marquer comme lu</button>
            )}
          </div>
          
          <div className="notification-list">
            {notifications.length === 0 ? (
              <div className="no-notifications">Aucune notification</div>
            ) : (
              notifications.map((notification, index) => (
                <div 
                  key={index} 
                  className={`notification-item ${notification.read ? 'read' : 'unread'}`}
                  onClick={() => handleMarkAsRead(notification, index)}
                >
                  <div className="notification-title">
                    {notification.title}
                  </div>
                  <div className="notification-content">
                    {notification.content}
                  </div>
                  <div className="notification-time">
                    {new Date(notification.timestamp).toLocaleString()}
                  </div>
                  {notification.actionUrl && (
                    <a 
                      href={notification.actionUrl}
                      className="notification-action"
                      onClick={(e) => e.stopPropagation()}
                    >
                      Voir détails
                    </a>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Boutons de test (à retirer en production) */}
      {/* <div className="test-buttons">
        <button onClick={testGlobalMessage}>Test Message Global</button>
        <button onClick={testUserMessage}>Test Message Utilisateur</button>
        <button onClick={testSubscriptions}>Test Abonnements</button>
      </div> */}
    </div>
  );
};

export default NotificationComponent;