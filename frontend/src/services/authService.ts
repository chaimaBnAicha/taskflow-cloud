
import api from "./api";

export interface LoginRequest {
  email: string;
  password: string;
}

export interface AuthResponse {
  token: string;
  tokenType: string;
  userId: number;
  name: string;
  email: string;
}

const authService = {
  login: async (credentials: LoginRequest): Promise<AuthResponse> => {
    const response = await api.post<AuthResponse>(
      "/auth/login",
      credentials
    );

    const authData = response.data;

    localStorage.setItem("token", authData.token);
    localStorage.setItem("tokenType", authData.tokenType);
    localStorage.setItem("user", JSON.stringify({
      userId: authData.userId,
      name: authData.name,
      email: authData.email,
    }));

    return authData;
  },

  logout: () => {
    localStorage.removeItem("token");
    localStorage.removeItem("tokenType");
    localStorage.removeItem("user");
  },

  getCurrentUser: () => {
    const user = localStorage.getItem("user");
    return user ? JSON.parse(user) : null;
  },
};

export default authService;
