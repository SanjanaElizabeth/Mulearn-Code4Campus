import React, { useState } from 'react';
import {
  Container,
  Paper,
  TextField,
  Button,
  Typography,
  Box,
  Alert,
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { authAPI } from '../services/api';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const response = await authAPI.login({ email, password });
      if (response.success) {
        navigate('/admin');
      } else {
        setError(response.message || 'Login failed');
      }
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Login failed. Please try again.';
      setError(errorMessage);
      console.error('Login error:', error);
    }
  };

  return (
    <Box sx={{ minHeight: '100vh', backgroundColor: '#FFFDF7', display: 'flex', alignItems: 'center' }}>
      <Container maxWidth="sm">
        <Paper
          sx={{
            p: 4,
            borderRadius: '20px',
            border: '3px solid black',
            backgroundColor: '#FBE6CF',
            boxShadow: '5px 5px 0 black',
            transform: 'rotate(-1deg)',
            '&:hover': {
              transform: 'rotate(0deg) scale(1.02)',
              transition: '0.2s ease-in-out'
            }
          }}
        >
          <Box textAlign="center" mb={4}>
            <Typography
              variant="h3"
              sx={{
                color: '#FF6B6B',
                fontWeight: 'bold',
                textShadow: '2px 2px black',
                transform: 'rotate(-2deg)',
                mb: 1
              }}
            >
              Admin Login 🔐
            </Typography>
            <Typography
              variant="h6"
              sx={{
                color: '#4ECDC4',
                fontStyle: 'italic',
                textShadow: '1px 1px black',
                transform: 'rotate(1deg)'
              }}
            >
              Login to manage A-Ziet events
            </Typography>
          </Box>

          {error && (
            <Alert
              severity="error"
              sx={{
                mb: 3,
                borderRadius: '15px',
                border: '2px solid black',
                backgroundColor: '#FCA5A5',
                color: 'black',
                fontWeight: 'bold',
                boxShadow: '3px 3px 0 black'
              }}
            >
              {error}
            </Alert>
          )}

          <form onSubmit={handleLogin}>
            <TextField
              fullWidth
              label="Email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              margin="normal"
              required
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: '15px',
                  border: '2px solid black',
                  backgroundColor: '#FFFFFF',
                  boxShadow: '2px 2px 0 black',
                  '&:hover fieldset': { borderColor: '#4ECDC4' },
                  '&.Mui-focused fieldset': { borderColor: '#FF6B35' }
                }
              }}
            />

            <TextField
              fullWidth
              label="Password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              margin="normal"
              required
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: '15px',
                  border: '2px solid black',
                  backgroundColor: '#FFFFFF',
                  boxShadow: '2px 2px 0 black',
                  '&:hover fieldset': { borderColor: '#4ECDC4' },
                  '&.Mui-focused fieldset': { borderColor: '#FF6B35' }
                }
              }}
            />

            <Button
              type="submit"
              fullWidth
              variant="contained"
              sx={{
                mt: 3,
                mb: 2,
                borderRadius: '15px',
                backgroundColor: '#FCD34D',
                border: '2px solid black',
                color: '#000',
                fontSize: '1.1rem',
                fontWeight: 'bold',
                boxShadow: '3px 3px 0 black',
                '&:hover': {
                  backgroundColor: '#FBBF24',
                  transform: 'scale(1.05)'
                }
              }}
            >
              Login 🚀
            </Button>
          </form>
        </Paper>
      </Container>
    </Box>
  );
};

export default Login;
