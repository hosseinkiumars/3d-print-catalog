/**
 * Admin API client (chop3d.ir /api/*) — wraps the T2-T4 PHP endpoints.
 * Session cookie is SameSite=Strict; every mutating request carries the
 * CSRF token returned at login/session time in the X-CSRF-Token header.
 */

let csrfToken = null;

export function setCsrfToken(token) {
  csrfToken = token;
}

export function getCsrfToken() {
  return csrfToken;
}

/**
 * Fetch with JSON parsing and {ok,status,...} normalization.
 * PHP error bodies are always {ok:false,error:<code>} (fail-closed).
 */
async function apiFetch(url, options = {}) {
  const headers = { ...(options.headers || {}) };
  if (options.body && !(options.body instanceof FormData)) {
    headers["Content-Type"] = "application/json";
  }
  if (options.method && options.method !== "GET") {
    headers["X-CSRF-Token"] = csrfToken ?? "";
  }
  let res;
  try {
    res = await fetch(url, { credentials: "same-origin", ...options, headers });
  } catch {
    return { ok: false, status: 0, error: "network_error" };
  }
  let data = null;
  try {
    data = await res.json();
  } catch {
    // empty body (e.g. PHP post_max_size rejection) — keep status
  }
  if (res.ok && data && data.ok) {
    if (data.csrf_token) csrfToken = data.csrf_token;
    return { ok: true, status: res.status, ...data };
  }
  return {
    ok: false,
    status: res.status,
    error: data?.error || `http_${res.status}`,
    ...(data || {}),
  };
}

/** GET auth.php?action=session — 200 means logged in (returns fresh token). */
export function checkSession() {
  return apiFetch("/api/auth.php?action=session");
}

/** POST login. 429 = rate limited (5 failures / 10 min). */
export function login(password) {
  return apiFetch("/api/auth.php", {
    method: "POST",
    body: JSON.stringify({ action: "login", password }),
  });
}

/** POST logout (needs CSRF). */
export function logout() {
  return apiFetch("/api/auth.php", {
    method: "POST",
    body: JSON.stringify({ action: "logout" }),
  });
}

/** GET product list (session required). */
export function listProducts() {
  return apiFetch("/api/products.php?action=list");
}

/** Save (upsert) one product. */
export function saveProduct(product) {
  return apiFetch("/api/products.php", {
    method: "POST",
    body: JSON.stringify({ action: "save", product }),
  });
}

/** Delete one product by id. */
export function deleteProduct(id) {
  return apiFetch("/api/products.php", {
    method: "POST",
    body: JSON.stringify({ action: "delete", id }),
  });
}

/**
 * Upload one image file into the product's slug dir.
 * Server re-encodes to webp and returns the public path.
 */
export function uploadImage(slug, file) {
  const fd = new FormData();
  fd.append("slug", slug);
  fd.append("image", file);
  return apiFetch("/api/upload.php", { method: "POST", body: fd });
}

/** Error code -> Persian message for the UI. */
export const errorMessages = {
  network_error: "خطا در ارتباط با سرور",
  invalid_credentials: "رمز عبور نادرست است",
  rate_limited: "تلاش‌های ناموفق بیش از حد مجاز؛ ۱۰ دقیقه بعد دوباره امتحان کنید",
  csrf: "نشست منقضی شده؛ دوباره وارد شوید",
  unauthorized: "ابتدا وارد شوید",
  invalid_product: "اطلاعات محصول معتبر نیست",
  invalid_id: "شناسه محصول معتبر نیست",
  invalid_slug: "نامک (slug) معتبر نیست: فقط حروف کوچک انگلیسی، رقم، خط تیره",
  unsupported_type: "فقط تصویر JPG، PNG، WebP یا GIF مجاز است",
  invalid_dimensions: "ابعاد تصویر مجاز نیست (حداکثر ۴۰۹۶ پیکسل)",
  file_too_large: "حجم فایل بیش از حد مجاز است (حداکثر ۱۰ مگابایت)",
  upload_error: "خطا در دریافت فایل",
  not_found: "محصول یافت نشد",
  products_json_invalid: "فایل داده محصولات معتبر نیست؛ با پشتیبانی تماس بگیرید",
  server_error: "خطای سرور",
};

export function messageFor(errorCode) {
  return errorMessages[errorCode] || "خطای ناشناخته";
}
