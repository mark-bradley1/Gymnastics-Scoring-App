import { Alert, Platform } from 'react-native';

// Same shape as Alert.alert(title, message, buttons), but works on the web preview too.
// Alert.alert with several buttons does nothing on web, so the web build uses window.confirm.
// The button with style 'cancel' is dismissed; the other button runs its onPress when confirmed.
export function showConfirm(title, message, buttons) {
  if (Platform.OS !== 'web') {
    Alert.alert(title, message, buttons);
    return;
  }

  const confirmButton = buttons.find((button) => button.style !== 'cancel');
  if (window.confirm(`${title}\n\n${message}`) && confirmButton && confirmButton.onPress) {
    confirmButton.onPress();
  }
}
