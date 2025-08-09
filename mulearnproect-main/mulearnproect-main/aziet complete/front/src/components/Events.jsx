import React, { useState, useEffect } from 'react';
import { eventAPI } from '../services/api';
import {
  Container,
  Typography,
  Box,
  Card,
  CardContent,
  Button,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Paper
} from '@mui/material';
import { useParams, useNavigate } from 'react-router-dom';
import dayjs from 'dayjs';

const Events = () => {
  const { date } = useParams();
  const navigate = useNavigate();
  const [events, setEvents] = useState([]);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [dialogOpen, setDialogOpen] = useState(false);

  useEffect(() => {
    const fetchEventsByDate = async () => {
      try {
        const response = await eventAPI.getEventsByDate(date);
        setEvents(response.success ? response.events : []);
      } catch (error) {
        console.error('Error fetching events by date:', error);
        setEvents([]);
      }
    };

    fetchEventsByDate();
  }, [date]);

  const handleMoreDetails = (event) => {
    setSelectedEvent(event);
    setDialogOpen(true);
  };

  const handleRemindMe = (event) => {
    alert(`Reminder set for ${event.name}! You'll be notified 10 minutes before the event.`);
  };

  const isEventOver = (eventDate, eventTime) => {
    const eventDateTime = dayjs(`${eventDate} ${eventTime}`, 'YYYY-MM-DD hh:mm A');
    return dayjs().isAfter(eventDateTime);
  };

  const getEventCardStyle = (event) => {
    const isOver = event.date && event.time ? isEventOver(event.date, event.time) : false;
    const isActive = event.status === 'active' && !isOver;

    return {
      backgroundColor: isActive ? '#FBE6CF' : '#E0E0E0',
      border: '3px solid black',
      borderRadius: '20px',
      boxShadow: '3px 3px 0 black',
      transform: 'rotate(-1deg)',
      transition: 'all 0.2s ease-in-out',
      '&:hover': {
        transform: 'rotate(0deg) scale(1.02)',
      },
      opacity: isActive ? 1 : 0.6
    };
  };

  const getStatusChip = (event) => {
    const isOver = isEventOver(event.date, event.time);

    if (isOver) return <Chip label="Event Over" size="small" sx={{ border: '2px solid black', backgroundColor: '#D1D5DB' }} />;

    switch (event.status) {
      case 'postponed':
        return <Chip label="Postponed" size="small" sx={{ border: '2px solid black', backgroundColor: '#FDE68A' }} />;
      case 'cancelled':
        return <Chip label="Cancelled" size="small" sx={{ border: '2px solid black', backgroundColor: '#FCA5A5' }} />;
      case 'closed':
        return <Chip label="Registration Closed" size="small" sx={{ border: '2px solid black', backgroundColor: '#C7D2FE' }} />;
      default:
        return null;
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
              textShadow: '2px 2px black',
              transform: 'rotate(-2deg)',
              fontSize: '2.5rem',
              mb: 2
            }}
          >
            Events on {dayjs(date).format('MMMM DD, YYYY')}
          </Typography>
          <Button
            variant="contained"
            onClick={() => navigate('/')}
            sx={{
              borderRadius: '15px',
              backgroundColor: '#4ECDC4',
              border: '2px solid black',
              color: '#000',
              '&:hover': { backgroundColor: '#3AB0A2' }
            }}
          >
            ← Back to Calendar
          </Button>
        </Box>

        {/* Events List */}
        <Box sx={{ mb: 4 }}>
          {events.length === 0 ? (
            <Paper sx={getEventCardStyle({})}>
              <CardContent sx={{ textAlign: 'center', py: 4 }}>
                <Typography variant="h5" sx={{ color: '#000', fontWeight: 'bold' }}>
                  No events scheduled 📅
                </Typography>
                <Typography variant="body1" sx={{ mt: 2 }}>
                  Check back later or explore other dates!
                </Typography>
              </CardContent>
            </Paper>
          ) : (
            events.map((event) => (
              <Card key={event.id} sx={{ ...getEventCardStyle(event), mb: 3 }}>
                <CardContent>
                  <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={2}>
                    <Typography
                      variant="h5"
                      sx={{
                        color: '#000',
                        fontWeight: 'bold',
                        textShadow: '1px 1px white'
                      }}
                    >
                      {event.name}
                    </Typography>
                    {getStatusChip(event)}
                  </Box>

                  <Typography variant="body1">⏰ <strong>Time:</strong> {event.time}</Typography>
                  <Typography variant="body1">📅 <strong>Date:</strong> {dayjs(event.date).format('MMMM DD, YYYY')}</Typography>
                  <Typography variant="body1" sx={{ mb: 3 }}>📍 <strong>Venue:</strong> {event.venue}</Typography>

                  <Box display="flex" gap={2} flexWrap="wrap">
                    <Button
                      variant="contained"
                      onClick={() => handleMoreDetails(event)}
                      sx={{
                        borderRadius: '15px',
                        backgroundColor: '#A7F3D0',
                        border: '2px solid black',
                        color: '#000',
                        '&:hover': { backgroundColor: '#86E3B8' }
                      }}
                    >
                      More Details
                    </Button>

                    {event.status === 'active' && !isEventOver(event.date, event.time) && (
                      <>
                        <Button
                          variant="contained"
                          onClick={() => window.open(event.registerLink, '_blank')}
                          sx={{
                            borderRadius: '15px',
                            backgroundColor: '#FCD34D',
                            border: '2px solid black',
                            color: '#000',
                            '&:hover': { backgroundColor: '#FBBF24' }
                          }}
                        >
                          Register
                        </Button>

                        <Button
                          variant="contained"
                          onClick={() => handleRemindMe(event)}
                          sx={{
                            borderRadius: '15px',
                            backgroundColor: '#FBCFE8',
                            border: '2px solid black',
                            color: '#000',
                            '&:hover': { backgroundColor: '#F9A8D4' }
                          }}
                        >
                          Remind Me
                        </Button>
                      </>
                    )}
                  </Box>
                </CardContent>
              </Card>
            ))
          )}
        </Box>

        {/* Footer */}
        <Box textAlign="center" sx={{
          backgroundColor: '#C7D2FE',
          border: '3px solid black',
          p: 3,
          borderRadius: '20px',
          transform: 'rotate(1deg)',
          boxShadow: '3px 3px 0 black'
        }}>
          <Typography variant="h6" sx={{ color: '#000', mb: 1, fontWeight: 'bold' }}>
            Want to add a new event? 📞
          </Typography>
          <Typography variant="body1" sx={{ color: '#000' }}>
            Contact Admin: +91 9876543210
          </Typography>
        </Box>
      </Container>

      {/* Event Details Dialog */}
      <Dialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: '20px',
            border: '3px solid black',
            backgroundColor: '#FFF8E7'
          },
        }}
      >
        {selectedEvent && (
          <>
            <DialogTitle sx={{
              backgroundColor: '#4ECDC4',
              borderBottom: '3px solid black',
              fontWeight: 'bold',
              color: '#000',
              textAlign: 'center'
            }}>
              {selectedEvent.name}
            </DialogTitle>
            <DialogContent sx={{ p: 3 }}>
              <Typography variant="body1">⏰ <strong>Time:</strong> {selectedEvent.time}</Typography>
              <Typography variant="body1">📅 <strong>Date:</strong> {dayjs(selectedEvent.date).format('MMMM DD, YYYY')}</Typography>
              <Typography variant="body1">📍 <strong>Venue:</strong> {selectedEvent.venue}</Typography>
              <Typography variant="body1" sx={{ mb: 3 }}>📝 <strong>Description:</strong> {selectedEvent.description}</Typography>

              {selectedEvent.status === 'active' && !isEventOver(selectedEvent.date, selectedEvent.time) && (
                <Box display="flex" gap={2} justifyContent="center">
                  <Button
                    variant="contained"
                    onClick={() => window.open(selectedEvent.registerLink, '_blank')}
                    sx={{
                      borderRadius: '15px',
                      backgroundColor: '#FCD34D',
                      border: '2px solid black',
                      color: '#000'
                    }}
                  >
                    Register Now
                  </Button>
                  <Button
                    variant="contained"
                    onClick={() => handleRemindMe(selectedEvent)}
                    sx={{
                      borderRadius: '15px',
                      backgroundColor: '#FBCFE8',
                      border: '2px solid black',
                      color: '#000'
                    }}
                  >
                    Remind Me
                  </Button>
                </Box>
              )}
            </DialogContent>
            <DialogActions>
              <Button onClick={() => setDialogOpen(false)} sx={{
                borderRadius: '15px',
                border: '2px solid black'
              }}>
                Close
              </Button>
            </DialogActions>
          </>
        )}
      </Dialog>
    </Box>
  );
};

export default Events;


