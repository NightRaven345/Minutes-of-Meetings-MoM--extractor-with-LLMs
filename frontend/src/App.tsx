import { BrowserRouter, Routes, Route, Link, useLocation, Navigate } from 'react-router-dom';
import {
  Box, Drawer, List, ListItem, ListItemButton, ListItemIcon, ListItemText,
  Typography, Divider, Avatar, Tooltip, IconButton
} from '@mui/material';
import DashboardIcon from '@mui/icons-material/Dashboard';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import HistoryIcon from '@mui/icons-material/History';
import LogoutIcon from '@mui/icons-material/Logout';
import SmartToyIcon from '@mui/icons-material/SmartToy';

import { AuthProvider, useAuth } from './context/AuthContext';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import UploadMeeting from './pages/UploadMeeting';
import MeetingHistory from './pages/MeetingHistory';
import MeetingDetails from './pages/MeetingDetails';

const drawerWidth = 260;

const menuItems = [
  { text: 'Dashboard', icon: <DashboardIcon fontSize="small" />, path: '/' },
  { text: 'Upload Meeting', icon: <CloudUploadIcon fontSize="small" />, path: '/upload' },
  { text: 'Meeting History', icon: <HistoryIcon fontSize="small" />, path: '/history' },
];

function Sidebar() {
  const location = useLocation();
  const { user, logout } = useAuth();

  return (
    <Drawer
      variant="permanent"
      sx={{
        width: drawerWidth, flexShrink: 0,
        [`& .MuiDrawer-paper`]: {
          width: drawerWidth,
          boxSizing: 'border-box',
          backgroundColor: '#1E1E1E',
          color: '#FFFFFF',
          borderRight: 'none',
          boxShadow: '4px 0 24px rgba(0,0,0,0.15)',
        },
      }}
    >
      {/* Logo */}
      <Box sx={{ px: 3, py: 3, display: 'flex', alignItems: 'center', gap: 1.5 }}>
        <Box sx={{
          width: 36, height: 36, borderRadius: 2,
          background: 'linear-gradient(135deg, #FF6D00, #FF9E40)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          boxShadow: '0 4px 12px rgba(255,109,0,0.4)',
          flexShrink: 0,
        }}>
          <SmartToyIcon sx={{ color: 'white', fontSize: 20 }} />
        </Box>
        <Box>
          <Typography variant="subtitle2" sx={{ color: '#FFFFFF', fontWeight: 700, lineHeight: 1.2 }}>
            MoM Extractor
          </Typography>
          <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.68rem' }}>
            AI Meeting Intelligence
          </Typography>
        </Box>
      </Box>

      <Divider sx={{ borderColor: 'rgba(255,255,255,0.08)', mx: 2 }} />

      {/* Nav Label */}
      <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.3)', px: 3, pt: 2.5, pb: 1, letterSpacing: '0.1em', textTransform: 'uppercase', fontSize: '0.68rem', fontWeight: 600 }}>
        Navigation
      </Typography>

      <List sx={{ px: 1.5, flex: 1 }}>
        {menuItems.map(item => {
          const isSelected = item.path === '/'
            ? location.pathname === '/'
            : location.pathname.startsWith(item.path);
          return (
            <ListItem key={item.text} disablePadding sx={{ mb: 0.5 }}>
              <ListItemButton
                component={Link}
                to={item.path}
                selected={isSelected}
                sx={{
                  borderRadius: 2, py: 1.1,
                  '&.Mui-selected': {
                    backgroundColor: 'rgba(255,109,0,0.15)',
                    '&:hover': { backgroundColor: 'rgba(255,109,0,0.22)' },
                  },
                  '&:hover': { backgroundColor: 'rgba(255,255,255,0.06)' },
                }}
              >
                <ListItemIcon sx={{ color: isSelected ? '#FF6D00' : 'rgba(255,255,255,0.4)', minWidth: 36 }}>
                  {item.icon}
                </ListItemIcon>
                <ListItemText
                  primary={item.text}
                  slotProps={{ primary: {
                    fontSize: '0.875rem',
                    fontWeight: isSelected ? 600 : 400,
                    color: isSelected ? '#FFFFFF' : 'rgba(255,255,255,0.6)',
                  }}}
                />
                {isSelected && (
                  <Box sx={{ width: 3, height: 20, bgcolor: '#FF6D00', borderRadius: 2 }} />
                )}
              </ListItemButton>
            </ListItem>
          );
        })}
      </List>

      {/* User Profile at bottom */}
      <Divider sx={{ borderColor: 'rgba(255,255,255,0.08)', mx: 2, mb: 1 }} />
      <Box sx={{ px: 2, py: 2, display: 'flex', alignItems: 'center', gap: 1.5 }}>
        <Avatar sx={{ bgcolor: '#FF6D00', width: 36, height: 36, fontSize: '0.85rem', fontWeight: 700, flexShrink: 0 }}>
          {user?.initials}
        </Avatar>
        <Box sx={{ flex: 1, overflow: 'hidden' }}>
          <Typography variant="caption" sx={{ color: '#FFFFFF', fontWeight: 600, display: 'block', fontSize: '0.8rem' }} noWrap>
            {user?.name}
          </Typography>
          <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.72rem' }} noWrap>
            {user?.role}
          </Typography>
        </Box>
        <Tooltip title="Sign out">
          <IconButton size="small" onClick={logout} sx={{ color: 'rgba(255,255,255,0.4)', '&:hover': { color: '#FF6D00' } }}>
            <LogoutIcon fontSize="small" />
          </IconButton>
        </Tooltip>
      </Box>
    </Drawer>
  );
}

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuth();
  return isAuthenticated ? <>{children}</> : <Navigate to="/login" replace />;
}

function AppLayout() {
  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: 'background.default' }}>
      <Sidebar />
      <Box component="main" sx={{ flex: 1, p: 4, minWidth: 0 }}>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/upload" element={<UploadMeeting />} />
          <Route path="/history" element={<MeetingHistory />} />
          <Route path="/meeting/:id" element={<MeetingDetails />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Box>
    </Box>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/*" element={
            <ProtectedRoute>
              <AppLayout />
            </ProtectedRoute>
          } />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
