import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import {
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
import { useManifestacoes } from '../context/ManifestacoesContext';

const NIVEIS = ['Aluno', 'Colaborador'];
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function iniciais(nome) {
  const partes = (nome || '').trim().split(/\s+/).filter(Boolean);
  if (partes.length === 0) return '?';
  const primeira = partes[0][0];
  const ultima = partes.length > 1 ? partes[partes.length - 1][0] : '';
  return (primeira + ultima).toUpperCase();
}

export default function EditarPerfilScreen({ navigation }) {
  const { usuario, atualizarUsuario } = useManifestacoes();

  const [nome, setNome] = useState(usuario?.nome ?? '');
  const [email, setEmail] = useState(usuario?.email ?? '');
  const [nivel, setNivel] = useState(usuario?.nivel ?? 'Aluno');
  const [foco, setFoco] = useState(null);
  const [erros, setErros] = useState({ nome: '', email: '' });

  const alterado =
    nome.trim() !== (usuario?.nome ?? '') ||
    email.trim() !== (usuario?.email ?? '') ||
    nivel !== (usuario?.nivel ?? 'Aluno');

  async function salvar() {
    const novosErros = {
      nome: nome.trim() ? '' : 'Nome é obrigatório.',
      email: !email.trim()
        ? 'E-mail é obrigatório.'
        : EMAIL_REGEX.test(email.trim())
        ? ''
        : 'Insira um e-mail válido.',
    };
    setErros(novosErros);
    if (novosErros.nome || novosErros.email) return;

    try {
      await atualizarUsuario({ nome: nome.trim(), nivel });
      Alert.alert('Perfil atualizado', 'Suas informações foram salvas.', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } catch {
      Alert.alert('Erro', 'Não foi possível salvar. Tente novamente.');
    }
  }

  function cancelar() {
    if (!alterado) return navigation.goBack();
    Alert.alert('Descartar alterações?', 'Suas alterações não foram salvas.', [
      { text: 'Continuar editando', style: 'cancel' },
      { text: 'Descartar', style: 'destructive', onPress: () => navigation.goBack() },
    ]);
  }

  function Campo({ rotulo, icone, valor, onChange, campo, erro, ...rest }) {
    return (
      <>
        <Text style={styles.label}>{rotulo}</Text>
        <View
          style={[
            styles.inputContainer,
            foco === campo && styles.inputFocado,
            !!erro && styles.inputErro,
          ]}
        >
          <Ionicons
            name={icone}
            size={20}
            color={erro ? '#ff3333' : foco === campo ? '#000' : '#666'}
            style={{ marginRight: 10 }}
          />
          <TextInput
            style={styles.input}
            value={valor}
            onChangeText={(t) => {
              onChange(t);
              if (erro) setErros((e) => ({ ...e, [campo]: '' }));
            }}
            onFocus={() => setFoco(campo)}
            onBlur={() => setFoco(null)}
            placeholderTextColor="#999"
            {...rest}
          />
        </View>
        {!!erro && <Text style={styles.erro}>{erro}</Text>}
      </>
    );
  }

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: '#FFFFFF' }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <StatusBar style="dark" />

      <ScrollView
        contentContainerStyle={styles.conteudo}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.avatarArea}>
          <View style={styles.avatar}>
            <Text style={styles.avatarTexto}>{iniciais(nome)}</Text>
          </View>
          <Text style={styles.avatarDica}>Suas iniciais são geradas a partir do nome</Text>
        </View>

        {Campo({
          rotulo: 'Nome completo',
          icone: 'person-outline',
          valor: nome,
          onChange: setNome,
          campo: 'nome',
          erro: erros.nome,
          placeholder: 'Seu nome',
          autoCapitalize: 'words',
        })}

        {Campo({
          rotulo: 'E-mail',
          icone: 'mail-outline',
          valor: email,
          onChange: setEmail,
          campo: 'email',
          erro: erros.email,
          placeholder: 'seu@email.com',
          autoCapitalize: 'none',
          keyboardType: 'email-address',
          editable: false,
        })}

        <Text style={styles.label}>Vínculo</Text>
        <View style={styles.segmentos}>
          {NIVEIS.map((n) => {
            const ativo = nivel === n;
            return (
              <TouchableOpacity
                key={n}
                style={[styles.segmento, ativo && styles.segmentoAtivo]}
                onPress={() => setNivel(n)}
                accessibilityRole="radio"
                accessibilityState={{ selected: ativo }}
              >
                {ativo && <Ionicons name="checkmark" size={16} color="#0F573A" />}
                <Text style={[styles.segmentoTexto, ativo && styles.segmentoTextoAtivo]}>{n}</Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <TouchableOpacity
          style={[styles.botao, !alterado && styles.botaoDesabilitado]}
          onPress={salvar}
          disabled={!alterado}
          activeOpacity={0.85}
        >
          <Text style={styles.botaoTexto}>Salvar alterações</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.botaoCancelar} onPress={cancelar} activeOpacity={0.85}>
          <Text style={styles.botaoCancelarTexto}>Cancelar</Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  conteudo: { paddingHorizontal: 26, paddingTop: 24, paddingBottom: 40 },
  avatarArea: { alignItems: 'center', marginBottom: 20 },
  avatar: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: VERDE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarTexto: { color: '#FFFFFF', fontSize: 32, fontWeight: 'bold' },
  avatarDica: { fontSize: 12, color: '#718096', marginTop: 10 },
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
  inputFocado: { borderColor: '#000000' },
  inputErro: { borderColor: '#ff3333', backgroundColor: '#FFF5F5' },
  input: { flex: 1, color: '#222', fontSize: 16, height: '100%' },
  erro: { color: '#ff3333', fontSize: 12, marginLeft: 4 },
  segmentos: { flexDirection: 'row', gap: 10, marginTop: 8 },
  segmento: {
    flex: 1,
    height: 46,
    flexDirection: 'row',
    gap: 6,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    backgroundColor: '#F8FAFC',
  },
  segmentoAtivo: { backgroundColor: '#D1F4E5', borderColor: VERDE },
  segmentoTexto: { fontSize: 14, color: '#44516A', fontWeight: '500' },
  segmentoTextoAtivo: { color: '#0F573A', fontWeight: '700' },
  botao: {
    height: 50,
    backgroundColor: VERDE,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 32,
  },
  botaoDesabilitado: { opacity: 0.5 },
  botaoTexto: { color: '#FFFFFF', fontSize: 16, fontWeight: 'bold' },
  botaoCancelar: {
    height: 50,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 12,
  },
  botaoCancelarTexto: { color: '#44516A', fontSize: 15, fontWeight: '600' },
});