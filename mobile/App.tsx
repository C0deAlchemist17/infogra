import React from 'react'
import { NavigationContainer } from '@react-navigation/native'
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs'
import { createNativeStackNavigator } from '@react-navigation/native-stack'
import { StatusBar } from 'expo-status-bar'
import { Text } from 'react-native'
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

const Tab = createBottomTabNavigator()
const Stack = createNativeStackNavigator()

const TAB_ICONS: Record<string, string> = { Home: '🏠', StoreTab: '🛍️', Assistant: '🤖', BuildPC: '🖥️', More: '☰' }

function Tabs() {
  const { t } = useI18n()
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarStyle: { backgroundColor: colors.card, borderTopColor: colors.border, height: 62, paddingBottom: 8, paddingTop: 6 },
        tabBarActiveTintColor: colors.primaryLight,
        tabBarInactiveTintColor: colors.textDim,
        tabBarIcon: ({ focused }) => <Text style={{ fontSize: 20, opacity: focused ? 1 : 0.5 }}>{TAB_ICONS[route.name]}</Text>,
        tabBarLabel: ({ focused }) => {
          const labels: Record<string, string> = { Home: t('home'), StoreTab: t('store'), Assistant: t('assistant'), BuildPC: t('buildPC'), More: t('more') }
          return <Text style={{ fontSize: 10, color: focused ? colors.primaryLight : colors.textDim, fontWeight: focused ? '800' : '400' }}>{labels[route.name] || route.name}</Text>
        },
      })}
    >
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="StoreTab" component={StoreScreen} />
      <Tab.Screen name="Assistant" component={AssistantScreen} />
      <Tab.Screen name="BuildPC" component={PcBuilderScreen} />
      <Tab.Screen name="More" component={MoreScreen} />
    </Tab.Navigator>
  )
}

export default function App() {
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
            </Stack.Navigator>
          </NavigationContainer>
        </CartProvider>
      </LocaleProvider>
    </SafeAreaProvider>
  )
}
