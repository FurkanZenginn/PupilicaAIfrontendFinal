/**
 * Authentication Service
 * Handles all authentication-related API calls
 */

import { httpClient } from '../client/http-client';
import { API_CONFIG } from '../config/api-config';
import { 
  LoginRequest, 
  RegisterRequest, 
  AuthResponse, 
  RefreshTokenRequest,
  User,
  CompleteProfileRequest,
  ProfileStatusResponse,
  DepartmentsResponse
} from '../types/api-types';
import { TokenManager } from '../client/token-manager';
import { UserManager } from '../client/user-manager';

class AuthService {
  private tokenManager: TokenManager;
  private userManager: UserManager;

  constructor() {
    this.tokenManager = new TokenManager();
    this.userManager = new UserManager();
  }

  /**
   * Login user
   */
  async login(credentials: LoginRequest): Promise<AuthResponse> {
    const response = await httpClient.post<AuthResponse>(
      API_CONFIG.ENDPOINTS.AUTH.LOGIN,
      credentials
    );

    // Store tokens after successful login
    if (response.success && response.data.tokens) {
      await this.tokenManager.setTokens(
        response.data.tokens.accessToken,
        response.data.tokens.refreshToken,
        response.data.tokens.expiresIn
      );
      
      // Store user data if available
      if (response.data.user) {
        console.log('Login response user:', response.data.user);
        await this.userManager.setUserData(response.data.user);
        console.log('User data saved after login');
      } else {
        // If user data not in response, create basic user data
        const basicUserData: User = {
          id: 'temp-user-id',
          email: credentials.email,
          firstName: '',
          lastName: '',
          schoolName: '',
          department: '',
          fullName: '',
          profileCompleted: false,
          isActive: true,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        };
        await this.userManager.setUserData(basicUserData);
      }
    }

    return response.data;
  }

  /**
   * Register new user
   */
  async register(userData: RegisterRequest): Promise<AuthResponse> {
    const response = await httpClient.post<AuthResponse>(
      API_CONFIG.ENDPOINTS.AUTH.REGISTER,
      userData
    );

    // Store tokens after successful registration
    if (response.success && response.data.tokens) {
      await this.tokenManager.setTokens(
        response.data.tokens.accessToken,
        response.data.tokens.refreshToken,
        response.data.tokens.expiresIn
      );
      
      // Store user data if available, otherwise create basic user data
      if (response.data.user) {
        await this.userManager.setUserData(response.data.user);
      } else {
        // Create basic user data with email from registration
        const basicUserData: User = {
          id: 'temp-user-id',
          email: userData.email,
          firstName: '',
          lastName: '',
          schoolName: '',
          department: '',
          fullName: '',
          profileCompleted: false,
          isActive: true,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        };
        await this.userManager.setUserData(basicUserData);
      }
    }

    return response.data;
  }

  /**
   * Refresh access token
   */
  async refreshToken(): Promise<AuthResponse> {
    const refreshToken = await this.tokenManager.getRefreshToken();
    
    if (!refreshToken) {
      throw new Error('No refresh token available');
    }

    const response = await httpClient.post<AuthResponse>(
      API_CONFIG.ENDPOINTS.AUTH.REFRESH,
      { refreshToken } as RefreshTokenRequest
    );

    // Update stored tokens
    if (response.success && response.data.tokens) {
      await this.tokenManager.setTokens(
        response.data.tokens.accessToken,
        response.data.tokens.refreshToken,
        response.data.tokens.expiresIn
      );
    }

    return response.data;
  }

  /**
   * Logout user
   */
  async logout(): Promise<void> {
    try {
      // Call logout endpoint to invalidate tokens on server
      await httpClient.post(API_CONFIG.ENDPOINTS.AUTH.LOGOUT);
    } catch (error) {
      // Continue with local cleanup even if server call fails
      if (__DEV__) {
        console.warn('Logout API call failed:', error);
      }
    } finally {
      // Always clear local tokens and user data
      await this.tokenManager.clearTokens();
      await this.userManager.clearUserData();
    }
  }

  /**
   * Verify email
   */
  async verifyEmail(token: string): Promise<void> {
    await httpClient.post(API_CONFIG.ENDPOINTS.AUTH.VERIFY_EMAIL, { token });
  }

  /**
   * Request password reset
   */
  async forgotPassword(email: string): Promise<void> {
    await httpClient.post(API_CONFIG.ENDPOINTS.AUTH.FORGOT_PASSWORD, { email });
  }

  /**
   * Reset password
   */
  async resetPassword(token: string, newPassword: string): Promise<void> {
    await httpClient.post(API_CONFIG.ENDPOINTS.AUTH.RESET_PASSWORD, {
      token,
      password: newPassword
    });
  }

  /**
   * Check if user is authenticated
   */
  async isAuthenticated(): Promise<boolean> {
    return await this.tokenManager.isAuthenticated();
  }

  /**
   * Get current user info (if authenticated)
   */
  async getCurrentUser(): Promise<User | null> {
    try {
      const isAuth = await this.isAuthenticated();
      if (!isAuth) {
        return null;
      }

      // Get user data from local storage first
      const userData = await this.userManager.getUserData();
      console.log('getCurrentUser - userData from storage:', userData);
      return userData;
    } catch (error) {
      if (__DEV__) {
        console.error('Failed to get current user:', error);
      }
      return null;
    }
  }

  /**
   * Get token info (for debugging)
   */
  async getTokenInfo() {
    return await this.tokenManager.getTokenInfo();
  }

  /**
   * Complete user profile
   */
  async completeProfile(profileData: CompleteProfileRequest): Promise<AuthResponse> {
    const response = await httpClient.post<AuthResponse>(
      API_CONFIG.ENDPOINTS.AUTH.COMPLETE_PROFILE,
      profileData
    );
    
    // Update user data with completed profile info
    if (response.data.user) {
      console.log('Complete profile response user:', response.data.user);
      await this.userManager.setUserData(response.data.user);
      console.log('User data saved after profile completion');
    }
    
    return response.data;
  }

  /**
   * Get profile status
   */
  async getProfileStatus(): Promise<ProfileStatusResponse> {
    const response = await httpClient.get<ProfileStatusResponse>(
      API_CONFIG.ENDPOINTS.AUTH.PROFILE_STATUS
    );
    return response.data;
  }

  /**
   * Get available departments
   */
  async getDepartments(): Promise<DepartmentsResponse> {
    const response = await httpClient.get<DepartmentsResponse>(
      API_CONFIG.ENDPOINTS.AUTH.DEPARTMENTS
    );
    return response.data;
  }
}

// Singleton instance
export const authService = new AuthService();