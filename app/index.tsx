import React, { useEffect, useState } from 'react';
import { Redirect } from 'expo-router';
import { View, ActivityIndicator } from 'react-native';
import { authService } from '@/services/api';
import { COLORS } from '@/constants/design-system';

export default function IndexRedirect() {
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [profileCompleted, setProfileCompleted] = useState(false);

  useEffect(() => {
    const checkAuthAndProfile = async () => {
      try {
        setIsLoading(true);
        
        // Check if user is authenticated
        const authenticated = await authService.isAuthenticated();
        setIsAuthenticated(authenticated);
        
        if (authenticated) {
          // Check if profile is completed
          const user = await authService.getCurrentUser();
          if (user) {
            console.log('User data in index.tsx:', {
              id: user.id,
              firstName: user.firstName,
              lastName: user.lastName,
              profileCompleted: user.profileCompleted
            });
            setProfileCompleted(user.profileCompleted);
          }
        }
      } catch (error) {
        console.error('Auth check failed:', error);
        setIsAuthenticated(false);
      } finally {
        setIsLoading(false);
      }
    };

    checkAuthAndProfile();
  }, []);

  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: COLORS.background }}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  // Redirect based on authentication and profile status
  if (!isAuthenticated) {
    return <Redirect href="/login" />;
  }
  
  if (!profileCompleted) {
    return <Redirect href="/user-onboarding" />;
  }
  
  return <Redirect href="/(tabs)" />;
}


