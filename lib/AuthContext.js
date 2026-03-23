import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { supabase } from './supabase';
import * as api from './api';

const AuthContext = createContext({});

export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState(null);

  // Initialize auth — check for existing session
  useEffect(() => {
    const initializeAuth = async () => {
      try {
        const { data: { session: existingSession }, error: sessionError } = await supabase.auth.getSession();

        if (sessionError?.message?.includes('Invalid Refresh Token')) {
          await supabase.auth.signOut();
          setLoading(false);
          return;
        }

        if (!existingSession) {
          setLoading(false);
          return;
        }

        const { data: { user: validUser }, error: userError } = await supabase.auth.getUser();
        if (userError || !validUser) {
          await supabase.auth.signOut();
          setLoading(false);
          return;
        }

        setUser(existingSession.user);
        setSession(existingSession);

        const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, newSession) => {
          setUser(newSession?.user || null);
          setSession(newSession);
        });

        return () => subscription?.unsubscribe();
      } catch (error) {
        console.error('Auth init error:', error);
      } finally {
        setLoading(false);
      }
    };

    initializeAuth();
  }, []);

  // Load profile when user is authenticated
  useEffect(() => {
    if (user) {
      loadProfile();
    } else {
      setProfile(null);
    }
  }, [user?.id]);

  const loadProfile = async () => {
    try {
      const res = await api.getMyProfile();
      setProfile(res?.data || null);
    } catch (error) {
      console.error('Error loading profile:', error);
      setProfile(null);
    }
  };

  // --- Auth methods ---

  const signOut = async () => {
    await supabase.auth.signOut();
    setUser(null);
    setSession(null);
    setProfile(null);
  };

  const sendEmailOtp = async (email) => {
    const { error } = await supabase.auth.signInWithOtp({ email });
    if (error) throw error;
    return { success: true };
  };

  const verifyEmailOtp = async (email, token) => {
    // Dev mode bypass — remove in production
    if (__DEV__ && token === '00000000') {
      const pwd = 'devpass123!';
      const { data: signUpData } = await supabase.auth.signUp({ email, password: pwd });
      if (signUpData?.session) {
        setUser(signUpData.user);
        setSession(signUpData.session);
        return { user: signUpData.user };
      }
      const { data: signInData } = await supabase.auth.signInWithPassword({ email, password: pwd });
      if (signInData?.session) {
        setUser(signInData.user);
        setSession(signInData.session);
        return { user: signInData.user };
      }
      throw new Error('Auth failed');
    }

    const { data, error } = await supabase.auth.verifyOtp({ email, token, type: 'email' });
    if (error) throw error;
    setUser(data.user);
    setSession(data.session);
    return { user: data.user };
  };

  const value = {
    user,
    session,
    loading,
    profile,
    signOut,
    sendEmailOtp,
    verifyEmailOtp,
    loadProfile,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export default AuthProvider;
