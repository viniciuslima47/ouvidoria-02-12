import {
  EmailAuthProvider,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  reauthenticateWithCredential,
  signOut,
  updatePassword,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { auth, db } from '../services/firebase';

const Ctx = createContext(null);

const porDataDesc = (a, b) => (b.criadoEm || '').localeCompare(a.criadoEm || '');

export function traduzirErroFirebase(e) {
  switch (e?.code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'E-mail ou senha incorretos.';
    case 'auth/invalid-email':
      return 'Insira um e-mail válido.';
    case 'auth/email-already-in-use':
      return 'Já existe uma conta com este e-mail.';
    case 'auth/weak-password':
      return 'A senha é muito fraca.';
    case 'auth/requires-recent-login':
      return 'Faça login novamente para continuar.';
    case 'auth/too-many-requests':
      return 'Muitas tentativas. Tente novamente em instantes.';
    case 'auth/network-request-failed':
      return 'Sem conexão com a internet.';
    case 'permission-denied':
      return 'Você não tem permissão para esta ação.';
    default:
      return 'Algo deu errado. Tente novamente.';
  }
}

export function ManifestacoesProvider({ children }) {
  const [authUser, setAuthUser] = useState(null);
  const [carregando, setCarregando] = useState(true);
  const [usuario, setUsuario] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [manifestacoes, setManifestacoes] = useState([]);
  const [notificacoes, setNotificacoes] = useState([]);

  // 1) Estado de login
  useEffect(() => {
    return onAuthStateChanged(auth, (u) => {
      setAuthUser(u);
      setCarregando(false);
    });
  }, []);

  // Claim de administrador (definido pelo script scripts/setAdmin.js)
  useEffect(() => {
    if (!authUser) return setIsAdmin(false);
    authUser.getIdTokenResult().then((r) => setIsAdmin(!!r.claims.admin)).catch(() => setIsAdmin(false));
  }, [authUser]);

  const verTodas = isAdmin && usuario?.somenteMinhas === false;

  // 2) Listeners em tempo real (perfil, manifestações e notificações do usuário)
  const uid = authUser?.uid;
  useEffect(() => {
    if (!uid) {
      setUsuario(null);
      setManifestacoes([]);
      setNotificacoes([]);
      return;
    }

    const erro = (e) => console.warn('Firestore:', e.code, e.message);

    const offPerfil = onSnapshot(
      doc(db, 'usuarios', uid),
      (snap) => setUsuario({ uid, email: authUser.email, nivel: 'Aluno', ...snap.data() }),
      erro
    );

    // Filtra por uid (exigido pelas regras) e ordena no cliente (evita índice composto)
    const refManifestacoes = verTodas
      ? collection(db, 'manifestacoes')
      : query(collection(db, 'manifestacoes'), where('uid', '==', uid));
    const offManifestacoes = onSnapshot(
      refManifestacoes,
      (snap) => setManifestacoes(snap.docs.map((d) => ({ id: d.id, ...d.data() })).sort(porDataDesc)),
      erro
    );

    const offNotificacoes = onSnapshot(
      collection(db, 'usuarios', uid, 'notificacoes'),
      (snap) => setNotificacoes(snap.docs.map((d) => ({ id: d.id, ...d.data() })).sort(porDataDesc)),
      erro
    );

    return () => {
      offPerfil();
      offManifestacoes();
      offNotificacoes();
    };
  }, [uid, verTodas]);

  // ---------- Autenticação ----------
  const entrar = useCallback((email, senha) => signInWithEmailAndPassword(auth, email, senha), []);

  const cadastrar = useCallback(async ({ nome, email, senha, nivel }) => {
    const cred = await createUserWithEmailAndPassword(auth, email, senha);
    await setDoc(doc(db, 'usuarios', cred.user.uid), {
      nome,
      email,
      nivel,
      criadoEm: new Date().toISOString(),
    });
  }, []);

  const sair = useCallback(() => signOut(auth), []);
  const redefinirSenha = useCallback((email) => sendPasswordResetEmail(auth, email), []);

  const alterarSenha = useCallback(async (atual, nova) => {
    const u = auth.currentUser;
    await reauthenticateWithCredential(u, EmailAuthProvider.credential(u.email, atual));
    await updatePassword(u, nova);
  }, []);

  // ---------- Perfil ----------
  const atualizarUsuario = useCallback(
    async (dados) => {
      // email vem do Firebase Auth e não é editado aqui
      const { nome, nivel } = dados;
      await setDoc(doc(db, 'usuarios', uid), { nome, nivel }, { merge: true });
    },
    [uid]
  );

  const atualizarPreferencia = useCallback(
    (prefs) => setDoc(doc(db, 'usuarios', uid), prefs, { merge: true }),
    [uid]
  );

  // ---------- Manifestações ----------
  const adicionarManifestacao = useCallback(
    async (nova) => {
      const agora = new Date().toISOString();
      const batch = writeBatch(db);

      batch.set(doc(db, 'manifestacoes', nova.id), { ...nova, uid, criadoEm: agora });

      batch.set(doc(collection(db, 'usuarios', uid, 'notificacoes')), {
        tipo: 'registro',
        titulo: 'Manifestação registrada',
        mensagem: `Sua ${nova.tipo.toLowerCase()} "${nova.titulo}" foi recebida. Protocolo ${nova.protocolo}.`,
        criadoEm: agora,
        lida: false,
        manifestacaoId: nova.id,
      });

      await batch.commit();
    },
    [uid]
  );

  // Somente administrador: muda o status e avisa o dono da manifestação
  const atualizarStatus = useCallback(async (item, novoStatus) => {
    const batch = writeBatch(db);
    batch.update(doc(db, 'manifestacoes', item.id), { status: novoStatus });
    if (novoStatus !== 'Recebida' && item.uid) {
      batch.set(doc(collection(db, 'usuarios', item.uid, 'notificacoes')), {
        tipo: novoStatus === 'Concluída' ? 'concluida' : 'andamento',
        titulo: novoStatus === 'Concluída' ? 'Manifestação concluída' : 'Manifestação em andamento',
        mensagem: `Sua ${item.tipo.toLowerCase()} "${item.titulo}" agora está: ${novoStatus}. Protocolo ${item.protocolo}.`,
        criadoEm: new Date().toISOString(),
        lida: false,
        manifestacaoId: item.id,
      });
    }
    await batch.commit();
  }, []);

  // ---------- Notificações ----------
  const marcarComoLida = useCallback(
    (id) => updateDoc(doc(db, 'usuarios', uid, 'notificacoes', id), { lida: true }),
    [uid]
  );

  const marcarTodasComoLidas = useCallback(async () => {
    const batch = writeBatch(db);
    notificacoes.filter((n) => !n.lida).forEach((n) =>
      batch.update(doc(db, 'usuarios', uid, 'notificacoes', n.id), { lida: true })
    );
    await batch.commit();
  }, [uid, notificacoes]);

  const removerNotificacao = useCallback(
    (id) => deleteDoc(doc(db, 'usuarios', uid, 'notificacoes', id)),
    [uid]
  );

  const naoLidas = useMemo(() => notificacoes.filter((n) => !n.lida).length, [notificacoes]);

  const value = useMemo(
    () => ({
      authUser,
      carregando,
      usuario,
      isAdmin,
      alterarSenha,
      atualizarPreferencia,
      atualizarStatus,
      entrar,
      cadastrar,
      sair,
      redefinirSenha,
      atualizarUsuario,
      manifestacoes,
      adicionarManifestacao,
      notificacoes,
      naoLidas,
      marcarComoLida,
      marcarTodasComoLidas,
      removerNotificacao,
    }),
    [
      authUser, carregando, usuario, isAdmin, alterarSenha, atualizarPreferencia, atualizarStatus, manifestacoes, notificacoes, naoLidas,
      entrar, cadastrar, sair, redefinirSenha, atualizarUsuario, adicionarManifestacao,
      marcarComoLida, marcarTodasComoLidas, removerNotificacao,
    ]
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useManifestacoes() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useManifestacoes deve ser usado dentro de ManifestacoesProvider');
  return ctx;
}