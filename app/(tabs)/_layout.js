import React, { useState, useCallback, useRef } from 'react';
import { View, StyleSheet, Animated } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import TabBar from '../../components/layout/TabBar';

// Import screen components
import HomeScreen from './index';
import ExploreScreen from './explore';
import MessagesScreen from './messages';
import ProfileScreen from './profile';

const LEFT_TABS = [
  { name: 'index', icon: 'home', index: 0 },
  { name: 'explore', icon: 'compass', index: 1 },
];
const RIGHT_TABS = [
  { name: 'messages', icon: 'chatbubble-ellipses', index: 2 },
  { name: 'profile', icon: 'person', index: 3 },
];

export default function TabLayout() {
  const [currentPage, setCurrentPage] = useState(0);
  const fadeAnims = useRef([0, 1, 2, 3].map((i) => new Animated.Value(i === 0 ? 1 : 0))).current;

  const handleTabPress = useCallback((index) => {
    if (index === currentPage) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    Animated.parallel([
      Animated.timing(fadeAnims[currentPage], {
        toValue: 0,
        duration: 150,
        useNativeDriver: true,
      }),
      Animated.timing(fadeAnims[index], {
        toValue: 1,
        duration: 150,
        useNativeDriver: true,
      }),
    ]).start();
    setCurrentPage(index);
  }, [currentPage]);

  const handleCenterPress = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    // TODO: Handle center button action (e.g., open a drawer, create new item)
  }, []);

  const screens = [
    <HomeScreen key="home" isVisible={currentPage === 0} />,
    <ExploreScreen key="explore" isVisible={currentPage === 1} />,
    <MessagesScreen key="messages" isVisible={currentPage === 2} />,
    <ProfileScreen key="profile" isVisible={currentPage === 3} />,
  ];

  return (
    <View style={styles.container}>
      {screens.map((screen, i) => (
        <Animated.View
          key={i}
          style={[styles.page, i !== 0 && styles.absolute, { opacity: fadeAnims[i] }]}
          pointerEvents={i === currentPage ? 'auto' : 'none'}
        >
          {screen}
        </Animated.View>
      ))}

      <LinearGradient
        colors={['#fff', 'rgba(255,255,255,0)']}
        style={styles.topGradient}
        pointerEvents="none"
      />
      <LinearGradient
        colors={['rgba(255,255,255,0)', '#fff']}
        style={styles.bottomGradient}
        pointerEvents="none"
      />

      <TabBar
        currentPage={currentPage}
        onTabPress={handleTabPress}
        onCenterPress={handleCenterPress}
        leftTabs={LEFT_TABS}
        rightTabs={RIGHT_TABS}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  page: {
    flex: 1,
  },
  absolute: {
    ...StyleSheet.absoluteFillObject,
  },
  topGradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 90,
    zIndex: 1,
  },
  bottomGradient: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 140,
    zIndex: 0,
  },
});
