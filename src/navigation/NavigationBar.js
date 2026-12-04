import { Ionicons } from '@expo/vector-icons';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';

import { useManifestacoes } from '../context/ManifestacoesContext';
import ConfigScreen from '../screens/ConfigScreen';
import HomeScreen from '../screens/HomeScreen';
import NotificacoesScreen from '../screens/NotificacoesScreen';
import ReclamacoesScreen from '../screens/ReclamacoesScreen';

const Tab = createBottomTabNavigator();

const Icons = {
    Inicio: 'home-outline',
    Reclamacoes: 'document-text-outline',
    Notificacoes: 'notifications-outline',
    Ajustes: 'settings-outline',
};

export default function NavigationBar() {
    const { naoLidas } = useManifestacoes();

    return (
        <Tab.Navigator
            screenOptions={({ route }) => ({
                headerShown: false,
                tabBarActiveTintColor: '#20B77A',
                tabBarInactiveTintColor: '#718096',
                tabBarStyle: {
                    backgroundColor: '#ffffff',
                    borderTopColor: '#E2E8F0',
                    paddingTop: 8,
                    height: 75,
                },
                tabBarItemStyle: { paddingBottom: 4 },
                tabBarLabelStyle: { fontSize: 11, fontWeight: '500' },
                tabBarBadgeStyle: { backgroundColor: '#FF3B30', color: '#FFFFFF', fontSize: 10 },
                tabBarIcon: ({ color, focused }) => {
                    const iconName = Icons[route.name] || 'square-outline';
                    const name = focused ? iconName.replace('-outline', '') : iconName;
                    return <Ionicons name={name} size={22} color={color} />;
                },
            })}
        >
            <Tab.Screen name="Inicio" component={HomeScreen} options={{ title: 'Início' }} />
            <Tab.Screen name="Reclamacoes" component={ReclamacoesScreen} options={{ title: 'Reclamações' }} />
            <Tab.Screen
                name="Notificacoes"
                component={NotificacoesScreen}
                options={{ title: 'Notificações', tabBarBadge: naoLidas > 0 ? naoLidas : undefined }}
            />
            <Tab.Screen name="Ajustes" component={ConfigScreen} options={{ title: 'Ajustes' }} />
        </Tab.Navigator>
    );
}
