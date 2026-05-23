import { Redirect } from 'expo-router';

// Ponto de entrada: redireciona para a tela de login enquanto autenticação não está implementada
export default function Index() {
  return <Redirect href="/(auth)/login" />;
}
