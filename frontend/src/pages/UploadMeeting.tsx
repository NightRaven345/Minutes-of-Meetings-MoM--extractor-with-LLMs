import { useState, useCallback } from 'react';
import {
  Box, Typography, Button, TextField, Card, CardContent,
  CircularProgress, Alert, LinearProgress, Stepper, Step, StepLabel
} from '@mui/material';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import InsertDriveFileIcon from '@mui/icons-material/InsertDriveFile';
import CloseIcon from '@mui/icons-material/Close';
import { useNavigate } from 'react-router-dom';
import { uploadMeeting } from '../services/api';

const steps = ['Select File', 'AI Processing', 'View Results'];

export default function UploadMeeting() {
  const [title, setTitle] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [dragging, setDragging] = useState(false);
  const [activeStep, setActiveStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  const handleFile = (f: File) => {
    if (!f.name.endsWith('.txt')) {
      setError('Only .txt files are supported at this time.');
      return;
    }
    setError(null);
    setFile(f);
    setActiveStep(0);
  };

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    if (e.dataTransfer.files[0]) handleFile(e.dataTransfer.files[0]);
  }, []);

  const handleUpload = async () => {
    if (!title.trim()) { setError('Please provide a meeting title.'); return; }
    if (!file) { setError('Please select a transcript file.'); return; }
    setError(null);
    setLoading(true);
    setActiveStep(1);

    const formData = new FormData();
    formData.append('title', title.trim());
    formData.append('file', file);

    try {
      const res = await uploadMeeting(formData);
      setActiveStep(2);
      setTimeout(() => navigate(`/meeting/${res.data.meeting_id}`), 600);
    } catch (err: any) {
      setError(err.response?.data?.detail || 'An error occurred during processing.');
      setActiveStep(0);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box>
      <Box mb={4}>
        <Typography variant="h4" fontWeight={800}>Upload Transcript</Typography>
        <Typography variant="body2" color="text.secondary" mt={0.5}>
          Upload a meeting transcript and let AI extract the structured information
        </Typography>
      </Box>

      <Box maxWidth={680}>
        {/* Stepper */}
        <Box mb={4}>
          <Stepper activeStep={activeStep}>
            {steps.map(label => (
              <Step key={label}>
                <StepLabel>{label}</StepLabel>
              </Step>
            ))}
          </Stepper>
        </Box>

        {loading && (
          <Box mb={3}>
            <Alert severity="info" sx={{ mb: 2, borderRadius: 2 }}>
              <Typography variant="body2" fontWeight={600}>AI is analysing your transcript…</Typography>
              <Typography variant="caption" color="text.secondary">This may take 20–60 seconds depending on the length.</Typography>
            </Alert>
            <LinearProgress color="primary" />
          </Box>
        )}

        {error && <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>{error}</Alert>}

        <Card>
          <CardContent sx={{ p: 4 }}>
            <TextField
              fullWidth
              label="Meeting Title"
              variant="outlined"
              value={title}
              onChange={e => setTitle(e.target.value)}
              sx={{ mb: 3 }}
              disabled={loading}
              placeholder="e.g. Q3 Project Kickoff — July 2026"
              size="medium"
            />

            {/* Drop Zone */}
            <Box
              onDragOver={e => { e.preventDefault(); setDragging(true); }}
              onDragLeave={() => setDragging(false)}
              onDrop={handleDrop}
              component="label"
              sx={{
                display: 'flex', flexDirection: 'column', alignItems: 'center',
                justifyContent: 'center', gap: 1.5,
                border: '2px dashed', borderColor: dragging ? 'primary.main' : '#E5E7EB',
                borderRadius: 3, p: 6, textAlign: 'center', cursor: 'pointer',
                backgroundColor: dragging ? 'rgba(255,109,0,0.04)' : '#FAFAFA',
                transition: 'all 0.2s ease',
                mb: 3,
                '&:hover': { borderColor: 'primary.main', backgroundColor: 'rgba(255,109,0,0.04)' }
              }}
            >
              {file ? (
                <>
                  <InsertDriveFileIcon sx={{ fontSize: 52, color: 'primary.main' }} />
                  <Typography variant="h6" fontWeight={600} color="primary.main">{file.name}</Typography>
                  <Typography variant="caption" color="text.secondary">
                    {(file.size / 1024).toFixed(1)} KB — Click to change
                  </Typography>
                  <Button
                    size="small" variant="outlined" color="error"
                    startIcon={<CloseIcon />}
                    sx={{ mt: 1 }}
                    onClick={e => { e.preventDefault(); setFile(null); setActiveStep(0); }}
                  >
                    Remove
                  </Button>
                </>
              ) : (
                <>
                  <CloudUploadIcon sx={{ fontSize: 52, color: '#9CA3AF' }} />
                  <Typography variant="h6" color="text.secondary" fontWeight={500}>
                    Drag & drop your transcript here
                  </Typography>
                  <Typography variant="body2" color="text.disabled">
                    or click to browse — <strong>.txt</strong> files supported
                  </Typography>
                </>
              )}
              <input type="file" hidden accept=".txt" onChange={e => e.target.files?.[0] && handleFile(e.target.files[0])} disabled={loading} />
            </Box>

            <Button
              variant="contained" size="large" fullWidth
              onClick={handleUpload} disabled={loading || !file || !title.trim()}
              sx={{ py: 1.6, fontSize: '1rem' }}
            >
              {loading ? <CircularProgress size={24} color="inherit" /> : 'Process with AI →'}
            </Button>
          </CardContent>
        </Card>
      </Box>
    </Box>
  );
}
