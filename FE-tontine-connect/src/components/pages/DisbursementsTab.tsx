import React, { useEffect, useState } from 'react';
import axios from 'axios';

interface Disbursement {
  id: number;
  beneficiary: {
    userId: number;
    username: string;
  }
  amount: number;
  cycleNumber: number;
  disbursementDate: string;
  status: 'PENDING' | 'PROCESSED' | 'FAILED';
}

interface DisbursementsTabProps {
  groupId: number;
}

const DisbursementsTab: React.FC<DisbursementsTabProps> = ({ groupId }) => {
  const [disbursements, setDisbursements] = useState<Disbursement[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchDisbursements = async () => {
      try {
        const token = localStorage.getItem('token');
        if (!token) return;

        const response = await axios.get<Disbursement[]>(
          `http://localhost:8080/disbursements/group/${groupId}`,
          { headers: { Authorization: `Bearer ${token}` } }
        );

        console.log('Données de versements reçues:', response.data);

        setDisbursements(response.data);
        setLoading(false);
      } catch (err) {
        console.error("Erreur lors de la récupération des versements:", err);
        setError("Impossible de récupérer les versements");
        setLoading(false);
      }
    };

    fetchDisbursements();
  }, [groupId]);

  const getStatusClass = (status: string) => {
    switch (status) {
      case 'PROCESSED': return 'bg-green-100 text-green-800';
      case 'PENDING': return 'bg-yellow-100 text-yellow-800';
      case 'FAILED': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'PROCESSED': return 'Traité';
      case 'PENDING': return 'En attente';
      case 'FAILED': return 'Échec';
      default: return status;
    }
  };

  if (loading) {
    return <div className="flex justify-center p-6">Chargement des versements...</div>;
  }

  if (error) {
    return <div className="bg-red-100 text-red-800 p-4 rounded">{error}</div>;
  }

  if (disbursements.length === 0) {
    return <div className="text-gray-500 p-6">Aucun versement effectué pour ce groupe.</div>;
  }

  return (
    <div className="overflow-x-auto">
      <h2 className="text-2xl font-bold text-indigo-700 mb-6">Versements</h2>
      <table className="min-w-full border-collapse">
        <thead>
          <tr className="bg-indigo-500 text-white">
            <th className="py-3 px-4 text-left">Cycle</th>
            <th className="py-3 px-4 text-left">Bénéficiaire</th>
            <th className="py-3 px-4 text-left">Montant</th>
            <th className="py-3 px-4 text-left">Date</th>
            <th className="py-3 px-4 text-left">Statut</th>
          </tr>
        </thead>
        <tbody>
          {disbursements.map((disbursement, index) => (
            <tr key={disbursement.id} className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
              <td className="py-3 px-4">{disbursement.cycleNumber}</td>
              <td className="py-3 px-4 font-medium">{disbursement.beneficiary.username}</td>
              <td className="py-3 px-4">{disbursement.amount} $</td>
              <td className="py-3 px-4">{new Date(disbursement.disbursementDate).toLocaleDateString()}</td>
              <td className="py-3 px-4">
                <span className={`px-2 py-1 rounded-full text-sm font-semibold ${getStatusClass(disbursement.status)}`}>
                  {getStatusText(disbursement.status)}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default DisbursementsTab;