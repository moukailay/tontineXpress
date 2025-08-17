import React, { useEffect, useState } from 'react';
import { fetchAdminGroups, fetchPendingRequests, processJoinRequest } from '../services/Apis';
import { GroupJoinRequestDTO } from '../types';

const AdminRequestsSection: React.FC = () => {
    const [requests, setRequests] = useState<GroupJoinRequestDTO[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const loadRequests = async () => {
            try {
                // A REFAIRE Implémentez la logique pour récupérer les groupes administrés
                const adminGroups = await fetchAdminGroups();
                const allRequests = await Promise.all(
                    adminGroups.map(g => fetchPendingRequests(g.id))
                );
                setRequests(allRequests.flat());
            } catch (error) {
                console.error(error);
            } finally {
                setLoading(false);
            }
        };
        loadRequests();
    }, []);

    const handleProcessRequest = async (requestId: number, approve: boolean) => {
        try {
            await processJoinRequest(requestId, approve ? "APPROVED" : "REJECTED");
            setRequests(prev => prev.filter(r => r.requestId !== requestId));
        } catch (error) {
            console.error(error);
        }
    };

    return (
        <div className="bg-white shadow-lg rounded-xl p-8 mb-8">
            <h2 className="text-2xl font-bold text-indigo-700 mb-6">
                Demandes en Attente pour mes Groupes
            </h2>

            {loading ? (
                <div>Chargement...</div>
            ) : requests.length === 0 ? (
                <p className="text-gray-500">Aucune demande en attente</p>
            ) : (
                <div className="space-y-4">
                    {requests.map((request) => (
                        <div key={request.requestId} className="p-4 bg-gray-50 rounded-lg flex justify-between items-center">
                            <div>
                                <p className="font-medium">{request.applicantUsername}</p>
                                <p className="text-sm text-gray-500">Groupe: {request.groupName}</p>
                            </div>
                            <div className="flex gap-2">
                                <button
                                    onClick={() => handleProcessRequest(request.requestId, true)}
                                    className="px-3 py-1 bg-green-100 text-green-800 rounded-md hover:bg-green-200"
                                >
                                    Accepter
                                </button>
                                <button
                                    onClick={() => handleProcessRequest(request.requestId, false)}
                                    className="px-3 py-1 bg-red-100 text-red-800 rounded-md hover:bg-red-200"
                                >
                                    Rejeter
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default AdminRequestsSection;