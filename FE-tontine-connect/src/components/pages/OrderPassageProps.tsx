import React, { useEffect, useState } from 'react';
import { OrderPassageDTO } from '../types';
import { fetchOrderPassage } from '../services/Apis';
import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

interface OrderPassageProps {
  groupId: number;
}

const OrderPassage: React.FC<OrderPassageProps> = ({ groupId }) => {
  const [orderPassage, setOrderPassage] = useState<OrderPassageDTO[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Récupère le username courant depuis le localStorage
  const currentUsername = localStorage.getItem('username');

  /**
   * Charge l'ordre de passage depuis l'API et gère la notification
   * si le paiement de l'utilisateur est prévu dans moins de 7 jours.
   */
  const loadOrderPassage = async () => {
    try {
      const data = await fetchOrderPassage(groupId);
      setOrderPassage(data);
      setLoading(false);

      // Vérifier si l'utilisateur connecté a un tour imminent
      const currentUserData = data.find(item => item.username === currentUsername);
      if (currentUserData) {
        const scheduledDate = new Date(currentUserData.scheduledPaymentDate);
        const now = new Date();
        const diffTime = scheduledDate.getTime() - now.getTime();
        const diffDays = diffTime / (1000 * 3600 * 24);

        if (diffDays <= 7 && diffDays >= 0) {
          toast.info(
            `Votre tour approche ! Paiement prévu le ${scheduledDate.toLocaleDateString()}.`,
            { autoClose: 5000 }
          );
        }
      }
    } catch (err: any) {
      console.error("Erreur lors de la récupération de l'ordre de passage :", err);
      setError(err.message || "Erreur inconnue");
      setLoading(false);
    }
  };

  /**
   * Charge les données initiales et met en place un polling toutes les 30 secondes
   */
  useEffect(() => {
    loadOrderPassage();
    const intervalId = setInterval(() => {
      loadOrderPassage();
    }, 30000); // toutes les 30 secondes

    return () => clearInterval(intervalId);
  }, [groupId]);

  if (loading) {
    return <div>Chargement de l'ordre de passage...</div>;
  }

  if (error) {
    return <div className="text-red-500">Erreur : {error}</div>;
  }

  return (
    <div className="p-4">
      <h3 className="text-2xl font-bold text-indigo-600 text-center mb-4">
        Ordre de passage
      </h3>
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left rounded-lg overflow-hidden">
          <thead>
            <tr className="bg-indigo-500 text-white">
              <th className="py-3 px-4 rounded-tl-md">Rang</th>
              <th className="py-3 px-4">Utilisateur</th>
              <th className="py-3 px-4">Date prévue de paiement</th>
              <th className="py-3 px-4 rounded-tr-md">Statut</th>
            </tr>
          </thead>
          <tbody>
            {orderPassage.map((item, idx) => {
              // Alterner la couleur de fond selon l'index : pair => violet très clair, impair => blanc
              const rowBg = idx % 2 === 0 ? 'bg-indigo-50' : 'bg-white';

              // Mapping des statuts renvoyés par le backend vers des "pills" colorées
              let pillClass = '';
              let pillText = item.paymentStatus;

              switch (item.paymentStatus) {
                case 'Paiement reçu':
                  pillClass = 'bg-green-100 text-green-800';
                  break;
                case 'En attente':
                  pillClass = 'bg-red-100 text-red-800';
                  break;
                case 'À venir':
                  pillClass = 'bg-orange-100 text-orange-800';
                  break;
                default:
                  pillClass = 'bg-gray-100 text-gray-800';
                  break;
              }

              return (
                <tr key={item.userId} className={rowBg}>
                  <td className="py-3 px-4">{item.rank}</td>
                  <td className="py-3 px-4 font-medium">{item.username}</td>
                  <td className="py-3 px-4">
                    {new Date(item.scheduledPaymentDate).toLocaleDateString()}
                  </td>
                  <td className="py-3 px-4">
                    <span className={`px-2 py-1 rounded-full text-sm font-semibold ${pillClass}`}>
                      {pillText}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default OrderPassage;