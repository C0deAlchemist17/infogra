import React, { useEffect, useState } from 'react'
import { ActivityIndicator, View } from 'react-native'
import { NavigationContainer } from '@react-navigation/native'
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs'
import { createNativeStackNavigator } from '@react-navigation/native-stack'
import { StatusBar } from 'expo-status-bar'
import { Text } from 'react-native'
import { Feather } from '@expo/vector-icons'
import { SafeAreaProvider } from 'react-native-safe-area-context'
import { LocaleProvider, useI18n } from './src/i18n'
import { CartProvider, useCart } from './src/cart'
import { colors } from './src/theme'
import HomeScreen from './src/screens/HomeScreen'
import StoreScreen from './src/screens/StoreScreen'
import ProductScreen from './src/screens/ProductScreen'
import CartScreen from './src/screens/CartScreen'
import AssistantScreen from './src/screens/AssistantScreen'
import PcBuilderScreen from './src/screens/PcBuilderScreen'
import MoreScreen from './src/screens/MoreScreen'
import AcademyScreen from './src/screens/AcademyScreen'
import MaintenanceScreen from './src/screens/MaintenanceScreen'
import ForceUpdateScreen from './src/screens/ForceUpdateScreen'
import UpdateAvailablePopup from './src/components/UpdateAvailablePopup'
import { checkForUpdate, AppUpdateInfo } from './src/appUpdate'

const Tab = createBottomTabNavigator()
const Stack = createNativeStackNavigator()

const TAB_ICONS = {
  Home: 'home',
  StoreTab: 'shopping-bag',
  Maintenance: 'tool',
  Assistant: 'message-circle',
  BuildPC: 'cpu',
  More: 'grid',
} as const

function Tabs() {
  const { t } = useI18n()
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarStyle: { backgroundColor: colors.card, borderTopColor: colors.border, borderTopWidth: 1, height: 72, paddingBottom: 8, paddingTop: 8, elevation: 0 },
        tabBarActiveTintColor: colors.primaryLight,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarIcon: ({ focused, color }) => <Feather name={TAB_ICONS[route.name as keyof typeof TAB_ICONS]} size={18} color={color} style={{ opacity: focused ? 1 : 0.82 }} />,
        tabBarLabel: ({ focused }) => {
          const labels: Record<string, string> = { Home: t('home'), StoreTab: t('store'), Maintenance: t('maintenance'), Assistant: t('assistant'), BuildPC: t('buildPC'), More: t('more') }
          return <Text numberOfLines={1} style={{ fontSize: 9, color: focused ? colors.primaryLight : colors.textMuted, fontWeight: focused ? '700' : '500', maxWidth: 64 }}>{labels[route.name] || route.name}</Text>
        },
      })}
    >
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="StoreTab" component={StoreScreen} />
      <Tab.Screen name="Maintenance" component={MaintenanceScreen} />
      <Tab.Screen name="Assistant" component={AssistantScreen} />
      <Tab.Screen name="BuildPC" component={PcBuilderScreen} />
      <Tab.Screen name="More" component={MoreScreen} />
    </Tab.Navigator>
  )
}

export default function App() {
  const [update, setUpdate] = useState<AppUpdateInfo | null>(null)

  useEffect(() => {
    checkForUpdate().then(setUpdate)
  }, [])

  if (update === null) {
    return (
      <SafeAreaProvider>
        <View style={{ flex: 1, backgroundColor: colors.bg, alignItems: 'center', justifyContent: 'center' }}>
          <ActivityIndicator color={colors.primaryLight} />
        </View>
      </SafeAreaProvider>
    )
  }

  if (update.status === 'required') {
    return (
      <SafeAreaProvider>
        <LocaleProvider>
          <ForceUpdateScreen info={update} />
        </LocaleProvider>
      </SafeAreaProvider>
    )
  }

  return (
    <SafeAreaProvider>
      <LocaleProvider>
        <CartProvider>
          <StatusBar style="light" />
          <NavigationContainer theme={{
            dark: true,
            colors: { background: colors.bg, card: colors.card, text: colors.text, border: colors.border, primary: colors.primary, notification: colors.primary },
            fonts: {
              regular: { fontFamily: 'System', fontWeight: '400' as const },
              medium: { fontFamily: 'System', fontWeight: '500' as const },
              bold: { fontFamily: 'System', fontWeight: '700' as const },
              heavy: { fontFamily: 'System', fontWeight: '800' as const },
            },
          }}>
            <Stack.Navigator screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg } }}>
              <Stack.Screen name="Main" component={Tabs} />
              <Stack.Screen name="Product" component={ProductScreen} />
              <Stack.Screen name="Cart" component={CartScreen} />
              <Stack.Screen name="Academy" component={AcademyScreen} />
            </Stack.Navigator>
          </NavigationContainer>
          {update.status === 'available' ? <UpdateAvailablePopup info={update} /> : null}
        </CartProvider>
      </LocaleProvider>
    </SafeAreaProvider>
  )
}
