import { createTheme } from "@mui/material/styles";
import { tokens } from "./tokens";
import { getComponentOverrides } from "./components";
const darkTheme = createTheme({
  components: getComponentOverrides("dark"),
  palette: {
    mode: "dark",
    primary: {
      main: "#9B87F5",
      dark: tokens.colors.primary,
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
      default: tokens.colors.dark.background,
      paper: tokens.colors.dark.surface,
    },
    text: {
      primary: tokens.colors.dark.text,
      secondary: tokens.colors.dark.textSecondary,
    },
    divider: tokens.colors.dark.border,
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

export default darkTheme;