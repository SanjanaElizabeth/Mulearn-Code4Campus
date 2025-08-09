import React, { useState, useEffect } from 'react';
import { eventAPI } from '../services/api';
import {
  Container,
  Paper,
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
  Card,
  CardContent,
} from '@mui/material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { useNavigate } from 'react-router-dom';
import dayjs from 'dayjs';

const Delete = () => {
  const navigate = useNavigate();
  const [selectedDate, setSelectedDate] = useState(dayjs());
  const [events, setEvents] = useState([]);
  const [selectedEvent, setSelectedEvent] = useState('');
  const [eventDetails, setEventDetails] = useState(null);
  const [success, setSuccess] = useState(false);
  const [confirmDialog, setConfirmDialog] = useState(false);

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
        }
      } catch (error) {
        console.error('Error fetching events:', error);
        setEvents([]);
      }
    };

    fetchEventsByDate();
  }, [selectedDate]);

  const handleEventSelect = (eventId) => {
    const eventIdStr = String(eventId);
    const event = events.find(e => String(e._id) === eventIdStr);
    if (event) {
      setSelectedEvent(eventIdStr);
      setEventDetails(event);
    }
  };

  const handleDeleteClick = () => {
    if (selectedEvent) {
      setConfirmDialog(true);
    }
  };

  const confirmDelete = async () => {
    try {
      const response = await eventAPI.deleteEvent(selectedEvent);
      if (response.success) {
        setConfirmDialog(false);
        setSuccess(true);
        setSelectedEvent('');
        setEventDetails(null);
        setTimeout(() => {
          navigate('/admin');
        }, 2000);
      } else {
        setConfirmDialog(false);
      }
    } catch (error) {
      console.error('Error deleting event:', error);
      setConfirmDialog(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'active': return '#A7F3D0';
      case 'postponed': return '#FDE68A';
      case 'cancelled': return '#FBCFE8';
      case 'closed': return '#C7D2FE';
      default: return '#A7F3D0';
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
    <Box sx={{ minHeight: '100vh', backgroundColor: '#f4f3f1ff', pb: 4 }}>
      <Container maxWidth="md" sx={{ py: 4 }}>
        <Paper
          sx={{
            p: 4,
            borderRadius: '25px',
            border: '3px solid black',
            backgroundColor: '#f0e5beff'
          }}
        >
          {/* Header */}
          <Box textAlign="center" mb={4}>
            <Typography
              variant="h3"
              sx={{
                color: '#FF6B6B',
                fontWeight: 'bold'
              }}
            >
              Delete Event 🗑️
            </Typography>
            <Typography
              variant="body1"
              sx={{
                color: '#4ECDC4',
                fontStyle: 'italic'
              }}
            >
              Select a date and event to delete permanently
            </Typography>
          </Box>

          {success && (
            <Alert
              severity="success"
              sx={{
                mb: 3,
                borderRadius: '15px',
                border: '2px solid black',
                backgroundColor: '#A7F3D0',
                color: 'black',
                fontWeight: 'bold'
              }}
            >
              🎉 Event deleted successfully! Redirecting to dashboard...
            </Alert>
          )}

          {/* Date & Event Selection */}
          <Box mb={3}>
            <DatePicker
              label="Select Event Date 📅"
              value={selectedDate}
              onChange={(newDate) => setSelectedDate(newDate)}
              sx={{
                width: '100%',
                mb: 2,
                '& .MuiOutlinedInput-root': {
                  borderRadius: '15px',
                  border: '2px solid black',
                  backgroundColor: '#FBCFE8'
                }
              }}
            />

            <FormControl fullWidth>
              <InputLabel sx={{ fontWeight: 'bold' }}>Select Event to Delete</InputLabel>
              <Select
                value={selectedEvent || ''}
                onChange={(e) => handleEventSelect(e.target.value)}
                sx={{
                  borderRadius: '15px',
                  border: '2px solid black',
                  backgroundColor: '#C7D2FE'
                }}
              >
                {events.map((event) => (
                  <MenuItem key={event._id} value={String(event._id)}>
                    {event.name} - {event.time} ({getStatusLabel(event.status)})
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Box>

          {/* Event Details */}
          {eventDetails && (
            <Card
              sx={{
                mb: 4,
                borderRadius: '20px',
                border: '3px solid black',
                backgroundColor: getStatusColor(eventDetails.status)
              }}
            >
              <CardContent>
                <Typography
                  variant="h5"
                  sx={{ fontWeight: 'bold', mb: 2, color: '#000' }}
                >
                  Event to be Deleted:
                </Typography>
                <Typography variant="h6" sx={{ mb: 1 }}>{eventDetails.name}</Typography>
                <Typography variant="body1" sx={{ mb: 1 }}>⏰ <strong>Time:</strong> {eventDetails.time}</Typography>
                <Typography variant="body1" sx={{ mb: 1 }}>📍 <strong>Venue:</strong> {eventDetails.venue}</Typography>
                <Typography variant="body1" sx={{ mb: 1 }}>📝 <strong>Description:</strong> {eventDetails.description}</Typography>
                <Typography variant="body1" sx={{ mb: 2 }}>🏷️ <strong>Status:</strong> {getStatusLabel(eventDetails.status)}</Typography>
                <Alert
                  severity="warning"
                  sx={{
                    borderRadius: '15px',
                    backgroundColor: '#FFEBEE',
                    color: 'black',
                    border: '2px solid black'
                  }}
                >
                  ⚠️ This action cannot be undone!
                </Alert>
              </CardContent>
            </Card>
          )}

          {/* Buttons */}
          <Box display="flex" gap={2} mt={4}>
            <Button
              variant="contained"
              fullWidth
              onClick={handleDeleteClick}
              disabled={!selectedEvent}
              sx={{
                borderRadius: '20px',
                border: '2px solid black',
                backgroundColor: selectedEvent ? '#FF6B6B' : '#CCCCCC',
                fontWeight: 'bold',
                '&:hover': {
                  backgroundColor: selectedEvent ? '#E55555' : '#CCCCCC'
                }
              }}
            >
              Delete Event 🗑️
            </Button>
            <Button
              variant="outlined"
              fullWidth
              onClick={() => navigate('/admin')}
              sx={{
                borderRadius: '20px',
                border: '2px solid black',
                color: 'black',
                fontWeight: 'bold',
                backgroundColor: '#A7F3D0',
                '&:hover': {
                  backgroundColor: '#86E3C0'
                }
              }}
            >
              Cancel
            </Button>
          </Box>
        </Paper>
      </Container>

      {/* Confirmation Dialog */}
      <Dialog
        open={confirmDialog}
        onClose={() => setConfirmDialog(false)}
        PaperProps={{
          sx: {
            borderRadius: '20px',
            border: '3px solid black',
            backgroundColor: '#FFFDF7'
          }
        }}
      >
        <DialogTitle sx={{ fontWeight: 'bold', color: '#FF6B6B', textAlign: 'center' }}>
          ⚠️ Confirm Deletion
        </DialogTitle>
        <DialogContent>
          <Typography sx={{ mb: 2, textAlign: 'center' }}>
            Are you absolutely sure you want to delete this event?
          </Typography>
          {eventDetails && (
            <Box
              sx={{
                p: 2,
                backgroundColor: '#FBCFE8',
                borderRadius: '10px',
                border: '2px solid black'
              }}
            >
              <Typography variant="subtitle1" sx={{ fontWeight: 'bold' }}>
                {eventDetails.name}
              </Typography>
              <Typography variant="body2">
                {dayjs(selectedDate).format('MMMM DD, YYYY')} at {eventDetails.time}
              </Typography>
              <Typography variant="body2">Venue: {eventDetails.venue}</Typography>
            </Box>
          )}
          <Alert
            severity="error"
            sx={{
              mt: 2,
              borderRadius: '10px',
              border: '2px solid black',
              backgroundColor: '#FFEBEE'
            }}
          >
            This action is permanent and cannot be undone!
          </Alert>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button
            onClick={() => setConfirmDialog(false)}
            sx={{
              borderRadius: '15px',
              border: '2px solid black',
              backgroundColor: '#A7F3D0',
              color: 'black',
              fontWeight: 'bold',
              '&:hover': { backgroundColor: '#86E3C0' }
            }}
          >
            Cancel
          </Button>
          <Button
            onClick={confirmDelete}
            variant="contained"
            sx={{
              borderRadius: '15px',
              border: '2px solid black',
              backgroundColor: '#FF6B6B',
              color: 'white',
              fontWeight: 'bold',
              '&:hover': { backgroundColor: '#E55555' }
            }}
          >
            Yes, Delete Event
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Delete;
