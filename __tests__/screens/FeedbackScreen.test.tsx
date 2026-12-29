import './screenTestMocks';

import React from 'react';
import { Linking, Platform } from 'react-native';
import { fireEvent, render } from '@testing-library/react-native';

import FeedbackScreen from '../../src/screens/FeedbackScreen';
import {
  mockConfigGet,
  mockTrackMatomoEvent,
  resetScreenMocks,
} from './screenTestMocks';

describe('FeedbackScreen', () => {
  const originalOS = Platform.OS;

  beforeEach(() => {
    resetScreenMocks();
    jest.spyOn(Linking, 'openURL').mockResolvedValue(undefined as any);
  });

  afterEach(() => {
    Platform.OS = originalOS;
  });

  const expectButtonOpensUrl = (testID: string, url: string) => {
    const { getByTestId } = render(<FeedbackScreen />);

    fireEvent.press(getByTestId(testID));

    expect(Linking.openURL).toHaveBeenCalledWith(url);
    expect(mockTrackMatomoEvent).toHaveBeenCalledWith(
      'User action',
      'Settings',
      `Open URL - ${url}`
    );
  };

  it('opens the configured localized guide link', () => {
    expectButtonOpensUrl(
      'feedback_guide_button',
      'https://example.test/guide-en'
    );
  });

  it('opens the configured localized PQRSDF link', () => {
    expectButtonOpensUrl(
      'feedback_pqrsdf_button',
      'https://example.test/pqrsdf-en'
    );
  });

  it('opens App Store on iOS', () => {
    Platform.OS = 'ios';
    expectButtonOpensUrl(
      'feedback_store_button',
      'https://example.test/app-store'
    );
  });

  it('opens Google Play Store on Android', () => {
    Platform.OS = 'android';
    expectButtonOpensUrl(
      'feedback_store_button',
      'https://example.test/google-play'
    );
  });

  it('hides sections without a configured url', () => {
    mockConfigGet.mockReturnValue({
      enabled: true,
      guideUrl: { en: 'https://example.test/guide-en' },
      storeUrls: { android: '', ios: '' },
    });

    const { getByTestId, queryByTestId, queryByText } = render(
      <FeedbackScreen />
    );

    expect(getByTestId('feedback_guide_button')).toBeTruthy();
    expect(queryByTestId('feedback_store_button')).toBeNull();
    expect(queryByText(/rateTitle/)).toBeNull();
    expect(queryByTestId('feedback_pqrsdf_button')).toBeNull();
    expect(queryByText(/pqrsdfTitle/)).toBeNull();
  });
});
