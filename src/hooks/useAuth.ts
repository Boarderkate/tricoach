import { useEffect, useCallback } from 'react';
import { useRouter } from 'expo-router';
import { supabase } from '../services/supabase';
import { useAuthStore } from '../stores/authStore';

export function useAuth() {
  const router = useRouter();
  const {
    session,
    user,
    profile,
    isLoading,
    setSession,
    setUser,
    setProfile,
    setIsLoading,
    reset,
  } = useAuthStore();

  useEffect(() => {
    // Get initial session
    supabase.auth.getSession().then(({ data: { session: s } }) => {
      setSession(s);
      setUser(s?.user ?? null);
      if (s?.user) {
        loadProfile(s.user.id);
      } else {
        setIsLoading(false);
      }
    });

    // Listen for auth changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, s) => {
      setSession(s);
      setUser(s?.user ?? null);
      if (s?.user) {
        loadProfile(s.user.id);
      } else {
        setProfile(null);
        setIsLoading(false);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const loadProfile = async (userId: string) => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();

      if (error) throw error;
      setProfile(data);
    } catch {
      setProfile(null);
    } finally {
      setIsLoading(false);
    }
  };

  const signIn = useCallback(
    async (email: string, password: string) => {
      setIsLoading(true);
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (error) {
        setIsLoading(false);
        throw error;
      }
    },
    [setIsLoading]
  );

  const signUp = useCallback(
    async (
      email: string,
      password: string,
      profileData: {
        role: 'coach' | 'athlete';
        first_name: string;
        last_name: string;
      }
    ) => {
      setIsLoading(true);
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
      });

      if (error) {
        setIsLoading(false);
        throw error;
      }

      if (data.user) {
        const { error: profileError } = await supabase
          .from('profiles')
          .insert({
            id: data.user.id,
            ...profileData,
          });

        if (profileError) {
          setIsLoading(false);
          throw profileError;
        }
      }
    },
    [setIsLoading]
  );

  const signOut = useCallback(async () => {
    await supabase.auth.signOut();
    reset();
    router.replace('/(auth)/login');
  }, [reset, router]);

  return {
    session,
    user,
    profile,
    isLoading,
    isAuthenticated: !!session,
    isCoach: profile?.role === 'coach',
    isAthlete: profile?.role === 'athlete',
    signIn,
    signUp,
    signOut,
  };
}
