/**
 * Nutrio Notifications Service
 * Handles all notification scheduling and delivery
 */

import { LocalNotifications } from '@capacitor/local-notifications';
import { Capacitor } from '@capacitor/core';

// Notification IDs
export const NOTIFICATION_IDS = {
  DAILY_CHECKIN: 1,
  BREAKFAST_REMINDER: 2,
  LUNCH_REMINDER: 3,
  DINNER_REMINDER: 4,
  STREAK_SAVER: 5,
  RE_ENGAGEMENT: 6,
  ACHIEVEMENT_UNLOCKED: 7,
  WEEKLY_SUMMARY: 8
};

// Request notification permissions
export const requestPermissions = async () => {
  if (Capacitor.getPlatform() === 'web') {
    console.log('Notifications not supported on web');
    return false;
  }

  try {
    const result = await LocalNotifications.requestPermissions();
    return result.display === 'granted';
  } catch (error) {
    console.error('Permission request failed:', error);
    return false;
  }
};

// Check if notifications are enabled
export const checkPermissions = async () => {
  if (Capacitor.getPlatform() === 'web') {
    return false;
  }

  try {
    const result = await LocalNotifications.checkPermissions();
    return result.display === 'granted';
  } catch (error) {
    console.error('Permission check failed:', error);
    return false;
  }
};

/**
 * A) Habit & Logging Notifications
 */

// 1. Daily Check-in (Morning - 8:00 AM)
export const scheduleDailyCheckin = async () => {
  if (!(await checkPermissions())) return;

  await LocalNotifications.schedule({
    notifications: [
      {
        id: NOTIFICATION_IDS.DAILY_CHECKIN,
        title: 'Morning check-in ☀️',
        body: 'Log breakfast or snap a pic to keep your streak alive.',
        schedule: {
          on: {
            hour: 8,
            minute: 0
          },
          allowWhileIdle: true
        },
        extra: {
          route: '/dashboard'
        }
      }
    ]
  });
};

// 2. Meal Reminders (User opt-in)
export const scheduleMealReminders = async (preferences = { breakfast: true, lunch: true, dinner: true }) => {
  if (!(await checkPermissions())) return;

  const notifications = [];

  if (preferences.breakfast) {
    notifications.push({
      id: NOTIFICATION_IDS.BREAKFAST_REMINDER,
      title: 'Breakfast check-in 🌅',
      body: 'Snap or add a quick meal.',
      schedule: {
        on: {
          hour: 8,
          minute: 0
        },
        allowWhileIdle: true
      },
      extra: {
        route: '/analyze'
      }
    });
  }

  if (preferences.lunch) {
    notifications.push({
      id: NOTIFICATION_IDS.LUNCH_REMINDER,
      title: 'Lunch time 🍽️',
      body: 'Scan a barcode or add a quick meal.',
      schedule: {
        on: {
          hour: 13,
          minute: 0
        },
        allowWhileIdle: true
      },
      extra: {
        route: '/analyze'
      }
    });
  }

  if (preferences.dinner) {
    notifications.push({
      id: NOTIFICATION_IDS.DINNER_REMINDER,
      title: 'Dinner nudge 🌙',
      body: 'Two taps to log dinner.',
      schedule: {
        on: {
          hour: 19,
          minute: 0
        },
        allowWhileIdle: true
      },
      extra: {
        route: '/analyze'
      }
    });
  }

  if (notifications.length > 0) {
    await LocalNotifications.schedule({ notifications });
  }
};

// 3. Streak Saver (Evening - 9:00 PM)
export const scheduleStreakSaver = async (currentStreak) => {
  if (!(await checkPermissions())) return;
  if (currentStreak < 2) return; // Only if streak >= 2

  await LocalNotifications.schedule({
    notifications: [
      {
        id: NOTIFICATION_IDS.STREAK_SAVER,
        title: "Don't lose your streak 🔥",
        body: `You're on day ${currentStreak}. Log anything before midnight.`,
        schedule: {
          on: {
            hour: 21,
            minute: 0
          },
          allowWhileIdle: true
        },
        extra: {
          route: '/dashboard'
        }
      }
    ]
  });
};

