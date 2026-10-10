import React from 'react';
import { View, StatusBar, ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import colors from '../../styles/homeColors';
import { wp, CONTENT_MAX_WIDTH } from '../../utils/responsive';
import FormHeader from './FormHeader';
import FormFooter from './FormFooter';

// Squelette redessiné des écrans de configuration : header, contenu scrollable, bouton fixé en bas.
const FormScreenLayout = ({ title, subtitle, onBack, onStart, disabled, disabledLabel, keyboardShouldPersistTaps, children }) => (
  <SafeAreaView style={styles.container} edges={['left', 'right']}>
    <StatusBar barStyle="light-content" backgroundColor={colors.primaryDark} />
    <View style={styles.column}>
      <FormHeader title={title} subtitle={subtitle} onBack={onBack} />
      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps={keyboardShouldPersistTaps}
        contentContainerStyle={styles.content}
      >
        {children}
      </ScrollView>
      <FormFooter onPress={onStart} disabled={disabled} disabledLabel={disabledLabel} />
    </View>
  </SafeAreaView>
);

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bgLight },
  column: { flex: 1, width: '100%', maxWidth: CONTENT_MAX_WIDTH, alignSelf: 'center' },
  content: { padding: wp(16), gap: wp(10) },
});

export default FormScreenLayout;
