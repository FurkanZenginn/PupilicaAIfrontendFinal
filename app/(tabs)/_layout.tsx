import React, { useState, useEffect } from 'react';
import { View, StyleSheet } from 'react-native';
import { Tabs, useRouter, usePathname } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { AnimatedTabBar } from '@/components/navigation/animated-tab-bar';
import { TAB_ITEMS } from '@/constants/design-system';
import { COLORS } from '@/constants/design-system';

export default function TabLayout() {
  const router = useRouter();
  const pathname = usePathname();
  
  // Determine active tab based on current pathname
  const getActiveTab = () => {
    // Check for exact matches first
    const exactMatch = TAB_ITEMS.find(tab => pathname === tab.route);
    if (exactMatch) return exactMatch.id;
    
    // Handle special cases for nested routes
    if (pathname === '/' || pathname === '') {
      return 'departments';
    }
    
    // Default to departments if no match
    return 'departments';
  };

  const [activeTab, setActiveTab] = useState(getActiveTab());

  // Update active tab when pathname changes
  useEffect(() => {
    setActiveTab(getActiveTab());
  }, [pathname]);

  const handleTabPress = (tabId: string, route: string) => {
    setActiveTab(tabId);
    router.push(route as any);
  };

  return (
    <>
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarStyle: { display: 'none' }, // Hide default tab bar
        }}
      >
        <Tabs.Screen 
          name="index" 
          options={{
            title: 'Bölümler',
            tabBarIcon: ({ color }) => (
              <MaterialCommunityIcons name="folder-multiple" size={24} color={color} />
            ),
          }} 
        />
        <Tabs.Screen 
          name="departments" 
          options={{
            title: 'Bölümler',
            tabBarIcon: ({ color }) => (
              <MaterialCommunityIcons name="folder-multiple" size={24} color={color} />
            ),
          }} 
        />
        <Tabs.Screen 
          name="cases" 
          options={{
            title: 'Çözülen Vakalar',
            tabBarIcon: ({ color }) => (
              <MaterialCommunityIcons name="check-circle" size={24} color={color} />
            ),
          }} 
        />
        <Tabs.Screen 
          name="favorites" 
          options={{
            title: 'Favoriler',
            tabBarIcon: ({ color }) => (
              <MaterialCommunityIcons name="heart" size={24} color={color} />
            ),
          }} 
        />
        <Tabs.Screen 
          name="profile" 
          options={{
            title: 'Profil',
            tabBarIcon: ({ color }) => (
              <MaterialCommunityIcons name="account-circle" size={24} color={color} />
            ),
          }} 
        />
      </Tabs>
      
      {/* Custom Tab Bar Component as Overlay */}
      <View style={styles.tabBarOverlay}>
        <AnimatedTabBar
          tabItems={TAB_ITEMS}
          activeTab={activeTab}
          onTabPress={handleTabPress}
        />
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  tabBarOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
  },
});