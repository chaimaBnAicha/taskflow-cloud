import type { Components, Theme } from "@mui/material/styles";

export const getComponentOverrides = (
  mode: "light" | "dark"
): Components<Theme> => ({
  MuiButton: {
    styleOverrides: {
      root: {
        borderRadius: 8,
        padding: "8px 16px",
        fontWeight: 600,
        textTransform: "none",
        boxShadow: "none",
        transition: "all 0.2s ease",
      },
      contained: {
        "&:hover": {
          boxShadow: "none",
          transform: "translateY(-1px)",
        },
      },
    },
  },

  MuiCard: {
    styleOverrides: {
      root: {
        borderRadius: 12,
        boxShadow: "none",
        border: `1px solid ${mode === "light" ? "#E7E8EE" : "#343844"}`,
        backgroundImage: "none",
      },
    },
  },

  MuiPaper: {
    styleOverrides: {
      root: {
        backgroundImage: "none",
      },
      rounded: {
        borderRadius: 12,
      },
    },
  },

  MuiOutlinedInput: {
    styleOverrides: {
      root: {
        borderRadius: 8,
        "& .MuiOutlinedInput-notchedOutline": {
          borderColor: mode === "light" ? "#E7E8EE" : "#343844",
        },
        "&:hover .MuiOutlinedInput-notchedOutline": {
          borderColor: mode === "light" ? "#C5C6D0" : "#555B6B",
        },
        "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
          borderWidth: 1.5,
        },
      },
    },
  },

  MuiChip: {
    styleOverrides: {
      root: {
        borderRadius: 6,
        fontWeight: 500,
      },
    },
  },

  MuiDivider: {
    styleOverrides: {
      root: {
        borderColor: mode === "light" ? "#E7E8EE" : "#343844",
      },
    },
  },

  MuiTooltip: {
    styleOverrides: {
      tooltip: {
        borderRadius: 6,
        fontSize: "12px",
        padding: "6px 10px",
      },
    },
  },
});