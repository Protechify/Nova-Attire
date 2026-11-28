import { StyleSheet, View } from 'react-native';

import { colors } from '../../constants/colors';

export default function ThreadRule({ style, tickCount = 24 }) {
  return (
    <View style={[styles.wrap, style]} accessibilityElementsHidden importantForAccessibility="no">
      <View style={styles.line} />
      <View style={styles.ticks}>
        {Array.from({ length: tickCount }).map((_, index) => (
          <View key={index} style={styles.tick} />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    width: '100%',
  },
  line: {
    height: 1,
    backgroundColor: colors.gold,
    opacity: 0.85,
  },
  ticks: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 2,
    height: 5,
  },
  tick: {
    width: 1,
    height: 5,
    backgroundColor: colors.gold,
    opacity: 0.55,
  },
});
