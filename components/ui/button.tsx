import React from 'react';
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TouchableOpacity,
  useColorScheme,
  type TouchableOpacityProps,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'danger';

export type ButtonProps = Omit<TouchableOpacityProps, 'children'> & {
  title: string;
  onPress: () => void;
  variant?: ButtonVariant;
  disabled?: boolean;
  loading?: boolean;
  fullWidth?: boolean;
  icon?: React.ComponentProps<typeof Ionicons>['name'];
};

const VARIANT_STYLES: Record<
  ButtonVariant,
  { background: string; text: string; border: string }
> = {
  primary: { background: '#0a7ea4', text: '#fff', border: '#0a7ea4' },
  secondary: { background: '#687076', text: '#fff', border: '#687076' },
  outline: { background: 'transparent', text: '#0a7ea4', border: '#0a7ea4' },
  danger: { background: '#dc3545', text: '#fff', border: '#dc3545' },
};

export function Button({
  title,
  onPress,
  variant = 'primary',
  disabled = false,
  loading = false,
  fullWidth = false,
  icon,
  style,
  ...rest
}: ButtonProps) {
  const colorScheme = useColorScheme();
  const variantStyle = VARIANT_STYLES[variant];
  const isDisabled = disabled || loading;

  const outlineTextColor =
    variant === 'outline'
      ? colorScheme === 'dark'
        ? '#ECEDEE'
        : '#0a7ea4'
      : variantStyle.text;

  return (
    <TouchableOpacity
      style={[
        styles.button,
        {
          backgroundColor: variantStyle.background,
          borderColor: variantStyle.border,
        },
        variant === 'outline' && styles.outlineButton,
        fullWidth && styles.fullWidth,
        isDisabled && styles.disabled,
        style,
      ]}
      onPress={onPress}
      disabled={isDisabled}
      activeOpacity={0.7}
      {...rest}
    >
      {loading ? (
        <ActivityIndicator
          size="small"
          color={variantStyle.text}
          style={styles.loader}
        />
      ) : (
        <>
          {icon && (
            <Ionicons
              name={icon}
              size={20}
              color={outlineTextColor}
              style={styles.icon}
            />
          )}
          <Text
            style={[
              styles.text,
              { color: outlineTextColor },
            ]}
          >
            {title}
          </Text>
        </>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
    borderWidth: 1.5,
    minHeight: 48,
  },
  outlineButton: {
    backgroundColor: 'transparent',
  },
  fullWidth: {
    width: '100%',
  },
  disabled: {
    opacity: 0.5,
  },
  text: {
    fontSize: 16,
    fontWeight: '600',
  },
  icon: {
    marginRight: 8,
  },
  loader: {
    marginRight: 0,
  },
});
