import { useEffect, useState } from 'react';
import {
  Box, Typography, Card, Table, TableBody,
  TableCell, TableContainer, TableHead, TableRow, Button, Chip,
  TextField, InputAdornment, Skeleton, IconButton, Tooltip,
  Dialog, DialogTitle, DialogContent, DialogContentText, DialogActions
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import AddIcon from '@mui/icons-material/Add';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import AssignmentIcon from '@mui/icons-material/Assignment';
import { useNavigate } from 'react-router-dom';
import { getMeetings, deleteMeeting } from '../services/api';
import type { Meeting } from '../services/api';

export default function MeetingHistory() {
  const [meetings, setMeetings] = useState<Meeting[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<Meeting | null>(null);
  const [deleting, setDeleting] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    getMeetings().then(r => setMeetings(r.data)).finally(() => setLoading(false));
  }, []);

  const filtered = meetings.filter(m =>
    m.title.toLowerCase().includes(search.toLowerCase())
  );

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteMeeting(deleteTarget.id);
      setMeetings(prev => prev.filter(m => m.id !== deleteTarget.id));
      setDeleteTarget(null);
    } catch {
      alert('Failed to delete meeting. Please try again.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 4, flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 800 }}>Meeting History</Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
            {meetings.length} meeting{meetings.length !== 1 ? 's' : ''} processed
          </Typography>
        </Box>
        <Button variant="contained" startIcon={<AddIcon />} onClick={() => navigate('/upload')}>
          Upload New
        </Button>
      </Box>

      <Card>
        {/* Search bar */}
        <Box sx={{ px: 3, py: 2, borderBottom: '1px solid', borderColor: 'divider' }}>
          <TextField
            placeholder="Search meetings..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            size="small"
            sx={{ width: 320 }}
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon sx={{ color: 'text.disabled', fontSize: 20 }} />
                  </InputAdornment>
                )
              }
            }}
          />
        </Box>

        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Meeting Title</TableCell>
                <TableCell>Date Processed</TableCell>
                <TableCell align="center">Action Items</TableCell>
                <TableCell align="center">Decisions</TableCell>
                <TableCell align="center">Risks</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {loading ? (
                [1, 2, 3, 4].map(i => (
                  <TableRow key={i}>
                    {[1, 2, 3, 4, 5, 6].map(j => (
                      <TableCell key={j}><Skeleton height={20} /></TableCell>
                    ))}
                  </TableRow>
                ))
              ) : filtered.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} align="center" sx={{ py: 8 }}>
                    <AssignmentIcon sx={{ fontSize: 48, color: 'text.disabled', mb: 1 }} />
                    <Typography color="text.secondary" sx={{ fontWeight: 500 }}>
                      {search ? 'No meetings match your search.' : 'No meetings processed yet.'}
                    </Typography>
                    {!search && (
                      <Button variant="contained" sx={{ mt: 2 }} onClick={() => navigate('/upload')}>
                        Upload First Meeting
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              ) : (
                filtered.map(m => (
                  <TableRow
                    key={m.id}
                    hover
                    sx={{ cursor: 'pointer' }}
                    onClick={() => navigate(`/meeting/${m.id}`)}
                  >
                    <TableCell>
                      <Typography variant="body2" sx={{ fontWeight: 600 }} color="text.primary">
                        {m.title}
                      </Typography>
                      <Typography variant="caption" color="text.secondary"
                        sx={{ display: 'block', maxWidth: 300, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {m.summary}
                      </Typography>
                    </TableCell>
                    <TableCell sx={{ color: 'text.secondary', fontSize: '0.85rem', whiteSpace: 'nowrap' }}>
                      {new Date(m.created_at).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
                    </TableCell>
                    <TableCell align="center">
                      <Chip label={m.action_items.length} size="small"
                        sx={{ bgcolor: 'rgba(46,125,50,0.1)', color: '#2E7D32', fontWeight: 700, minWidth: 32 }} />
                    </TableCell>
                    <TableCell align="center">
                      <Chip label={m.decisions.length} size="small"
                        sx={{ bgcolor: 'rgba(2,136,209,0.1)', color: '#0288D1', fontWeight: 700, minWidth: 32 }} />
                    </TableCell>
                    <TableCell align="center">
                      <Chip label={m.risks.length} size="small"
                        sx={{ bgcolor: 'rgba(237,108,2,0.1)', color: '#ED6C02', fontWeight: 700, minWidth: 32 }} />
                    </TableCell>
                    <TableCell align="right">
                      <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 0.5 }}>
                        <Tooltip title="View Details">
                          <IconButton
                            size="small"
                            onClick={e => { e.stopPropagation(); navigate(`/meeting/${m.id}`); }}
                          >
                            <ArrowForwardIcon sx={{ fontSize: 18 }} />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Delete Meeting">
                          <IconButton
                            size="small"
                            color="error"
                            onClick={e => { e.stopPropagation(); setDeleteTarget(m); }}
                            sx={{ '&:hover': { bgcolor: 'error.light', color: 'error.dark' } }}
                          >
                            <DeleteOutlineIcon sx={{ fontSize: 18 }} />
                          </IconButton>
                        </Tooltip>
                      </Box>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Card>

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={!!deleteTarget}
        onClose={() => !deleting && setDeleteTarget(null)}
        maxWidth="xs"
        fullWidth
        PaperProps={{ sx: { borderRadius: 3 } }}
      >
        <DialogTitle sx={{ fontWeight: 700, pb: 1 }}>
          Delete Meeting?
        </DialogTitle>
        <DialogContent>
          <DialogContentText>
            Are you sure you want to permanently delete{' '}
            <strong>"{deleteTarget?.title}"</strong>? This will remove all associated
            action items, decisions, and risks. This action cannot be undone.
          </DialogContentText>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 3, gap: 1 }}>
          <Button
            variant="outlined"
            onClick={() => setDeleteTarget(null)}
            disabled={deleting}
            sx={{ borderRadius: 2 }}
          >
            Cancel
          </Button>
          <Button
            variant="contained"
            color="error"
            onClick={handleDeleteConfirm}
            disabled={deleting}
            startIcon={<DeleteOutlineIcon />}
            sx={{ borderRadius: 2 }}
          >
            {deleting ? 'Deleting…' : 'Delete'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
