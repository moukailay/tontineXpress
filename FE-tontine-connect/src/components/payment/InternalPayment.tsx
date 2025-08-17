import React, { useState } from 'react';

interface InternalPaymentProps {
  amount: number;
  groupId: number;
  currency: string;
  onSuccess: () => void;
  onError: (errMsg: string) => void;
}

const InternalPayment: React.FC<InternalPaymentProps> = ({
  amount,
  groupId,
  currency,
  onSuccess,
  onError
}) => {
  const [loading, setLoading] = useState(false);
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvc, setCvc] = useState('');
  const [cardHolder, setCardHolder] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!cardNumber || !expiry || !cvc || !cardHolder) {
      onError("Veuillez remplir tous les champs");
      return;
    }
    
    setLoading(true);
    
    try {
      const response = await fetch('http://localhost:8080/payement/process-internal-payment', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          amount,
          groupId,
          currency
        })
      });
      
      const data = await response.json();
      
      if (response.ok && data.success) {
        onSuccess();
      } else {
        onError(data.error || "Une erreur s'est produite lors du paiement");
      }
    } catch (error) {
      onError("Erreur de connexion au serveur");
    } finally {
      setLoading(false);
    }
  };
  
  // Formatage du numéro de carte: XXXX XXXX XXXX XXXX
  const formatCardNumber = (value: string) => {
    const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
    const matches = v.match(/\d{4,16}/g);
    const match = matches && matches[0] || '';
    const parts = [];
    
    for (let i = 0, len = match.length; i < len; i += 4) {
      parts.push(match.substring(i, i + 4));
    }
    
    if (parts.length) {
      return parts.join(' ');
    } else {
      return value;
    }
  };
  
  // Formatage de la date d'expiration: MM/YY
  const formatExpiry = (value: string) => {
    const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
    
    if (v.length >= 2) {
      return v.slice(0, 2) + (v.length > 2 ? '/' + v.slice(2, 4) : '');
    }
    
    return v;
  };

  return (
    <div className="space-y-4">
      <form onSubmit={handleSubmit}>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Titulaire de la carte
            </label>
            <input
              type="text"
              value={cardHolder}
              onChange={(e) => setCardHolder(e.target.value)}
              className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              placeholder="Nom sur la carte"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Numéro de carte
            </label>
            <input
              type="text"
              value={cardNumber}
              onChange={(e) => setCardNumber(formatCardNumber(e.target.value))}
              maxLength={19}
              className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              placeholder="4242 4242 4242 4242"
            />
          </div>
          
          <div className="flex space-x-4">
            <div className="w-1/2">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Date d'expiration
              </label>
              <input
                type="text"
                value={expiry}
                onChange={(e) => setExpiry(formatExpiry(e.target.value))}
                maxLength={5}
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                placeholder="MM/YY"
              />
            </div>
            <div className="w-1/2">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                CVC
              </label>
              <input
                type="text"
                value={cvc}
                onChange={(e) => setCvc(e.target.value.replace(/\D/g, ''))}
                maxLength={3}
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                placeholder="123"
              />
            </div>
          </div>
        </div>
        
        <button
          type="submit"
          disabled={loading}
          className={`mt-6 w-full px-4 py-2 text-white font-semibold rounded-md ${loading ? 'bg-indigo-400' : 'bg-indigo-600 hover:bg-indigo-500'}`}
        >
          {loading ? 'Traitement en cours...' : `Payer ${amount} ${currency.toUpperCase()}`}
        </button>
      </form>
      
      <div className="text-xs text-gray-500 mt-2">
        Pour la démonstration, vous pouvez utiliser n'importe quelles valeurs. 
        <br/>Essayez 4242 4242 4242 4242 comme numéro de carte.
      </div>
    </div>
  );
};

export default InternalPayment;