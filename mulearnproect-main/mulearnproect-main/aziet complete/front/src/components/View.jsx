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
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Paper,
} from '@mui/material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { useNavigate } from 'react-router-dom';
import dayjs from 'dayjs';

const View = () => {
  const navigate = useNavigate();
  const [selectedDate, setSelectedDate] = useState(dayjs());
  const [events, setEvents] = useState([]);
  const [filterStatus, setFilterStatus] = useState('all');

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

  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    navigate('/');
  };

  const isEventOver = (eventDate, eventTime) => {
    const eventDateTime = dayjs(`${eventDate} ${eventTime}`, 'YYYY-MM-DD hh:mm A');
    return dayjs().isAfter(eventDateTime);
  };

  const getEventCardStyle = (event) => {
    const isOver = event?.date && event?.time && isEventOver(event.date, event.time);
    let bgColor = '#FFFFFF';

    if (isOver || event?.status !== 'active') {
      bgColor = '#F3F4F6';
    }

    return {
      backgroundColor: bgColor,
      borderRadius: '20px',
      border: '3px solid black',
      mb: 3,
      padding: '10px',
      boxShadow: 'none', // ❌ No shadow
    };
  };

  const getStatusChip = (event) => {
    const isOver = isEventOver(event.date, event.time);
    const baseStyle = {
      border: '2px solid black',
      fontWeight: 'bold',
    };

    if (isOver) {
      return <Chip label="Event Over" sx={{ ...baseStyle, backgroundColor: '#E5E7EB' }} size="small" />;
    }

    switch (event.status) {
      case 'postponed':
        return (
          <Chip
            label="Postponed"
            sx={{ ...baseStyle, backgroundColor: '#FCD34D', color: 'black' }}
            size="small"
          />
        );
      case 'cancelled':
        return (
          <Chip
            label="Cancelled"
            sx={{ ...baseStyle, backgroundColor: '#F87171', color: 'black' }}
            size="small"
          />
        );
      case 'closed':
        return (
          <Chip
            label="Registration Closed"
            sx={{ ...baseStyle, backgroundColor: '#9CA3AF', color: 'black' }}
            size="small"
          />
        );
      default:
        return (
          <Chip
            label="Active"
            sx={{ ...baseStyle, backgroundColor: '#6EE7B7', color: 'black' }}
            size="small"
          />
        );
    }
  };

  const filteredEvents = events.filter((event) => {
    if (filterStatus === 'all') return true;
    if (filterStatus === 'over') return isEventOver(event.date, event.time);
    return event.status === filterStatus;
  });

  return (
    <Box sx={{ minHeight: '100vh', backgroundColor: '#FFFDF7' }}>
      <Container maxWidth="lg" sx={{ py: 4 }}>
        {/* Header */}
        <Box textAlign="center" mb={4}>
          <Typography
            variant="h3"
            component="h1"
            sx={{
              color: '#FF6B6B',
              fontWeight: 'bold',
              textShadow: '2px 2px black',
              fontSize: '2.5rem',
            }}
          >
            View Events 👁️
          </Typography>
          <Typography
            variant="h6"
            sx={{
              color: '#4ECDC4',
              fontStyle: 'italic',
              textShadow: '1px 1px black',
            }}
          >
            Browse and manage all events
          </Typography>
        </Box>

{/* Filters */}
<Box display="flex" gap={2} mb={4} flexWrap="wrap" justifyContent="center">
  {/* Date Picker */}
  <Box
    sx={{
      borderRadius: '15px',
      border: '3px solid black',
      backgroundColor: '#FDE68A',
      minWidth: 300, // 🔹 Bigger width
      height: 65, // 🔹 Bigger height
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      boxShadow: 'none',
      paddingX: 1.5,
    }}
  >
    <DatePicker
      label="Select Date"
      value={selectedDate}
      onChange={(newDate) => setSelectedDate(newDate)}
      sx={{
        width: '100%',
        '& .MuiOutlinedInput-root': {
          height: '100%',
          borderRadius: '15px',
          backgroundColor: 'white',
        },
      }}
    />
  </Box>

  {/* Status Filter */}
  <Box
    sx={{
      borderRadius: '15px',
      border: '3px solid black',
      backgroundColor: '#A7F3D0',
      minWidth: 300,
      height: 65,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      boxShadow: 'none',
      paddingX: 1.5,
    }}
  >
    <FormControl fullWidth>
      <InputLabel>Filter by Status</InputLabel>
      <Select
        value={filterStatus}
        onChange={(e) => setFilterStatus(e.target.value)}
        sx={{
          height: '100%',
          borderRadius: '15px',
          border: 'none',
          fontWeight: 'bold',
          backgroundColor: '#A7F3D0',
          boxShadow: 'none',
        }}
      >
        <MenuItem value="all">All Events</MenuItem>
        <MenuItem value="active">Active</MenuItem>
        <MenuItem value="postponed">Postponed</MenuItem>
        <MenuItem value="cancelled">Cancelled</MenuItem>
        <MenuItem value="closed">Registration Closed</MenuItem>
        <MenuItem value="over">Event Over</MenuItem>
      </Select>
    </FormControl>
  </Box>

  {/* Back Button */}
  <Box
    sx={{
      borderRadius: '15px',
      border: '3px solid black',
      backgroundColor: '#4ECDC4',
      minWidth: 300,
      height: 65,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      boxShadow: 'none',
    }}
  >
    <Button
      variant="contained"
      onClick={() => navigate('/admin')}
      sx={{
        width: '100%',
        height: '100%',
        borderRadius: '15px',
        backgroundColor: '#4ECDC4',
        color: 'black',
        border: 'none',
        boxShadow: 'none',
        '&:hover': { backgroundColor: '#3AB0A2' },
      }}
    >
      ← Back to Dashboard
    </Button>
  </Box>
</Box>


        {/* Events List */}
        <Box sx={{ mb: 4 }}>
          <Typography
            variant="h5"
            sx={{
              mb: 3,
              color: '#000',
              fontWeight: 'bold',
              textAlign: 'center',
              backgroundColor: '#FBCFE8',
              border: '2px solid black',
              display: 'inline-block',
              px: 2,
              borderRadius: '10px',
            }}
          >
            Events on {selectedDate.format('MMMM DD, YYYY')} ({filteredEvents.length} events)
          </Typography>

          {filteredEvents.length === 0 ? (
            <Card sx={{ ...getEventCardStyle({}), textAlign: 'center', py: 4 }}>
              <CardContent>
                <Typography variant="h5" color="textSecondary">
                  No events found for the selected criteria 📅
                </Typography>
                <Typography variant="body1" sx={{ mt: 2 }}>
                  Try selecting a different date or filter option.
                </Typography>
              </CardContent>
            </Card>
          ) : (
            filteredEvents.map((event) => (
              <Card key={event.id} sx={getEventCardStyle(event)}>
                <CardContent>
                  <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={2}>
                    <Typography
                      variant="h5"
                      component="h2"
                      sx={{
                        color: '#000',
                        fontWeight: 'bold',
                      }}
                    >
                      {event.name}
                    </Typography>
                    {getStatusChip(event)}
                  </Box>

                  <Box display="flex" flexWrap="wrap" gap={3} mb={2}>
                    <Typography variant="body1">
                      ⏰ <strong>Time:</strong> {event.time}
                    </Typography>
                    <Typography variant="body1">
                      📍 <strong>Venue:</strong> {event.venue}
                    </Typography>
                    <Typography variant="body1">
                      📅 <strong>Date:</strong> {dayjs(event.date).format('MMMM DD, YYYY')}
                    </Typography>
                  </Box>

                  <Typography variant="body1" sx={{ mb: 3, color: '#374151' }}>
                    📝 <strong>Description:</strong> {event.description}
                  </Typography>

                  <Box display="flex" gap={2} flexWrap="wrap">
                    <Button
                      variant="outlined"
                      size="small"
                      onClick={() => navigate('/edit')}
                      sx={{
                        borderRadius: '15px',
                        border: '2px solid black',
                        backgroundColor: '#FDE68A',
                        color: 'black',
                        boxShadow: 'none',
                        '&:hover': { backgroundColor: '#FCD34D' },
                      }}
                    >
                      Edit Event
                    </Button>

                    <Button
                      variant="outlined"
                      size="small"
                      onClick={() => navigate('/delete')}
                      sx={{
                        borderRadius: '15px',
                        border: '2px solid black',
                        backgroundColor: '#FCA5A5',
                        color: 'black',
                        boxShadow: 'none',
                        '&:hover': { backgroundColor: '#F87171' },
                      }}
                    >
                      Delete Event
                    </Button>

                    {event.registerLink && (
                      <Button
                        variant="outlined"
                        size="small"
                        onClick={() => window.open(event.registerLink, '_blank')}
                        sx={{
                          borderRadius: '15px',
                          border: '2px solid black',
                          backgroundColor: '#6EE7B7',
                          color: 'black',
                          boxShadow: 'none',
                          '&:hover': { backgroundColor: '#34D399' },
                        }}
                      >
                        View Registration
                      </Button>
                    )}

                    {event.moreDetailsLink && (
                      <Button
                        variant="outlined"
                        size="small"
                        onClick={() => window.open(event.moreDetailsLink, '_blank')}
                        sx={{
                          borderRadius: '15px',
                          border: '2px solid black',
                          backgroundColor: '#A7F3D0',
                          color: 'black',
                          boxShadow: 'none',
                          '&:hover': { backgroundColor: '#6EE7B7' },
                        }}
                      >
                        More Details
                      </Button>
                    )}
                  </Box>
                </CardContent>
              </Card>
            ))
          )}
        </Box>

        {/* Footer Stats */}
        <Box
          textAlign="center"
          sx={{
            backgroundColor: '#C7D2FE',
            p: 3,
            borderRadius: '20px',
            border: '3px solid black',
            boxShadow: 'none',
          }}
        >
          <Typography variant="h6" sx={{ color: '#000', mb: 1, fontWeight: 'bold' }}>
            Event Management Statistics 📊
          </Typography>
          <Typography variant="body1" sx={{ color: '#000' }}>
            Total Events: {events.length} | Active:{' '}
            {events.filter((e) => e.status === 'active' && !isEventOver(e.date, e.time)).length} | Completed:{' '}
            {events.filter((e) => isEventOver(e.date, e.time)).length}
          </Typography>
        </Box>
      </Container>
    </Box>
  );
};

export default View;

