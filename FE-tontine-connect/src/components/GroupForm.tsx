import React, { useState } from 'react';
import axios from 'axios';
import { Box, TextField, Button, Typography } from '@mui/material';

interface GroupFormProps {
  onClose: () => void;
  onSuccess: () => void;
}

const GroupForm: React.FC<GroupFormProps> = ({ onClose, onSuccess }) => {
  const [formData, setFormData] = useState({
    name: '',
    memberUsernames: '',
    cycleDuration: '',
    amountToContribute: '',
  });

  const [error, setError] = useState<string>('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
  
    try {
      const token = localStorage.getItem('token'); // Récupère le jeton JWT
      const adminId = localStorage.getItem('userId'); // Récupère l'adminId
  
      if (!token) {
        throw new Error("Utilisateur non authentifié. Veuillez vous connecter.");
      }
  
      if (!adminId) {
        throw new Error("Impossible de trouver l'identifiant de l'administrateur.");
      }
  
      const membersArray = formData.memberUsernames
        .split(',')
        .map(username => username.trim())
        .filter(username => username !== '');
  
      if (membersArray.length === 0) {
        throw new Error("Veuillez ajouter au moins un membre.");
      }
  
      const payload = {
        name: formData.name,
        memberUsernames: membersArray,
        cycleDuration: parseInt(formData.cycleDuration),
        amountToContribute: parseFloat(formData.amountToContribute),
        adminId, 
      };
  
      const response = await axios.post('http://localhost:8080/groups/create', payload, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
  
      if (response.status === 200) {
        setError('');
        onSuccess();
        onClose();
      } else {
        throw new Error("Réponse inattendue du serveur.");
      }
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (err: any) {
      if (err.response?.status === 400) {
        setError("Erreur de validation des données. Veuillez vérifier les informations fournies.");
      } else if (err.response?.status === 401) {
        setError("Non autorisé. Veuillez vous reconnecter.");
      } else if (err.response?.status === 500) {
        setError("Erreur interne du serveur. Veuillez réessayer plus tard.");
      } else {
        setError("Une erreur s'est produite. Veuillez réessayer.");
      }
      console.error('Erreur lors de la création du groupe:', err);
    }
  };
  
  

  return (
    <Box
      component="form"
      onSubmit={handleSubmit}
      sx={{
        maxWidth: '600px',
        margin: '0 auto',
        padding: '20px',
        display: 'flex',
        flexDirection: 'column',
        gap: '15px',
        border: '1px solid #ddd',
        borderRadius: '8px',
        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
      }}
    >
      <Typography variant="h5" align="center">
        Créer un nouveau groupe
      </Typography>
      <TextField
        label="Nom du groupe"
        variant="outlined"
        value={formData.name}
        onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData({ ...formData, name: e.target.value })}
        required
      />
      <TextField
        label="Membres (séparer par des virgules)"
        variant="outlined"
        value={formData.memberUsernames}
        onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData({ ...formData, memberUsernames: e.target.value })}
        required
        placeholder="Ex: user1, user2, user3"
      />
      <TextField
        label="Durée du cycle (en jours)"
        type="number"
        variant="outlined"
        value={formData.cycleDuration}
        onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData({ ...formData, cycleDuration: e.target.value })}
        required
      />
      <TextField
        label="Montant à contribuer"
        type="number"
        variant="outlined"
        value={formData.amountToContribute}
        onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData({ ...formData, amountToContribute: e.target.value })}
        required
      />
      {error && <Typography color="error">{error}</Typography>}
      <Box display="flex" justifyContent="flex-end" gap={2}>
        <Button
          type="button"
          onClick={onClose}
          variant="outlined"
        >
          Annuler
        </Button>
        <Button
          type="submit"
          variant="contained"
          color="primary"
        >
          Créer le groupe
        </Button>
      </Box>
    </Box>
  );
};

export default GroupForm;
