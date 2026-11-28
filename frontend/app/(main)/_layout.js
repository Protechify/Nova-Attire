import Text from '../../components/ui/AppText';
import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { colors } from '../../constants/colors';
import { useT } from '../../constants/i18n';
import { fonts } from '../../constants/typography';

export const unstable_settings = { initialRouteName: 'home' };

function TabIcon({ name, focused, color }) {
  return (
    <Ionicons
      name={focused ? name : `${name}-outline`}
      size={22}
      color={color}
    />
  );
}

function TabLabel({ labelKey, focused, t }) {
  return (
    <Text style={[styles.tabLabel, focused ? styles.tabLabelFocused : null]}>
      {t(labelKey)}
    </Text>
  );
}

export default function MainLayout() {
  const t = useT();

  return (
    <Tabs
      initialRouteName="home"
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.gold,
        tabBarInactiveTintColor: '#B9A9D6',
        tabBarStyle: styles.tabBar,
        tabBarLabel: ({ children }) => null,
      }}
    >
      <Tabs.Screen
        name="home"
        options={{
          title: t('tabs.home'),
          tabBarStyle: { display: 'none' },
          tabBarLabel: ({ focused }) => (
            <View style={styles.tabLabelWrap}>
              <TabLabel labelKey="tabs.home" focused={focused} t={t} />
              <View
                style={[
                  styles.activeTick,
                  focused ? styles.activeTickVisible : null,
                ]}
              />
            </View>
          ),
          tabBarIcon: ({ color, focused }) => (
            <TabIcon name="home" color={color} focused={focused} />
          ),
        }}
      />
      <Tabs.Screen
        name="shop"
        options={{
          title: t('tabs.shop'),
          tabBarLabel: ({ focused }) => (
            <View style={styles.tabLabelWrap}>
              <TabLabel labelKey="tabs.shop" focused={focused} t={t} />
              <View
                style={[
                  styles.activeTick,
                  focused ? styles.activeTickVisible : null,
                ]}
              />
            </View>
          ),
          tabBarIcon: ({ color, focused }) => (
            <TabIcon name="storefront" color={color} focused={focused} />
          ),
        }}
      />
      <Tabs.Screen
        name="bookings"
        options={{
          title: t('flow.orders'),
          tabBarLabel: ({ focused }) => (
            <View style={styles.tabLabelWrap}>
              <TabLabel labelKey="flow.orders" focused={focused} t={t} />
              <View
                style={[
                  styles.activeTick,
                  focused ? styles.activeTickVisible : null,
                ]}
              />
            </View>
          ),
          tabBarIcon: ({ color, focused }) => (
            <TabIcon name="calendar" color={color} focused={focused} />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: t('tabs.profile'),
          tabBarLabel: ({ focused }) => (
            <View style={styles.tabLabelWrap}>
              <TabLabel labelKey="tabs.profile" focused={focused} t={t} />
              <View
                style={[
                  styles.activeTick,
                  focused ? styles.activeTickVisible : null,
                ]}
              />
            </View>
          ),
          tabBarIcon: ({ color, focused }) => (
            <TabIcon name="person" color={color} focused={focused} />
          ),
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    height: 68,
    paddingTop: 8,
    paddingBottom: 8,
    backgroundColor: colors.primaryDeep,
    borderTopWidth: 1,
    borderTopColor: colors.gold,
  },
  tabLabelWrap: {
    alignItems: 'center',
    width: '100%',
  },
  tabLabel: {
    marginTop: 3,
    fontSize: 11,
    fontFamily: fonts.ui,
    color: '#B9A9D6',
  },
  tabLabelFocused: {
    color: colors.goldLight,
    fontWeight: '700',
    fontFamily: fonts.uiBold,
  },
  activeTick: {
    marginTop: 3,
    width: 18,
    height: 2,
    borderRadius: 1,
    backgroundColor: 'transparent',
  },
  activeTickVisible: {
    backgroundColor: colors.gold,
  },
});
