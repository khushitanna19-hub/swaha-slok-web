import { useEffect, useState } from 'react';
import {
  AppBar,
  Box,
  Button,
  Container,
  Drawer,
  List,
  ListItemButton,
  ListItemText,
  Toolbar,
  Typography,
} from '@mui/material';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/auth-context';

const nav = [
  { to: '/dashboard', label: 'Dashboard' },
  { to: '/users', label: 'Users' },
  { to: '/kundlis', label: 'Kundli' },
  { to: '/shloks', label: 'Shloks' },
  { to: '/media', label: 'Media' },
  { to: '/payments', label: 'Payments' },
  { to: '/reviews', label: 'Reviews' },
  { to: '/messages', label: 'Messages' },
  { to: '/analytics', label: 'Analytics' },
];

export function Shell() {
  const { email, role, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [title, setTitle] = useState('Dashboard');

  useEffect(() => {
    const found = nav.find((n) => location.pathname.startsWith(n.to));
    if (found) setTitle(found.label);
  }, [location.pathname]);

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh' }}>
      <AppBar position="fixed" sx={{ zIndex: (t) => t.zIndex.drawer + 1 }}>
        <Toolbar>
          <Typography variant="h6" sx={{ flexGrow: 1 }}>
            Swaha Slok — {title}
          </Typography>
          <Typography variant="body2" sx={{ mr: 2 }}>
            {email} ({role})
          </Typography>
          <Button
            color="inherit"
            onClick={() => {
              logout();
              navigate('/login');
            }}
          >
            Logout
          </Button>
        </Toolbar>
      </AppBar>
      <Drawer
        variant="permanent"
        sx={{
          width: 220,
          flexShrink: 0,
          '& .MuiDrawer-paper': { width: 220, boxSizing: 'border-box', mt: 8 },
        }}
      >
        <List>
          {nav.map((n) => (
            <ListItemButton
              key={n.to}
              component={NavLink}
              to={n.to}
              sx={{ '&.active': { bgcolor: 'primary.light' } }}
            >
              <ListItemText primary={n.label} />
            </ListItemButton>
          ))}
        </List>
      </Drawer>
      <Box component="main" sx={{ flexGrow: 1, p: 3, mt: 8 }}>
        <Container maxWidth="lg">
          <Outlet />
        </Container>
      </Box>
    </Box>
  );
}
