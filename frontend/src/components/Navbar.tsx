import React from 'react';
import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  Box,
  useTheme,
} from '@mui/material';
import { Link, useLocation } from 'react-router-dom';
import ShowChartIcon from '@mui/icons-material/ShowChart';

const Navbar: React.FC = () => {
  const theme = useTheme();
  const location = useLocation();

  const navItems = [
    { label: 'Dashboard', path: '/dashboard' },
    { label: 'Trades', path: '/trades' },
    { label: 'Stocks', path: '/stocks' },
    { label: 'Time Analysis', path: '/time-analysis' },
  ];

  return (
    <AppBar
      position="fixed"
      sx={{
        backgroundColor: theme.palette.background.paper,
        borderBottom: `1px solid ${theme.palette.divider}`,
      }}
    >
      <Toolbar>
        <ShowChartIcon sx={{ color: theme.palette.primary.main, mr: 2, fontSize: 32 }} />
        <Typography
          variant="h6"
          component={Link}
          to="/"
          sx={{
            textDecoration: 'none',
            color: theme.palette.primary.main,
            fontWeight: 700,
            mr: 4,
          }}
        >
          Quant Analyzer
        </Typography>
        <Box sx={{ display: 'flex', gap: 1 }}>
          {navItems.map((item) => (
            <Button
              key={item.path}
              component={Link}
              to={item.path}
              sx={{
                color: location.pathname === item.path
                  ? theme.palette.primary.main
                  : theme.palette.text.secondary,
                backgroundColor: location.pathname === item.path
                  ? 'rgba(144, 202, 249, 0.1)'
                  : 'transparent',
                '&:hover': {
                  backgroundColor: 'rgba(144, 202, 249, 0.05)',
                },
                fontWeight: location.pathname === item.path ? 600 : 400,
              }}
            >
              {item.label}
            </Button>
          ))}
        </Box>
      </Toolbar>
    </AppBar>
  );
};

export default Navbar;
