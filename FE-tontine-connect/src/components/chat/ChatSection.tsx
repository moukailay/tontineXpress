import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { format } from 'date-fns';
import { Send, Paperclip, Search, Edit2, Trash2, X } from 'lucide-react';
import { Client } from '@stomp/stompjs';
import { createWebSocketClient, fetchMessageReactions, toggleMessageReaction } from '../services/Apis';

// Types pour les messages du chat
interface ChatMessage {
    messageId: number;
    content: string;
    senderId: number;
    senderUsername: string;
    senderProfilePicture: string | null;
    groupId: number;
    timestamp: string;
    attachmentUrl: string | null;
    edited: boolean;
}

interface MessageReaction {
    id: number;
    emoji: string;
    count: number;
    users: { userId: number; username: string }[];
}

interface ChatSectionProps {
    groupId: number;
    onUnreadMessagesUpdate?: (count: number) => void;
}

const ChatSection: React.FC<ChatSectionProps> = ({
    groupId,
    onUnreadMessagesUpdate
}) => {
    // États
    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [message, setMessage] = useState('');
    const [searchQuery, setSearchQuery] = useState('');
    const [isSearching, setIsSearching] = useState(false);
    const [editingMessage, setEditingMessage] = useState<number | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [, setLastSeen] = useState<string>(new Date().toISOString());
    const [selectedFile, setSelectedFile] = useState<File | null>(null);

    // États pour les réactions
    const availableEmojis = ['👍', '❤️', '😂', '😮', '😢', '😡'];
    const [messageReactions, setMessageReactions] = useState<Record<number, MessageReaction[]>>({});
    const [showReactionMenu, setShowReactionMenu] = useState<number | null>(null);

    // États pour les mentions
    const [mentionSuggestions, setMentionSuggestions] = useState<any[]>([]);
    const [showMentions, setShowMentions] = useState(false);
    const [mentionQuery, setMentionQuery] = useState("");
    const [mentionPosition, setMentionPosition] = useState(0);

    // Références
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const messageContainerRef = useRef<HTMLDivElement>(null);
    const stompClientRef = useRef<Client | null>(null);
    const currentUserId = Number(localStorage.getItem('userId'));

    // Effet pour charger les messages au démarrage et configurer WebSocket
    useEffect(() => {
        // Nettoyer toute connexion précédente
        if (stompClientRef.current) {
            stompClientRef.current.deactivate();
            stompClientRef.current = null;
        }
        // Charger les messages existants
        loadMessages();

        try {
            // Créer le client WebSocket
            const { client, connect } = createWebSocketClient();

            // Stocker la référence du client
            stompClientRef.current = client;

            // Connecter le client
            connect(
                // Fonction de rappel à l'établissement de la connexion
                (stompClient) => {
                    console.log('WebSocket connecté');

                    // S'abonner au canal du groupe avec vérification de duplication
                    stompClient.subscribe(`/topic/group/${groupId}`, message => {
                        const newMessage = JSON.parse(message.body);
                        console.log('Message reçu via WebSocket:', newMessage);

                        // Vérifier si le message existe déjà avant de l'ajouter
                        setMessages(prev => {
                            // Si le message existe déjà (en se basant sur messageId), ne pas l'ajouter
                            const messageExists = prev.some(msg => msg.messageId === newMessage.messageId);
                            if (messageExists) {
                                console.log('Message déjà existant, ignoré:', newMessage);
                                return prev;
                            }
                            
                            // Notifier le parent si ce n'est pas notre message
                            if (newMessage.senderId !== currentUserId && onUnreadMessagesUpdate) {
                                onUnreadMessagesUpdate(1); // +1 message non lu
                            }

                            // Ajouter le message uniquement s'il n'existe pas déjà
                            return [...prev, newMessage];
                        });

                        // Faire défiler vers le bas
                        scrollToBottom();
                    });
                },
                // Fonction de rappel en cas d'erreur
                (error) => {
                    console.error('Erreur STOMP:', error);
                    setError("Erreur de connexion au chat en temps réel");
                }
            );
        } catch (err) {
            console.error("Erreur lors de l'initialisation du WebSocket:", err);
            setError("Impossible d'établir la connexion WebSocket");
        }

        // Nettoyer à la déconnexion
        return () => {
            if (stompClientRef.current) {
                stompClientRef.current.deactivate();
            }
        };
    }, [groupId, onUnreadMessagesUpdate, currentUserId]);

    // Effet pour détecter les mentions dans le message
    useEffect(() => {
        const detectMention = () => {
            // Détecter une mention en cours de saisie
            const lastAtSymbol = message.lastIndexOf('@');

            if (lastAtSymbol >= 0) {
                const textAfterAt = message.substring(lastAtSymbol + 1);
                const matchResult = textAfterAt.match(/^(\w+)$/);

                if (matchResult) {
                    setMentionQuery(matchResult[1]);
                    setMentionPosition(lastAtSymbol);
                    setShowMentions(true);
                    searchUsers(matchResult[1]);
                } else {
                    setShowMentions(false);
                }
            } else {
                setShowMentions(false);
            }
        };

        detectMention();
    }, [message]);

    // Faire défiler vers le bas lorsque des nouveaux messages arrivent
    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    // Charger les messages
    const loadMessages = async () => {
        try {
            setLoading(true);
            const token = localStorage.getItem('token');

            if (!token) {
                setError("Erreur d'authentification: token manquant");
                setLoading(false);
                return;
            }

            const response = await axios.get(`http://localhost:8080/groups/${groupId}/chat`, {
                headers: { Authorization: `Bearer ${token}` },
                params: { page: 0, size: 50 }
            });

            // Inverser pour avoir l'ordre chronologique (le plus récent en bas)
            const sortedMessages = response.data.content || [];
            setMessages(sortedMessages.reverse());

            // Mettre à jour le timestamp de dernière vue
            setLastSeen(new Date().toISOString());
            setError(null);
        } catch (err: any) {
            setError("Erreur lors du chargement des messages");
            console.error("Erreur de chargement des messages:", err);
        } finally {
            setLoading(false);
        }
    };

    // Chercher des utilisateurs pour la mention
    const searchUsers = async (query: string) => {
        if (query.length < 2) {
            setMentionSuggestions([]);
            return;
        }

        try {
            const token = localStorage.getItem('token');

            if (!token) {
                console.error("Erreur d'authentification: token manquant");
                return;
            }

            const response = await axios.get(`http://localhost:8080/user/search`, {
                headers: { Authorization: `Bearer ${token}` },
                params: { query }
            });

            setMentionSuggestions(response.data);
        } catch (error) {
            console.error('Erreur de recherche d\'utilisateurs:', error);
        }
    };

    // Appliquer une mention
    const applyMention = (username: string) => {
        const before = message.substring(0, mentionPosition);
        const after = message.substring(mentionPosition + mentionQuery.length + 1);

        setMessage(`${before}@${username} ${after}`);
        setShowMentions(false);
    };


    // Charger les réactions pour un message
    const loadReactions = async (messageId: number) => {
        try {
            // Utiliser la fonction fetchMessageReactions importée du service API
            const reactionsFromAPI = await fetchMessageReactions(groupId, messageId);


            const adaptedReactions = reactionsFromAPI.map(reaction => {
                return {
                    id: reaction.id,
                    emoji: reaction.emoji,
                    // Si ReactionDTO n'a pas de users ou count, on doit les créer
                    count: 'count' in reaction ? reaction.count : 1,
                    users: 'users' in reaction ? reaction.users : [{ userId: currentUserId, username: "Utilisateur" }]
                } as MessageReaction;
            });

            // Mettre à jour l'état des réactions
            setMessageReactions(prev => ({
                ...prev,
                [messageId]: adaptedReactions
            }));
        } catch (error) {
            console.error('Erreur de chargement des réactions:', error);
        }
    };

    // Ajouter/supprimer une réaction
    const toggleReaction = async (messageId: number, emoji: string) => {
        try {
            // Utiliser la fonction toggleMessageReaction importée du service API
            await toggleMessageReaction(groupId, messageId, emoji);

            // Recharger les réactions après la modification
            await loadReactions(messageId);

            // Fermer le menu des réactions
            setShowReactionMenu(null);
        } catch (error) {
            console.error('Erreur avec la réaction:', error);
            setError("Erreur lors de la gestion de la réaction");
        }
    };

    // Télécharger un fichier
    const uploadFile = async () => {
        if (!selectedFile) return null;

        const token = localStorage.getItem('token');
        if (!token) {
            setError("Erreur d'authentification: token manquant");
            return null;
        }

        const formData = new FormData();
        formData.append('file', selectedFile);

        try {
            const response = await axios.post('http://localhost:8080/api/files/upload', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                    Authorization: `Bearer ${token}`
                }
            });

            return response.data; // Nom du fichier stocké
        } catch (error) {
            console.error('Erreur lors du téléchargement:', error);
            return null;
        }
    };

    // Rechercher des messages
    const searchMessages = async () => {
        if (!searchQuery.trim()) {
            setIsSearching(false);
            loadMessages();
            return;
        }

        try {
            setLoading(true);
            setIsSearching(true);
            const token = localStorage.getItem('token');

            if (!token) {
                setError("Erreur d'authentification: token manquant");
                setLoading(false);
                return;
            }

            const response = await axios.get(`http://localhost:8080/groups/${groupId}/chat/search`, {
                headers: { Authorization: `Bearer ${token}` },
                params: { query: searchQuery, page: 0, size: 50 }
            });

            if (response.data.content) {
                setMessages(response.data.content.reverse());
            } else {
                setMessages([]);
            }
        } catch (err) {
            setError("Erreur lors de la recherche");
            console.error("Erreur de recherche:", err);
        } finally {
            setLoading(false);
        }
    };

    // Envoyer un message
    const sendMessage = async () => {
        if (!message.trim() && !selectedFile) return;

        try {
            const token = localStorage.getItem('token');

            if (!token) {
                setError("Erreur d'authentification: token manquant");
                return;
            }

            let attachmentUrl = null;

            // Si un fichier est sélectionné, le télécharger d'abord
            if (selectedFile) {
                attachmentUrl = await uploadFile();
            }

            // Créer l'objet de message
            const messageData = {
                content: message.trim(),
                attachmentUrl,
                attachmentType: selectedFile?.type,
                attachmentName: selectedFile?.name
            };

            if (editingMessage) {
                // Modifier un message existant
                await axios.put(`http://localhost:8080/groups/${groupId}/chat/${editingMessage}`,
                    messageData,
                    { headers: { Authorization: `Bearer ${token}` } }
                );

                // Mettre à jour le message dans l'état local
                setMessages(prev => prev.map(msg =>
                    msg.messageId === editingMessage
                        ? { ...msg, content: message, edited: true, attachmentUrl }
                        : msg
                ));

                // Réinitialiser l'édition
                setEditingMessage(null);
            } else {
                // Envoyer un nouveau message
                await axios.post(`http://localhost:8080/groups/${groupId}/chat`,
                    messageData,
                    { headers: { Authorization: `Bearer ${token}` } }
                );

                // Le message sera ajouté via WebSocket, pas besoin de le faire ici
            }

            // Vider le champ de saisie
            setMessage('');
            setSelectedFile(null);

            // Mettre à jour le timestamp
            setLastSeen(new Date().toISOString());
        } catch (err) {
            setError("Erreur lors de l'envoi du message");
            console.error("Erreur d'envoi de message:", err);
        }
    };

    // Modifier un message
    const startEditMessage = (messageId: number, content: string) => {
        setEditingMessage(messageId);
        setMessage(content);
        // Focus sur le champ de saisie
        document.getElementById('message-input')?.focus();
    };

    // Supprimer un message
    const deleteMessage = async (messageId: number) => {
        // Demander confirmation
        if (!window.confirm("Êtes-vous sûr de vouloir supprimer ce message ?")) {
            return;
        }

        try {
            const token = localStorage.getItem('token');

            if (!token) {
                setError("Erreur d'authentification: token manquant");
                return;
            }

            await axios.delete(`http://localhost:8080/groups/${groupId}/chat/${messageId}`, {
                headers: { Authorization: `Bearer ${token}` }
            });

            // Supprimer le message de l'état local
            setMessages(prev => prev.filter(msg => msg.messageId !== messageId));
        } catch (err) {
            setError("Erreur lors de la suppression du message");
            console.error("Erreur de suppression:", err);
        }
    };

    // Annuler l'édition
    const cancelEdit = () => {
        setEditingMessage(null);
        setMessage('');
    };

    // Formater la date pour l'affichage
    const formatTimestamp = (timestamp: string) => {
        const date = new Date(timestamp);
        const now = new Date();

        // Jours de la semaine en français
        const joursSemaine = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'];

        // Si aujourd'hui
        if (date.toDateString() === now.toDateString()) {
            return format(date, 'HH:mm');
        }

        // Si hier
        const yesterday = new Date(now);
        yesterday.setDate(yesterday.getDate() - 1);
        if (date.toDateString() === yesterday.toDateString()) {
            return `Hier, ${format(date, 'HH:mm')}`;
        }

        // Si cette semaine
        const oneWeekAgo = new Date(now);
        oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
        if (date > oneWeekAgo) {
            const jour = joursSemaine[date.getDay()];
            return `${jour}, ${format(date, 'HH:mm')}`;
        }

        // Sinon
        return format(date, 'dd/MM/yyyy, HH:mm');
    };

    // Faire défiler vers le bas
    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    // Gérer l'envoi par pression de la touche Entrée
    const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            sendMessage();
        }
    };

    // Mise en forme spéciale pour les mentions dans les messages
    const formatContentWithMentions = (content: string) => {
        return content.replace(/@(\w+)/g, '<span class="bg-indigo-100 text-indigo-800 rounded px-1">@$1</span>');
    };

    return (
        <div className="bg-white shadow-xl rounded-lg overflow-hidden h-[500px] flex flex-col">
            {/* En-tête du chat */}
            <div className="bg-indigo-600 text-white p-4 flex items-center justify-between">
                <h3 className="text-xl font-semibold">Discussion de groupe</h3>

                {/* Barre de recherche */}
                <div className="relative flex items-center">
                    <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Rechercher..."
                        className="pl-8 pr-4 py-1 text-gray-900 border rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300"
                    />
                    <Search className="absolute left-2 h-4 w-4 text-gray-500" />
                    <button
                        onClick={searchMessages}
                        className="ml-2 text-white bg-indigo-700 hover:bg-indigo-800 rounded-full p-1"
                    >
                        <Search className="h-4 w-4" />
                    </button>
                    {isSearching && (
                        <button
                            onClick={() => {
                                setIsSearching(false);
                                setSearchQuery('');
                                loadMessages();
                            }}
                            className="ml-1 text-white hover:text-gray-200"
                        >
                            <X className="h-4 w-4" />
                        </button>
                    )}
                </div>
            </div>

            {/* Corps du chat - Liste des messages */}
            <div
                ref={messageContainerRef}
                className="flex-1 p-4 overflow-y-auto bg-gray-50"
            >
                {loading && messages.length === 0 ? (
                    <div className="flex justify-center items-center h-full">
                        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-indigo-500"></div>
                    </div>
                ) : messages.length === 0 ? (
                    <div className="text-center text-gray-500 mt-8">
                        Aucun message. Soyez le premier à écrire !
                    </div>
                ) : (
                    <div className="space-y-4">
                        {isSearching && (
                            <div className="text-center text-sm text-indigo-600 bg-indigo-50 py-2 rounded">
                                Résultats pour "{searchQuery}" - {messages.length} message(s) trouvé(s)
                            </div>
                        )}

                        {messages.map((msg, index) => {
                            const isCurrentUser = msg.senderId === currentUserId;
                            return (
                                <div
                                    key={`${msg.messageId}-${index}`}
                                    className={`flex ${isCurrentUser ? 'justify-end' : 'justify-start'}`}
                                >
                                    <div className={`flex ${isCurrentUser ? 'flex-row-reverse' : 'flex-row'} max-w-[80%]`}>
                                        {/* Avatar */}
                                        <div className="flex-shrink-0">
                                            {msg.senderProfilePicture ? (
                                                <img
                                                    src={msg.senderProfilePicture}
                                                    alt={msg.senderUsername}
                                                    className="h-10 w-10 rounded-full"
                                                />
                                            ) : (
                                                <div className="h-10 w-10 rounded-full bg-indigo-300 flex items-center justify-center text-white">
                                                    {msg.senderUsername.charAt(0).toUpperCase()}
                                                </div>
                                            )}
                                        </div>

                                        {/* Contenu du message */}
                                        <div
                                            className={`ml-2 mr-2 px-4 py-2 rounded-lg ${isCurrentUser
                                                ? 'bg-indigo-600 text-white'
                                                : 'bg-white border border-gray-200 text-gray-900'
                                                }`}
                                        >
                                            {!isCurrentUser && (
                                                <div className="font-medium text-xs mb-1">
                                                    {msg.senderUsername}
                                                </div>
                                            )}

                                            {/* Contenu du message avec mentions formatées */}
                                            <div
                                                className="text-sm whitespace-pre-wrap break-words"
                                                dangerouslySetInnerHTML={{ __html: formatContentWithMentions(msg.content) }}
                                            />

                                            {/* Pièce jointe (si existante) */}
                                            {msg.attachmentUrl && (
                                                <div className="mt-2 p-2 bg-indigo-100 rounded">

                                                    <a href={`http://localhost:8080/api/files/download/${msg.attachmentUrl}`}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="text-indigo-700 text-xs flex items-center"
                                                    >
                                                        <Paperclip className="h-3 w-3 mr-1" />
                                                        Pièce jointe
                                                    </a>
                                                </div>
                                            )}

                                            {/* Affichage des réactions */}
                                            {messageReactions[msg.messageId] && messageReactions[msg.messageId].length > 0 && (
                                                <div className="flex flex-wrap mt-1">
                                                    {messageReactions[msg.messageId].map((reaction, idx) => (
                                                        <div key={idx} className="rounded-full bg-gray-100 px-2 py-1 text-xs mr-1 mb-1">
                                                            {reaction.emoji} {reaction.count}
                                                        </div>
                                                    ))}
                                                </div>
                                            )}

                                            <div className="text-xs mt-1 flex justify-between items-center">
                                                <span className={isCurrentUser ? 'text-indigo-100' : 'text-gray-500'}>
                                                    {formatTimestamp(msg.timestamp)}
                                                    {msg.edited && <span className="ml-1">(modifié)</span>}
                                                </span>

                                                {/* Actions (réactions, modifier, supprimer) */}
                                                <div className="flex space-x-1">
                                                    {/* Bouton de réaction */}
                                                    <button
                                                        onClick={() => setShowReactionMenu(showReactionMenu === msg.messageId ? null : msg.messageId)}
                                                        className={isCurrentUser ? 'text-indigo-100 hover:text-white' : 'text-gray-500 hover:text-gray-700'}
                                                    >
                                                        😀
                                                    </button>

                                                    {/* Actions réservées à l'auteur du message */}
                                                    {isCurrentUser && (
                                                        <>
                                                            <button
                                                                onClick={() => startEditMessage(msg.messageId, msg.content)}
                                                                className="hover:text-indigo-100"
                                                            >
                                                                <Edit2 className="h-3 w-3" />
                                                            </button>
                                                            <button
                                                                onClick={() => deleteMessage(msg.messageId)}
                                                                className="hover:text-red-300"
                                                            >
                                                                <Trash2 className="h-3 w-3" />
                                                            </button>
                                                        </>
                                                    )}
                                                </div>
                                            </div>

                                            {/* Menu des réactions */}
                                            {showReactionMenu === msg.messageId && (
                                                <div className="absolute mt-2 bg-white shadow-lg rounded-lg p-2 flex z-10">
                                                    {availableEmojis.map(emoji => (
                                                        <button
                                                            key={emoji}
                                                            onClick={() => toggleReaction(msg.messageId, emoji)}
                                                            className="p-1 hover:bg-gray-100 rounded"
                                                        >
                                                            {emoji}
                                                        </button>
                                                    ))}
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            )
                        })}
                        <div ref={messagesEndRef} />
                    </div>
                )}

                {error && (
                    <div className="bg-red-100 text-red-800 p-2 rounded text-sm text-center mt-2">
                        {error}
                    </div>
                )}
            </div>

            {/* Pied de page - Saisie du message */}
            <div className="p-4 border-t">
                {editingMessage && (
                    <div className="flex justify-between items-center bg-yellow-50 p-2 rounded mb-2 text-sm">
                        <span>Modification du message</span>
                        <button
                            onClick={cancelEdit}
                            className="text-gray-500 hover:text-gray-700"
                        >
                            <X className="h-4 w-4" />
                        </button>
                    </div>
                )}

                {/* Affichage du fichier sélectionné */}
                {selectedFile && (
                    <div className="flex items-center bg-indigo-50 p-2 rounded text-sm mb-2">
                        <span className="truncate">{selectedFile.name}</span>

                        <button
                            onClick={() => setSelectedFile(null)}
                            className="ml-2 text-gray-500 hover:text-gray-700"
                        >
                            <X className="h-4 w-4" />
                        </button>
                    </div>
                )}

                {/* Menu des suggestions de mention */}
                {showMentions && (
                    <div className="absolute bottom-16 left-4 bg-white shadow-lg rounded-lg max-h-40 overflow-y-auto w-64 z-20">
                        {mentionSuggestions.length > 0 ? (
                            mentionSuggestions.map(user => (
                                <button
                                    key={user.id}
                                    onClick={() => applyMention(user.name)}
                                    className="w-full text-left px-4 py-2 hover:bg-gray-100"
                                >
                                    {user.name}
                                </button>
                            ))
                        ) : (
                            <div className="px-4 py-2 text-gray-500">Aucun utilisateur trouvé</div>
                        )}
                    </div>
                )}

                {/* Zone de saisie */}
                <div className="flex items-center">
                    {/* Input pour l'upload de fichier */}
                    <input
                        type="file"
                        id="file-upload"
                        className="hidden"
                        onChange={(e) => {
                            if (e.target.files && e.target.files[0]) {
                                setSelectedFile(e.target.files[0]);
                            }
                        }}
                    />

                    {/* Bouton d'upload */}
                    <label htmlFor="file-upload" className="p-2 cursor-pointer text-indigo-600 hover:text-indigo-800">
                        <Paperclip className="h-5 w-5" />
                    </label>

                    {/* Champ de texte */}
                    <input
                        id="message-input"
                        type="text"
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        onKeyPress={handleKeyPress}
                        placeholder="Écrivez votre message..."
                        className="flex-1 bg-gray-100 border-0 px-4 py-2 focus:ring-2 focus:ring-indigo-500 focus:bg-white rounded-l-full"
                    />

                    {/* Bouton d'envoi */}
                    <button
                        onClick={sendMessage}
                        disabled={!message.trim() && !selectedFile}
                        className={`bg-indigo-600 text-white p-2 rounded-r-full ${message.trim() || selectedFile ? 'hover:bg-indigo-700' : 'opacity-50 cursor-not-allowed'
                            }`}
                    >
                        <Send className="h-5 w-5" />
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ChatSection;