// 4. Re-engagement (3 days inactive)
export const scheduleReEngagement = async () => {
  if (!(await checkPermissions())) return;

  // Schedule for 3 days from now at 10:00 AM
  const triggerDate = new Date();
  triggerDate.setDate(triggerDate.getDate() + 3);
  triggerDate.setHours(10, 0, 0, 0);

  await LocalNotifications.schedule({
    notifications: [
      {
        id: NOTIFICATION_IDS.RE_ENGAGEMENT,
        title: 'Pick up where you left off 💚',
        body: 'One meal gets you back on track.',
        schedule: {
          at: triggerDate,
          allowWhileIdle: true
        },
        extra: {
          route: '/dashboard'
        }
      }
    ]
  });
};

/**
 * B) Progress & Social Notifications
 */

// 1. Achievement Unlocked (Realtime)
export const sendAchievementNotification = async (achievementName, achievementReason, achievementId) => {
  if (!(await checkPermissions())) return;

  await LocalNotifications.schedule({
    notifications: [
      {
        id: NOTIFICATION_IDS.ACHIEVEMENT_UNLOCKED,
        title: 'New badge unlocked 🏆',
        body: `${achievementName} — ${achievementReason}. Keep it up!`,
        schedule: {
          at: new Date(Date.now() + 1000) // 1 second from now
        },
        extra: {
          route: `/achievements`
        }
      }
    ]
  });
};

// 2. Weekly Summary (Sunday 6:00 PM)
export const scheduleWeeklySummary = async (stats) => {
  if (!(await checkPermissions())) return;

  const { meals = 0, daysActive = 0, topFood = 'your favorites' } = stats;

  await LocalNotifications.schedule({
    notifications: [
      {
        id: NOTIFICATION_IDS.WEEKLY_SUMMARY,
        title: 'Your week at a glance 📊',
        body: `${meals} meals, ${daysActive} days active, top food: ${topFood}.`,
        schedule: {
          on: {
            weekday: 1, // Sunday
            hour: 18,
            minute: 0
          },
          allowWhileIdle: true
        },
        extra: {
          route: '/history?range=week'
        }
      }
    ]
  });
};

/**
 * Utility Functions
 */

// Cancel specific notification
export const cancelNotification = async (notificationId) => {
  if (Capacitor.getPlatform() === 'web') return;

  try {
    await LocalNotifications.cancel({
      notifications: [{ id: notificationId }]
    });
  } catch (error) {
    console.error('Failed to cancel notification:', error);
  }
};

// Cancel all notifications
export const cancelAllNotifications = async () => {
  if (Capacitor.getPlatform() === 'web') return;

  try {
    await LocalNotifications.cancel({
      notifications: Object.values(NOTIFICATION_IDS).map(id => ({ id }))
    });
  } catch (error) {
    console.error('Failed to cancel notifications:', error);
  }
};

// Update meal reminder preferences
export const updateMealReminders = async (preferences) => {
  // Cancel existing meal reminders
  await cancelNotification(NOTIFICATION_IDS.BREAKFAST_REMINDER);
  await cancelNotification(NOTIFICATION_IDS.LUNCH_REMINDER);
  await cancelNotification(NOTIFICATION_IDS.DINNER_REMINDER);

  // Schedule new ones based on preferences
  await scheduleMealReminders(preferences);
};

// Initialize all notifications for a new user
export const initializeNotifications = async (userPreferences = {}) => {
  const hasPermission = await requestPermissions();
  
  if (!hasPermission) {
    console.log('User denied notification permissions');
    return false;
  }

  // Schedule default notifications
  await scheduleDailyCheckin();
  
  if (userPreferences.mealReminders !== false) {
    await scheduleMealReminders({
      breakfast: userPreferences.breakfastReminder !== false,
      lunch: userPreferences.lunchReminder !== false,
      dinner: userPreferences.dinnerReminder !== false
    });
  }

  await scheduleWeeklySummary({});

  return true;
};

// Handle notification click
export const setupNotificationListeners = (navigate) => {
  if (Capacitor.getPlatform() === 'web') return;

  LocalNotifications.addListener('localNotificationActionPerformed', (notification) => {
    const route = notification.notification.extra?.route;
    if (route && navigate) {
      navigate(route);
    }
  });
};

export default {
  requestPermissions,
  checkPermissions,
  scheduleDailyCheckin,
  scheduleMealReminders,
  scheduleStreakSaver,
  scheduleReEngagement,
  sendAchievementNotification,
  scheduleWeeklySummary,
  cancelNotification,
  cancelAllNotifications,
  updateMealReminders,
  initializeNotifications,
  setupNotificationListeners,
  NOTIFICATION_IDS
};
