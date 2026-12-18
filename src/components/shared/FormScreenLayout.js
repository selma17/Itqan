import React from 'react';
import { View, StatusBar, ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import colors from '../../styles/homeColors';
import { wp, CONTENT_MAX_WIDTH } from '../../utils/responsive';
import FormHeader from './FormHeader';
import FormFooter from './FormFooter';
import WideBackdrop from './WideBackdrop';

// overlap : la première carte déborde de ce nombre de pixels sur le header (qui s'étend en conséquence).
// Squelette redessiné des écrans de configuration : header, contenu scrollable, bouton fixé en bas.
const FormScreenLayout = ({ title, subtitle, onBack, onStart, disabled, disabledLabel, startLabel, overlap = 0, headerChildren, keyboardShouldPersistTaps, children }) => (
  <SafeAreaView style={styles.container} edges={['left', 'right']}>
    <WideBackdrop />
    <StatusBar barStyle="light-content" backgroundColor={colors.primaryDark} />
    <View style={styles.column}>
      <FormHeader
        title={title}
        subtitle={subtitle}
        onBack={onBack}
        extraBottom={overlap ? overlap + wp(16) : 0}
      >
        {headerChildren}
      </FormHeader>
      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps={keyboardShouldPersistTaps}
        style={overlap ? { marginTop: -overlap } : null}
        contentContainerStyle={[styles.content, overlap ? { paddingTop: 0 } : null]}
      >
        {children}
      </ScrollView>
      <FormFooter onPress={onStart} disabled={disabled} disabledLabel={disabledLabel} label={startLabel} />
    </View>
  </SafeAreaView>
);

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bgLight },
  column: { flex: 1, width: '100%', maxWidth: CONTENT_MAX_WIDTH, alignSelf: 'center' },
  content: { padding: wp(16), gap: wp(10) },
});

export default FormScreenLayout;
