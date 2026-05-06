import React from 'react';
import { Tabs, Redirect, router } from 'expo-router';
import { View, Pressable, StyleSheet, Dimensions } from 'react-native';
import { Image } from 'expo-image';
import Svg, { Path, Rect, Circle } from 'react-native-svg';
import { colors } from '@/lib/constants';
import { useAuthStore } from '@/stores/authStore';

const { width } = Dimensions.get('window');

function HomeIcon({ focused }: { focused: boolean }) {
  return (
    <Svg width={24} height={24} viewBox="0 0 24 24">
      {focused ? (
        <Path
          d="M9.005 16.545a2.997 2.997 0 0 1 2.997-2.997A2.997 2.997 0 0 1 15 16.545V22h7V11.543L12 2 2 11.543V22h7.005Z"
          fill={colors.primaryText}
        />
      ) : (
        <Path
          d="M9.005 16.545a2.997 2.997 0 0 1 2.997-2.997A2.997 2.997 0 0 1 15 16.545V22h7V11.543L12 2 2 11.543V22h7.005Z"
          stroke={colors.primaryText}
          strokeWidth="2"
          fill="none"
          strokeLinejoin="round"
        />
      )}
    </Svg>
  );
}

function SearchIcon({ focused }: { focused: boolean }) {
  return (
    <Svg width={24} height={24} viewBox="0 0 24 24">
      <Path
        d="M19 10.5A8.5 8.5 0 1 1 10.5 2a8.5 8.5 0 0 1 8.5 8.5Z"
        stroke={colors.primaryText}
        strokeWidth={focused ? 2.5 : 2}
        fill="none"
      />
      <Path
        d="M16.511 16.511 22 22"
        stroke={colors.primaryText}
        strokeWidth={focused ? 2.5 : 2}
        strokeLinecap="round"
      />
    </Svg>
  );
}

function PlusIcon() {
  return (
    <Svg width={24} height={24} viewBox="0 0 24 24">
      <Rect
        x="2"
        y="2"
        width="20"
        height="20"
        rx="6"
        stroke={colors.primaryText}
        strokeWidth="2"
        fill="none"
      />
      <Path
        d="M12 7v10M7 12h10"
        stroke={colors.primaryText}
        strokeWidth="2"
        strokeLinecap="round"
      />
    </Svg>
  );
}

function ReelsIcon({ focused }: { focused: boolean }) {
  return (
    <Svg width={24} height={24} viewBox="0 0 24 24">
      {focused ? (
        <Path
          d="M12.823 1l2.974 5.002h-5.58l-2.65-4.971c.206-.013.419-.022.634-.022 1.773 0 3.418.4 4.622.991zm-8.764.654l2.559 4.787H2.067A9.96 9.96 0 0 1 4.059 1.654zM22 12v.098c-.02 5.464-4.475 9.902-9.92 9.902-5.444 0-9.84-4.484-9.84-10 0-5.516 4.495-10 9.84-10H22v10zm-9.92 7c3.875 0 7.02-3.152 7.02-7s-3.145-7-7.02-7c-3.874 0-7.02 3.152-7.02 7s3.146 7 7.02 7zm0-11.5l5 4.5-5 4.5V7.5z"
          fill={colors.primaryText}
        />
      ) : (
        <Path
          d="M12.823 1l2.974 5.002h-5.58l-2.65-4.971c.206-.013.419-.022.634-.022 1.773 0 3.418.4 4.622.991zm-8.764.654l2.559 4.787H2.067A9.96 9.96 0 0 1 4.059 1.654zM22 12v.098c-.02 5.464-4.475 9.902-9.92 9.902-5.444 0-9.84-4.484-9.84-10 0-5.516 4.495-10 9.84-10H22v10zm-9.92 7c3.875 0 7.02-3.152 7.02-7s-3.145-7-7.02-7c-3.874 0-7.02 3.152-7.02 7s3.146 7 7.02 7zm0-11.5l5 4.5-5 4.5V7.5z"
          stroke={colors.primaryText}
          strokeWidth="1.5"
          fill="none"
        />
      )}
    </Svg>
  );
}

function ProfileTabIcon({ avatarUrl, focused }: { avatarUrl?: string; focused: boolean }) {
  return (
    <View
      style={[
        styles.profileTabIcon,
        focused && styles.profileTabIconFocused,
      ]}
    >
      <Image
        source={avatarUrl ? { uri: avatarUrl } : require('@/assets/default-avatar.png')}
        style={styles.profileTabImage}
        contentFit="cover"
      />
    </View>
  );
}

export default function TabsLayout() {
  const { isAuthenticated, user } = useAuthStore();

  if (!isAuthenticated) {
    return <Redirect href="/(auth)" />;
  }

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: styles.tabBar,
        tabBarShowLabel: false,
        tabBarActiveTintColor: colors.primaryText,
        tabBarInactiveTintColor: colors.primaryText,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          tabBarIcon: ({ focused }) => <HomeIcon focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="explore"
        options={{
          tabBarIcon: ({ focused }) => <SearchIcon focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="new-post"
        options={{
          tabBarIcon: () => <PlusIcon />,
        }}
        listeners={{
          tabPress: (e) => {
            e.preventDefault();
            router.push('/(modals)/new-post');
          },
        }}
      />
      <Tabs.Screen
        name="reels"
        options={{
          tabBarIcon: ({ focused }) => <ReelsIcon focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          tabBarIcon: ({ focused }) => (
            <ProfileTabIcon avatarUrl={user?.avatar_url} focused={focused} />
          ),
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: colors.tabBar,
    borderTopColor: colors.tabBarBorder,
    borderTopWidth: StyleSheet.hairlineWidth,
    height: 49,
    paddingBottom: 0,
    paddingTop: 0,
  },
  profileTabIcon: {
    width: 24,
    height: 24,
    borderRadius: 12,
    overflow: 'hidden',
  },
  profileTabIconFocused: {
    borderWidth: 2,
    borderColor: colors.primaryText,
    width: 26,
    height: 26,
    borderRadius: 13,
  },
  profileTabImage: {
    width: '100%',
    height: '100%',
  },
});
