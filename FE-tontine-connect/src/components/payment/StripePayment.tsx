import React, { useState, useEffect } from "react";
import {
  useStripe,
  useElements,
  CardNumberElement,
  CardExpiryElement,
  CardCvcElement,
} from "@stripe/react-stripe-js";

interface StripePaymentProps {
  amount: number;
  groupId: number;
  currency: string;
  onSuccess: () => void;
  onError: (errMsg: string) => void;
}

const StripePayment: React.FC<StripePaymentProps> = ({
  amount,
  groupId,
  currency,
  onSuccess,
  onError,
}) => {
  const stripe = useStripe();
  const elements = useElements();

  const [clientSecret, setClientSecret] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch("http://localhost:8080/payement/create-payment-intent", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
      body: JSON.stringify({ amount, groupId, currency }),
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.error) {
          onError(data.error);
        } else {
          setClientSecret(data.clientSecret);
        }
      })
      .catch(() => {
        onError("Erreur lors de la création du PaymentIntent");
      });
  }, []); 
  // [amount, groupId, currency, onError]);

  const handlePay = async () => {
    if (!stripe || !elements || !clientSecret) {
      return;
    }
    setLoading(true);

    const cardNumberElement = elements.getElement(CardNumberElement);

    const { paymentIntent, error } = await stripe.confirmCardPayment(
      clientSecret,
      {
        payment_method: {
          card: cardNumberElement!,
        },
      }
    );

    setLoading(false);

    if (error) {
      onError(error.message || "Erreur de paiement");
    } else if (paymentIntent && paymentIntent.status === "succeeded") {
      onSuccess();
    }
  };

  // Options de style pour Stripe Elements
  const stripeElementOptions = {
    style: {
      base: {
        color: "#32325d",
        fontFamily: "Arial, sans-serif",
        fontSize: "16px",
        "::placeholder": {
          color: "#aab7c4",
        },
      },
      invalid: {
        color: "#fa755a",
      },
    },
  };

  return (
    <div>
      <div className="space-y-4">
        {/* Numéro de carte */}
        <div>
          <label className="block text-sm font-medium text-gray-700">
            Informations de la carte
          </label>
          <div className="flex space-x-2 mt-1">
            <div className="flex-1 border border-gray-300 rounded-md px-3 py-2">
              <CardNumberElement options={stripeElementOptions} />
            </div>
            <div className="w-1/4 border border-gray-300 rounded-md px-3 py-2">
              <CardExpiryElement options={stripeElementOptions} />
            </div>
            <div className="w-1/4 border border-gray-300 rounded-md px-3 py-2">
              <CardCvcElement options={stripeElementOptions} />
            </div>
          </div>
        </div>
      </div>

      <button
        onClick={handlePay}
        disabled={loading || !stripe || !clientSecret}
        className={`mt-4 w-full px-4 py-2 text-white font-semibold rounded-md ${loading ? "bg-indigo-400" : "bg-indigo-600 hover:bg-indigo-500"
          }`}
      >
        {loading ? "En cours..." : "Payer"}
      </button>
    </div>
  );
};

export default StripePayment;


