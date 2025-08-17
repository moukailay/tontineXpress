import axios from 'axios';
import { GroupDTO, GroupJoinRequestDTO, GroupSearchResult, Notification, OrderPassageDTO, ReactionDTO, User } from '../types';
import SockJS from 'sockjs-client';
import {Frame, Client } from '@stomp/stompjs';

/**
 * Création d'une instance axios centralisée.
 * Le baseURL est défini sur "http://localhost:8080".
 * On ajoute un intercepteur pour injecter le token d'authentification présent dans le localStorage.
 */
const api = axios.create({
  baseURL: 'http://localhost:8080',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Intercepteur pour mettre à jour le header Authorization sur chaque requête.
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token && config.headers) {
      config.headers['Authorization'] = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// ---- ENDPOINTS DE NOTIFICATIONS ----

/**
 * Récupère toutes les notifications de l'utilisateur connecté
 * Endpoint utilisé : GET /api/notifications
 */
export async function fetchNotifications(): Promise<Notification[]> {
  try {
    const response = await api.get<Notification[]>('/api/notifications');
    return response.data;
  } catch (error: any) {
    console.error("Erreur lors de la récupération des notifications :", error.response?.data || error.message);
    throw new Error("Erreur lors de la récupération des notifications. Veuillez réessayer plus tard.");
  }
}

/**
 * Marque une notification spécifique comme lue
 * Endpoint utilisé : POST /api/notifications/{id}/read
 */
export async function markNotificationAsRead(notificationId: number): Promise<void> {
  try {
    await api.post(`/api/notifications/${notificationId}/read`);
  } catch (error: any) {
    console.error("Erreur lors du marquage de la notification comme lue :", error.response?.data || error.message);
    throw new Error("Erreur lors du marquage de la notification. Veuillez réessayer plus tard.");
  }
}

/**
 * Marque toutes les notifications de l'utilisateur comme lues
 * Endpoint utilisé : POST /api/notifications/read-all
 */
export async function markAllNotificationsAsRead(): Promise<void> {
  try {
    await api.post('/api/notifications/read-all');
  } catch (error: any) {
    console.error("Erreur lors du marquage de toutes les notifications comme lues :", error.response?.data || error.message);
    throw new Error("Erreur lors du marquage des notifications. Veuillez réessayer plus tard.");
  }
}

/**
 * Envoie une notification de test à un utilisateur spécifique (développement seulement)
 * Endpoint utilisé : POST /api/notifications/test/user/{username}
 */
export async function sendTestNotification(username: string): Promise<void> {
  try {
    await api.post(`/api/notifications/test/user/${username}`);
  } catch (error: any) {
    console.error("Erreur lors de l'envoi de la notification de test :", error.response?.data || error.message);
    throw new Error("Erreur lors de l'envoi de la notification de test. Veuillez réessayer plus tard.");
  }
}

/**
 * Envoie une notification globale de test (développement seulement)
 * Endpoint utilisé : POST /api/notifications/test/global
 */
export async function sendTestGlobalNotification(): Promise<void> {
  try {
    await api.post('/api/notifications/test/global');
  } catch (error: any) {
    console.error("Erreur lors de l'envoi de la notification globale de test :", error.response?.data || error.message);
    throw new Error("Erreur lors de l'envoi de la notification globale. Veuillez réessayer plus tard.");
  }
}

// ---- ENDPOINTS EXISTANTS ----

/**
 * Récupère le nombre de groupes actifs pour l'utilisateur connecté.
 * L'endpoint utilisé est : GET /groups/{userId}/groups-count
 */
export async function fetchActiveGroupsCount(): Promise<number> {
  const userId = localStorage.getItem('userId');
  if (!userId) {
    throw new Error('Impossible de récupérer userId depuis le localStorage');
  }
  // L'URL complète devient : http://localhost:8080/groups/{userId}/groups-count
  const response = await api.get<number>(`/groups/${userId}/groups-count`);
  return response.data;
}

/**
 * Récupère la liste des groupes pour lesquels l'utilisateur connecté est administrateur.
 * Endpoint utilisé : GET /groups/admin
 */
export const fetchAdminGroups = async (): Promise<GroupDTO[]> => {
  const response = await api.get<GroupDTO[]>('/groups/admin');
  return response.data;
};

/**
 * Recherche des groupes en fonction d'une chaîne de caractère.
 * Endpoint utilisé : GET /groups/search?query={query}
 */
export const searchGroups = async (query: string): Promise<GroupSearchResult[]> => {
  const response = await api.get<GroupSearchResult[]>(`/groups/search?query=${encodeURIComponent(query)}`);
  return response.data;
};

/**
 * Récupère la liste des demandes d'adhésion en attente pour un groupe donné.
 * Cette route est destinée aux administrateurs du groupe.
 * Endpoint utilisé : GET /groups/{groupId}/pending-requests
 */
export async function fetchPendingRequests(groupId: number): Promise<GroupJoinRequestDTO[]> {
  const response = await api.get<GroupJoinRequestDTO[]>(`/groups/${groupId}/pending-requests`);
  return response.data;
}

/**
 * Envoie une demande pour rejoindre un groupe (Mise à jour)
 * Endpoint : POST /groups/{groupId}/join-requests
 */
export const joinGroupRequest = async (
  groupId: number,
  userId: number
): Promise<GroupJoinRequestDTO> => {
  const response = await api.post<GroupJoinRequestDTO>(
    `/groups/${groupId}/join-requests`,
    { userId }
  );
  return response.data;
};

/**
 * Retourne le rôle de l'utilisateur.
 * Ici, il s'agit d'une solution temporaire qui vérifie la présence de "admin"
 *  je vais l'adapter plus tard
 */
export const fetchUserRole = async (): Promise<string> => {
  return window.location.search.includes('admin') ? 'admin' : 'user';
};

/**
 * Récupère les informations de l'utilisateur connecté.
 * Ici, nous récupérons les données depuis le localStorage.
 * je mettrai get current user plus tard
 */
export const fetchCurrentUser = async (): Promise<User> => {
  const userId = localStorage.getItem('userId');
  const username = localStorage.getItem('username');
  if (!userId || !username) {
    throw new Error("Données de l'utilisateur non disponibles dans le localStorage");
  }
  return {
    id: Number(userId),
    username,
    role: "admin",
  };
};

/**
 * Soumet une demande d'adhésion à un groupe
 * Endpoint : POST /groups/{groupId}/join-requests
 * Body: { userId: number }
 */
export const submitJoinRequest = async (
  groupId: number,
  userId: number
): Promise<GroupJoinRequestDTO> => {
  const response = await api.post<GroupJoinRequestDTO>(
    `/groups/${groupId}/join-requests`,
    { userId } // Envoi du DTO dans le body
  );
  return response.data;
};

/**
 * Traite une demande d'adhésion avec contrôle complet du statut
 * Endpoint : PATCH /api/groups/requests/{requestId}
 * Content-Type: application/x-www-form-urlencoded
 * Body: status=APPROVED|REJECTED
 */
export const processJoinRequest = async (
  requestId: number,
  status: 'APPROVED' | 'REJECTED'
): Promise<GroupJoinRequestDTO> => {
  const formData = new URLSearchParams();
  formData.append('status', status);

  const response = await api.patch<GroupJoinRequestDTO>(
    `/groups/requests/${requestId}`,
    formData,
    {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
    }
  );

  return response.data;
};

/**
  * Récupère les demandes d'adhésion pour l'utilisateur connecté 
 */

export const fetchUserRequests = async (
  status?: GroupJoinRequestDTO['status']
): Promise<GroupJoinRequestDTO[]> => {
  const userId = localStorage.getItem('userId');
  if (!userId) {
    throw new Error("Impossible de récupérer userId depuis le localStorage");
  }

  const url = `/groups/join-requests/users/${userId}${status ? `?status=${status}` : ''
    }`;

  const response = await api.get<GroupJoinRequestDTO[]>(url);
  return response.data;
};

/**
 * Récupère les demandes d'adhésion pour les groupes administrés par l'utilisateur connecté
 * Endpoint : GET /groups/admin/join-requests
 * @param status Filtre optionnel sur le statut des demandes (PENDING/APPROVED/REJECTED)
 */
export const fetchAdminGroupRequests = async (
  status?: GroupJoinRequestDTO['status']
): Promise<GroupJoinRequestDTO[]> => {
  const response = await api.get<GroupJoinRequestDTO[]>('/groups/admin/join-requests', {
    params: { status }
  });
  return response.data;
};


//  Récupère l'ordre de passage pour un groupe donné.
//  Endpoint utilisé : GET /groups/{groupId}/order-passage
 
export async function fetchOrderPassage(groupId: number): Promise<OrderPassageDTO[]> {
  try {
    const response = await api.get<OrderPassageDTO[]>(`/groups/${groupId}/order-passage`);
    return response.data;
  } catch (error: any) {
    if (axios.isAxiosError(error)) {
      console.error("Erreur lors de la récupération de l'ordre de passage :", error.response?.data || error.message);
      throw new Error("Erreur lors de la récupération de l'ordre de passage. Veuillez réessayer plus tard.");
    } else {
      console.error("Erreur inconnue lors de la récupération de l'ordre de passage :", error);
      throw new Error("Erreur inconnue lors de la récupération de l'ordre de passage.");
    }
  }
}

/**
 * Récupère le total des paiements réussis pour un groupe donné.
 * Endpoint : GET /groups/{groupId}/payments/total
 */
export async function fetchGroupTotalPaid(groupId: number): Promise<number> {
  try {
    console.log(`Récupération du total payé pour le groupe ${groupId}...`);
    const response = await api.get<number>(`/groups/${groupId}/payments/total`);
    
    console.log('Réponse API total payé:', response.data);
    
    // Vérification et conversion explicite
    const total = typeof response.data === 'number' ? response.data : 0;
    return isNaN(total) ? 0 : total;
  } catch (error: any) {
    console.error("Erreur lors de la récupération du total payé :", error.response?.data || error.message);
    return 0; // Retourner 0 en cas d'erreur plutôt que de lever une exception
  }
}


/**
 * Crée et configure un client WebSocket STOMP avec authentification
 * Cette fonction établit une connexion WebSocket sécurisée pour les notifications
 * @returns Client STOMP configuré
 */
export function createNotificationClient(): Client {
  const token = localStorage.getItem('token');
  
  if (!token) {
    throw new Error('Token d\'authentification non trouvé');
  }
  
  const client = new Client({
    brokerURL: 'ws://localhost:8080/ws',
    connectHeaders: {
      Authorization: `Bearer ${token}`
    },
    debug: function (str) {
      console.log('STOMP Debug: ' + str);
    },
    reconnectDelay: 5000,
    heartbeatIncoming: 4000,
    heartbeatOutgoing: 4000
  });
  
  return client;
}

/**
 * Crée et configure un client WebSocket STOMP avec authentification
 * @returns Client WebSocket configuré
 */
/**
 * Type de callback pour la connexion réussie
 */
type OnConnectCallback = (stompClient: Client) => void;

/**
 * Type de callback pour les erreurs de connexion
 */
type OnErrorCallback = (error: string | Frame) => void;

/**
 * Crée et configure un client WebSocket STOMP avec authentification
 * @returns Objet contenant la fonction de connexion et le client STOMP
 */
export function createWebSocketClient() {
  const token = localStorage.getItem('token');
  
  if (!token) {
    throw new Error('Token d\'authentification non trouvé');
  }

  // Utiliser la classe Client au lieu de Stomp.over
  const client = new Client({
    webSocketFactory: () => new SockJS('http://localhost:8080/ws'),
    connectHeaders: {
      'Authorization': `Bearer ${token}`
    },
    debug: function(str) {
      console.log('STOMP Debug: ' + str);
    },
    reconnectDelay: 5000,
    heartbeatIncoming: 4000,
    heartbeatOutgoing: 4000
  });
  
  return {
    connect: (onConnect?: OnConnectCallback, onError?: OnErrorCallback) => {
      client.onConnect = (frame) => {
        console.log('Connexion WebSocket établie:', frame);
        if (onConnect) onConnect(client);
      };
      
      client.onStompError = (frame) => {
        console.error('Erreur STOMP:', frame);
        if (onError) onError(frame);
      };
      
      client.activate();
    },
    client: client
  };
}

/**
 * Récupère les réactions pour un message spécifique
 * Endpoint utilisé : GET /groups/{groupId}/chat/{messageId}/reactions
 */
export async function fetchMessageReactions(groupId: number, messageId: number): Promise<ReactionDTO[]> {
  try {
    const response = await api.get<ReactionDTO[]>(`/groups/${groupId}/chat/${messageId}/reactions`);
    return response.data;
  } catch (error: any) {
    console.error("Erreur lors de la récupération des réactions :", error.response?.data || error.message);
    throw new Error("Erreur lors de la récupération des réactions. Veuillez réessayer plus tard.");
  }
}

/**
 * Ajoute ou supprime une réaction à un message
 * Endpoint utilisé : POST /groups/{groupId}/chat/{messageId}/reactions?emoji=...
 */
export async function toggleMessageReaction(groupId: number, messageId: number, emoji: string): Promise<ReactionDTO> {
  try {
    const response = await api.post<ReactionDTO>(
      `/groups/${groupId}/chat/${messageId}/reactions`, 
      null, 
      { params: { emoji } }
    );
    return response.data;
  } catch (error: any) {
    console.error("Erreur lors de l'ajout/suppression de la réaction :", error.response?.data || error.message);
    throw new Error("Erreur lors de la gestion de la réaction. Veuillez réessayer plus tard.");
  }
}


export async function checkUserPaymentStatus(groupId: number, userId?: number): Promise<boolean> {
  try {
    // Utiliser l'ID utilisateur stocké localement si non fourni
    const userIdToUse = userId || Number(localStorage.getItem('userId'));
    
    if (!userIdToUse) {
      console.error("Impossible de vérifier le statut sans ID utilisateur");
      return false;
    }
    
    console.log(`Vérification du statut de paiement pour l'utilisateur ${userIdToUse} dans le groupe ${groupId}...`);
    
    const response = await api.get<{hasPaid: boolean}>(
      `/groups/${groupId}/users/${userIdToUse}/payment-status`
    );
    
    console.log('Statut de paiement reçu:', response.data);
    return response.data.hasPaid;
  } catch (error: any) {
    console.error("Erreur lors de la vérification du statut de paiement:", 
                  error.response?.data || error.message);
    return false; // Par défaut, considérons que l'utilisateur n'a pas payé
  }
}


export async function fetchMemberStatuses(groupId: number): Promise<{ [username: string]: 'paid' | 'pending' | 'overdue' }> {
  try {
    const response = await api.get(`/groups/${groupId}/member-statuses`);
    return response.data;
  } catch (error) {
    console.error("Erreur lors de la récupération des statuts des membres:", error);
    return {}; // Retourne un objet vide en cas d'erreur
  }
}

export async function fetchGroupStatistics(groupId: number): Promise<{
  totalCollected: number;
  participationRate: number;
  completedCycles: number;
  totalCycles: number;
  nextCycleDays: number;
  averageContribution: number;
}> {
  try {
    const response = await api.get(`/groups/${groupId}/statistics`);
    return response.data;
  } catch (error) {
    console.error("Erreur lors de la récupération des statistiques:", error);
    // Valeurs par défaut
    return {
      totalCollected: 0,
      participationRate: 0,
      completedCycles: 0,
      totalCycles: 0,
      nextCycleDays: 0,
      averageContribution: 0
    };
  }
}