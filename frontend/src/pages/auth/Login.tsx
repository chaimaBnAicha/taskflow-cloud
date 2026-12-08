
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
import { useAuth } from "../../context/AuthContext";

export default function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      await login(email, password);
      navigate("/dashboard");
    } catch {
      setError("Email ou mot de passe incorrect.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box sx={{
      minHeight: "100vh",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      bgcolor: "#F8F9FC",
      p: 2,
    }}>
      <Card sx={{ width: "100%", maxWidth: 420, borderRadius: 3 }}>
        <CardContent sx={{ p: 4 }}>
          <Typography component="h1" variant="h4"
            sx={{ fontWeight: 700, color: "#635BFF", mb: 1 }}>
            TaskFlow
          </Typography>

          <Typography component="h2" variant="h5"
            sx={{ fontWeight: 700, mb: 1 }}>
            Welcome back
          </Typography>

          <Typography color="text.secondary" sx={{ mb: 3 }}>
            Sign in to manage your tasks.
          </Typography>

          {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

          <Box component="form" onSubmit={handleSubmit}>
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
            />

            <Button
              fullWidth
              type="submit"
              variant="contained"
              disabled={loading}
              sx={{ mt: 3, py: 1.3, bgcolor: "#635BFF" }}
            >
              {loading ? "Signing in..." : "Sign in"}
            </Button>
          </Box>

          <Typography component="p" sx={{ textAlign: "center", mt: 3 }}>
            Don't have an account?{" "}
            <Link to="/register">Create an account</Link>
          </Typography>
        </CardContent>
      </Card>
    </Box>
  );
}
