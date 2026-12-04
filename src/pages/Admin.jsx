import { useCallback, useEffect, useState } from "react";

import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Container,
  IconButton,
  Stack,
  Tooltip,
  Typography,
} from "@mui/material";

import {
  checkSession,
  deleteProduct,
  listProducts,
  logout,
  messageFor,
  setCsrfToken,
} from "../lib/adminApi";

import AdminLogin from "../components/Admin/AdminLogin";
import ProductEditor from "../components/Admin/ProductEditor";

const CATEGORY_LABELS = { art: "هنری", engineering: "مهندسی" };

/** /admin — session gate, product list, editor, logout. */
function Admin() {
  const [authState, setAuthState] = useState("checking"); // checking|anon|authed
  const [products, setProducts] = useState([]);
  const [error, setError] = useState(null);
  const [editorFor, setEditorFor] = useState(undefined); // undefined=closed, null=new, object=edit
  const [deleting, setDeleting] = useState(null);

  const refresh = useCallback(async () => {
    const res = await listProducts();
    if (res.ok) {
      setProducts(res.products ?? []);
      setError(null);
    } else if (res.status === 401) {
      setAuthState("anon");
    } else {
      setError(messageFor(res.error));
    }
  }, []);

  useEffect(() => {
    (async () => {
      const res = await checkSession();
      if (res.ok) {
        setCsrfToken(res.csrf_token);
        setAuthState("authed");
        refresh();
      } else {
        setAuthState("anon");
      }
    })();
  }, [refresh]);

  async function handleDelete(product) {
    const label = `#${product.id} ${product.name}`;
    if (!window.confirm(`حذف ${label}؟`)) return;
    setDeleting(product.id);
    const res = await deleteProduct(product.id);
    setDeleting(null);
    if (res.ok) {
      refresh();
    } else {
      setError(messageFor(res.error));
    }
  }

  async function handleLogout() {
    await logout();
    setCsrfToken(null);
    setAuthState("anon");
  }

  if (authState === "checking") {
    return (
      <Box sx={{ py: 10, textAlign: "center" }}>
        <CircularProgress />
      </Box>
    );
  }

  if (authState === "anon") {
    return (
      <AdminLogin
        onAuthenticated={() => {
          setAuthState("authed");
          refresh();
        }}
      />
    );
  }

  const nextId = products.reduce((max, p) => Math.max(max, p.id), 0) + 1;

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <Stack
        direction="row"
        sx={{
          mb: 3,
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <Typography variant="h5" component="h1">
          مدیریت محصولات
        </Typography>
        <Button onClick={handleLogout}>خروج</Button>
      </Stack>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      <Button
        variant="contained"
        onClick={() => setEditorFor(null)}
        sx={{ mb: 2 }}
      >
        محصول جدید
      </Button>

      <Stack spacing={1.5}>
        {products.map((p) => (
          <Stack
            key={p.id}
            direction="row"
            spacing={2}
            sx={{
              alignItems: "center",
              p: 1.5,
              border: 1,
              borderColor: "divider",
              borderRadius: 1,
            }}
          >
            <img
              src={p.images[0]}
              alt=""
              loading="lazy"
              decoding="async"
              style={{ width: 56, height: 56, objectFit: "cover", borderRadius: 4 }}
            />
            <Box sx={{ flex: 1, minWidth: 0 }}>
              <Typography variant="body1" noWrap>
                {p.name}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                #{p.id} · {CATEGORY_LABELS[p.category] || p.category} ·{" "}
                {p.images.length} تصویر
              </Typography>
            </Box>
            <Button onClick={() => setEditorFor(p)}>ویرایش</Button>
            <Tooltip title="حذف">
              <IconButton
                color="error"
                disabled={deleting === p.id}
                onClick={() => handleDelete(p)}
              >
                ✕
              </IconButton>
            </Tooltip>
          </Stack>
        ))}
        {products.length === 0 && !error && (
          <Typography color="text.secondary">محصولی وجود ندارد.</Typography>
        )}
      </Stack>

      {editorFor !== undefined && (
        <ProductEditor
          product={editorFor}
          nextId={nextId}
          onClose={() => setEditorFor(undefined)}
          onSaved={() => {
            setEditorFor(undefined);
            refresh();
          }}
        />
      )}
    </Container>
  );
}

export default Admin;
