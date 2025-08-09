import React, { useEffect } from 'react';
import {
  Container,
  Typography,
  Box,
  Card,
  CardContent,
  Grid
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Visibility as ViewIcon
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';

const Admin = () => {
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem('adminToken');
    if (!token) {
      navigate('/login');
    }
  }, [navigate]);

  const adminActions = [
    {
      title: 'Add Event',
      description: 'Create a new event',
      icon: <AddIcon sx={{ fontSize: 40 }} />,
      color: '#F87171',
      bg: '#FEE2E2',
      path: '/add'
    },
    {
      title: 'Edit Event',
      description: 'Modify existing events',
      icon: <EditIcon sx={{ fontSize: 40 }} />,
      color: '#FBBF24',
      bg: '#FEF9C3',
      path: '/edit'
    },
    {
      title: 'Delete Event',
      description: 'Remove events',
      icon: <DeleteIcon sx={{ fontSize: 40 }} />,
      color: '#A78BFA',
      bg: '#EDE9FE',
      path: '/delete'
    },
    {
      title: 'View Events',
      description: 'Browse all events',
      icon: <ViewIcon sx={{ fontSize: 40 }} />,
      color: '#4ADE80',
      bg: '#DCFCE7',
      path: '/view'
    }
  ];

  return (
    <Box sx={{ minHeight: '100vh', backgroundColor: '#FFFDF7', pb: 5 }}>
      <Container maxWidth="lg" sx={{ py: 4 }}>
        
        {/* Header */}
        <Box textAlign="center" mb={4}>
          <Typography 
            variant="h2"
            sx={{
              color: '#F87171',
              fontWeight: 'bold',
              fontSize: '2.5rem'
            }}
          >
            Admin Dashboard 👨‍💼
          </Typography>
          <Typography 
            variant="h5"
            sx={{
              color: '#4ADE80',
              fontStyle: 'italic',
              fontSize: '1.4rem'
            }}
          >
            Manage A-Ziet Events in Style 🎨
          </Typography>
        </Box>

        {/* Action Cards */}
        <Grid container spacing={4} justifyContent="center">
          {adminActions.map((action, index) => (
            <Grid item xs={12} sm={6} md={3} key={index}>
              <Card
                onClick={() => navigate(action.path)}
                sx={{
                  height: '100%',
                  borderRadius: '20px',
                  border: '3px solid black',
                  backgroundColor: action.bg,
                  transform: `rotate(${index % 2 === 0 ? '-' : ''}2deg)`,
                  transition: 'all 0.2s ease-in-out',
                  cursor: 'pointer',
                  '&:hover': {
                    transform: 'rotate(0deg) scale(1.05)'
                  }
                }}
              >
                <CardContent sx={{ textAlign: 'center', p: 3 }}>
                  <Box sx={{ color: action.color, mb: 2 }}>
                    {action.icon}
                  </Box>
                  <Typography 
                    variant="h5" 
                    sx={{
                      fontWeight: 'bold',
                      color: action.color,
                      mb: 1
                    }}
                  >
                    {action.title}
                  </Typography>
                  <Typography 
                    variant="body1"
                    sx={{
                      color: '#000',
                      fontStyle: 'italic'
                    }}
                  >
                    {action.description}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>

        {/* Footer */}
        <Box textAlign="center" mt={6}>
          <Typography 
            variant="h6"
            sx={{
              color: '#000',
              fontStyle: 'italic',
              backgroundColor: '#FBCFE8',
              border: '3px solid black',
              px: 3,
              py: 1,
              display: 'inline-block',
              borderRadius: '12px'
            }}
          >
            🎉 Welcome to the A-Ziet Event Management System! 🎉
          </Typography>
        </Box>
      </Container>
    </Box>
  );
};

export default Admin;
