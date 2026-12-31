'use client';

import { Link, Tabs, type Href } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Fonts, Palette } from '@/constants/Colors';
import { useClientOnlyValue } from '@/components/useClientOnlyValue';
import { useAuth } from '@/services/auth-context';

export default function TabLayout() {
  const { user } = useAuth();

  return (
    <Tabs
      screenOptions={{
        headerShown: useClientOnlyValue(false, true),
        headerStyle: styles.header,
        headerTitleStyle: styles.headerTitle,
        headerTintColor: Palette.cream,
        headerRight: () => (
          <View style={styles.headerActions}>
            <Link href={'/auth' as Href} asChild>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={user ? 'Open account' : 'Sign in'}
                style={({ pressed }) => [styles.headerButton, pressed && styles.pressed]}>
                <SymbolView
                  name={{ ios: 'person.crop.circle.fill', android: 'account_circle', web: 'account_circle' }}
                  tintColor={Palette.mint}
                  size={18}
                />
                <Text style={styles.headerButtonText}>
                  {user ? user.fullName.split(' ')[0] : 'Sign In'}
                </Text>
              </Pressable>
            </Link>
            <Link href="/modal" asChild>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Open FamilyGrid guide"
                style={({ pressed }) => [styles.headerButton, pressed && styles.pressed]}>
                <SymbolView
                  name={{ ios: 'info.circle.fill', android: 'info', web: 'info' }}
                  tintColor={Palette.mint}
                  size={18}
                />
                <Text style={styles.headerButtonText}>Guide</Text>
              </Pressable>
            </Link>
          </View>
        ),
        tabBarActiveTintColor: Palette.mint,
        tabBarInactiveTintColor: '#CBD5E1',
        tabBarStyle: styles.tabBar,
        tabBarLabelStyle: styles.tabLabel,
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarAccessibilityLabel: 'Home tab',
          tabBarIcon: ({ color }) => (
            <SymbolView
              name={{ ios: 'house.fill', android: 'home', web: 'home' }}
              tintColor={color}
              size={22}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="two"
        options={{
          title: 'Family',
          tabBarAccessibilityLabel: 'Family tab',
          tabBarIcon: ({ color }) => (
            <SymbolView
              name={{ ios: 'person.2.fill', android: 'people', web: 'people' }}
              tintColor={color}
              size={22}
            />
          ),
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  header: {
    backgroundColor: Palette.deepNavy,
    borderBottomWidth: 2,
    borderBottomColor: Palette.teal,
  },
  headerTitle: {
    color: Palette.cream,
    fontFamily: Fonts.bold,
    fontSize: 18,
    fontWeight: '700',
    letterSpacing: 0.4,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginRight: 16,
  },
  headerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: Palette.navySoft,
    borderWidth: 1,
    borderColor: Palette.mint,
  },
  headerButtonText: {
    color: Palette.cream,
    fontFamily: Fonts.semibold,
    fontSize: 13,
    fontWeight: '600',
  },
  pressed: {
    opacity: 0.8,
  },
  tabBar: {
    backgroundColor: Palette.deepNavy,
    borderTopWidth: 2,
    borderTopColor: Palette.teal,
    height: 64,
    paddingTop: 6,
    paddingBottom: 8,
  },
  tabLabel: {
    fontFamily: Fonts.medium,
    fontSize: 12,
    fontWeight: '600',
  },
});
