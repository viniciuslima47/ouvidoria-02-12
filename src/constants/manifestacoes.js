export const VERDE = '#20B77A';

export const statusEstilo = {
  Recebida: { bg: '#DCE8FF', cor: '#3867D6', icone: 'mail-unread-outline' },
  'Em andamento': { bg: '#F0E1FF', cor: '#7329C9', icone: 'time-outline' },
  Concluída: { bg: '#DDF8E8', cor: '#16834B', icone: 'checkmark-circle-outline' },
};

export const tipoEstilo = {
  Reclamação: { cor: '#FF3B30', bg: '#FFE9E7', icone: 'alert-circle-outline' },
  Sugestão: { cor: '#315BFF', bg: '#E6ECFF', icone: 'bulb-outline' },
  Elogio: { cor: '#00A651', bg: '#DDF8E8', icone: 'heart-outline' },
};

export const etapas = ['Recebida', 'Em andamento', 'Concluída'];

export function formatarData(iso) {
  if (!iso) return '';
  return new Date(iso).toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}

export function tempoRelativo(iso) {
  if (!iso) return '';
  const min = Math.floor((Date.now() - new Date(iso).getTime()) / 60000);
  if (min < 1) return 'agora';
  if (min < 60) return `há ${min} min`;
  const h = Math.floor(min / 60);
  if (h < 24) return `há ${h} h`;
  const d = Math.floor(h / 24);
  if (d < 7) return `há ${d} ${d === 1 ? 'dia' : 'dias'}`;
  return formatarData(iso);
}
