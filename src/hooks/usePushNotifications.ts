/**
 * Push Notifications Hook
 * Handles Capacitor push notification registration with Back4App
 *
 * Note: On Android, FCM is still required as the transport layer.
 * Back4App uses FCM/APNs behind the scenes - we register the token
 * with Parse's Installation class.
 */

import { useEffect, useCallback, useRef } from 'react';
import { Capacitor } from '@capacitor/core';
import { PushNotifications, Token, PushNotificationSchema, ActionPerformed } from '@capacitor/push-notifications';
import { useNavigate } from 'react-router-dom';
import Parse from 'parse';
import { useAuthStore } from '@/store/authStore';

/**
 * Hook to set up push notifications with Back4App
 * Call this once at app initialization (e.g., in App.tsx or a layout component)
 */
export function usePushNotifications() {
  const navigate = useNavigate();
  const { church, user } = useAuthStore();
  const isInitialized = useRef(false);

  // Register device token with Back4App Installation class
  const registerDeviceToken = useCallback(async (token: string) => {
    if (!church?.id || !user) {
      console.log('[Push] Cannot register device: no church or user');
      return;
    }

    try {
      const platform = Capacitor.getPlatform();
      console.log('[Push] Registering device token for platform:', platform);

      // Get or create the current installation
      // This is the proper way to work with Parse Installation
      const installation = await Parse.Installation.currentInstallation();
      console.log('[Push] Current installation:', installation?.id);

      // Set required fields
      installation.set('deviceToken', token);
      installation.set('deviceType', platform === 'ios' ? 'ios' : 'android');

      if (platform === 'android') {
        installation.set('pushType', 'gcm');
      }

      // Associate with current user and church
      installation.set('churchId', church.id);
      installation.set('channels', ['global', `church_${church.id}`]);

      // App info
      installation.set('appIdentifier', 'com.gather.app');
      installation.set('appName', 'Gather');

      console.log('[Push] Saving installation to Parse...');
      await installation.save();

      console.log('[Push] Device registered with Back4App successfully!');
    } catch (error: any) {
      console.error('[Push] Failed to register device:', error.message || error);
    }
  }, [church?.id, user]);

  // Handle notification received while app is in foreground
  const handleNotificationReceived = useCallback((notification: PushNotificationSchema) => {
    console.log('Push notification received:', notification);
    // Could show an in-app toast/banner here
  }, []);

  // Handle notification action (user tapped on notification)
  const handleNotificationAction = useCallback((action: ActionPerformed) => {
    console.log('Push notification action:', action);

    const data = action.notification.data;

    // Navigate based on notification type
    if (data?.type === 'churchPost' && data?.postId) {
      navigate(`/feed`); // Could deep link to specific post
    } else if (data?.type === 'groupPost' && data?.groupId) {
      navigate(`/groups/${data.groupId}`);
    } else if (data?.type === 'liveStarted') {
      navigate('/live');
    }
  }, [navigate]);

  // Initialize push notifications
  const initializePushNotifications = useCallback(async () => {
    // Prevent double initialization
    if (isInitialized.current) {
      return;
    }

    // Only run on native platforms
    if (!Capacitor.isNativePlatform()) {
      console.log('[Push] Push notifications only available on native platforms');
      return;
    }

    try {
      // Check current permission status
      let permStatus = await PushNotifications.checkPermissions();

      if (permStatus.receive === 'prompt') {
        // Request permission
        permStatus = await PushNotifications.requestPermissions();
      }

      if (permStatus.receive !== 'granted') {
        console.log('[Push] Permission not granted');
        return;
      }

      // Set up listeners BEFORE registering
      PushNotifications.addListener('registration', (token: Token) => {
        console.log('[Push] Registration success, token received');
        registerDeviceToken(token.value);
      });

      PushNotifications.addListener('registrationError', (error) => {
        // This will fire if Firebase isn't configured on Android
        // or if there's an APNs issue on iOS
        console.warn('[Push] Registration error:', error);
        console.warn('[Push] Make sure google-services.json is configured for Android');
      });

      PushNotifications.addListener('pushNotificationReceived', handleNotificationReceived);
      PushNotifications.addListener('pushNotificationActionPerformed', handleNotificationAction);

      // Register with APNS/FCM
      // This may throw on Android if Firebase isn't configured
      try {
        await PushNotifications.register();
        isInitialized.current = true;
        console.log('[Push] Initialized successfully');
      } catch (registerError) {
        // Gracefully handle Firebase not being configured
        console.warn('[Push] Registration failed - Firebase may not be configured:', registerError);
        console.warn('[Push] To enable push notifications on Android:');
        console.warn('[Push] 1. Create a Firebase project at console.firebase.google.com');
        console.warn('[Push] 2. Add an Android app with package name: com.gather.app');
        console.warn('[Push] 3. Download google-services.json to android/app/');
        console.warn('[Push] 4. Configure Back4App with your FCM server key');
      }
    } catch (error) {
      console.error('[Push] Failed to initialize:', error);
    }
  }, [registerDeviceToken, handleNotificationReceived, handleNotificationAction]);

  // Initialize on mount when user is authenticated
  useEffect(() => {
    if (user && church && !isInitialized.current) {
      // Small delay to ensure app is fully loaded
      const timer = setTimeout(() => {
        initializePushNotifications();
      }, 1000);

      return () => clearTimeout(timer);
    }

    // Cleanup listeners on unmount
    return () => {
      if (Capacitor.isNativePlatform()) {
        PushNotifications.removeAllListeners();
        isInitialized.current = false;
      }
    };
  }, [user, church, initializePushNotifications]);

  return {
    initializePushNotifications
  };
}

/**
 * Request push notification permission manually
 * Useful for showing a custom pre-permission dialog
 */
export async function requestPushPermission(): Promise<boolean> {
  if (!Capacitor.isNativePlatform()) {
    return false;
  }

  try {
    const result = await PushNotifications.requestPermissions();
    return result.receive === 'granted';
  } catch {
    return false;
  }
}

