import { useRef, useState } from "react";

import {
  Alert,
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  InputLabel,
  ListItemIcon,
  ListItemText,
  MenuItem,
  Select,
  Stack,
  TextField,
} from "@mui/material";

import {
  messageFor,
  saveProduct,
  uploadImage,
} from "../../lib/adminApi";

const CATEGORIES = [
  { value: "art", label: "هنری" },
  { value: "engineering", label: "مهندسی" },
];

/** Pull the upload slug from a product's existing image paths, if any. */
function slugFromImages(images) {
  for (const path of images) {
    const m = path.match(/^\/images\/products\/([^/]+)\//);
    if (m) return m[1];
  }
  return "";
}

/** Editor dialog for one product (new or existing). */
function ProductEditor({ product, nextId, onClose, onSaved }) {
  const isNew = product === null;
  const [form, setForm] = useState(() => ({
    id: isNew ? nextId : product.id,
    name: isNew ? "" : product.name,
    category: isNew ? "art" : product.category,
    description: isNew ? "" : product.description,
    fulldesc: isNew ? "" : product.fulldesc,
    images: isNew ? [] : [...product.images],
  }));
  // Upload target dir — client-side only, never saved into products.json.
  const [slug, setSlug] = useState(() =>
    isNew ? "" : slugFromImages(product.images)
  );
  const [error, setError] = useState(null);
  const [uploadError, setUploadError] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const fileInputRef = useRef(null);

  const set = (field) => (e) =>
    setForm((f) => ({ ...f, [field]: e.target.value }));

  function removeImage(index) {
    setForm((f) => ({
      ...f,
      images: f.images.filter((_, i) => i !== index),
    }));
  }

  function moveImage(index, delta) {
    setForm((f) => {
      const images = [...f.images];
      const target = index + delta;
      if (target < 0 || target >= images.length) return f;
      [images[index], images[target]] = [images[target], images[index]];
      return { ...f, images };
    });
  }

  async function handleFiles(fileList) {
    if (!slug) {
      setUploadError("نامک (slug) را برای پوشه تصاویر وارد کنید");
      return;
    }
    setUploadError(null);
    setUploading(true);
    for (const file of fileList) {
      const res = await uploadImage(slug, file);
      if (!res.ok) {
        setUploadError(`${file.name}: ${messageFor(res.error)}`);
        break;
      }
      setForm((f) => ({ ...f, images: [...f.images, res.path] }));
    }
    setUploading(false);
  }

  function handleDrop(event) {
    event.preventDefault();
    setDragOver(false);
    if (event.dataTransfer?.files?.length) {
      handleFiles([...event.dataTransfer.files]);
    }
  }

  async function handleSave() {
    if (!form.name.trim() || form.images.length === 0) {
      setError("نام و حداقل یک تصویر الزامی است");
      return;
    }
    setBusy(true);
    setError(null);
    const res = await saveProduct(form);
    setBusy(false);
    if (res.ok) {
      onSaved();
    } else {
      setError(messageFor(res.error));
    }
  }

  return (
    <Dialog open onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>
        {isNew ? "محصول جدید" : `ویرایش محصول #${product.id}`}
      </DialogTitle>

      <DialogContent>
        <Stack spacing={2} sx={{ pt: 1 }}>
          {error && <Alert severity="error">{error}</Alert>}

          <Stack direction="row" spacing={2}>
            <TextField
              label="نام محصول"
              value={form.name}
              onChange={set("name")}
              fullWidth
              required
            />
            <FormControl fullWidth>
              <InputLabel>دسته‌بندی</InputLabel>
              <Select
                value={form.category}
                label="دسته‌بندی"
                onChange={set("category")}
              >
                {CATEGORIES.map((c) => (
                  <MenuItem key={c.value} value={c.value}>
                    {c.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Stack>

          <TextField
            label="توضیح کوتاه"
            value={form.description}
            onChange={set("description")}
            fullWidth
            multiline
            minRows={2}
          />

          <TextField
            label="توضیح کامل"
            value={form.fulldesc}
            onChange={set("fulldesc")}
            fullWidth
            multiline
            minRows={3}
          />

          <Stack direction="row" spacing={2} sx={{ alignItems: "center" }}>
            <TextField
              label="نامک پوشه تصاویر (slug)"
              value={slug}
              onChange={(e) => setSlug(e.target.value.trim())}
              size="small"
              sx={{ maxWidth: 260 }}
              helperText={
                isNew
                  ? "پوشه تصاویر جدید؛ مثل: vase"
                  : slugFromImages(form.images) === slug
                    ? "هم‌نام با تصاویر فعلی محصول"
                    : "فقط برای آپلودهای جدید"
              }
            />
            <Chip
              size="small"
              label={`${form.images.length} تصویر`}
            />
          </Stack>

          <Box
            onDragOver={(e) => {
              e.preventDefault();
              setDragOver(true);
            }}
            onDragLeave={() => setDragOver(false)}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            sx={{
              border: (theme) =>
                `${dragOver ? 2 : 1} dashed ${dragOver ? theme.palette.primary.main : theme.palette.divider}`,
              borderRadius: 1,
              p: 2.5,
              textAlign: "center",
              cursor: "pointer",
              color: "text.secondary",
              "&:hover": { color: "primary.main" },
            }}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp,image/gif"
              multiple
              hidden
              onChange={(e) => {
                if (e.target.files?.length) handleFiles([...e.target.files]);
                e.target.value = "";
              }}
            />
            {uploading
              ? "در حال آپلود…"
              : "فایل‌ها را اینجا بکشید یا کلیک کنید (JPG، PNG، WebP، GIF)"}
          </Box>

          {uploadError && <Alert severity="error">{uploadError}</Alert>}

          {form.images.length > 0 && (
            <Stack spacing={1}>
                {form.images.map((path, index) => (
                  <Stack
                    key={path}
                    direction="row"
                    spacing={1}
                    sx={{ alignItems: "center" }}
                  >
                    <ListItemIcon sx={{ minWidth: 40 }}>
                      <img
                        src={path}
                        alt=""
                        loading="lazy"
                        decoding="async"
                        style={{ width: 32, height: 32, objectFit: "cover" }}
                      />
                    </ListItemIcon>
                    <ListItemText
                      primary={path.split("/").pop()}
                      slotProps={{
                        primary: {
                          variant: "body2",
                          noWrap: true,
                          sx: { maxWidth: 360 },
                        },
                      }}
                    />
                    {index === 0 && (
                      <Chip size="small" label="اصلی" color="primary" />
                    )}
                    <Button
                      size="small"
                      disabled={index === 0}
                      onClick={() => moveImage(index, -1)}
                    >
                      ↑
                    </Button>
                    <Button
                      size="small"
                      disabled={index === form.images.length - 1}
                      onClick={() => moveImage(index, 1)}
                    >
                      ↓
                    </Button>
                    <Button
                      size="small"
                      color="error"
                      onClick={() => removeImage(index)}
                    >
                      حذف
                    </Button>
                  </Stack>
                ))}
              </Stack>
          )}
        </Stack>
      </DialogContent>

      <DialogActions>
        <Button onClick={onClose} disabled={busy}>
          انصراف
        </Button>
        <Button
          onClick={handleSave}
          variant="contained"
          disabled={busy || uploading}
        >
          {busy ? "در حال ذخیره…" : "ذخیره"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

export default ProductEditor;
