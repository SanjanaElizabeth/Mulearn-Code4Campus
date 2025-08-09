import React from 'react';
import { Routes, Route } from 'react-router-dom';

import Home from './components/Home';
import Events from './components/Events';
import Navbar from './components/Navbar';

import { LocalizationProvider } from '@mui/x-date-pickers';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import Login from './components/Login';

import Admin from './components/Admin';
import Delete from './components/Delete';
import Add from './components/Add';
import View from './components/View';
import Edit from './components/Edit';

function App() {
  return (
    <LocalizationProvider dateAdapter={AdapterDayjs}>
      {/* Navbar visible on all routes */}
      <Navbar />

      {/* App routes */}
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/events/:date" element={<Events />} />
          <Route path="/login" element={<Login />} />
          <Route path="/admin" element={<Admin />} />
           <Route path="/add" element={<Add/>} />
            <Route path="/delete" element={<Delete />} />
            <Route path="/view" element={<View />} />
            <Route path="/edit" element={<Edit />} />
      </Routes>
    </LocalizationProvider>
  );
}

export default App;
