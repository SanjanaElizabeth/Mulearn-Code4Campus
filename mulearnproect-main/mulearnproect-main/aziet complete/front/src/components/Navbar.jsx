import React, { useState } from 'react';
import {
  AppBar,
  Toolbar,
  Typography,
  IconButton,
  Drawer,
  List,
  ListItem,
  ListItemText,
  Button,
  Box,
} from '@mui/material';
import { Menu as MenuIcon, Close as CloseIcon } from '@mui/icons-material';
import { useNavigate, useLocation } from 'react-router-dom';

const Navbar = ({ onLogout }) => {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const path = location.pathname;

  const showBackButton = ['/add', '/edit', '/delete', '/update'].some((segment) =>
    path.includes(segment)
  );

  const isAdmin = path.startsWith('/admin') || path.startsWith('/view');

  const handleDrawerToggle = () => {
    setDrawerOpen(!drawerOpen);
  };

  const handleLogin = () => {
    navigate('/login');
  };

  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    if (onLogout) onLogout();
    navigate('/');
  };

  const drawerItems = isAdmin
    ? [
        { text: 'Dashboard', action: () => navigate('/admin') },
        { text: 'Add Event', action: () => navigate('/admin/add') },
        { text: 'Edit Event', action: () => navigate('/admin/edit') },
        { text: 'Delete Event', action: () => navigate('/admin/delete') },
        { text: 'View Events', action: () => navigate('/admin/view') },
      ]
    : [
        {
          text: 'About Us',
          action: () =>
            alert('About A-Ziet: Your premier college event management platform!'),
        },
        {
          text: 'Contact',
          action: () => alert('Contact: admin@aziet.edu'),
        },
        {
          text: 'Mail',
          action: () => window.open('mailto:admin@aziet.edu'),
        },
      ];

  return (
    <>
      <AppBar
  position="sticky"
  sx={{
    backgroundColor: '#f5b6b6ff',
    border: '3px solid black',
    borderRadius: '0 0 20px 20px',
    boxShadow: '4px 4px 0px black',
  }}
>
  <Toolbar>
    {/* Drawer toggle */}
    <IconButton
      edge="start"
      onClick={handleDrawerToggle}
      sx={{
        mr: 2,
        color: '#000',
        border: '2px solid black',
        backgroundColor: '#A7F3D0',
        boxShadow: '2px 2px 0 black',
        '&:hover': { backgroundColor: '#86E2BE' },
      }}
    >
      <MenuIcon />
    </IconButton>

    <Typography
      variant="h4"
      component="div"
      sx={{
        flexGrow: 1,
        fontWeight: 'bold',
        textShadow: '2px 2px white',
        color: '#000',
        cursor: 'pointer',
      }}
      onClick={() => navigate('/')}
    >
      A-Ziet
    </Typography>

    {/* Buttons remain same as before */}
    {showBackButton ? (
      <Button
        onClick={() => navigate('/admin')}
        sx={{
          backgroundColor: '#FBCFE8',
          border: '2px solid black',
          borderRadius: '20px',
          color: '#000',
          fontWeight: 'bold',
          px: 2,
          boxShadow: '2px 2px 0 black',
          '&:hover': { backgroundColor: '#F9A8D4' },
        }}
      >
        ← Back
      </Button>
    ) : isAdmin && path !== '/admin/view' ? (
      <Button
        onClick={handleLogout}
        sx={{
          backgroundColor: '#FCA5A5',
          border: '2px solid black',
          borderRadius: '20px',
          color: '#000',
          fontWeight: 'bold',
          px: 2,
          boxShadow: '2px 2px 0 black',
          '&:hover': { backgroundColor: '#F87171' },
        }}
      >
        Logout
      </Button>
    ) : !isAdmin ? (
      <Button
        onClick={handleLogin}
        sx={{
          backgroundColor: '#93C5FD',
          border: '2px solid black',
          borderRadius: '20px',
          color: '#000',
          fontWeight: 'bold',
          px: 2,
          boxShadow: '2px 2px 0 black',
          '&:hover': { backgroundColor: '#60A5FA' },
        }}
      >
        Login
      </Button>
    ) : null}
  </Toolbar>
</AppBar>

      {/* Drawer */}
      <Drawer
        anchor="left"
        open={drawerOpen}
        onClose={handleDrawerToggle}
        sx={{
          '& .MuiDrawer-paper': {
            width: 250,
            backgroundColor: '#A7F3D0',
            borderRight: '3px solid black',
            boxShadow: '4px 0 0 black',
          },
        }}
      >
        <Box sx={{ p: 2 }}>
          <IconButton
            onClick={handleDrawerToggle}
            sx={{
              mb: 2,
              border: '2px solid black',
              backgroundColor: '#FBCFE8',
              boxShadow: '2px 2px 0 black',
              '&:hover': { backgroundColor: '#F9A8D4' },
            }}
          >
            <CloseIcon />
          </IconButton>
          <List>
            {drawerItems.map((item, index) => (
              <ListItem
                button
                key={index}
                onClick={() => {
                  item.action();
                  setDrawerOpen(false);
                }}
                sx={{
                  border: '2px solid black',
                  borderRadius: '10px',
                  mb: 1,
                  backgroundColor: '#FDE68A',
                  boxShadow: '2px 2px 0 black',
                  '&:hover': { backgroundColor: '#FCD34D' },
                }}
              >
                <ListItemText
                  primary={item.text}
                  sx={{
                    '& .MuiListItemText-primary': {
                      fontWeight: 'bold',
                      color: '#000',
                    },
                  }}
                />
              </ListItem>
            ))}
          </List>
        </Box>
      </Drawer>
    </>
  );
};

export default Navbar;

