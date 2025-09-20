import React from 'react';
import { useRouter } from 'expo-router';
import { COLORS } from '@/constants/design-system';
import { ProfileMenuItem, UserProfile } from '../types/profile.types';
import { authService } from '@/services/api';

export const useProfileData = () => {
  const router = useRouter();
  
  const [isLoading, setIsLoading] = React.useState(true);
  const [user, setUser] = React.useState<UserProfile>({
    id: '',
    name: '',
    title: '',
    university: '',
    stats: {
      casesCompleted: 0,
      badges: 0,
      successRate: 0
    }
  });

  // Load user data from backend
  React.useEffect(() => {
    const loadUserData = async () => {
      try {
        setIsLoading(true);
        const currentUser = await authService.getCurrentUser();
        
        if (currentUser) {
          setUser({
            id: currentUser.id,
            name: `${currentUser.firstName} ${currentUser.lastName}`,
            title: `${currentUser.department}`,
            university: currentUser.schoolName,
            stats: {
              casesCompleted: 0, // This should come from backend progress API
              badges: 0, // This should come from backend progress API  
              successRate: 0 // This should come from backend progress API
            }
          });
        }
      } catch (error) {
        console.error('Failed to load user profile:', error);
        // If we can't load user data, redirect to login
        router.replace('/login');
      } finally {
        setIsLoading(false);
      }
    };

    loadUserData();
  }, []);

  const menuItems: ProfileMenuItem[] = [
    {
      id: 'personal-info',
      title: 'Kişisel Bilgiler',
      subtitle: 'Ad, soyad, e-posta düzenle',
      icon: 'account-edit',
      color: COLORS.primary,
      onPress: () => router.push('/personal-info' as any),
    },
    {
      id: 'academic-info',
      title: 'Akademik Bilgiler',
      subtitle: 'Üniversite, bölüm bilgileri',
      icon: 'school',
      color: COLORS.accent,
      onPress: () => router.push('/academic-info' as any),
    },
    {
      id: 'achievements',
      title: 'Başarılarım',
      subtitle: 'Çözülen vakalar ve rozetler',
      icon: 'trophy',
      color: COLORS.warning,
      badge: user.stats.badges.toString(),
      onPress: () => router.push('/achievements' as any),
    },
    {
      id: 'statistics',
      title: 'İstatistikler',
      subtitle: 'Detaylı performans analizi',
      icon: 'chart-line',
      color: COLORS.success,
      onPress: () => router.push('/statistics' as any),
    },
    {
      id: 'preferences',
      title: 'Ayarlar',
      subtitle: 'Bildirimler, tema ayarları',
      icon: 'cog',
      color: COLORS.textMuted,
      onPress: () => router.push('/settings' as any),
    },
    {
      id: 'help',
      title: 'Yardım & Destek',
      subtitle: 'SSS, iletişim',
      icon: 'help-circle',
      color: COLORS.textLight,
      onPress: () => router.push('/help-support' as any),
    },
  ];

  const handleLogout = async () => {
    try {
      await authService.logout();
      router.replace('/login');
    } catch (error) {
      console.error('Logout failed:', error);
      // Still redirect even if API call fails
      router.replace('/login');
    }
  };

  const handleEditAvatar = () => {
    // Implementation for avatar editing - would typically upload to server
    console.log('Avatar updated');
  };

  const handleUpdateName = (newName: string) => {
    setUser(prevUser => ({
      ...prevUser,
      name: newName
    }));
    // In real app, this would also update the backend
    console.log('Name updated to:', newName);
  };

  return {
    user,
    menuItems,
    isLoading,
    handleLogout,
    handleEditAvatar,
    handleUpdateName
  };
};