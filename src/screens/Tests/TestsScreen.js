import React from 'react';
import { View, TouchableOpacity, StatusBar, ScrollView } from 'react-native';
import { Text } from '../../components/shared/AppText';
import { SafeAreaView } from 'react-native-safe-area-context';
import colors from '../../styles/homeColors';
import { Icon } from '../../icones';
import { wp } from '../../utils/responsive';
import useTests from './useTests';
import { TEST_CARDS, CUSTOM_CARD, SIMILAR_CARD } from './testCards';
import styles, { SELECTED_ICON_COLOR } from './styles';
import WideBackdrop from '../../components/shared/WideBackdrop';

const Radio = ({ selected }) => (
  <View style={[styles.radio, selected && styles.radioSelected]} />
);

const TestCard = ({ card, selected, onPress }) => (
  <TouchableOpacity
    style={[styles.card, selected && styles.cardSelected]}
    onPress={onPress}
    activeOpacity={0.85}
  >
    <View style={styles.cardTop}>
      <View style={[styles.iconBox, selected && styles.iconBoxSelected]}>
        <Icon name={card.icon} size={wp(20)} color={selected ? SELECTED_ICON_COLOR : colors.primary} />
      </View>
      <Radio selected={selected} />
    </View>
    <View>
      <Text style={[styles.cardTitle, selected && styles.textSelected]}>{card.title}</Text>
      <Text style={[styles.cardDescription, selected && styles.descriptionSelected]}>
        {card.description}
      </Text>
    </View>
  </TouchableOpacity>
);

const CustomCard = ({ card, selected, onPress }) => (
  <TouchableOpacity
    style={[styles.customCard, selected && styles.customCardSelected]}
    onPress={onPress}
    activeOpacity={0.85}
  >
    <View style={[styles.iconBox, styles.customIconBox]}>
      <Icon name={card.icon} size={wp(18)} color={colors.primaryDark} />
    </View>
    <View style={styles.customText}>
      <Text style={styles.cardTitle}>{card.title}</Text>
      <Text style={styles.cardDescription}>{card.description}</Text>
    </View>
    <Radio selected={selected} />
  </TouchableOpacity>
);

const TestsScreen = ({ navigation }) => {
  const { riwayaName, selectedRoute, selectRoute, continueToTest, backToMain } = useTests(navigation);
  const selected = [...TEST_CARDS, SIMILAR_CARD, CUSTOM_CARD].find(c => c.route === selectedRoute);

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right', 'bottom']}>
      <WideBackdrop />
      <StatusBar barStyle="dark-content" backgroundColor={colors.bgLight} />

      <View style={styles.column}>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
          <View style={styles.topRow}>
            <TouchableOpacity style={styles.backButton} onPress={backToMain} activeOpacity={0.7}>
              <Icon name="close" size={wp(20)} color={colors.primary} />
            </TouchableOpacity>
            <View style={styles.riwaya}>
              <View style={styles.riwayaDot} />
              <Text style={styles.riwayaText}>رواية {riwayaName}</Text>
            </View>
          </View>

          <Text style={styles.title}>مواضع في القرآن الكريم</Text>
          <Text style={styles.subtitle}>من أين تريد أن تختبر؟</Text>

          <View style={styles.grid}>
            {TEST_CARDS.map(card => (
              <TestCard
                key={card.route}
                card={card}
                selected={card.route === selectedRoute}
                onPress={() => selectRoute(card.route)}
              />
            ))}
            <CustomCard
              card={SIMILAR_CARD}
              selected={SIMILAR_CARD.route === selectedRoute}
              onPress={() => selectRoute(SIMILAR_CARD.route)}
            />
            <CustomCard
              card={CUSTOM_CARD}
              selected={CUSTOM_CARD.route === selectedRoute}
              onPress={() => selectRoute(CUSTOM_CARD.route)}
            />
          </View>
        </ScrollView>

        <View style={styles.footer}>
          <TouchableOpacity style={styles.continueButton} onPress={continueToTest} activeOpacity={0.85}>
            <Icon name="arrow-left" size={wp(18)} color={colors.goldButton} />
            <View style={styles.continueText}>
              <Text style={styles.continueTitle}>متابعة</Text>
              <Text style={styles.continueSub}>{selected.short}</Text>
            </View>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
};

export default TestsScreen;
