import React, { useState, useEffect } from 'react';
import { eventAPI } from '../services/api';
import {
  Container,
  Paper,
  TextField,
  Button,
  Typography,
  Box,
  Alert
} from '@mui/material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { useNavigate } from 'react-router-dom';
import dayjs from 'dayjs';

const Add = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '',
    time: '',
    venue: '',
    description: '',
    registerLink: '',
    moreDetailsLink: '',
    date: dayjs(),
  });
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('adminToken');
    if (!token) {
      navigate('/login');
    }
  }, [navigate]);

  const handleInputChange = (field) => (event) => {
    setFormData(prev => ({
      ...prev,
      [field]: event.target.value
    }));
  };

  const handleDateChange = (newDate) => {
    setFormData(prev => ({
      ...prev,
      date: newDate
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSuccess(false);

    const payload = {
      name: formData.name.trim(),
      time: formData.time.trim().replace(/\s+/g, ' '),
      venue: formData.venue.trim(),
      description: formData.description.trim(),
      registerLink: formData.registerLink.trim(),
      moreDetailsLink: formData.moreDetailsLink.trim(),
      date: formData.date?.format ? formData.date.format('YYYY-MM-DD') : formData.date,
    };

    try {
      const response = await eventAPI.createEvent(payload);

      if (response.success) {
        setSuccess(true);
        setTimeout(() => {
          navigate('/admin');
        }, 2000);
      } else {
        alert(`Failed to create event: ${response.message}`);
      }
    } catch (error) {
      if (error.response?.data?.errors && Array.isArray(error.response.data.errors)) {
        const errorMessages = error.response.data.errors
          .map((err) => err.msg || JSON.stringify(err))
          .join('\n');
        alert(`Validation errors:\n${errorMessages}`);
      } else {
        const errorMessage = error.response?.data?.message || 'Failed to create event';
        alert(`Error: ${errorMessage}`);
      }
    }
  };

  return (
    <Box sx={{ minHeight: '100vh', backgroundColor: '#FFFDF7', pb: 5 }}>
      <Container maxWidth="md" sx={{ py: 4 }}>
        <Paper
          elevation={0}
          sx={{
            p: 4,
            borderRadius: '20px',
            border: '3px solid black',
            backgroundColor: '#e6ffd8ff'
          }}
        >
          {/* Header */}
          <Box textAlign="center" mb={4}>
            <Typography
              variant="h3"
              sx={{
                color: '#F87171',
                fontWeight: 'bold',
                mb: 1
              }}
            >
              Add New Event ➕
            </Typography>
            <Typography
              variant="body1"
              sx={{
                color: '#de4ad2ff',
                fontStyle: 'italic'
              }}
            >
              Fill in the details to create something awesome!
            </Typography>
          </Box>

          {/* Success Alert */}
          {success && (
            <Alert
              severity="success"
              sx={{
                mb: 3,
                border: '3px solid black',
                borderRadius: '12px',
                backgroundColor: '#BBF7D0'
              }}
            >
              🎉 Event added successfully! Redirecting to dashboard...
            </Alert>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit}>
            {[
              { label: 'Event Name', field: 'name', required: true },
              { label: 'Time (e.g., 10:00 AM)', field: 'time', required: true },
              { label: 'Venue', field: 'venue', required: true },
              { label: 'Description', field: 'description', multiline: true, rows: 3, required: true },
              { label: 'Registration Link', field: 'registerLink' },
              { label: 'More Details Link', field: 'moreDetailsLink' },
            ].map((input, idx) => (
              <TextField
                key={idx}
                fullWidth
                label={input.label}
                value={formData[input.field]}
                onChange={handleInputChange(input.field)}
                margin="normal"
                required={input.required || false}
                multiline={input.multiline || false}
                rows={input.rows || 1}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    borderRadius: '12px',
                    backgroundColor: '#FFFFFF',
                    border: '2px solid black',
                    '&:hover fieldset': {
                      borderColor: '#FBBF24'
                    },
                    '&.Mui-focused fieldset': {
                      borderColor: '#F87171'
                    }
                  },
                  '& .MuiInputLabel-root': {
                    color: '#000',
                    fontWeight: 'bold'
                  }
                }}
              />
            ))}

            {/* Date Picker */}
            <Box mt={2} mb={3}>
              <DatePicker
                label="Event Date"
                value={formData.date}
                onChange={handleDateChange}
                sx={{
                  width: '100%',
                  '& .MuiOutlinedInput-root': {
                    borderRadius: '12px',
                    backgroundColor: '#FFFFFF',
                    border: '2px solid black',
                    '&:hover fieldset': {
                      borderColor: '#FBBF24'
                    },
                    '&.Mui-focused fieldset': {
                      borderColor: '#F87171'
                    }
                  }
                }}
              />
            </Box>

            {/* Buttons */}
            <Box display="flex" gap={2} mt={4}>
              <Button
                type="submit"
                variant="contained"
                fullWidth
                sx={{
                  borderRadius: '12px',
                  backgroundColor: '#4ADE80',
                  border: '2px solid black',
                  color: '#000',
                  fontWeight: 'bold',
                  '&:hover': {
                    backgroundColor: '#22C55E',
                    transform: 'scale(1.03)'
                  }
                }}
              >
                Add Event 🎉
              </Button>

              <Button
                variant="contained"
                fullWidth
                onClick={() => navigate('/admin')}
                sx={{
                  borderRadius: '12px',
                  backgroundColor: '#FBCFE8',
                  border: '2px solid black',
                  color: '#000',
                  fontWeight: 'bold',
                  '&:hover': {
                    backgroundColor: '#F9A8D4',
                    transform: 'scale(1.03)'
                  }
                }}
              >
                Cancel ❌
              </Button>
            </Box>
          </form>
        </Paper>
      </Container>
    </Box>
  );
};

export default Add;
