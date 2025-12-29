import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import type { User, Session } from "@supabase/supabase-js";
import { supabase } from "@/lib";
import type { UserProfile } from "@/types";

export const authKeys = {
  session: ["auth", "session"] as const,
  user: ["auth", "user"] as const,
  profile: ["auth", "profile"] as const,
};

/**
 * Hook to manage authentication state
 */
export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Get initial session

    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      setLoading(false);
    });

    // Listen for auth changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      setUser(session?.user ?? null);
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  return {
    user,
    session,
    loading,
    isAuthenticated: !!session,
  };
}

/**
 * Hook to get user profile
 */
export function useUserProfile() {
  const { user } = useAuth();

  return useQuery({
    queryKey: authKeys.profile,
    queryFn: async (): Promise<UserProfile> => {
      if (!user) return null;

      const { data } = await supabase
        .rpc("get_user_by_id", { p_user_id: user.id })
        .single();

      return data as UserProfile;
    },
    enabled: !!user,
  });
}

/**
 * Hook to sign in with email/password
 */
export function useSignIn() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      email,
      password,
    }: {
      email: string;
      password: string;
    }) => {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: authKeys.profile });
    },
  });
}

/**
 * Hook to sign up with email/password
 */
export function useSignUp() {
  return useMutation({
    mutationFn: async ({
      email,
      password,
      fullName,
    }: {
      email: string;
      password: string;
      fullName: string;
    }) => {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: fullName,
            // adding static company id for now can be changed later
            company_id: "11111111-1111-1111-1111-111111111111",
          },
        },
      });

      if (error) throw error;
      return data;
    },
  });
}

/**
 * Hook to sign out
 */
export function useSignOut() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.clear();
    },
  });
}
