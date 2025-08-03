import { useQuery } from "@tanstack/react-query";

type Habit = {
  id: string;
  name: string;
  frequency: string;
};

type Completion = {
  id: string;
  date: string;
  habitId: string;
};

type User = {
  id: string;
  email?: string;
  name: string;
  isGuest: boolean;
  habits: Habit[];
  completions: Completion[];
};

export function useAuth() {
  const { data: user, isLoading } = useQuery<User | null>({
    queryKey: ["auth/user"],
    retry: false,
    initialData: localStorage.getItem('guestUser') 
      ? JSON.parse(localStorage.getItem('guestUser')!) 
      : null
  });

  const loginAsGuest = async (): Promise<User> => {
    const guestUser: User = {
      id: `guest-${Date.now()}`,
      name: 'Guest',
      isGuest: true,
      habits: [],
      completions: []
    };
    localStorage.setItem('guestUser', JSON.stringify(guestUser));
    return guestUser;
  };

  return {
    user,
    isLoading,
    isAuthenticated: !!user,
    isGuest: user?.isGuest || false,
    loginAsGuest
  };
}