import { useEffect, useState } from 'react';
import {
  Box, Typography, Card, CardContent, Grid, Chip,
  Button, CircularProgress, Alert, Tabs, Tab, Table, TableBody,
  TableCell, TableContainer, TableHead, TableRow, Skeleton,
  IconButton, Breadcrumbs, Link, Dialog, DialogTitle,
  DialogContent, DialogContentText, DialogActions
} from '@mui/material';
import { useParams, useNavigate } from 'react-router-dom';
import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import AssignmentIcon from '@mui/icons-material/Assignment';
import GavelIcon from '@mui/icons-material/Gavel';
import ReportProblemIcon from '@mui/icons-material/ReportProblem';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import { getMeeting, deleteMeeting } from '../services/api';
import type { Meeting } from '../services/api';
import { exportMeetingToPDF } from '../utils/pdfExport';

function PriorityChip({ priority }: { priority: string | null }) {
  if (!priority) return null;
  const p = priority.toLowerCase();
  let color: 'error' | 'warning' | 'success' | 'default' = 'default';
  if (p.includes('high')) color = 'error';
  else if (p.includes('medium')) color = 'warning';
  else if (p.includes('low')) color = 'success';
  return <Chip label={priority} size="small" color={color} />;
}

interface TabPanelProps { children: React.ReactNode; value: number; index: number; }
function TabPanel({ children, value, index }: TabPanelProps) {
  return value === index ? <Box sx={{ pt: 3 }}>{children}</Box> : null;
}

