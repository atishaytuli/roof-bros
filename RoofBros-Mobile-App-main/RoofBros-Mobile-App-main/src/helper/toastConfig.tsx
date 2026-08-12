import React from 'react';
import { View, StyleSheet, Dimensions, TouchableOpacity } from 'react-native';
import Toast from 'react-native-toast-message';
import AppText from '../components/AppText';
import { colors } from '../themes/colors';
import { fontFamily } from '../assets/fontFamily';
import fontSizes from '../themes/fontSizes';

const { width } = Dimensions.get('window');

export const toastConfig = {
  success: ({ text1, text2 }: any) => (
    <View style={[styles.toastContainer, styles.successToast]}>
      <View style={styles.textContainer}>
        {text1 ? <AppText style={styles.text1}>{text1}</AppText> : null}
        {text2 ? <AppText style={styles.text2}>{text2}</AppText> : null}
      </View>
    </View>
  ),
  error: ({ text1, text2 }: any) => (
    <View style={[styles.toastContainer, styles.errorToast]}>
      <View style={styles.textContainer}>
        {text1 ? <AppText style={styles.text1}>{text1}</AppText> : null}
        {text2 ? <AppText style={styles.text2}>{text2}</AppText> : null}
      </View>
    </View>
  ),
  info: ({ text1, text2 }: any) => (
    <View style={[styles.toastContainer, styles.infoToast]}>
      <View style={styles.textContainer}>
        {text1 ? <AppText style={styles.text1}>{text1}</AppText> : null}
        {text2 ? <AppText style={styles.text2}>{text2}</AppText> : null}
      </View>
    </View>
  ),
};

const styles = StyleSheet.create({
  toastContainer: {
    width: width * 0.9,
    backgroundColor: '#121212', // Dark premium background
    borderWidth: 1.5,
    borderColor: '#1F1F1F', // Subtle border
    borderRadius: 12,
    paddingVertical: 20,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.3)',
  },
  successToast: {
    borderLeftWidth: 4,
    borderLeftColor: colors.accent, // Brand Accent for success accents
  },
  errorToast: {
    borderLeftWidth: 4,
    borderLeftColor: colors.accent, // Brand Accent for error accents
  },
  infoToast: {
    borderLeftWidth: 4,
    borderLeftColor: colors.muted,
  },
  textContainer: {
    flex: 1,
    justifyContent: 'center',
  },
  text1: {
    fontSize: fontSizes.f15,
    fontFamily: fontFamily.medium,
    color: colors.ground,
    lineHeight: 18,
  },
  text2: {
    fontSize: fontSizes.f13,
    fontFamily: fontFamily.regular,
    color: colors.muted,
    marginTop: 4,
    lineHeight: 15,
  },
});
