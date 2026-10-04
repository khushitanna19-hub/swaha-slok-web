import { ThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import type { ReactNode } from 'react';

// A11y baseline (§10): larger default font + generous control sizing.
const theme = createTheme({
  typography: {
    fontSize: 17, // ≥16px base for readability
    button: { textTransform: 'none', fontWeight: 600 },
  },
  shape: { borderRadius: 10 },
  components: {
    MuiButton: {
      styleOverrides: { root: { minHeight: 48 } }, // ≥48px touch targets
    },
    MuiTextField: {
      styleOverrides: { root: { '& .MuiInputBase-root': { minHeight: 48 } } },
    },
  },
});

export function MuiProviders({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      {children}
    </ThemeProvider>
  );
}
