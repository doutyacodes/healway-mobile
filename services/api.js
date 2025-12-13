import AsyncStorage from '@react-native-async-storage/async-storage';

const API_BASE_URL = 'https://healway-nu.vercel.app';
// const API_BASE_URL = 'http://192.168.1.12:3000';

// Storage keys
const STORAGE_KEYS = {
  TOKEN: '@healway_security_token',
  USER: '@healway_security_user',
};

class ApiService {
  constructor() {
    this.baseURL = API_BASE_URL;
    this.token = null;
  }

  // Initialize token from storage
  async init() {
    try {
      const token = await AsyncStorage.getItem(STORAGE_KEYS.TOKEN);
      if (token) {
        this.token = token;
      }
    } catch (error) {
      console.error('Error initializing API service:', error);
    }
  }

  // Set token
  async setToken(token) {
    this.token = token;
    await AsyncStorage.setItem(STORAGE_KEYS.TOKEN, token);
  }

  // Clear token
  async clearToken() {
    this.token = null;
    await AsyncStorage.removeItem(STORAGE_KEYS.TOKEN);
    await AsyncStorage.removeItem(STORAGE_KEYS.USER);
  }

  // Get stored user data
  async getStoredUser() {
    try {
      const user = await AsyncStorage.getItem(STORAGE_KEYS.USER);
      return user ? JSON.parse(user) : null;
    } catch (error) {
      console.error('Error getting stored user:', error);
      return null;
    }
  }

  // Store user data
  async storeUser(user) {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));
    } catch (error) {
      console.error('Error storing user:', error);
    }
  }

  // Make API request
  async request(endpoint, options = {}) {
    const url = `${this.baseURL}${endpoint}`;
    const headers = {
      'Content-Type': 'application/json',
      ...options.headers,
    };

    if (this.token) {
      headers['Authorization'] = `Bearer ${this.token}`;
    }

    try {
      const response = await fetch(url, {
        ...options,
        headers,
      });
      const data = await response.json();
      console.log('API Request:', url, data);

      if (!response.ok) {
        throw new Error(data.error || 'Request failed');
      }

      return data;
    } catch (error) {
      console.error('API Request Error:', error);
      throw error;
    }
  }

  // Auth endpoints
  async login(username, password) {
    console.log('Login response data:', "ghjghj");

    const data = await this.request('/api/mobile-api/security/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    });
    if (data.success && data.token) {
      await this.setToken(data.token);
      await this.storeUser(data.security);
    }

    return data;
  }

  async logout() {
    await this.clearToken();
  }

  // Dashboard endpoint
  async getDashboard() {
    return await this.request('/api/mobile-api/security/dashboard');
  }

  // Active guests endpoint
  async getActiveGuests() {
    return await this.request('/api/mobile-api/security/active-guests');
  }

  // Guest logs endpoint
  async getGuestLogs(params = {}) {
    const queryParams = new URLSearchParams(params).toString();
    const endpoint = `/api/mobile-api/security/guest-logs${queryParams ? `?${queryParams}` : ''}`;
    return await this.request(endpoint);
  }

  // Verify QR code endpoint
  async verifyQR(qrCode) {
    return await this.request('/api/mobile-api/security/verify-qr', {
      method: 'POST',
      body: JSON.stringify({ qrCode }),
    });
  }

  // Grant/Deny access endpoint
  async grantAccess(data) {
    return await this.request('/api/mobile-api/security/grant-access', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  // Profile endpoint
  async getProfile() {
    return await this.request('/api/mobile-api/security/profile');
  }

  // Check if user is authenticated
  async isAuthenticated() {
    await this.init();
    return !!this.token;
  }
}

// Create singleton instance
const apiService = new ApiService();

export default apiService;