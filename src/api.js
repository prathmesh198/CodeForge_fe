const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || "https://codeforge-backend-v0ij.onrender.com"
).replace(/\/+$/, "");

// =====================================================
// HELPERS
// =====================================================

export function getStoredUser() {
  try {
    return JSON.parse(localStorage.getItem("user") || "null");
  } catch {
    localStorage.removeItem("user");
    return null;
  }
}

function notifyAuthChange() {
  window.dispatchEvent(new Event("auth-change"));
}

function extractErrorMessage(data, status) {
  if (!data) {
    return `Request failed with status ${status}`;
  }

  if (typeof data.detail === "string") {
    return data.detail;
  }

  // FastAPI 422 validation errors return detail as an array of objects
  if (Array.isArray(data.detail)) {
    const messages = data.detail
      .map((item) => item?.msg || (typeof item === "string" ? item : ""))
      .filter(Boolean);
    if (messages.length > 0) {
      return messages.join("; ");
    }
  }

  if (typeof data.message === "string") {
    return data.message;
  }

  return `Request failed with status ${status}`;
}

async function handleResponse(response) {
  const text = await response.text();

  let data;
  try {
    data = text ? JSON.parse(text) : {};
  } catch {
    data = {
      detail: text || "Invalid server response",
    };
  }

  if (!response.ok) {
    throw new Error(extractErrorMessage(data, response.status));
  }

  return data;
}

// =====================================================
// REGISTER
// =====================================================

export async function registerUser(username, email, password) {
  const response = await fetch(`${API_BASE_URL}/register`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify({
      username: username.trim(),
      email: email.trim(),
      password,
    }),
  });

  return await handleResponse(response);
}

// =====================================================
// LOGIN
// =====================================================

export async function loginUser(email, password) {
  const response = await fetch(`${API_BASE_URL}/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify({
      email: email.trim(),
      password,
    }),
  });

  const data = await handleResponse(response);

  if (data.access_token) {
    localStorage.setItem("token", data.access_token);
  }

  if (data.user) {
    localStorage.setItem("user", JSON.stringify(data.user));
  }

  notifyAuthChange();
  return data;
}

// =====================================================
// LOGOUT
// =====================================================

export function logoutUser() {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
  notifyAuthChange();
}

// =====================================================
// GET TOKEN
// =====================================================

function getToken() {
  return localStorage.getItem("token");
}

// =====================================================
// GET ALL PROBLEMS
// =====================================================

export async function getProblems() {
  const response = await fetch(`${API_BASE_URL}/problem`, {
    method: "GET",
    headers: {
      Accept: "application/json",
    },
  });

  return await handleResponse(response);
}

// =====================================================
// GET SINGLE PROBLEM
// =====================================================

export async function getProblem(id) {
  const response = await fetch(`${API_BASE_URL}/problem/${id}`, {
    method: "GET",
    headers: {
      Accept: "application/json",
    },
  });

  return await handleResponse(response);
}

// =====================================================
// SEARCH PROBLEMS
// =====================================================

export async function searchProblems(title) {
  const response = await fetch(
    `${API_BASE_URL}/problem/search?title=${encodeURIComponent(title)}`,
    {
      method: "GET",
      headers: {
        Accept: "application/json",
      },
    }
  );

  return await handleResponse(response);
}

// =====================================================
// EXECUTE CODE
// =====================================================

export async function executeCode(payload) {
  const token = getToken();

  if (!token) {
    throw new Error("Please login before running or submitting code.");
  }

  const response = await fetch(`${API_BASE_URL}/execute`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });

  return await handleResponse(response);
}

// =====================================================
// GET PROFILE
// =====================================================

export async function getProfile() {
  const token = getToken();

  if (!token) {
    throw new Error("Please login first.");
  }

  const response = await fetch(`${API_BASE_URL}/profile`, {
    method: "GET",
    headers: {
      Accept: "application/json",
      Authorization: `Bearer ${token}`,
    },
  });

  return await handleResponse(response);
}

// =====================================================
// GET CURRENT USER
// =====================================================

export async function getCurrentUser() {
  const token = getToken();

  if (!token) {
    throw new Error("Please login first.");
  }

  const response = await fetch(`${API_BASE_URL}/me`, {
    method: "GET",
    headers: {
      Accept: "application/json",
      Authorization: `Bearer ${token}`,
    },
  });

  return await handleResponse(response);
}

// =====================================================
// CHECK LOGIN
// =====================================================

export function isLoggedIn() {
  return !!getToken();
}

export { API_BASE_URL };
