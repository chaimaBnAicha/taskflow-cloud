
import { useState } from "react";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  TextField,
  Typography,
} from "@mui/material";
import { Link, useNavigate } from "react-router-dom";
import api from "../../services/api";

export default function Register() {
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");

    if (password.length < 8) {
      setError("Le mot de passe doit contenir au moins 8 caractères.");
      return;
    }

    setLoading(true);

    try {
      await api.post("/auth/register", {
        name,
        email,
        password,
      });

      navigate("/login", {
        state: { message: "Compte créé avec succès. Connectez-vous." },
      });
    } catch {
      setError("Inscription impossible. Vérifiez vos informations ou réessayez.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        bgcolor: "#F8F9FC",
        p: 2,
      }}
    >
      <Card sx={{ width: "100%", maxWidth: 440, borderRadius: 3 }}>
        <CardContent sx={{ p: 4 }}>
          <Typography
            component="h1"
            variant="h4"
            sx={{ fontWeight: 700, color: "#635BFF", mb: 1 }}
          >
            TaskFlow
          </Typography>

          <Typography
            component="h2"
            variant="h5"
            sx={{ fontWeight: 700, mb: 1 }}
          >
            Create your account
          </Typography>

          <Typography color="text.secondary" sx={{ mb: 3 }}>
            Start organizing your work with TaskFlow.
          </Typography>

          {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

          <Box component="form" onSubmit={handleSubmit}>
            <TextField
              fullWidth
              label="Full name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              margin="normal"
              required
            />

            <TextField
              fullWidth
              label="Email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              margin="normal"
              required
            />

            <TextField
              fullWidth
              label="Password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              margin="normal"
              required
              slotProps={{
  htmlInput: {
    minLength: 8,
  },
}}
              helperText="At least 8 characters"
            />

            <Button
              fullWidth
              type="submit"
              variant="contained"
              disabled={loading}
              sx={{ mt: 3, py: 1.3, bgcolor: "#635BFF" }}
            >
              {loading ? "Creating account..." : "Create account"}
            </Button>
          </Box>

          <Typography component="p" sx={{ textAlign: "center", mt: 3 }}>
            Already have an account?{" "}
            <Link to="/login">Sign in</Link>
          </Typography>
        </CardContent>
      </Card>
    </Box>
  );
}
