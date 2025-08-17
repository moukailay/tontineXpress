
import React, { useState } from 'react';
import axios from 'axios';
import {
  Box,
  TextField,
  Button,
  Typography,
  FormHelperText,
  InputAdornment,
  IconButton,
  FormControlLabel,
  Checkbox,
  Link,
} from '@mui/material';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';

interface RegisterFormProps {
  onRegisterSuccess: (success: boolean) => void;
}

interface RegisterResponse {
  jwt: string;
  userId: number;
}

interface FormErrors {
  username?: string;
  email?: string;
  phoneNumber?: string;
  password?: string;
  confirmPassword?: string;
  terms?: string;
}

const RegisterForm: React.FC<RegisterFormProps> = ({ onRegisterSuccess }) => {

  const [username, setUsername] = useState<string>('');
  const [email, setEmail] = useState<string>('');
  const [phoneNumber, setPhoneNumber] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [confirmPassword, setConfirmPassword] = useState<string>('');
  const [acceptedTerms, setAcceptedTerms] = useState<boolean>(false);


  const [errors, setErrors] = useState<FormErrors>({});
  const [serverError, setServerError] = useState<string>('');


  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState<boolean>(false);


  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};


    if (!username || username.length < 2) {
      newErrors.username = "Le nom doit contenir au moins 2 caractères";
    }


    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email || !emailRegex.test(email)) {
      newErrors.email = "L'adresse email n'est pas valide";
    }


    const phoneRegex = /^\+[1-9]\d{1,14}$/;
    if (!phoneNumber || !phoneRegex.test(phoneNumber)) {
      newErrors.phoneNumber = "Le numéro de téléphone doit être au format international (ex: +33612345678)";
    }


    const passwordRegex = /^(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?])[A-Za-z\d!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]{8,}$/;
    if (!password || !passwordRegex.test(password)) {
      newErrors.password = "Le mot de passe doit contenir au moins 8 caractères, une majuscule, un chiffre et un caractère spécial";
    }


    if (password !== confirmPassword) {
      newErrors.confirmPassword = "Les mots de passe ne correspondent pas";
    }

    if (!acceptedTerms) {
      newErrors.terms = "Vous devez accepter les conditions d'utilisation";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleRegister = async (event: React.FormEvent) => {
    event.preventDefault();
    setServerError('');

    if (!validateForm()) {
      return;
    }

    try {
      const response = await axios.post<RegisterResponse>('http://localhost:8080/auth/register', {
        username,
        password,
        email,
        phoneNumber,
        profilePictureUrl: "" // Champ optionnel au niveau de l'inscription je vais l'utiliser dans les paramètres
      });

      const { jwt, userId } = response.data;


      localStorage.setItem('token', jwt);
      localStorage.setItem('userId', userId.toString());
      localStorage.setItem('username', username);
      localStorage.setItem('email', email);
      localStorage.setItem('phoneNumber', phoneNumber);


      onRegisterSuccess(true);
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        if (error.response?.status === 409) {
          // Conflit - email ou téléphone déjà utilisé
          setServerError("Cette adresse email ou ce numéro de téléphone est déjà utilisé.");
        } else if (error.response?.data?.message) {
          setServerError(error.response.data.message);
        } else {
          setServerError("Une erreur s'est produite lors de l'inscription. Veuillez réessayer.");
        }
      } else {
        setServerError("Erreur inattendue. Veuillez réessayer ultérieurement.");
      }
      console.error(error);
      onRegisterSuccess(false);
    }
  };

  return (
    <Box
      component="form"
      onSubmit={handleRegister}
      sx={{
        maxWidth: '500px',
        margin: '0 auto',
        padding: '30px',
        display: 'flex',
        flexDirection: 'column',
        gap: '20px',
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
      <Typography variant="h5" align="center" fontWeight="bold">
        Créer un compte
      </Typography>

      <Typography variant="body2" align="center" color="text.secondary" sx={{ marginTop: -2 }}>
        Rejoignez notre communauté de tontine
      </Typography>


      <TextField
        label="Nom"
        variant="outlined"
        value={username}
        onChange={(e: React.ChangeEvent<HTMLInputElement>) => setUsername(e.target.value)}
        required
        fullWidth
        error={!!errors.username}
        helperText={errors.username}
        InputProps={{
          sx: { borderRadius: '6px' }
        }}
      />


      <TextField
        label="Adresse email"
        type="email"
        variant="outlined"
        value={email}
        onChange={(e: React.ChangeEvent<HTMLInputElement>) => setEmail(e.target.value)}
        required
        fullWidth
        error={!!errors.email}
        helperText={errors.email}
        InputProps={{
          sx: { borderRadius: '6px' }
        }}
      />


      <TextField
        label="Numéro de téléphone"
        variant="outlined"
        value={phoneNumber}
        onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPhoneNumber(e.target.value)}
        required
        fullWidth
        placeholder="+33612345678"
        error={!!errors.phoneNumber}
        // helperText={errors.phoneNumber}
        InputProps={{
          sx: { borderRadius: '6px' }
        }}
      />
      {errors.phoneNumber && <FormHelperText error>{errors.phoneNumber}</FormHelperText>}

      <TextField
        label="Mot de passe"
        type={showPassword ? "text" : "password"}
        variant="outlined"
        value={password}
        onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPassword(e.target.value)}
        required
        fullWidth
        error={!!errors.password}
        helperText={errors.password}
        InputProps={{
          sx: { borderRadius: '6px' },
          endAdornment: (
            <InputAdornment position="end">
              <IconButton
                onClick={() => setShowPassword(!showPassword)}
                edge="end"
              >
                {showPassword ? <VisibilityOff /> : <Visibility />}
              </IconButton>
            </InputAdornment>
          ),
        }}
      />
      {errors.password && <FormHelperText error>{errors.password}</FormHelperText>}



      <TextField
        label="Confirmer le mot de passe"
        type={showConfirmPassword ? "text" : "password"}
        variant="outlined"
        value={confirmPassword}
        onChange={(e: React.ChangeEvent<HTMLInputElement>) => setConfirmPassword(e.target.value)}
        required
        fullWidth
        error={!!errors.confirmPassword}
        helperText={errors.confirmPassword}
        InputProps={{
          sx: { borderRadius: '6px' },
          endAdornment: (
            <InputAdornment position="end">
              <IconButton
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                edge="end"
              >
                {showConfirmPassword ? <VisibilityOff /> : <Visibility />}
              </IconButton>
            </InputAdornment>
          ),
        }}
      />
      <FormControlLabel
        control={
          <Checkbox
            checked={acceptedTerms}
            onChange={(e) => setAcceptedTerms(e.target.checked)}
            color="primary"
            sx={{ '& .MuiSvgIcon-root': { fontSize: 20 } }}
          />
        }
        label={
          <Typography variant="caption" color="text.secondary">
            J'accepte les{' '}
            <Link href="/conditions-utilisation" color="primary" sx={{ textDecoration: 'none', '&:hover': { textDecoration: 'underline' } }}>
              conditions d'utilisation
            </Link>{' '}
            et la{' '}
            <Link href="/politique-confidentialite" color="primary" sx={{ textDecoration: 'none', '&:hover': { textDecoration: 'underline' } }}>
              politique de confidentialité
            </Link>
          </Typography>
        }
        sx={{ mt: 1, alignItems: 'flex-start' }}
      />
      {errors.terms && <FormHelperText error sx={{ mt: -1, mb: 1 }}>{errors.terms}</FormHelperText>}

      <Button
        type="submit"
        variant="contained"
        color="primary"
        size="large"
        sx={{
          borderRadius: '6px',
          padding: '12px',
          fontWeight: 'bold',
          marginTop: '10px'
        }}
      >
        S'inscrire
      </Button>

      {
        serverError &&
        <Typography color="error" align="center" sx={{ marginTop: '10px' }}>
          {serverError}
        </Typography>
      }

      {/* <Typography variant="body2" align="center" sx={{ marginTop: '10px' }}>
        Déjà inscrit ? <Button color="primary" size="small" sx={{ textTransform: 'none' }}>Se connecter</Button>
      </Typography> */}
    </Box >
  );
};

export default RegisterForm;

