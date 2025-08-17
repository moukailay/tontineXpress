import React, { useState } from 'react';
import axios from 'axios';
import { Box, TextField, Button, Typography } from '@mui/material';


interface LoginFormProps {
  onLoginSuccess: (success: boolean) => void;
}


const LoginForm: React.FC<LoginFormProps> = ({ onLoginSuccess }) => {
  const [username, setUsername] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [error, setError] = useState<string>('');

  const handleLogin = async (event: React.FormEvent) => {
    event.preventDefault();
    try {
      const response = await axios.post<{ userId: number; jwt: string }>('http://localhost:8080/auth/login', {
        username,
        password,
      });

      if (response.status === 200 && response.data.jwt) {
        const { jwt, userId } = response.data;

        // Sauvegarde le JWT et l'ID utilisateur dans le localStorage
        localStorage.setItem('token', jwt);
        localStorage.setItem('userId', userId.toString());
        localStorage.setItem('username', username);
        

        setError('');
        onLoginSuccess(true);
      } else {
        throw new Error("Réponse inattendue du serveur.");
      }
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        if (error.response?.status === 401) {
          setError("Nom d'utilisateur ou mot de passe incorrect.");
        } else {
          setError("Une erreur s'est produite. Veuillez réessayer.");
        }
      } else if (error instanceof Error) {
        setError(error.message);
      } else {
        setError("Erreur inattendue. Veuillez réessayer.");
      }
    }
  };



  return (
    <Box
      component="form"
      onSubmit={handleLogin}
      sx={{
        maxWidth: '400px',
        margin: '0 auto',
        padding: '20px',
        display: 'flex',
        flexDirection: 'column',
        gap: '15px',
        border: '1px solid #ddd',
        borderRadius: '8px',
        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
        backgroundColor: '#f9f9f9',
        transition: 'box-shadow 0.3s ease',
        '&:hover': {
          boxShadow: '0 8px 24px rgba(0, 0, 0, 0.2)',
        },
      }}
    >
      <Typography variant="h5" align="center">
        Connexion
      </Typography>
      <TextField
        label="Nom d'utilisateur"
        variant="outlined"
        value={username}
        onChange={(e: React.ChangeEvent<HTMLInputElement>) => setUsername(e.target.value)}
        required
      />
      <TextField
        label="Mot de passe"
        type="password"
        variant="outlined"
        value={password}
        onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPassword(e.target.value)}
        required
      />
      <Button type="submit" variant="contained" color="primary">
        Se connecter
      </Button>
      {error && <Typography color="error">{error}</Typography>}
    </Box>
  );
};

export default LoginForm;
