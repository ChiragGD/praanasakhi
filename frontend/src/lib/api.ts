
export type ApiError = {
  detail?: string;
};

const API = "/api/v1";
const TOKEN_KEY = "praanasakhi_access_token";

// ---------------- TOKEN MANAGEMENT ----------------

export function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return sessionStorage.getItem(TOKEN_KEY);
}

export function saveToken(token: string): void {
  if (typeof window !== "undefined") {
    sessionStorage.setItem(TOKEN_KEY, token);
  }
}

export function clearToken(): void {
  if (typeof window !== "undefined") {
    sessionStorage.removeItem(TOKEN_KEY);
  }
}

// ---------------- COMMON API REQUEST ----------------

async function request<T>(
  path: string,
  options: RequestInit = {},
  auth = true
): Promise<T> {
  const headers = new Headers(options.headers);

  if (
    options.body &&
    !(options.body instanceof FormData)
  ) {
    headers.set("Content-Type", "application/json");
  }

  const token = auth ? getToken() : null;

  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const response = await fetch(`${API}${path}`, {
    ...options,
    headers,
    cache: "no-store",
  });

  if (response.status === 204) {
    return undefined as T;
  }

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    if (response.status === 401 && auth) {
      clearToken();
    }

    throw new Error(
      data.detail || `Request failed (${response.status})`
    );
  }

  return data as T;
}

// ---------------- DATA TYPES ----------------

export type PatientProfile = {
  id: string;
  full_name: string;
  date_of_birth: string | null;
  gender: string | null;
  contact_number: string | null;
  created_at: string;
};

export type Allergy = {
  id: string;
  patient_id: string;
  allergen: string;
  reaction: string | null;
  notes: string | null;
  created_at: string;
};

export type MedicalRecord = {
  id: string;
  patient_id: string;
  condition: string;
  diagnosed_on: string | null;
  notes: string | null;
  created_at: string;
};

export type User = {
  user_id: string;
  email: string;
  is_active: boolean;
};

export type AllergyCreate = {
  allergen: string;
  reaction?: string | null;
  notes?: string | null;
};

export type MedicalRecordCreate = {
  condition: string;
  diagnosed_on?: string | null;
  notes?: string | null;
};

// ---------------- API METHODS ----------------

export const api = {

  // Registration
  register(email: string, password: string) {
    return request<{
      message: string;
      user_id: string;
      email: string;
    }>(
      "/auth/register",
      {
        method: "POST",
        body: JSON.stringify({ email, password }),
      },
      false
    );
  },

  // Login
  async login(email: string, password: string) {
    const body = new URLSearchParams({
      username: email,
      password,
    });

    const response = await fetch(`${API}/auth/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body,
      cache: "no-store",
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new Error(
        data.detail || `Login failed (${response.status})`
      );
    }

    saveToken(data.access_token);

    return data as {
      access_token: string;
      token_type: string;
    };
  },

  // Current user
  me() {
    return request<User>("/auth/me");
  },

  // Patient profile
  getProfile() {
    return request<PatientProfile>("/patients/me");
  },

  createProfile(data: object) {
    return request<PatientProfile>("/patients/me", {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  updateProfile(data: object) {
    return request<PatientProfile>("/patients/me", {
      method: "PATCH",
      body: JSON.stringify(data),
    });
  },

  // Allergies
  getAllergies() {
    return request<Allergy[]>("/allergies/");
  },

  addAllergy(data: AllergyCreate) {
    return request<Allergy>("/allergies/", {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  updateAllergy(id: string, data: Partial<AllergyCreate>) {
    return request<Allergy>(`/allergies/${id}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    });
  },

  deleteAllergy(id: string) {
    return request<void>(`/allergies/${id}`, {
      method: "DELETE",
    });
  },

  // Medical history
  getMedicalHistory() {
    return request<MedicalRecord[]>("/medical-history/");
  },

  addMedicalRecord(data: MedicalRecordCreate) {
    return request<MedicalRecord>("/medical-history/", {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  updateMedicalRecord(
    id: string,
    data: Partial<MedicalRecordCreate>
  ) {
    return request<MedicalRecord>(`/medical-history/${id}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    });
  },

  deleteMedicalRecord(id: string) {
    return request<void>(`/medical-history/${id}`, {
      method: "DELETE",
    });
  },

  // Health check
  health() {
    return fetch("/health", {
      cache: "no-store",
    }).then(async (response) => {
      if (!response.ok) {
        throw new Error("Health check failed");
      }

      return response.json() as Promise<{
        status: string;
        service: string;
        database: string;
      }>;
    });
  },
};
