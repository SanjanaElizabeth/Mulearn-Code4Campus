import React, { useState, useEffect } from 'react';
import { eventAPI } from '../services/api';
import {
  Container,
  Paper,
  TextField,
  Button,
  Typography,
  Box,
  Alert,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Snackbar,
} from '@mui/material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { useNavigate } from 'react-router-dom';
import dayjs from 'dayjs';

const Edit = () => {
  const navigate = useNavigate();
  const [selectedDate, setSelectedDate] = useState(dayjs());
  const [events, setEvents] = useState([]);
  const [selectedEvent, setSelectedEvent] = useState('');
  const [formData, setFormData] = useState({
    name: '',
    time: '',
    venue: '',
    description: '',
    registerLink: '',
    moreDetailsLink: '',
    status: 'active',
  });
  const [success, setSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [confirmDialog, setConfirmDialog] = useState({ open: false, action: '' });
  const [snackbarOpen, setSnackbarOpen] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('adminToken');
    if (!token) {
      navigate('/login');
    }
  }, [navigate]);

  useEffect(() => {
    const fetchEventsByDate = async () => {
      try {
        const response = await eventAPI.getEventsByDate(selectedDate.format('YYYY-MM-DD'));
        if (response.success) {
          setEvents(response.events);
        } else {
          setEvents([]);
          setErrorMessage('No events found for selected date.');
          setSnackbarOpen(true);
        }
      } catch (error) {
        console.error('Error fetching events:', error);
        setEvents([]);
        setErrorMessage('Failed to fetch events.');
        setSnackbarOpen(true);
      }
    };

    if (selectedDate) fetchEventsByDate();
  }, [selectedDate]);

  const handleEventSelect = (eventId) => {
    const event = events.find(e => e._id === eventId);
    if (event) {
      setSelectedEvent(eventId);
      setFormData({
        name: event.name,
        time: event.time,
        venue: event.venue,
        description: event.description,
        registerLink: event.registerLink,
        moreDetailsLink: event.moreDetailsLink,
        status: event.status,
      });
    } else {
      setSelectedEvent('');
      setFormData({
        name: '',
        time: '',
        venue: '',
        description: '',
        registerLink: '',
        moreDetailsLink: '',
        status: 'active',
      });
    }
  };

  const handleInputChange = (field) => (event) => {
    const { value } = event.target;
    setFormData(prev => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleStatusChange = (newStatus) => {
    setConfirmDialog({
      open: true,
      action: newStatus,
    });
  };

  const confirmStatusChange = async () => {
    try {
      const response = await eventAPI.updateEventStatus(selectedEvent, confirmDialog.action);
      if (response.success) {
        setFormData(prev => ({
          ...prev,
          status: confirmDialog.action,
        }));
        setSnackbarOpen(true);
        setErrorMessage('Event status updated successfully.');
      } else {
        setErrorMessage(response.message || 'Failed to update status.');
        setSnackbarOpen(true);
      }
    } catch (error) {
      console.error('Error updating status:', error);
      setErrorMessage('Error updating event status.');
      setSnackbarOpen(true);
    }
    setConfirmDialog({ open: false, action: '' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSuccess(false);
    setErrorMessage('');
    try {
      const response = await eventAPI.updateEvent(selectedEvent, formData);
      if (response.success) {
        setSuccess(true);
        setSnackbarOpen(true);
        setErrorMessage('Event updated successfully! Redirecting...');
        setTimeout(() => {
          navigate('/admin');
        }, 2000);
      } else {
        setErrorMessage(response.message || 'Failed to update event.');
        setSnackbarOpen(true);
      }
    } catch (error) {
      const msg = error.response?.data?.message || 'Failed to update event';
      console.error('Error updating event:', msg);
      setErrorMessage(msg);
      setSnackbarOpen(true);
    }
  };

  const getStatusLabel = (status) => {
    switch (status) {
      case 'postponed': return 'Postponed';
      case 'cancelled': return 'Cancelled';
      case 'closed': return 'Registration Closed';
      default: return 'Active';
    }
  };

  return (
    <Box sx={{ minHeight: '100vh', backgroundColor: '#FFFDF7', pb: 4 }}>
      <Container maxWidth="md" sx={{ py: 4 }}>

        {/* Header */}
        <Box textAlign="center" mb={4}>
          <Typography 
            variant="h3"
            sx={{ 
              color: '#FF6B6B',
              fontWeight: 'bold',
              fontSize: '2.2rem'
            }}
          >
            Edit Event ✏️
          </Typography>
          <Typography 
            variant="body1"
            sx={{ 
              color: '#4ECDC4',
              fontStyle: 'italic'
            }}
          >
            Select a date and event to modify
          </Typography>
        </Box>

        <Paper
          elevation={0}
          sx={{
            p: 4,
            borderRadius: '20px',
            border: '3px solid black',
            backgroundColor: '#FBE6CF'
          }}
        >

          {success && (
            <Alert severity="success" sx={{ mb: 3, border: '2px solid black', borderRadius: '10px' }}>
              Event updated successfully! Redirecting to dashboard...
            </Alert>
          )}

          {/* Date Picker & Event Select */}
          <Box mb={3}>
            <Paper 
              elevation={0}
              sx={{
                p: 2,
                mb: 2,
                border: '3px solid black',
                borderRadius: '15px',
                backgroundColor: '#DBC1EF'
              }}
            >
              <DatePicker
                label="Select Event Date 📅"
                value={selectedDate}
                onChange={(newDate) => {
                  if (newDate) setSelectedDate(newDate);
                }}
                sx={{
                  width: '100%',
                  '& .MuiOutlinedInput-root': {
                    borderRadius: '12px'
                  }
                }}
              />
            </Paper>

            <FormControl fullWidth sx={{ borderRadius: '15px' }}>
              <InputLabel>Select Event</InputLabel>
              <Select
                value={selectedEvent}
                onChange={(e) => handleEventSelect(e.target.value)}
                sx={{
                  borderRadius: '15px',
                  border: '2px solid black',
                  backgroundColor: '#FFF',
                }}
              >
                {events.length === 0 && (
                  <MenuItem disabled>No events available</MenuItem>
                )}
                {events.map((event) => (
                  <MenuItem key={event._id} value={event._id}>
                    {event.name} - {event.time}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Box>

          {/* Form Fields */}
          {selectedEvent && (
            <form onSubmit={handleSubmit}>
              {['name', 'time', 'venue', 'description', 'registerLink', 'moreDetailsLink'].map((field) => (
                <TextField
                  key={field}
                  fullWidth
                  label={field === 'registerLink' ? 'Registration Link' :
                        field === 'moreDetailsLink' ? 'More Details Link' :
                        field.charAt(0).toUpperCase() + field.slice(1)}
                  value={formData[field]}
                  onChange={handleInputChange(field)}
                  margin="normal"
                  required={['name', 'time', 'venue', 'description'].includes(field)}
                  multiline={field === 'description'}
                  rows={field === 'description' ? 3 : undefined}
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      borderRadius: '12px',
                      border: '2px solid black',
                      backgroundColor: '#FFF'
                    }
                  }}
                />
              ))}

              {/* Status Buttons */}
              <Box my={3}>
                <Typography variant="h6" sx={{ mb: 2, color: '#000', backgroundColor: '#A7F3D0', border: '2px solid black', display: 'inline-block', px: 2, borderRadius: '8px' }}>
                  Event Status Actions:
                </Typography>
                <Box display="flex" gap={2} flexWrap="wrap">
                  {['postponed', 'cancelled', 'closed', 'active'].map((status) => {
                    const isActive = formData.status === status;
                    let colors = {
                      postponed: '#FECA57',
                      cancelled: '#FF6B6B',
                      closed: '#9E9E9E',
                      active: '#4ECDC4'
                    };
                    return (
                      <Button
                        key={status}
                        variant="contained"
                        onClick={() => handleStatusChange(status)}
                        sx={{
                          border: '2px solid black',
                          borderRadius: '12px',
                          backgroundColor: isActive ? colors[status] : '#FFF',
                          color: '#000'
                        }}
                      >
                        {getStatusLabel(status)}
                      </Button>
                    );
                  })}
                </Box>
                <Typography variant="body2" sx={{ mt: 1 }}>
                  Current Status: <strong>{getStatusLabel(formData.status)}</strong>
                </Typography>
              </Box>

              {/* Action Buttons */}
              <Box display="flex" gap={2} mt={4}>
                <Button
                  type="submit"
                  variant="contained"
                  fullWidth
                  sx={{
                    border: '2px solid black',
                    borderRadius: '12px',
                    backgroundColor: '#FF6B6B',
                    fontWeight: 'bold',
                    '&:hover': { backgroundColor: '#E55A5A' }
                  }}
                >
                  Update Event 📝
                </Button>
                <Button
                  variant="outlined"
                  fullWidth
                  onClick={() => navigate('/admin')}
                  sx={{
                    border: '2px solid black',
                    borderRadius: '12px',
                    fontWeight: 'bold',
                    color: '#000'
                  }}
                >
                  Cancel
                </Button>
              </Box>
            </form>
          )}
        </Paper>
      </Container>

      {/* Confirm Dialog */}
      <Dialog
        open={confirmDialog.open}
        onClose={() => setConfirmDialog({ open: false, action: '' })}
        PaperProps={{ sx: { borderRadius: '12px', border: '2px solid black' } }}
      >
        <DialogTitle sx={{ color: '#FF6B6B', fontWeight: 'bold' }}>
          Confirm Status Change
        </DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to change the event status to "
            {getStatusLabel(confirmDialog.action)}"?
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setConfirmDialog({ open: false, action: '' })}>
            Cancel
          </Button>
          <Button onClick={confirmStatusChange} variant="contained" sx={{ backgroundColor: '#FF6B6B' }}>
            Confirm
          </Button>
        </DialogActions>
      </Dialog>

      {/* Snackbar */}
      <Snackbar
        open={snackbarOpen}
        autoHideDuration={4000}
        onClose={() => setSnackbarOpen(false)}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      >
        {errorMessage ? (
          <Alert severity={success ? 'success' : 'error'} onClose={() => setSnackbarOpen(false)} sx={{ border: '2px solid black' }}>
            {errorMessage}
          </Alert>
        ) : null}
      </Snackbar>
    </Box>
  );
};

export default Edit;
