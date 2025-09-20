import React from 'react';
import { View, Pressable, Text, Animated, StyleSheet, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { TabItem } from '@/types';
import { COLORS, SHADOWS, BORDER_RADIUS, SPACING, TYPOGRAPHY } from '@/constants/design-system';
import { useAnimatedTab } from '@/hooks/use-animated-tab';

interface AnimatedTabBarProps {
  tabItems: TabItem[];
  activeTab: string;
  onTabPress: (tabId: string, route: string) => void;
}

/**
 * Animated Tab Bar Component
 * Implements:
 * - Single Responsibility Principle: Only handles tab navigation UI
 * - Open/Closed Principle: Easily extensible with new tab types
 * - Interface Segregation: Clean props interface
 */
export const AnimatedTabBar: React.FC<AnimatedTabBarProps> = ({
  tabItems,
  activeTab,
  onTabPress,
}) => {
  const { slideAnim, tabWidth } = useAnimatedTab(activeTab, tabItems);

  const handleTabPress = (tab: TabItem) => {
    onTabPress(tab.id, tab.route);
  };

  return (
    <View style={styles.tabBar}>
      <LinearGradient
        colors={['rgba(255,255,255,0.95)', 'rgba(248,250,252,0.98)']}
        style={styles.gradientOverlay}
      >
        <View style={styles.tabBarInner}>
          {/* Modern Floating Indicator */}
          <Animated.View 
            style={[
              styles.floatingIndicator,
              {
                width: tabWidth - 20,
                transform: [{ translateX: slideAnim }]
              }
            ]} 
          />
          
          {tabItems.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <TabItemComponent
                key={tab.id}
                tab={tab}
                isActive={isActive}
                onPress={() => handleTabPress(tab)}
              />
            );
          })}
        </View>
      </LinearGradient>
    </View>
  );
};

/**
 * Individual Tab Item Component
 * Follows Single Responsibility Principle
 */
interface TabItemComponentProps {
  tab: TabItem;
  isActive: boolean;
  onPress: () => void;
}

const TabItemComponent: React.FC<TabItemComponentProps> = ({ tab, isActive, onPress }) => (
  <Pressable
    style={({ pressed }) => [
      styles.tabItem,
      isActive && styles.tabItemActive,
      pressed && styles.tabItemPressed
    ]}
    onPress={onPress}
    accessibilityRole="tab"
    accessibilityState={{ selected: isActive }}
    accessibilityLabel={tab.label}
  >
    <View style={[
      styles.tabIconContainer,
      isActive && styles.tabIconContainerActive
    ]}>
      <MaterialCommunityIcons 
        name={tab.icon as any}
        size={20} 
        color={isActive ? COLORS.cardBackground : COLORS.textMuted}
      />
    </View>
    <Text style={[
      styles.tabLabel,
      isActive && styles.tabLabelActive
    ]}>
      {tab.label}
    </Text>
  </Pressable>
);

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: COLORS.cardBackground,
    borderTopLeftRadius: BORDER_RADIUS.xlarge,
    borderTopRightRadius: BORDER_RADIUS.xlarge,
    ...SHADOWS.large,
    shadowColor: COLORS.primary,
    shadowOpacity: 0.15,
    elevation: 15,
    marginTop: -BORDER_RADIUS.medium,
  },
  gradientOverlay: {
    paddingBottom: SPACING.md + 2,
    paddingTop: SPACING.md,
  },
  tabBarInner: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
    position: 'relative',
  },
  floatingIndicator: {
    position: 'absolute',
    bottom: SPACING.sm,
    height: 4,
    backgroundColor: COLORS.primary,
    borderRadius: 2,
    left: SPACING.lg + 10,
    ...SHADOWS.medium,
    shadowColor: COLORS.primary,
    shadowOpacity: 0.8,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.sm + 2,
    paddingHorizontal: SPACING.sm,
    borderRadius: BORDER_RADIUS.large,
    position: 'relative',
    minHeight: 56,
  },
  tabItemActive: {
    backgroundColor: COLORS.primary + '12',
    transform: [{ scale: 1.02 }],
  },
  tabItemPressed: {
    backgroundColor: COLORS.primary + '08',
    transform: [{ scale: 0.98 }],
  },
  tabIconContainer: {
    width: 36,
    height: 36,
    borderRadius: BORDER_RADIUS.medium,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.xs,
    backgroundColor: 'transparent',
  },
  tabIconContainerActive: {
    backgroundColor: COLORS.primary,
    ...SHADOWS.medium,
    shadowColor: COLORS.primary,
    shadowOpacity: 0.4,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 6,
    transform: [{ scale: 1.08 }],
  },
  tabLabel: {
    fontSize: TYPOGRAPHY.fontSizes.xs + 0.5,
    color: COLORS.textMuted,
    fontWeight: TYPOGRAPHY.fontWeights.medium,
    textAlign: 'center',
    lineHeight: 15,
    letterSpacing: 0.3,
  },
  tabLabelActive: {
    color: COLORS.primary,
    fontWeight: TYPOGRAPHY.fontWeights.bold,
  },
});