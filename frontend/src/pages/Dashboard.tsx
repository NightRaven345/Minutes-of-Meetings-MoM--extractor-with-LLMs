import { useEffect, useState } from 'react';
import {
  Grid, Card, CardContent, Typography, Box, Divider, Skeleton,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Button, Chip
} from '@mui/material';
import AssessmentIcon from '@mui/icons-material/Assessment';
import AssignmentTurnedInIcon from '@mui/icons-material/AssignmentTurnedIn';
import ReportProblemIcon from '@mui/icons-material/ReportProblem';
import GavelIcon from '@mui/icons-material/Gavel';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import { useNavigate } from 'react-router-dom';
import { getMeetings } from '../services/api';
import type { Meeting } from '../services/api';

function StatCard({
  title, value, icon, color, bg, loading
}: {
  title: string; value: number | string; icon: React.ReactNode;
  color: string; bg: string; loading: boolean;
}) {
  return (
    <Card sx={{ height: '100%' }}>
      <CardContent sx={{ p: 3, display: 'flex', alignItems: 'flex-start', gap: 2 }}>
        <Box sx={{
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          width: 52, height: 52, borderRadius: 2.5, flexShrink: 0,
          background: bg,
        }}>
          {icon}
        </Box>
        <Box sx={{ flex: 1 }}>
          <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            {title}
          </Typography>
          {loading ? (
            <Skeleton width={60} height={40} />
          ) : (
            <Typography variant="h4" sx={{ fontWeight: 800, color, lineHeight: 1.1, mt: 0.5 }}>
              {value}
            </Typography>
          )}
        </Box>
      </CardContent>
    </Card>
  );
}

export default function Dashboard() {
  const [meetings, setMeetings] = useState<Meeting[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    getMeetings().then(r => {
      setMeetings(r.data);
    }).finally(() => setLoading(false));
  }, []);

  const totalActions = meetings.reduce((s, m) => s + m.action_items.length, 0);
  const totalRisks = meetings.reduce((s, m) => s + m.risks.length, 0);
  const totalDecisions = meetings.reduce((s, m) => s + m.decisions.length, 0);
  const recent = meetings.slice(0, 5);

  return (
    <Box>
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" sx={{ fontWeight: 800 }}>Dashboard</Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
          Overview of meeting intelligence and action items
        </Typography>
      </Box>

      {/* Stat Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        {[
          {
            title: 'Meetings Processed', value: meetings.length,
            icon: <AssessmentIcon sx={{ color: '#0288D1', fontSize: 26 }} />,
            color: '#0288D1', bg: 'rgba(2,136,209,0.1)'
          },
          {
            title: 'Total Action Items', value: totalActions,
            icon: <AssignmentTurnedInIcon sx={{ color: '#2E7D32', fontSize: 26 }} />,
            color: '#2E7D32', bg: 'rgba(46,125,50,0.1)'
          },
          {
            title: 'Identified Risks', value: totalRisks,
            icon: <ReportProblemIcon sx={{ color: '#ED6C02', fontSize: 26 }} />,
            color: '#ED6C02', bg: 'rgba(237,108,2,0.1)'
          },
          {
            title: 'Decisions Captured', value: totalDecisions,
            icon: <GavelIcon sx={{ color: '#FF6D00', fontSize: 26 }} />,
            color: '#FF6D00', bg: 'rgba(255,109,0,0.1)'
          },
        ].map(s => (
          <Grid item xs={12} sm={6} md={3} key={s.title}>
            <StatCard loading={loading} {...s} />
          </Grid>
        ))}
      </Grid>

      {/* Recent Meetings */}
      <Card>
        <CardContent sx={{ p: 0 }}>
          <Box sx={{ px: 3, py: 2.5, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Box>
              <Typography variant="h6" sx={{ fontWeight: 700 }}>Recent Meetings</Typography>
              <Typography variant="caption" color="text.secondary">Latest processed transcripts</Typography>
            </Box>
            <Button size="small" endIcon={<ArrowForwardIcon />} onClick={() => navigate('/history')}>
              View All
            </Button>
          </Box>
          <Divider />
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Meeting Title</TableCell>
                  <TableCell>Date</TableCell>
                  <TableCell align="center">Actions</TableCell>
                  <TableCell align="center">Risks</TableCell>
                  <TableCell align="center">Decisions</TableCell>
                  <TableCell align="right" />
                </TableRow>
              </TableHead>
              <TableBody>
                {loading ? (
                  [1, 2, 3].map(i => (
                    <TableRow key={i}>
                      {[1, 2, 3, 4, 5, 6].map(j => <TableCell key={j}><Skeleton /></TableCell>)}
                    </TableRow>
                  ))
                ) : recent.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} align="center" sx={{ py: 6 }}>
                      <Typography color="text.secondary">No meetings yet. Upload your first transcript!</Typography>
                      <Button variant="contained" sx={{ mt: 2 }} onClick={() => navigate('/upload')}>
                        Upload Meeting
                      </Button>
                    </TableCell>
                  </TableRow>
                ) : (
                  recent.map(m => (
                    <TableRow key={m.id} hover sx={{ cursor: 'pointer' }} onClick={() => navigate(`/meeting/${m.id}`)}>
                      <TableCell sx={{ fontWeight: 600, color: 'text.primary' }}>{m.title}</TableCell>
                      <TableCell sx={{ color: 'text.secondary', fontSize: '0.85rem' }}>
                        {new Date(m.created_at).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
                      </TableCell>
                      <TableCell align="center">
                        <Chip label={m.action_items.length} size="small" sx={{ bgcolor: 'rgba(46,125,50,0.12)', color: '#2E7D32', fontWeight: 700 }} />
                      </TableCell>
                      <TableCell align="center">
                        <Chip label={m.risks.length} size="small" sx={{ bgcolor: 'rgba(237,108,2,0.12)', color: '#ED6C02', fontWeight: 700 }} />
                      </TableCell>
                      <TableCell align="center">
                        <Chip label={m.decisions.length} size="small" sx={{ bgcolor: 'rgba(2,136,209,0.12)', color: '#0288D1', fontWeight: 700 }} />
                      </TableCell>
                      <TableCell align="right">
                        <ArrowForwardIcon sx={{ fontSize: 16, color: 'text.disabled' }} />
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>
    </Box>
  );
}
