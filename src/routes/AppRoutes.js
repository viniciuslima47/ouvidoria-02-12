import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { ActivityIndicator, View } from "react-native";

import { useManifestacoes } from "../context/ManifestacoesContext";
import NavigationBar from "../navigation/NavigationBar";
import EditarPerfilScreen from "../screens/EditarPerfilScreen";
import LoginScreen from "../screens/LoginScreen";
import NovaManifestacaoScreen from "../screens/NovaManifestacao";
import SignUpScreen from "../screens/SignUpScreen";
import AlterarSenhaScreen from "../screens/AlterarSenhaScreen";
import ConfigScreen from "../screens/ConfigScreen";
import ReclamacoesScreen from "../screens/ReclamacoesScreen";

const Stack = createNativeStackNavigator();

const headerPadrao = {
  headerBackTitle: "",
  headerTintColor: "#111827",
  headerStyle: { backgroundColor: "#FFFFFF" },
  headerShadowVisible: false,
};

export default function AppRoutes() {
  const { authUser, carregando } = useManifestacoes();

  if (carregando) {
    return (
      <View
        style={{
          flex: 1,
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#FFFFFF",
        }}
      >
        <ActivityIndicator size='large' color='#20B77A' />
      </View>
    );
  }

  return (
    <Stack.Navigator>
      {authUser ? (
        <>
          <Stack.Screen
            name='Home'
            component={NavigationBar}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name='NovaManifestacao'
            component={NovaManifestacaoScreen}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name='EditarPerfil'
            component={EditarPerfilScreen}
            options={{ title: "Editar perfil", ...headerPadrao }}
          />
          <Stack.Screen
            name='Reclamacoes'
            component={ReclamacoesScreen}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name='Config'
            component={ConfigScreen}
            options={{ title: "Configurações", ...headerPadrao }}
          />
          <Stack.Screen
            name='AlterarSenha'
            component={AlterarSenhaScreen}
            options={{ title: "Alterar senha", ...headerPadrao }}
          />
        </>
      ) : (
        <>
          <Stack.Screen
            name='Login'
            component={LoginScreen}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name='SignUp'
            component={SignUpScreen}
            options={{ title: "Cadastro" }}
          />
        </>
      )}
    </Stack.Navigator>
  );
}