export default function MeetingDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [meeting, setMeeting] = useState<Meeting | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [tab, setTab] = useState(0);
  const [exporting, setExporting] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (!id) return;
    getMeeting(id)
      .then(r => setMeeting(r.data))
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, [id]);

  const handleExport = async () => {
    if (!meeting) return;
    setExporting(true);
    try {
      exportMeetingToPDF(meeting);
    } finally {
      setTimeout(() => setExporting(false), 800);
    }
  };

  const handleDelete = async () => {
    if (!meeting) return;
    setDeleting(true);
    try {
      await deleteMeeting(meeting.id);
      navigate('/history');
    } catch {
      alert('Failed to delete. Please try again.');
      setDeleting(false);
    }
  };

  if (loading) return (
    <Box>
      <Skeleton width={300} height={40} sx={{ mb: 2 }} />
      <Skeleton width="60%" height={24} sx={{ mb: 4 }} />
      <Skeleton variant="rectangular" height={160} sx={{ borderRadius: 3, mb: 3 }} />
      <Skeleton variant="rectangular" height={300} sx={{ borderRadius: 3 }} />
    </Box>
  );

  if (error || !meeting) return (
    <Alert severity="error" sx={{ borderRadius: 2 }}>
      Meeting not found. <Button onClick={() => navigate('/history')} size="small">Back to History</Button>
    </Alert>
  );

  return (
    <Box>
      {/* Breadcrumbs */}
      <Breadcrumbs separator={<NavigateNextIcon fontSize="small" />} sx={{ mb: 2 }}>
        <Link
          component="button"
          variant="body2"
          color="text.secondary"
          onClick={() => navigate('/history')}
          sx={{ textDecoration: 'none', '&:hover': { color: 'primary.main' } }}
        >
          Meeting History
        </Link>
        <Typography variant="body2" color="text.primary" sx={{ fontWeight: 600 }}>
          {meeting.title}
        </Typography>
      </Breadcrumbs>

      {/* Page Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 4, flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1 }}>
            <IconButton size="small" onClick={() => navigate('/history')} sx={{ border: '1px solid', borderColor: 'divider' }}>
              <ArrowBackIcon fontSize="small" />
            </IconButton>
            <Typography variant="h4" sx={{ fontWeight: 800 }}>{meeting.title}</Typography>
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <AccessTimeIcon sx={{ fontSize: 15, color: 'text.disabled' }} />
            <Typography variant="caption" color="text.secondary">
              Processed on {new Date(meeting.created_at).toLocaleString('en-GB', {
                day: '2-digit', month: 'long', year: 'numeric',
                hour: '2-digit', minute: '2-digit'
              })}
            </Typography>
          </Box>
        </Box>
        <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap' }}>
          <Button
            variant="outlined"
            color="error"
            startIcon={<DeleteOutlineIcon />}
            onClick={() => setDeleteOpen(true)}
            sx={{ whiteSpace: 'nowrap', borderRadius: 2 }}
          >
            Delete
          </Button>
          <Button
            variant="contained"
            startIcon={exporting ? <CircularProgress size={16} color="inherit" /> : <PictureAsPdfIcon />}
            onClick={handleExport}
            disabled={exporting}
            sx={{ whiteSpace: 'nowrap' }}
          >
            {exporting ? 'Generating PDF…' : 'Export PDF'}
          </Button>
        </Box>
      </Box>

      {/* Summary Card */}
      <Card sx={{ mb: 3, borderLeft: '4px solid', borderLeftColor: 'primary.main' }}>
        <CardContent sx={{ p: 3 }}>
          <Typography variant="subtitle2" color="primary" sx={{ fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', mb: 1.5 }}>
            Executive Summary
          </Typography>
          <Typography variant="body1" color="text.primary" sx={{ lineHeight: 1.8 }}>
            {meeting.summary || 'No summary available.'}
          </Typography>
        </CardContent>
      </Card>

      {/* Stats Row */}
      <Grid container spacing={2} sx={{ mb: 3 }}>
        {[
          { label: 'Action Items', value: meeting.action_items.length, icon: <AssignmentIcon />, color: '#2E7D32', bg: 'rgba(46,125,50,0.08)' },
          { label: 'Decisions', value: meeting.decisions.length, icon: <GavelIcon />, color: '#0288D1', bg: 'rgba(2,136,209,0.08)' },
          { label: 'Risks', value: meeting.risks.length, icon: <ReportProblemIcon />, color: '#ED6C02', bg: 'rgba(237,108,2,0.08)' },
        ].map(s => (
          <Grid item xs={12} sm={4} key={s.label}>
            <Card sx={{ background: s.bg, border: 'none', boxShadow: 'none' }}>
              <CardContent sx={{ p: 2.5, display: 'flex', alignItems: 'center', gap: 2, '&:last-child': { pb: 2.5 } }}>
                <Box sx={{ color: s.color }}>{s.icon}</Box>
                <Box>
                  <Typography variant="h5" sx={{ fontWeight: 800, color: s.color }}>{s.value}</Typography>
                  <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>{s.label}</Typography>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Tabs */}
      <Card>
        <Box sx={{ borderBottom: 1, borderColor: 'divider', px: 3 }}>
          <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{
            '& .MuiTab-root': { fontWeight: 600, textTransform: 'none', minHeight: 48 },
          }}>
            <Tab label={`Action Items (${meeting.action_items.length})`} />
            <Tab label={`Decisions (${meeting.decisions.length})`} />
            <Tab label={`Risks (${meeting.risks.length})`} />
          </Tabs>
        </Box>

        <Box sx={{ p: 3 }}>
          {/* ACTION ITEMS */}
          <TabPanel value={tab} index={0}>
            {meeting.action_items.length === 0 ? (
              <Typography color="text.secondary">No action items were identified.</Typography>
            ) : (
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>Task</TableCell>
                      <TableCell>Owner</TableCell>
                      <TableCell>Due Date</TableCell>
                      <TableCell>Priority</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {meeting.action_items.map(item => (
                      <TableRow key={item.id} hover>
                        <TableCell sx={{ fontWeight: 500, maxWidth: 360 }}>{item.task}</TableCell>
                        <TableCell>
                          {item.owner ? (
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                              <Box sx={{ width: 28, height: 28, borderRadius: '50%', bgcolor: 'primary.main', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                <Typography variant="caption" sx={{ color: 'white', fontWeight: 700 }}>
                                  {item.owner.charAt(0).toUpperCase()}
                                </Typography>
                              </Box>
                              <Typography variant="body2">{item.owner}</Typography>
                            </Box>
                          ) : '—'}
                        </TableCell>
                        <TableCell sx={{ color: 'text.secondary', fontSize: '0.85rem' }}>
                          {item.due_date ? new Date(item.due_date).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : '—'}
                        </TableCell>
                        <TableCell><PriorityChip priority={item.priority} /></TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            )}
          </TabPanel>

          {/* DECISIONS */}
          <TabPanel value={tab} index={1}>
            {meeting.decisions.length === 0 ? (
              <Typography color="text.secondary">No decisions were recorded.</Typography>
            ) : (
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                {meeting.decisions.map((d, i) => (
                  <Box key={d.id} sx={{ display: 'flex', gap: 2, alignItems: 'flex-start', p: 2, borderRadius: 2, background: 'rgba(2,136,209,0.04)', border: '1px solid rgba(2,136,209,0.12)' }}>
                    <Box sx={{ width: 24, height: 24, borderRadius: '50%', bgcolor: '#0288D1', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, mt: 0.1 }}>
                      <Typography variant="caption" sx={{ color: 'white', fontWeight: 700 }}>{i + 1}</Typography>
                    </Box>
                    <Typography variant="body2" color="text.primary" sx={{ lineHeight: 1.6 }}>{d.decision}</Typography>
                  </Box>
                ))}
              </Box>
            )}
          </TabPanel>

          {/* RISKS */}
          <TabPanel value={tab} index={2}>
            {meeting.risks.length === 0 ? (
              <Typography color="text.secondary">No risks were identified.</Typography>
            ) : (
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                {meeting.risks.map((r, i) => (
                  <Box key={r.id} sx={{ display: 'flex', gap: 2, alignItems: 'flex-start', p: 2, borderRadius: 2, background: 'rgba(237,108,2,0.04)', border: '1px solid rgba(237,108,2,0.12)' }}>
                    <Box sx={{ width: 24, height: 24, borderRadius: '50%', bgcolor: '#ED6C02', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, mt: 0.1 }}>
                      <Typography variant="caption" sx={{ color: 'white', fontWeight: 700 }}>{i + 1}</Typography>
                    </Box>
                    <Typography variant="body2" color="text.primary" sx={{ lineHeight: 1.6 }}>{r.description}</Typography>
                  </Box>
                ))}
              </Box>
            )}
          </TabPanel>
        </Box>
      </Card>

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={deleteOpen}
        onClose={() => !deleting && setDeleteOpen(false)}
        maxWidth="xs"
        fullWidth
        PaperProps={{ sx: { borderRadius: 3 } }}
      >
        <DialogTitle sx={{ fontWeight: 700, pb: 1 }}>Delete Meeting?</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Are you sure you want to permanently delete <strong>"{meeting.title}"</strong>?
            This will remove all associated action items, decisions, and risks. This action cannot be undone.
          </DialogContentText>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 3, gap: 1 }}>
          <Button
            variant="outlined"
            onClick={() => setDeleteOpen(false)}
            disabled={deleting}
            sx={{ borderRadius: 2 }}
          >
            Cancel
          </Button>
          <Button
            variant="contained"
            color="error"
            onClick={handleDelete}
            disabled={deleting}
            startIcon={deleting ? <CircularProgress size={16} color="inherit" /> : <DeleteOutlineIcon />}
            sx={{ borderRadius: 2 }}
          >
            {deleting ? 'Deleting…' : 'Delete'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
