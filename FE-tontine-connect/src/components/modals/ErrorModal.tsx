import React from 'react';
import { XCircle } from 'lucide-react';

interface ErrorModalProps {
  isOpen: boolean;
  message: string;
  details?: string;
  onClose: () => void;
}

const ErrorModal: React.FC<ErrorModalProps> = ({ isOpen, message, details, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl p-6 max-w-md w-full animate-pop-in">
        <div className="text-center space-y-4">
          <XCircle className="h-12 w-12 text-red-600 mx-auto" />
          <h3 className="text-xl font-bold text-gray-900">{message}</h3>
          {details && <p className="text-gray-600 text-sm">{details}</p>}
          <button
            onClick={onClose}
            className="mt-4 bg-gray-200 text-gray-800 px-6 py-2 rounded-lg hover:bg-gray-300 transition"
          >
            Compris
          </button>
        </div>
      </div>
    </div>
  );
};

export default ErrorModal;