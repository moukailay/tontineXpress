import React, { useState } from 'react';
//import StripePayment from './StripePayment'; // Ton composant Stripe
import InternalPayment from './InternalPayment';

interface PaymentModalProps {
  groupId: number;
  amount: number;
  onClose: () => void;
  onPaymentSuccess: () => void;
}

const PaymentModal: React.FC<PaymentModalProps> = ({
  groupId,
  amount,
  onClose,
  onPaymentSuccess,
}) => {
  const [paymentMethod, setPaymentMethod] = useState<string>('card');
  const [, setError] = useState<string | null>(null);

  // Pour gérer l’état de “Paiement en cours” si on le veut
  const [isPaying, setIsPaying] = useState<boolean>(false);

  // Callback quand StripePayment a fini avec succès
  const handleStripeSuccess = () => {
    onPaymentSuccess();
    onClose();
  };

  // Callback quand StripePayment remonte une erreur
  const handleStripeError = (errMsg: string) => {
    setError(errMsg);
  };

  // Ici, on conserve la méthode “classique”
  // pour Mobile / PayPal
  const handlePayOther = async () => {
    try {
      setIsPaying(true);
      setError(null);

      // ICI la logique pour mobile money / PayPal
      // On peut faire un appel fetch vers le backend
      // pour enregistrer le paiement, ou appeler une API tierce
      // (PayPal, Orange Money, etc.)
      // Ex: un autre appel fetch, ou un flow distinct
      // await fetch(...);

      // On simule
      await new Promise((resolve) => setTimeout(resolve, 1500));

      // Succès
      onPaymentSuccess();
      onClose();
    } catch (err) {
      console.error(err);
      setError("Une erreur s'est produite lors du paiement. Veuillez réessayer.");
    } finally {
      setIsPaying(false);
    }
  };

  return (

    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Fond sombre semi-transparent (cliquable pour fermer) */}
      <div
        className="absolute inset-0 bg-black opacity-50"
        onClick={onClose}
      />

      <div className="relative bg-white rounded-lg shadow-lg w-full max-w-md mx-auto p-6">
        <h2 className="text-2xl font-bold mb-4 text-center text-indigo-600">
          Cotiser au groupe #{groupId}
        </h2>

        <p className="mb-4 text-center text-lg">
          Montant à payer : <strong>{amount} $</strong>
        </p>

        {/* Sélection du mode de paiement */}
        <label className="block mb-2 text-sm font-medium text-gray-700">
          Mode de paiement :
        </label>
        <select
          className="border border-gray-300 rounded-md px-3 py-2 mb-4 w-full focus:outline-none focus:ring-2 focus:ring-indigo-500"
          value={paymentMethod}
          onChange={(e) => setPaymentMethod(e.target.value)}
        >
          <option value="card">Carte Bancaire (Stripe)</option>
          <option value="mobile">Mobile Money</option>
          <option value="paypal">PayPal</option>
        </select>
        {/* {error && (
          <div className="text-red-600 text-sm mb-3">
            {error}
          </div>
        )} */}

        {/* Si l'utilisateur a choisi "card", on affiche StripePayment */}
        {/* {paymentMethod === 'card' ? (
          <div>
            <StripePayment
              amount={amount}
              groupId={groupId}
              currency="usd" // ou un autre
              onSuccess={handleStripeSuccess}
              onError={handleStripeError}
            />
            
            <button
              className="bg-gray-200 text-gray-800 px-4 py-2 rounded-md hover:bg-gray-300 transition mt-4"
              onClick={onClose}
            >
              Annuler
            </button>
          </div>
        ) : ( */}
        {/* Sinon (mobile ou PayPal), on garde notre bouton classique */}
        {paymentMethod === 'card' ? (
          <div>
            <InternalPayment
              amount={amount}
              groupId={groupId}
              currency="usd" // ou un autre
              onSuccess={handleStripeSuccess}
              onError={handleStripeError}
            />
            <button
              className="bg-gray-200 text-gray-800 px-4 py-2 rounded-md hover:bg-gray-300 transition mt-4"
              onClick={onClose}
            >
              Annuler
            </button>
          </div>
        ) : (
          <div className="flex justify-end space-x-2">
            <button
              className="bg-gray-200 text-gray-800 px-4 py-2 rounded-md hover:bg-gray-300 transition"
              onClick={onClose}
              disabled={isPaying}
            >
              Annuler
            </button>
            <button
              className="bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-500 transition"
              onClick={handlePayOther}
              disabled={isPaying}
            >
              {isPaying ? 'Paiement...' : 'Payer maintenant'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default PaymentModal;

