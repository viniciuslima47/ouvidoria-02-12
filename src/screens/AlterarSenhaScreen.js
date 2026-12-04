import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { VERDE } from '../constants/manifestacoes';
import { traduzirErroFirebase, useManifestacoes } from '../context/ManifestacoesContext';

export default function AlterarSenhaScreen({ navigation }) {
  const { alterarSenha } = useManifestacoes();
  const [atual, setAtual] = useState('');
  const [nova, setNova] = useState('');
  const [confirmar, setConfirmar] = useState('');
  const [mostrar, setMostrar] = useState(false);
  const [erro, setErro] = useState('');
  const [salvando, setSalvando] = useState(false);

  async function salvar() {
    if (!atual || !nova || !confirmar) return setErro('Preencha todos os campos.');
    if (nova.length < 8) return setErro('A nova senha deve ter pelo menos 8 caracteres.');
    if (nova !== confirmar) return setErro('As senhas não coincidem.');
    if (nova === atual) return setErro('A nova senha deve ser diferente da atual.');

    setErro('');
    setSalvando(true);
    try {
      await alterarSenha(atual, nova);
      Alert.alert('Senha alterada', 'Sua senha foi atualizada com sucesso.', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } catch (e) {
      setErro(traduzirErroFirebase(e));
    } finally {
      setSalvando(false);
    }
  }

  const campo = (rotulo, valor, onChange) => (
    <>
      <Text style={styles.label}>{rotulo}</Text>
      <View style={styles.inputContainer}>
        <Ionicons name="lock-closed-outline" size={20} color="#666" style={{ marginRight: 10 }} />
        <TextInput
          style={styles.input}
          value={valor}
          onChangeText={(t) => { onChange(t); setErro(''); }}
          secureTextEntry={!mostrar}
          autoCapitalize="none"
          placeholderTextColor="#999"
        />
      </View>
    </>
  );

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: '#FFFFFF' }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <StatusBar style="dark" />
      <ScrollView contentContainerStyle={styles.conteudo} keyboardShouldPersistTaps="handled">
        {campo('Senha atual', atual, setAtual)}
        {campo('Nova senha', nova, setNova)}
        {campo('Confirmar nova senha', confirmar, setConfirmar)}

        <TouchableOpacity style={styles.mostrar} onPress={() => setMostrar(!mostrar)}>
          <Ionicons name={mostrar ? 'eye-off-outline' : 'eye-outline'} size={18} color="#666" />
          <Text style={styles.mostrarTexto}>{mostrar ? 'Ocultar senhas' : 'Mostrar senhas'}</Text>
        </TouchableOpacity>

        {!!erro && <Text style={styles.erro}>{erro}</Text>}

        <TouchableOpacity
          style={[styles.botao, salvando && { opacity: 0.6 }]}
          onPress={salvar}
          disabled={salvando}
        >
          {salvando ? <ActivityIndicator color="#FFF" /> : <Text style={styles.botaoTexto}>Alterar senha</Text>}
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  conteudo: { paddingHorizontal: 26, paddingTop: 24, paddingBottom: 40 },
  label: { fontSize: 15, color: '#333', fontWeight: '500', marginTop: 14 },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    height: 50,
    marginVertical: 6,
    paddingHorizontal: 15,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
  },
  input: { flex: 1, color: '#222', fontSize: 16, height: '100%' },
  mostrar: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 8 },
  mostrarTexto: { color: '#666', fontSize: 13 },
  erro: { color: '#ff3333', fontSize: 13, marginTop: 12 },
  botao: {
    height: 50,
    backgroundColor: VERDE,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 28,
  },
  botaoTexto: { color: '#FFFFFF', fontSize: 16, fontWeight: 'bold' },
});