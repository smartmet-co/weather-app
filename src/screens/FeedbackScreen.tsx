import React from 'react';
import { View, StyleSheet, Linking, Platform, ScrollView } from 'react-native';
import { useTheme } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { Config } from '@config';

import AccessibleTouchableOpacity from '@components/common/AccessibleTouchableOpacity';
import Text from '@components/common/AppText';
import Icon from '@assets/Icon';

import { trackMatomoEvent } from '@utils/matomo';
import { REGULAR_FONT, BOLD_FONT } from '@assets/constants';

const FeedbackScreen: React.FC = () => {
  const { t, i18n } = useTranslation('feedback');
  const { colors } = useTheme();

  const feedback = Config.get('feedback');
  const isIOS = Platform.OS === 'ios';

  // Sections without a configured url are not rendered
  const sections = [
    {
      id: 'guide',
      title: t('guideTitle'),
      body: t('guideBody'),
      button: t('guideButton'),
      url: feedback?.guideUrl?.[i18n.language],
    },
    {
      // Only the store of the current platform is shown
      id: 'store',
      title: t('rateTitle'),
      body: t('rateBody'),
      button: isIOS ? t('appStoreButton') : t('googlePlayButton'),
      url: isIOS ? feedback?.storeUrls?.ios : feedback?.storeUrls?.android,
    },
    {
      id: 'pqrsdf',
      title: t('pqrsdfTitle'),
      body: t('pqrsdfBody'),
      button: t('pqrsdfButton'),
      url: feedback?.pqrsdfUrl?.[i18n.language],
    },
  ];

  const openUrl = (url: string) => {
    trackMatomoEvent('User action', 'Settings', 'Open URL - ' + url);
    Linking.openURL(url).catch(() => {});
  };

  return (
    <ScrollView
      testID="feedback_view"
      contentContainerStyle={styles.container}>
      {sections.map(({ id, title, body, button, url }) =>
        url ? (
          <View key={id} style={styles.section}>
            <Text
              accessibilityRole="header"
              style={[styles.title, { color: colors.text }]}>
              {title}
            </Text>
            <Text style={[styles.text, { color: colors.text }]}>{body}</Text>
            <AccessibleTouchableOpacity
              testID={`feedback_${id}_button`}
              style={styles.buttonWrapper}
              accessibilityRole="link"
              accessibilityHint={t('openLinkHint')}
              onPress={() => openUrl(url)}>
              <View style={[styles.button, { borderColor: colors.text }]}>
                <Text style={[styles.buttonText, { color: colors.text }]}>
                  {button}
                </Text>
                <Icon
                  name="open-in-new"
                  style={[styles.withMarginLeft, { color: colors.text }]}
                />
              </View>
            </AccessibleTouchableOpacity>
          </View>
        ) : null
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 20,
  },
  section: {
    marginBottom: 28,
  },
  title: {
    fontSize: 16,
    fontFamily: BOLD_FONT,
    marginBottom: 4,
  },
  text: {
    fontSize: 16,
    fontFamily: REGULAR_FONT,
    marginBottom: 16,
  },
  buttonWrapper: {
    alignSelf: 'center',
  },
  button: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: 44,
    minWidth: 240,
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderWidth: 2,
    borderRadius: 24,
  },
  buttonText: {
    flexShrink: 1,
    fontSize: 16,
    fontFamily: REGULAR_FONT,
  },
  withMarginLeft: {
    marginLeft: 8,
  },
});

export default FeedbackScreen;
