import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import { CheckCircle, XCircle, Info, AlertTriangle } from 'lucide-react-native';
import { onToast, ToastMessage, ToastType } from '../../../utils/toast';

const TYPE_CONFIG: Record<ToastType, { bg: string; border: string; text: string; iconBg: string }> = {
  success: { bg: '#ECFDF5', border: '#6EE7B7', text: '#065F46', iconBg: '#D1FAE5' },
  error:   { bg: '#FEF2F2', border: '#FCA5A5', text: '#991B1B', iconBg: '#FEE2E2' },
  info:    { bg: '#EFF6FF', border: '#93C5FD', text: '#1E40AF', iconBg: '#DBEAFE' },
  warning: { bg: '#FFFBEB', border: '#FCD34D', text: '#92400E', iconBg: '#FEF3C7' },
};

const TYPE_ICON: Record<ToastType, React.FC<{ size: number; color: string }>> = {
  success: CheckCircle,
  error: XCircle,
  info: Info,
  warning: AlertTriangle,
};

interface ActiveToast extends ToastMessage {
  opacity: Animated.Value;
  translateY: Animated.Value;
}

export default function ToastContainer() {
  const [toasts, setToasts] = useState<ActiveToast[]>([]);

  const removeToast = useCallback((id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const fadeOut = useCallback((opacity: Animated.Value, translateY: Animated.Value, id: number) => {
    Animated.parallel([
      Animated.timing(opacity, { toValue: 0, duration: 200, useNativeDriver: true }),
      Animated.timing(translateY, { toValue: 20, duration: 200, useNativeDriver: true }),
    ]).start(() => removeToast(id));
  }, [removeToast]);

  const fadeIn = useCallback((opacity: Animated.Value, translateY: Animated.Value) => {
    Animated.parallel([
      Animated.timing(opacity, { toValue: 1, duration: 250, useNativeDriver: true }),
      Animated.timing(translateY, { toValue: 0, duration: 250, useNativeDriver: true }),
    ]).start();
  }, []);

  useEffect(() => {
    const unsub = onToast((toast) => {
      const opacity = new Animated.Value(0);
      const translateY = new Animated.Value(20);
      const active: ActiveToast = { ...toast, opacity, translateY };

      setToasts((prev) => [...prev, active]);
      fadeIn(opacity, translateY);

      const duration = toast.duration ?? 2500;
      setTimeout(() => fadeOut(opacity, translateY, toast.id), duration);
    });

    return unsub;
  }, [fadeIn, fadeOut]);

  if (toasts.length === 0) return null;

  return (
    <View style={styles.container} pointerEvents="none">
      {toasts.map((t) => {
        const config = TYPE_CONFIG[t.type];
        const IconComponent = TYPE_ICON[t.type];
        return (
          <Animated.View
            key={t.id}
            style={[
              styles.toast,
              {
                backgroundColor: config.bg,
                borderColor: config.border,
                opacity: t.opacity,
                transform: [{ translateY: t.translateY }],
              },
            ]}
          >
            <View style={[styles.iconWrap, { backgroundColor: config.iconBg }]}>
              <IconComponent size={18} color={config.text} />
            </View>
            <View style={styles.textWrap}>
              {t.title ? <Text style={[styles.title, { color: config.text }]}>{t.title}</Text> : null}
              <Text style={[styles.text, { color: config.text }]}>{t.text}</Text>
            </View>
          </Animated.View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 16,
    right: 16,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 99999,
  },
  toast: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 10,
    minWidth: 240,
    maxWidth: 400,
    shadowColor: '#000',
    shadowOpacity: 0.12,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 8,
  },
  iconWrap: {
    width: 32,
    height: 32,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  textWrap: {
    flex: 1,
  },
  title: {
    fontWeight: '700',
    fontSize: 14,
    marginBottom: 2,
  },
  text: {
    fontWeight: '500',
    fontSize: 13,
    lineHeight: 18,
  },
});
