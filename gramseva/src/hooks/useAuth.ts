/**
 * Authentication Hook
 * Manages user authentication state and actions
 */

import { useState, useEffect } from 'react';
import { useAuthStore } from '@/store/authStore';
import {
  signInWithOTP,
  verifyOTP,
  signInWithEmail,
  signOut,
  getCurrentUser,
  getUserProfile,
} from '@/lib/supabase';
import type { Profile } from '@/lib/supabase';

export function useAuth() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { user, profile, setUser, setProfile, clearAuth } = useAuthStore();

  // Initialize auth state on mount
  useEffect(() => {
    initializeAuth();
  }, []);

  const initializeAuth = async () => {
    try {
      const currentUser = await getCurrentUser();
      if (currentUser) {
        const userProfile = await getUserProfile(currentUser.id);
        setUser(currentUser);
        setProfile(userProfile);
      }
    } catch (err) {
      console.error('Auth initialization error:', err);
    } finally {
      setLoading(false);
    }
  };

  // Resident: Send OTP to phone
  const sendOTP = async (phone: string) => {
    setLoading(true);
    setError(null);
    try {
      await signInWithOTP(phone);
      return true;
    } catch (err: any) {
      setError(err.message || 'Failed to send OTP');
      return false;
    } finally {
      setLoading(false);
    }
  };

  // Resident: Verify OTP
  const verifyOTPCode = async (phone: string, token: string) => {
    setLoading(true);
    setError(null);
    try {
      const { session, user: authUser } = await verifyOTP(phone, token);
      if (authUser) {
        const userProfile = await getUserProfile(authUser.id);
        setUser(authUser);
        setProfile(userProfile);
        return true;
      }
      return false;
    } catch (err: any) {
      setError(err.message || 'Invalid OTP');
      return false;
    } finally {
      setLoading(false);
    }
  };

  // Staff: Email/Password login
  const loginWithEmail = async (email: string, password: string, expectedRole?: string) => {
    setLoading(true);
    setError(null);
    try {
      const { session, user: authUser } = await signInWithEmail(email, password);
      if (authUser) {
        const userProfile = await getUserProfile(authUser.id);
        if (expectedRole && userProfile.role !== expectedRole) {
          await signOut();
          clearAuth();
          throw new Error(`This account is a ${userProfile.role} account. Please select the matching role.`);
        }
        setUser(authUser);
        setProfile(userProfile);
        return true;
      }
      return false;
    } catch (err: any) {
      setError(err.message || 'Invalid credentials');
      return false;
    } finally {
      setLoading(false);
    }
  };

  // Logout
  const logout = async () => {
    setLoading(true);
    try {
      await signOut();
      clearAuth();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Check if user has specific role
  const hasRole = (role: string) => {
    return profile?.role === role;
  };

  // Check if authenticated
  const isAuthenticated = !!user;

  return {
    user,
    profile,
    loading,
    error,
    isAuthenticated,
    sendOTP,
    verifyOTPCode,
    loginWithEmail,
    logout,
    hasRole,
  };
}
