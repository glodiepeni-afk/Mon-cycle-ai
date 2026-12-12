import { Capacitor } from '@capacitor/core';
import { LocalNotifications } from '@capacitor/local-notifications';

window.MCNative = {
  Capacitor,
  LocalNotifications,
};
window.dispatchEvent(new Event('mc-native-ready'));
