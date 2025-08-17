
import React, { useState } from 'react';
import axios from 'axios';
import { Box, TextField, Button, Typography, Chip, Grid } from '@mui/material';
import UserSearch from '../group/UserSearch';
import { styled } from '@mui/system';

interface GroupFormProps {
  onClose: () => void;
  onSuccess: () => void;
  onGroupCreated: () => void;
  onCreateGroupClick: () => void;
}

interface User {
  id: number;
  name: string;
}

const CustomTextField = styled(TextField)({
  '& .MuiOutlinedInput-root': {
    '& fieldset': {
      borderColor: '#1e3a8a',
    },
    '&:hover fieldset': {
      borderColor: '#1e3a8a',
    },
    '&.Mui-focused fieldset': {
      borderColor: '#1e3a8a',
    },
  },
});

const HeaderContainer = styled(Box)({
  backgroundColor: '#f0f4ff',
  padding: '15px',
  borderRadius: '15px 15px 0 0',
  textAlign: 'center',
});

const GroupForm: React.FC<GroupFormProps> = ({ onClose, onSuccess, onGroupCreated }) => {
  const [formData, setFormData] = useState({
    name: '',
    cycleDuration: '',
    amountToContribute: '',
    maxMembers: '',
  });

  const [selectedUsers, setSelectedUsers] = useState<User[]>([]);
  const [error, setError] = useState<string>('');

  const handleUserSelected = (user: User) => {
    if (!selectedUsers.some((u) => u.id === user.id)) {
      setSelectedUsers([...selectedUsers, user]);
    }
  };

  const handleRemoveUser = (userId: number) => {
    setSelectedUsers(selectedUsers.filter((user) => user.id !== userId));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const token = localStorage.getItem('token');
      const adminId = localStorage.getItem('userId');

      if (!token) {
        throw new Error("Utilisateur non authentifié. Veuillez vous connecter.");
      }

      if (!adminId) {
        throw new Error("Impossible de trouver l'identifiant de l'administrateur.");
      }

      if (selectedUsers.length === 0) {
        throw new Error("Veuillez ajouter au moins un membre.");
      }

      const payload = {
        name: formData.name,
        cycleDuration: parseInt(formData.cycleDuration),
        amountToContribute: parseFloat(formData.amountToContribute),
        maxMembers: parseInt(formData.maxMembers),
        adminId,
        userIds: selectedUsers.map((user) => user.id),
      };

      if (isNaN(parseInt(formData.maxMembers)) || parseInt(formData.maxMembers) < 1) {
        setError("Le nombre maximum de membres doit être au moins 1");
        return;
      }

      const response = await axios.post('http://localhost:8080/groups/create', payload, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.status === 200) {
        setError('');
        onSuccess();
        onGroupCreated();
        onClose();
      } else {
        throw new Error("Réponse inattendue du serveur.");
      }
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        if (err.response?.status === 400) {
          setError("Erreur de validation des données. Veuillez vérifier les informations fournies.");
        } else if (err.response?.status === 401) {
          setError("Non autorisé. Veuillez vous reconnecter.");
        } else if (err.response?.status === 500) {
          setError("Erreur interne du serveur. Veuillez réessayer plus tard.");
        }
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
        padding: '30px',
        display: 'flex',
        flexDirection: 'column',
        gap: '20px',
        border: '1px solid #ddd',
        borderRadius: '15px',
        boxShadow: '0 8px 24px rgba(0, 0, 0, 0.15)',
        backgroundColor: 'white',
      }}
    >
      <HeaderContainer>
        <Typography variant="h4" align="center" color="#1e3a8a" sx={{ fontWeight: 'bold' }}>
          Créer un nouveau groupe
        </Typography>
      </HeaderContainer>
      <CustomTextField
        label="Nom du groupe"
        variant="outlined"
        value={formData.name}
        onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
          setFormData({ ...formData, name: e.target.value })
        }
        required
      />
      <Grid container direction="column" gap={2}>
        <Typography variant="h6" color="#1e3a8a">
          Membres
        </Typography>
        <UserSearch onUserSelected={handleUserSelected} />
        <Grid container gap={1}>
          {selectedUsers.map((user) => (
            <Chip
              key={user.id}
              label={user.name}
              onDelete={() => handleRemoveUser(user.id)}
              sx={{ backgroundColor: '#f0f4ff', color: '#1e3a8a' }}
            />
          ))}
        </Grid>
      </Grid>
      <CustomTextField
        label="Durée du cycle (en jours)"
        type="number"
        variant="outlined"
        value={formData.cycleDuration}
        onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
          setFormData({ ...formData, cycleDuration: e.target.value })
        }
      //required
      />

      {/* Nombre maximum de membres */}
      <CustomTextField
        label="Nombre maximum de membres"
        type="number"
        variant="outlined"
        value={formData.maxMembers}
        onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
          setFormData({ ...formData, maxMembers: e.target.value })
        }
        required
      />
      {/* Avertissement: le nombre maximum de membres doit etre > 1 */}
      {parseInt(formData.maxMembers) < 1 && <Typography color="error" sx={{ mt: 2 }}>Le nombre maximum de membres doit être supérieur à 1</Typography>}

      {/* Montant à contribuer */}
      <CustomTextField
        label="Montant à contribuer"
        type="number"
        variant="outlined"
        value={formData.amountToContribute}
        onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
          setFormData({ ...formData, amountToContribute: e.target.value })
        }
        required
      />

      {error && <Typography color="error" sx={{ mt: 2 }}>{error}</Typography>}
      <Box display="flex" justifyContent="space-between" gap={2}>
        <Button
          type="button"
          onClick={onClose}
          variant="outlined"
          color="error"
          sx={{ borderColor: '#ff4c4c', '&:hover': { backgroundColor: '#ffebeb' } }}>
          Annuler
        </Button>
        <Button type="submit" variant="contained" sx={{ backgroundColor: '#1e3a8a', '&:hover': { backgroundColor: '#274bad' } }}>
          Créer
        </Button>
      </Box>
    </Box>
  );
};

export default GroupForm;
