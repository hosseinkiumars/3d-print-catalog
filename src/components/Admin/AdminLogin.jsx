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

import { login, messageFor, setCsrfToken } from "../../lib/adminApi";

/** Login card for /admin. On success stores the CSRF token and reports up. */
function AdminLogin({ onAuthenticated }) {
  const [password, setPassword] = useState("");
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    if (!password || busy) return;
    setBusy(true);
    setError(null);
    const res = await login(password);
    setBusy(false);
    if (res.ok) {
      setCsrfToken(res.csrf_token);
      onAuthenticated();
    } else {
      setError(messageFor(res.error));
    }
  }

  return (
    <Box
      sx={{
        minHeight: "80vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        px: 2,
      }}
    >
      <Card sx={{ width: "100%", maxWidth: 420 }}>
        <CardContent>
          <Typography variant="h6" component="h1" sx={{ mb: 1 }}>
            ورود به پنل مدیریت
          </Typography>

          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
            دسترسی فقط برای مدیر سایت.
          </Typography>

          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}

          <Box component="form" onSubmit={handleSubmit}>
            <TextField
              type="password"
              label="رمز عبور"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              fullWidth
              autoFocus
              autoComplete="current-password"
              sx={{ mb: 2 }}
            />

            <Button
              type="submit"
              variant="contained"
              fullWidth
              disabled={busy || password.length === 0}
            >
              {busy ? "در حال بررسی…" : "ورود"}
            </Button>
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
}

export default AdminLogin;
