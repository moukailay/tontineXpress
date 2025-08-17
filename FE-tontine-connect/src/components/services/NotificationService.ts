import SockJS from 'sockjs-client';
import { Stomp, StompSubscription } from '@stomp/stompjs';

// Type de notification
export interface Notification {
  id?: number;
  title: string;
  content: string;
  timestamp: string;
  actionUrl?: string;
  read?: boolean;
}

// Type pour le callback de notification
export type NotificationCallback = (notification: Notification) => void;

class NotificationService {
  private stompClient: any = null; // Utiliser any pour contourner les problèmes de version
  private subscribers: NotificationCallback[] = [];
  private connected: boolean = false;
  private subscription: StompSubscription | null = null;
  private connecting: boolean = false; // Nouvel indicateur de connexion en cours
  private connectionPromise: Promise<void> | null = null; // Stocker la promesse de connexion

  /**
   * Initialise la connexion WebSocket pour les notifications
   */
  initialize(): Promise<void> {
    // Si une connexion est déjà en cours, retourner cette promesse
    if (this.connecting && this.connectionPromise) {
      return this.connectionPromise;
    }
    
    // Si déjà connecté, retourner une promesse résolue
    if (this.connected && this.stompClient) {
      return Promise.resolve();
    }
    
    this.connecting = true;
    
    this.connectionPromise = new Promise((resolve, reject) => {
      try {
        // Récupérer les informations d'authentification
        const token = localStorage.getItem('token');
        const username = localStorage.getItem('username');

        if (!token || !username) {
          console.error("Token ou nom d'utilisateur manquant");
          this.connecting = false;
          reject(new Error("Informations d'authentification manquantes"));
          return;
        }

        // Créer une connexion SockJS
        const socket = new SockJS('http://localhost:8080/ws');
        this.stompClient = Stomp.over(socket);

        // Configuration pour le debug (à commenter en production)
        this.stompClient.debug = (str: string) => {
          console.log('STOMP Debug:', str);
        };

        // En-têtes d'authentification pour la connexion
        const headers = {
          'Authorization': `Bearer ${token}`
        };

        // Connexion au serveur WebSocket avec l'ancienne API
        this.stompClient.connect(
          headers,
          (frame: any) => {
            console.log('Connexion WebSocket établie:', frame);
            this.connected = true;
            this.connecting = false;

            // S'abonner au canal de notifications de l'utilisateur
            this.subscription = this.stompClient.subscribe(
              `/user/${username}/queue/notifications`, 
              (message: any) => {
                try {
                  const notification = JSON.parse(message.body) as Notification;
                  console.log('Nouvelle notification reçue:', notification);
                  
                  // Notifier tous les abonnés
                  this.notifySubscribers(notification);
                } catch (error) {
                  console.error('Erreur lors du traitement de la notification:', error);
                }
              }
            );

            resolve();
          },
          (error: any) => {
            console.error('Erreur de connexion WebSocket:', error);
            this.connected = false;
            this.connecting = false;
            reject(error);
          }
        );
      } catch (error) {
        console.error('Exception lors de la connexion WebSocket:', error);
        this.connected = false;
        this.connecting = false;
        reject(error);
      }
    });
    
    return this.connectionPromise;
  }

  /**
   * S'abonne aux notifications
   * @param callback Fonction appelée à chaque nouvelle notification
   * @returns Fonction pour se désabonner
   */
  onNotification(callback: NotificationCallback): () => void {
    // Si pas encore connecté, initialiser
    if (!this.connected && !this.stompClient) {
      this.initialize().catch(error => {
        console.error("Échec de l'initialisation du service de notification:", error);
      });
    }
    
    // Ajouter aux abonnés
    this.subscribers.push(callback);
    
    // Retourner la fonction de désabonnement
    return () => {
      this.subscribers = this.subscribers.filter(sub => sub !== callback);
    };
  }

  /**
   * Notifie tous les abonnés d'une nouvelle notification
   * @param notification La notification à diffuser
   */
  private notifySubscribers(notification: Notification): void {
    this.subscribers.forEach(callback => {
      try {
        callback(notification);
      } catch (error) {
        console.error('Erreur lors de la notification d\'un abonné:', error);
      }
    });
  }

  /**
   * Ferme la connexion WebSocket
   */
  disconnect(): void {
    if (this.stompClient && this.connected) {
      if (this.subscription) {
        try {
          this.subscription.unsubscribe();
        } catch (e) {
          console.error('Erreur lors de la désinscription:', e);
        }
      }
      
      try {
        // Utiliser la méthode disconnect pour l'API Stomp.over
        this.stompClient.disconnect(() => {
          console.log('Connexion WebSocket fermée avec succès');
        });
      } catch (e) {
        console.error('Erreur lors de la déconnexion:', e);
      }
      
      this.connected = false;
      this.connecting = false;
      this.connectionPromise = null;
    }
  }

  /**
   * Vérifie si le service est connecté
   */
  isConnected(): boolean {
    return this.connected;
  }
  
  /**
   * Méthode de test pour s'abonner à la fois aux canaux globaux et utilisateur
   */
  async testSubscriptions(): Promise<void> {
    // S'assurer que la connexion est établie avant de tester
    if (!this.connected || !this.stompClient) {
      try {
        console.log("Tentative de connexion avant de tester les abonnements...");
        await this.initialize();
      } catch (error) {
        console.error("Impossible d'établir la connexion pour les tests:", error);
        alert("Échec de la connexion. Veuillez vérifier votre authentification et réessayer.");
        return;
      }
    }

    if (!this.stompClient || !this.connected) {
      console.error("Client STOMP toujours non initialisé ou non connecté après tentative");
      alert("La connexion n'a pas pu être établie. Veuillez réessayer plus tard.");
      return;
    }

    const username = localStorage.getItem('username');
    if (!username) {
      console.error("Nom d'utilisateur non disponible");
      alert("Nom d'utilisateur non disponible. Veuillez vous reconnecter.");
      return;
    }
    
    // S'abonner au canal global de test
    this.stompClient.subscribe('/topic/test', (message: any) => {
      try {
        console.log('TEST: Message global reçu:', JSON.parse(message.body));
        alert('Message global reçu! Vérifiez la console.');
      } catch (error) {
        console.error('Erreur lors du traitement du message global:', error);
      }
    });
    
    // S'abonner au canal utilisateur (pour test, séparé de l'abonnement normal)
    this.stompClient.subscribe(`/user/${username}/queue/notifications`, (message: any) => {
      try {
        console.log('TEST: Message utilisateur reçu:', JSON.parse(message.body));
        alert('Message utilisateur reçu! Vérifiez la console.');
      } catch (error) {
        console.error('Erreur lors du traitement du message utilisateur:', error);
      }
    });
    
    console.log('Abonnements de test configurés.');
    alert('Abonnements de test configurés avec succès.');
  }
}

// Exporter une instance singleton
const notificationService = new NotificationService();
export default notificationService;