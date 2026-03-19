import React, { useEffect, useRef } from 'react';
import {
  Animated,
  Dimensions,
  Image,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const DRAWER_WIDTH = 280;
const { width: SCREEN_WIDTH } = Dimensions.get('window');

export interface DrawerItem {
  icon: string;
  label: string;
  onPress: () => void;
  badge?: number;
  danger?: boolean;
}

interface DrawerUser {
  first_name: string;
  last_name: string;
  email: string;
  avatar?: string;
}

interface DrawerMenuProps {
  visible: boolean;
  onClose: () => void;
  items: DrawerItem[];
  user: DrawerUser | null;
}

function getInitials(firstName: string, lastName: string): string {
  const a = firstName?.[0] ?? '';
  const b = lastName?.[0] ?? '';
  return (a + b).toUpperCase() || '?';
}

export function DrawerMenu({ visible, onClose, items, user }: DrawerMenuProps) {
  const insets = useSafeAreaInsets();

  // translateX: -DRAWER_WIDTH (closed) → 0 (open)
  const translateX = useRef(new Animated.Value(-DRAWER_WIDTH)).current;
  // Overlay opacity: 0 → 1
  const overlayOpacity = useRef(new Animated.Value(0)).current;
  // Whether to render at all (so we can defer unmounting until animation ends)
  const [mounted, setMounted] = React.useState(visible);

  useEffect(() => {
    if (visible) {
      setMounted(true);
      Animated.parallel([
        Animated.spring(translateX, {
          toValue: 0,
          useNativeDriver: true,
          damping: 22,
          stiffness: 200,
          mass: 0.8,
        }),
        Animated.timing(overlayOpacity, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.spring(translateX, {
          toValue: -DRAWER_WIDTH,
          useNativeDriver: true,
          damping: 22,
          stiffness: 200,
          mass: 0.8,
        }),
        Animated.timing(overlayOpacity, {
          toValue: 0,
          duration: 180,
          useNativeDriver: true,
        }),
      ]).start(({ finished }) => {
        if (finished) setMounted(false);
      });
    }
  }, [visible]);

  if (!mounted) return null;

  const fullName = user ? `${user.first_name} ${user.last_name}`.trim() : '';

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
      {/* Dark overlay — tapping it closes the drawer */}
      <Animated.View
        style={[
          StyleSheet.absoluteFill,
          { backgroundColor: 'rgba(0,0,0,0.6)', opacity: overlayOpacity },
        ]}
        pointerEvents={visible ? 'auto' : 'none'}
      >
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityLabel="Fermer le menu" />
      </Animated.View>

      {/* Drawer panel */}
      <Animated.View
        style={[
          styles.drawer,
          {
            paddingTop: insets.top + 8,
            paddingBottom: insets.bottom + 16,
            transform: [{ translateX }],
          },
        ]}
      >
        {/* Close button */}
        <TouchableOpacity
          onPress={onClose}
          style={styles.closeButton}
          accessibilityLabel="Fermer le menu"
          accessibilityRole="button"
          hitSlop={{ top: 4, bottom: 4, left: 4, right: 4 }}
        >
          <MaterialCommunityIcons name="close" size={20} color="#94a3b8" />
        </TouchableOpacity>

        {/* User block */}
        {user && (
          <View style={styles.userBlock}>
            <View style={styles.avatarContainer}>
              {user.avatar ? (
                <Image
                  source={{ uri: user.avatar }}
                  style={styles.avatarImage}
                  accessibilityLabel={fullName || 'Avatar'}
                />
              ) : (
                <Text style={styles.avatarInitials}>{getInitials(user.first_name, user.last_name)}</Text>
              )}
            </View>
            <View style={{ flex: 1, marginLeft: 12 }}>
              <Text style={styles.userName} numberOfLines={1}>{fullName}</Text>
              <Text style={styles.userEmail} numberOfLines={1}>{user.email}</Text>
            </View>
          </View>
        )}

        {/* Divider */}
        <View style={styles.divider} />

        {/* Navigation items */}
        <View style={styles.itemsContainer}>
          {items.map((item, index) => (
            <TouchableOpacity
              key={`drawer-item-${index}`}
              onPress={() => {
                onClose();
                // Slight delay so drawer animates out before navigation
                setTimeout(item.onPress, 60);
              }}
              style={[styles.menuItem, item.danger && styles.menuItemDanger]}
              accessibilityRole="button"
              accessibilityLabel={item.label}
            >
              <View style={[styles.iconWrap, item.danger && styles.iconWrapDanger]}>
                <MaterialCommunityIcons
                  name={item.icon as never}
                  size={20}
                  color={item.danger ? '#f87171' : '#06B6D4'}
                />
              </View>
              <Text style={[styles.menuLabel, item.danger && styles.menuLabelDanger]}>
                {item.label}
              </Text>
              {item.badge != null && item.badge > 0 && (
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>{item.badge > 99 ? '99+' : item.badge}</Text>
                </View>
              )}
              {!item.danger && (
                <MaterialCommunityIcons name="chevron-right" size={16} color="#334155" />
              )}
            </TouchableOpacity>
          ))}
        </View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  drawer: {
    position: 'absolute',
    top: 0,
    left: 0,
    bottom: 0,
    width: DRAWER_WIDTH,
    backgroundColor: '#0a1628',
    borderRightWidth: 1,
    borderRightColor: 'rgba(6,182,212,0.18)',
    shadowColor: '#000',
    shadowOffset: { width: 4, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 16,
    elevation: 20,
  },
  closeButton: {
    alignSelf: 'flex-end',
    marginRight: 16,
    marginBottom: 8,
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.06)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  userBlock: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  avatarContainer: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: 'rgba(6,182,212,0.15)',
    borderWidth: 2,
    borderColor: 'rgba(6,182,212,0.35)',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  avatarImage: {
    width: 52,
    height: 52,
  },
  avatarInitials: {
    color: '#06B6D4',
    fontWeight: '700',
    fontSize: 18,
  },
  userName: {
    color: '#f0f8ff',
    fontWeight: '700',
    fontSize: 15,
    letterSpacing: -0.2,
  },
  userEmail: {
    color: '#64748b',
    fontSize: 12,
    marginTop: 2,
  },
  divider: {
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.07)',
    marginHorizontal: 16,
    marginVertical: 8,
  },
  itemsContainer: {
    flex: 1,
    paddingHorizontal: 8,
    gap: 2,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderRadius: 12,
    gap: 12,
  },
  menuItemDanger: {
    marginTop: 8,
  },
  iconWrap: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: 'rgba(6,182,212,0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconWrapDanger: {
    backgroundColor: 'rgba(248,113,113,0.12)',
  },
  menuLabel: {
    flex: 1,
    color: '#cbd5e1',
    fontSize: 15,
    fontWeight: '500',
  },
  menuLabelDanger: {
    color: '#f87171',
  },
  badge: {
    backgroundColor: '#ef4444',
    borderRadius: 8,
    minWidth: 20,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  badgeText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: '700',
  },
});
