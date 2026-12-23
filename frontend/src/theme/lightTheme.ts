import { createTheme } from "@mui/material/styles";
import { tokens } from "./tokens";
import { getComponentOverrides } from "./components";
const lightTheme = createTheme({
  components: getComponentOverrides("light"),
  palette: {
    mode: "light",
    primary: {
      main: tokens.colors.primary,
      dark: tokens.colors.primaryHover,
      contrastText: "#FFFFFF",
    },
    success: {
      main: tokens.colors.success,
    },
    warning: {
      main: tokens.colors.warning,
    },
    error: {
      main: tokens.colors.danger,
    },
    background: {
      default: tokens.colors.light.background,
      paper: tokens.colors.light.surface,
    },
    text: {
      primary: tokens.colors.light.text,
      secondary: tokens.colors.light.textSecondary,
    },
    divider: tokens.colors.light.border,
  },

  typography: {
    fontFamily: tokens.typography.fontFamily,
    h1: { fontWeight: 700 },
    h2: { fontWeight: 650 },
    h3: { fontWeight: 650 },
    h4: { fontWeight: 600 },
    h5: { fontWeight: 600 },
    h6: { fontWeight: 600 },
    button: {
      textTransform: "none",
      fontWeight: 600,
    },
  },

  shape: {
    borderRadius: tokens.radius.medium,
  },
  
});

export default lightTheme;