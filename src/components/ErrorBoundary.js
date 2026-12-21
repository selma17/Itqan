// src/components/ErrorBoundary.js
// Écran de secours affiché quand une erreur JavaScript survient, au lieu de fermer l'app.
// Il attrape les erreurs de rendu (componentDidCatch) et les erreurs fatales
// remontées par le gestionnaire global (voir utils/errorReporting.js).
// Le bouton « إعادة المحاولة » remonte toute l'arborescence de l'app.
import React from 'react';
import { View, TouchableOpacity, StyleSheet } from 'react-native';
import { Text } from './shared/AppText';
import { onFatalError, recordError } from '../utils/errorReporting';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, resetKey: 0 };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidMount() {
    this.unsubscribe = onFatalError(() => this.setState({ hasError: true }));
  }

  componentWillUnmount() {
    this.unsubscribe?.();
  }

  componentDidCatch(error, info) {
    recordError(error, { source: 'render', componentStack: String(info?.componentStack ?? '').slice(0, 1000) });
  }

  retry = () => {
    this.setState((s) => ({ hasError: false, resetKey: s.resetKey + 1 }));
  };

  render() {
    if (this.state.hasError) {
      return (
        <View style={styles.container}>
          <Text style={styles.title}>عذراً، حدث خطأ غير متوقع</Text>
          <Text style={styles.message}>لم تُفقد بياناتك. يمكنك المتابعة بالضغط على الزر أدناه.</Text>
          <TouchableOpacity style={styles.button} onPress={this.retry} activeOpacity={0.85}>
            <Text style={styles.buttonText}>إعادة المحاولة</Text>
          </TouchableOpacity>
        </View>
      );
    }
    // La clé force un remontage complet après « réessayer ».
    return <React.Fragment key={this.state.resetKey}>{this.props.children}</React.Fragment>;
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
    backgroundColor: '#f8f6f0',
    gap: 16,
  },
  title: { fontSize: 20, fontWeight: 'bold', color: '#2d5a3e', textAlign: 'center' },
  message: { fontSize: 15, color: '#555', textAlign: 'center', lineHeight: 24 },
  button: {
    marginTop: 8,
    backgroundColor: '#2d5a3e',
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 28,
  },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
});

export default ErrorBoundary;
