import WebApp from '@twa-dev/sdk';

/**
 * Checks if the app is running inside a real Telegram WebView container.
 */
export function isTelegramWebApp() {
  return Boolean(
    typeof window !== 'undefined' &&
      window.Telegram?.WebApp &&
      (WebApp.initData || (WebApp.platform && WebApp.platform !== 'unknown'))
  );
}

/**
 * Syncs Telegram themeParams into CSS custom properties so Tailwind theme classes
 * (`bg-tg-bg`, `text-tg-text`, `bg-tg-button`, etc.) adapt dynamically.
 */
export function applyTelegramTheme() {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  const params = WebApp.themeParams || {};

  const map = {
    '--tg-bg-color': params.bg_color,
    '--tg-secondary-bg-color': params.secondary_bg_color,
    '--tg-text-color': params.text_color,
    '--tg-hint-color': params.hint_color,
    '--tg-link-color': params.link_color,
    '--tg-button-color': params.button_color,
    '--tg-button-text-color': params.button_text_color,
  };

  Object.entries(map).forEach(([cssVar, value]) => {
    if (value) {
      root.style.setProperty(cssVar, value);
    }
  });

  if (WebApp.colorScheme === 'dark') {
    root.style.setProperty('--tg-border-color', 'rgba(255, 255, 255, 0.14)');
  } else {
    root.style.setProperty('--tg-border-color', 'rgba(17, 24, 39, 0.12)');
  }
}

/**
 * Initializes the Telegram Mini App SDK and subscribes to theme changes.
 * Returns an unsubscribe cleanup function.
 */
export function initTelegramApp() {
  try {
    WebApp.ready();
    WebApp.expand();
  } catch {
    // Safe fallback outside Telegram
  }

  applyTelegramTheme();

  const handleThemeChange = () => applyTelegramTheme();
  try {
    WebApp.onEvent('themeChanged', handleThemeChange);
  } catch {
    // Ignore outside Telegram
  }

  return () => {
    try {
      WebApp.offEvent('themeChanged', handleThemeChange);
    } catch {
      // Ignore outside Telegram
    }
  };
}

/**
 * Extracts Telegram user details from WebApp.initDataUnsafe.
 */
export function getTelegramUser() {
  const user = WebApp.initDataUnsafe?.user;
  if (!user) {
    return { id: null, fullName: '', username: '' };
  }
  const fullName = [user.first_name, user.last_name].filter(Boolean).join(' ').trim();
  return {
    id: user.id ?? null,
    fullName: fullName || (user.username ? `@${user.username}` : ''),
    username: user.username || '',
  };
}

export function triggerHaptic(type = 'selection') {
  try {
    if (type === 'success' || type === 'error' || type === 'warning') {
      WebApp.HapticFeedback?.notificationOccurred(type);
    } else if (type === 'impact') {
      WebApp.HapticFeedback?.impactOccurred('light');
    } else {
      WebApp.HapticFeedback?.selectionChanged();
    }
  } catch {
    // Ignore outside Telegram
  }
}

export function showTelegramConfirm(message) {
  return new Promise((resolve) => {
    if (isTelegramWebApp() && typeof WebApp.showConfirm === 'function') {
      try {
        WebApp.showConfirm(message, (confirmed) => resolve(Boolean(confirmed)));
        return;
      } catch {
        // Fallback below
      }
    }
    resolve(window.confirm(message));
  });
}

export function showTelegramAlert(message) {
  if (isTelegramWebApp() && typeof WebApp.showAlert === 'function') {
    try {
      WebApp.showAlert(message);
      return;
    } catch {
      // Fallback below
    }
  }
  window.alert(message);
}

export { WebApp };
