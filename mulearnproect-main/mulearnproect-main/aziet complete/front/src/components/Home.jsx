import React, { useState, useEffect } from 'react';
import { Container, Typography, Box, Paper, Chip, Button } from '@mui/material';
import { DateCalendar } from '@mui/x-date-pickers/DateCalendar';
import { useNavigate } from 'react-router-dom';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import { eventAPI } from '../services/api';

dayjs.extend(relativeTime);

const Home = () => {
  const [selectedDate, setSelectedDate] = useState(dayjs());
  const [upcomingEvents, setUpcomingEvents] = useState([]);
  const [closingEvents, setClosingEvents] = useState([]);
  const [showUpcoming, setShowUpcoming] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const upcomingResponse = await eventAPI.getUpcomingEvents(3);
        if (upcomingResponse.success) {
          setUpcomingEvents(upcomingResponse.events);
        }

        const closingResponse = await eventAPI.getClosingRegistrations(3);
        if (closingResponse.success) {
          setClosingEvents(closingResponse.events);
        }
      } catch (error) {
        console.error('Error fetching events:', error);
        setUpcomingEvents([]);
        setClosingEvents([]);
      }
    };

    fetchEvents();

    const interval = setInterval(() => {
      setShowUpcoming(prev => !prev);
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  const handleDateChange = (newDate) => {
    setSelectedDate(newDate);
    navigate(`/events/${newDate.format('YYYY-MM-DD')}`);
  };

  const getTimeUntilEvent = (eventDate, eventTime) => {
    const eventDateTime = dayjs(`${eventDate} ${eventTime}`, 'YYYY-MM-DD hh:mm A');
    return eventDateTime.fromNow();
  };

  const getRegistrationTimeLeft = (deadline) => {
    const deadlineDate = dayjs(deadline);
    const hoursLeft = deadlineDate.diff(dayjs(), 'hour');
    if (hoursLeft <= 1) {
      const minutesLeft = deadlineDate.diff(dayjs(), 'minute');
      return `${minutesLeft} minutes left!`;
    }
    return `${hoursLeft} hours left!`;
  };

  return (
    <Box sx={{ 
      minHeight: '100vh', 
      backgroundColor: '#FFFDF7',
      paddingBottom: '40px'
    }}>
      <Container maxWidth="md" sx={{ py: 4 }}>
        
        {/* Header */}
        <Box textAlign="center" mb={4}>
          <Typography 
            variant="h1" 
            sx={{ 
              color: '#FF6B6B',
              fontWeight: 'bold',
              textShadow: '2px 2px black',
              transform: 'rotate(-2deg)',
              fontSize: '2.8rem'
            }}
          >
            A-Ziet
          </Typography>
          <Typography 
            variant="h5" 
            sx={{ 
              color: '#4ECDC4',
              fontStyle: 'italic',
              textShadow: '1px 1px black',
              transform: 'rotate(1deg)',
              fontSize: '1.5rem'
            }}
          >
            A-Z Events of ASIET
          </Typography>
        </Box>

        {/* Calendar */}
        {/* Calendar */}
<Paper 
  elevation={0}
  sx={{ 
    p: 2,
    borderRadius: '20px',
    border: '3px solid black',
    backgroundColor: '#dbc1efff',
    transform: 'rotate(-1deg)',
    mb: 4,
    width: '320px',       // Smaller width
    margin: '0 auto',     // Center horizontally
    '&:hover': {
      transform: 'rotate(0deg) scale(1.02)',
      transition: '0.2s ease-in-out'
    }
  }}
>
  <Typography 
    variant="h6" 
    align="center" 
    sx={{ 
      mb: 1, 
      color: '#1E293B',
      fontWeight: 'bold',
      fontSize: '1rem'
    }}
  >
    Pick a Date 📅
  </Typography>
  <DateCalendar
    value={selectedDate}
    onChange={handleDateChange}
    sx={{
      transform: 'scale(0.85)',  // Shrinks the calendar
      transformOrigin: 'top center',
      '& .MuiPickersDay-root': {
        borderRadius: '50%',
        border: '2px solid black',
        '&:hover': {
          backgroundColor: '#4ECDC4',
          transform: 'scale(1.1)'
        },
        '&.Mui-selected': {
          backgroundColor: '#FF6B6B',
          '&:hover': { backgroundColor: '#E55A5A' }
        }
      },
      '& .MuiPickersCalendarHeader-label': {
        color: '#000',
        fontWeight: 'bold',
        fontSize: '1rem'
      }
    }}
  />
</Paper>


        {/* Events Section */}
        <Box>
          {showUpcoming ? (
            <>
              <Typography 
                variant="h5" 
                sx={{ 
                  color: '#000',
                  fontWeight: 'bold',
                  mb: 2,
                  textShadow: '1px 1px white',
                  backgroundColor: '#A7F3D0',
                  border: '2px solid black',
                  display: 'inline-block',
                  px: 2,
                  borderRadius: '10px'
                }}
              >
                Upcoming Events
              </Typography>
              {upcomingEvents.length === 0 && <Typography>No upcoming events</Typography>}
              {upcomingEvents.map(event => (
                <Paper 
                  key={event.id} 
                  sx={{ 
                    p: 2, mb: 2,
                    borderRadius: '15px',
                    border: '3px solid black',
                    backgroundColor: '#FDE68A',
                    boxShadow: '3px 3px 0 black'
                  }}
                >
                  <Typography variant="h6" sx={{ fontWeight: 'bold' }}>{event.name}</Typography>
                  <Typography>{event.date} at {event.time}</Typography>
                  <Typography>{event.venue}</Typography>
                  <Typography>{event.description}</Typography>
                  <Chip label={`Register by ${event.registrationDeadline}`} sx={{ mt: 1, border: '2px solid black' }} />
                  <Typography sx={{ mt: 1 }}>{getTimeUntilEvent(event.date, event.time)}</Typography>
                </Paper>
              ))}
            </>
          ) : (
            <>
              <Typography 
                variant="h5" 
                sx={{ 
                  color: '#000',
                  fontWeight: 'bold',
                  mb: 2,
                  backgroundColor: '#C7D2FE',
                  border: '2px solid black',
                  display: 'inline-block',
                  px: 2,
                  borderRadius: '10px'
                }}
              >
                Closing Soon
              </Typography>
              {closingEvents.length === 0 && <Typography>No events closing soon</Typography>}
              {closingEvents.map(event => (
                <Paper 
                  key={event.id} 
                  sx={{ 
                    p: 2, mb: 2,
                    borderRadius: '15px',
                    border: '3px solid black',
                    backgroundColor: '#fee1c5ff',
                    boxShadow: '3px 3px 0 black'
                  }}
                >
                  <Typography variant="h6" sx={{ fontWeight: 'bold' }}>{event.name}</Typography>
                  <Typography>{event.date} at {event.time}</Typography>
                  <Typography>{event.venue}</Typography>
                  <Typography>{event.description}</Typography>
                  <Button 
                    href={event.registerLink} 
                    target="_blank" 
                    variant="contained" 
                    sx={{ 
                      mt: 1, 
                      backgroundColor: '#4ECDC4',
                      border: '2px solid black',
                      color: '#000',
                      '&:hover': { backgroundColor: '#3AB0A2' }
                    }}
                  >
                    Register Now
                  </Button>
                  <Typography sx={{ mt: 1 }}>{getRegistrationTimeLeft(event.registrationDeadline)}</Typography>
                </Paper>
              ))}
            </>
          )}
        </Box>

        {/* Footer */}
        <Box textAlign="center" mt={4}>
          <Typography 
            variant="h6" 
            sx={{ 
              color: '#000',
              fontStyle: 'italic',
              transform: 'rotate(1deg)',
              backgroundColor: '#FBCFE8',
              border: '2px solid black',
              px: 2,
              display: 'inline-block',
              borderRadius: '10px'
            }}
          >
            🎉 Discover amazing events happening at ASIET! 🎉
          </Typography>
        </Box>
      </Container>
    </Box>
  );
};

export default Home;
