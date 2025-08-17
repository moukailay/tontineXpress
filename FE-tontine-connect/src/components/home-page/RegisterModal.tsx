import React from 'react';
import { Dialog, DialogTitle, DialogContent } from '@mui/material';
import RegisterForm from './RegisterForm';

interface RegisterModalProps {
  open: boolean;
  onClose: () => void;
  onRegisterSuccess: (success: boolean) => void;
}

const RegisterModal: React.FC<RegisterModalProps> = ({ open, onClose, onRegisterSuccess }) => {
  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth
      PaperProps={{ style: { borderRadius: '16px' } }}
    >
      <DialogTitle
        style={{ backgroundColor: '#463FD2BA', color: 'white', textAlign: 'center', fontWeight: 'bold' }}
      >
        Inscription
      </DialogTitle>
      <DialogContent style={{ backgroundColor: '#eef2ff' }}>
        {/* Utilisation du composant RegisterForm */}
        <RegisterForm
          onRegisterSuccess={(success) => {
            if (success) {
              onClose(); // Fermer le modal si l'inscription réussit
            }
            onRegisterSuccess(success);
          }}
        />
      </DialogContent>
    </Dialog>
  );
};

export default RegisterModal;
