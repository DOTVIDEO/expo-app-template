import React from 'react';
import { View, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function TabBar({
  currentPage,
  onTabPress,
  onCenterPress,
  leftTabs = [],
  rightTabs = [],
}) {
  const insets = useSafeAreaInsets();

  const renderTab = (tab) => {
    const isActive = currentPage === tab.index;
    return (
      <TouchableOpacity
        key={tab.name}
        style={styles.tabButton}
        onPress={() => onTabPress(tab.index)}
        activeOpacity={0.6}
      >
        <Ionicons
          name={isActive ? tab.icon : `${tab.icon}-outline`}
          size={24}
          color={isActive ? '#111' : '#999'}
        />
      </TouchableOpacity>
    );
  };

  return (
    <View style={[styles.container, { paddingBottom: insets.bottom || 10 }]}>
      <View style={styles.bar}>
        {/* Left tabs */}
        <View style={styles.side}>
          {leftTabs.map(renderTab)}
        </View>

        {/* Center button */}
        <TouchableOpacity
          style={styles.centerButton}
          onPress={onCenterPress}
          activeOpacity={0.8}
        >
          <Ionicons name="add" size={28} color="#fff" />
        </TouchableOpacity>

        {/* Right tabs */}
        <View style={styles.side}>
          {rightTabs.map(renderTab)}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    alignItems: 'center',
    zIndex: 10,
  },
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 28,
    paddingHorizontal: 8,
    paddingVertical: 6,
    marginHorizontal: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 16,
    elevation: 8,
  },
  side: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-evenly',
  },
  tabButton: {
    width: 48,
    height: 48,
    justifyContent: 'center',
    alignItems: 'center',
  },
  centerButton: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: '#111',
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: 8,
  },
});
