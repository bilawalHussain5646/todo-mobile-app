import {
  Tabs,
  TabList,
  TabTrigger,
  TabSlot,
  TabTriggerSlotProps,
  TabListProps,
} from 'expo-router/ui';
import React from 'react';
import { Pressable, useColorScheme, View, StyleSheet, useWindowDimensions } from 'react-native';

import { ThemedText } from './themed-text';
import { ThemedView } from './themed-view';
import { Colors, MaxContentWidth, Spacing } from '@/constants/theme';

export default function AppTabs() {
  return (
    <Tabs>
      <TabSlot style={{ height: '100%' }} />
      <TabList asChild>
        <CustomTabList>
          <TabTrigger name="home" href="/" asChild>
            <TabButton>Tasks</TabButton>
          </TabTrigger>
          <TabTrigger name="explore" href="/explore" asChild>
            <TabButton>Analytics</TabButton>
          </TabTrigger>
        </CustomTabList>
      </TabList>
    </Tabs>
  );
}

export function TabButton({ children, isFocused, ...props }: TabTriggerSlotProps) {
  return (
    <Pressable {...props} style={({ pressed }) => pressed && styles.pressed}>
      <ThemedView
        type={isFocused ? 'backgroundSelected' : 'backgroundElement'}
        style={styles.tabButtonView}>
        <ThemedText type="small" style={isFocused ? styles.tabButtonTextActive : undefined} themeColor={isFocused ? 'text' : 'textSecondary'}>
          {children}
        </ThemedText>
      </ThemedView>
    </Pressable>
  );
}

export function CustomTabList(props: TabListProps) {
  const { width } = useWindowDimensions();
  const isMobile = width < 600;

  return (
    <View 
      {...props} 
      style={[
        styles.tabListContainer,
        isMobile ? styles.tabListContainerMobile : styles.tabListContainerDesktop
      ]}
    >
      <ThemedView 
        type="backgroundElement" 
        style={[
          styles.innerContainer,
          isMobile && styles.innerContainerMobile
        ]}
      >
        {!isMobile && (
          <ThemedText type="smallBold" style={styles.brandText}>
            AuraTask
          </ThemedText>
        )}

        <View style={isMobile ? styles.tabsRowMobile : styles.tabsRowDesktop}>
          {props.children}
        </View>
      </ThemedView>
    </View>
  );
}

const styles = StyleSheet.create({
  tabListContainer: {
    width: '100%',
    padding: Spacing.three,
    justifyContent: 'center',
    alignItems: 'center',
    flexDirection: 'row',
    zIndex: 1000,
  },
  tabListContainerDesktop: {
    position: 'relative', // Pushes content down naturally so nothing is covered on desktop!
  },
  tabListContainerMobile: {
    position: 'fixed', // Sticky bottom navigation on mobile!
    bottom: 0,
    left: 0,
    right: 0,
    paddingTop: Spacing.two,
    paddingBottom: Spacing.four, // Account for mobile browser home indicators
    backgroundColor: 'transparent',
  },
  innerContainer: {
    paddingVertical: Spacing.two,
    paddingHorizontal: Spacing.five,
    borderRadius: Spacing.five,
    flexDirection: 'row',
    alignItems: 'center',
    flexGrow: 1,
    gap: Spacing.two,
    maxWidth: MaxContentWidth,
    borderWidth: 1,
    borderColor: '#00000008',
  },
  innerContainerMobile: {
    paddingHorizontal: Spacing.three,
    borderRadius: Spacing.four,
    justifyContent: 'center',
    // Premium shadow for mobile bottom bar
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 8,
  },
  brandText: {
    marginRight: 'auto',
  },
  pressed: {
    opacity: 0.7,
  },
  tabButtonView: {
    paddingVertical: Spacing.two,
    paddingHorizontal: Spacing.four,
    borderRadius: Spacing.three,
    minWidth: 80,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabButtonTextActive: {
    fontWeight: '800',
  },
  tabsRowDesktop: {
    flexDirection: 'row',
    gap: Spacing.two,
  },
  tabsRowMobile: {
    flexDirection: 'row',
    flex: 1,
    justifyContent: 'space-around',
    gap: Spacing.two,
  },
});
