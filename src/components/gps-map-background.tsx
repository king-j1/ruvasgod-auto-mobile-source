
import { useEffect, useRef } from 'react';
import {
  Animated,
  Easing,
  StyleSheet,
  View,
} from 'react-native';

type GPSMapBackgroundProps = {
  opacity?: number;
};

export function GPSMapBackground({
  opacity = 1,
}: GPSMapBackgroundProps) {
  const pulse = useRef(new Animated.Value(0)).current;
  const routeMotion = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const pulseAnimation = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 1,
          duration: 1600,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(pulse, {
          toValue: 0,
          duration: 1600,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ]),
    );

    const routeAnimation = Animated.loop(
      Animated.timing(routeMotion, {
        toValue: 1,
        duration: 6000,
        easing: Easing.linear,
        useNativeDriver: true,
      }),
    );

    pulseAnimation.start();
    routeAnimation.start();

    return () => {
      pulseAnimation.stop();
      routeAnimation.stop();
    };
  }, [pulse, routeMotion]);

  const pulseScale = pulse.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 2.6],
  });

  const pulseOpacity = pulse.interpolate({
    inputRange: [0, 1],
    outputRange: [0.65, 0.05],
  });

  const routeTranslate = routeMotion.interpolate({
    inputRange: [0, 1],
    outputRange: [-100, 100],
  });

  return (
    <View
      pointerEvents="none"
      accessible={false}
      style={[
        StyleSheet.absoluteFill,
        styles.map,
        { opacity },
      ]}
    >
      {/* Light GPS street grid */}
      <View style={styles.streetGrid}>
        {Array.from({ length: 9 }, (_, index) => (
          <View
            key={`street-${index}`}
            style={[
              styles.street,
              {
                top: `${index * 13}%` as `${number}%`,
                transform: [
                  { rotate: index % 2 ? '-7deg' : '7deg' },
                ],
              },
            ]}
          />
        ))}

        {Array.from({ length: 7 }, (_, index) => (
          <View
            key={`cross-${index}`}
            style={[
              styles.crossStreet,
              {
                left: `${index * 17}%` as `${number}%`,
                transform: [
                  { rotate: index % 2 ? '19deg' : '-19deg' },
                ],
              },
            ]}
          />
        ))}
      </View>

      {/* Pale map blocks */}
      <View style={[styles.block, styles.blockOne]} />
      <View style={[styles.block, styles.blockTwo]} />
      <View style={[styles.block, styles.blockThree]} />
      <View style={[styles.block, styles.blockFour]} />

      {/* Gold GPS route */}
      <View style={styles.routeBase} />

      <Animated.View
        style={[
          styles.routeHighlight,
          { transform: [{ translateX: routeTranslate }] },
        ]}
      />

      {/* Animated current location */}
      <View style={styles.tracker}>
        <Animated.View
          style={[
            styles.pulseRing,
            {
              opacity: pulseOpacity,
              transform: [{ scale: pulseScale }],
            },
          ]}
        />
        <View style={styles.trackerDot} />
      </View>

      <View style={styles.secondaryMarker}>
        <View style={styles.secondaryDot} />
      </View>

      <View style={styles.tertiaryMarker}>
        <View style={styles.secondaryDot} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  map: {
    backgroundColor: '#F4F1E8',
    overflow: 'hidden',
  },
  streetGrid: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  street: {
    position: 'absolute',
    left: '-10%',
    width: '120%',
    height: 1,
    backgroundColor: '#D5D8DC',
  },
  crossStreet: {
    position: 'absolute',
    top: '-20%',
    height: '140%',
    width: 1,
    backgroundColor: '#D5D8DC',
  },
  block: {
    position: 'absolute',
    backgroundColor: '#EAE6D8',
    borderColor: '#DCD8C8',
    borderWidth: 1,
    borderRadius: 8,
  },
  blockOne: {
    left: '8%',
    top: '13%',
    width: 85,
    height: 54,
  },
  blockTwo: {
    right: '12%',
    top: '24%',
    width: 110,
    height: 70,
  },
  blockThree: {
    left: '15%',
    bottom: '20%',
    width: 115,
    height: 65,
  },
  blockFour: {
    right: '8%',
    bottom: '12%',
    width: 75,
    height: 95,
  },
  routeBase: {
    position: 'absolute',
    left: '-10%',
    top: '55%',
    width: '125%',
    height: 5,
    borderRadius: 4,
    backgroundColor: '#E4CE97',
    transform: [{ rotate: '-24deg' }],
  },
  routeHighlight: {
    position: 'absolute',
    left: '15%',
    top: '55%',
    width: '70%',
    height: 2,
    borderRadius: 4,
    backgroundColor: '#C9A227',
    transform: [{ rotate: '-24deg' }],
  },
  tracker: {
    position: 'absolute',
    left: '48%',
    top: '47%',
    width: 18,
    height: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pulseRing: {
    position: 'absolute',
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 2,
    borderColor: '#C9A227',
  },
  trackerDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#C9A227',
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  secondaryMarker: {
    position: 'absolute',
    top: '29%',
    right: '23%',
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#0F1B2D',
    alignItems: 'center',
    justifyContent: 'center',
  },
  tertiaryMarker: {
    position: 'absolute',
    bottom: '22%',
    left: '24%',
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#0F1B2D',
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#FFFFFF',
  },
});
