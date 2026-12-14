// src/utils/errorReporting.js
// Filet de sécurité pour les erreurs JavaScript.
//
// - installGlobalErrorHandler() : remplace le gestionnaire global de React Native.
//   Une erreur fatale (hors rendu : dans un onPress, un setTimeout, une promesse…)
//   fermait l'app en production. Elle est maintenant enregistrée puis transmise
//   à l'ErrorBoundary racine, qui affiche un écran de secours au lieu de quitter.
// - recordError() : garde les 20 dernières erreurs dans AsyncStorage
//   (clé ERROR_LOG_KEY) pour pouvoir les consulter plus tard.
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Sentry from '@sentry/react-native';

// Suivi des plantages en ligne (Sentry). Actif seulement si un DSN est fourni
// (EXPO_PUBLIC_SENTRY_DSN au build, sinon le DSN du projet ci-dessous).
// Désactivé en développement (__DEV__) : seuls les builds release envoient.
// Le DSN n'est pas un secret : il sert seulement à envoyer des événements au projet.
const DEFAULT_SENTRY_DSN =
  'https://78a768ae515360deec9e2482d8836a48@o4512602110820352.ingest.de.sentry.io/4512602125172816';
const SENTRY_DSN = process.env.EXPO_PUBLIC_SENTRY_DSN || DEFAULT_SENTRY_DSN;
let sentryEnabled = false;

export const initSentry = () => {
  if (!SENTRY_DSN || __DEV__ || sentryEnabled) return;
  try {
    Sentry.init({
      dsn: SENTRY_DSN,
      sendDefaultPii: false,
      tracesSampleRate: 0,
    });
    sentryEnabled = true;
  } catch {}
};

// Test de bout en bout : envoie un message à Sentry. Renvoie false si Sentry est inactif.
export const sendSentryTest = () => {
  if (!sentryEnabled) return false;
  try {
    Sentry.captureException(new Error('Test Sentry Itqan'));
    return true;
  } catch {
    return false;
  }
};

export const ERROR_LOG_KEY = '@itqan_error_log';
const MAX_ENTRIES = 20;

const listeners = new Set();

// L'ErrorBoundary racine s'abonne ici pour afficher l'écran de secours.
export const onFatalError = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

export const recordError = async (error, context = {}) => {
  if (sentryEnabled) {
    try {
      Sentry.captureException(error, { extra: context });
    } catch {}
  }
  try {
    const entry = {
      date: new Date().toISOString(),
      message: String(error?.message ?? error),
      stack: String(error?.stack ?? '').slice(0, 2000),
      ...context,
    };
    const raw = await AsyncStorage.getItem(ERROR_LOG_KEY);
    let log = [];
    try {
      log = raw ? JSON.parse(raw) : [];
      if (!Array.isArray(log)) log = [];
    } catch {
      log = [];
    }
    log.push(entry);
    await AsyncStorage.setItem(ERROR_LOG_KEY, JSON.stringify(log.slice(-MAX_ENTRIES)));
  } catch {
    // Ne jamais laisser le rapport d'erreur provoquer une nouvelle erreur.
  }
};

export const getErrorLog = async () => {
  try {
    const raw = await AsyncStorage.getItem(ERROR_LOG_KEY);
    const log = raw ? JSON.parse(raw) : [];
    return Array.isArray(log) ? log : [];
  } catch {
    return [];
  }
};

let installed = false;

export const installGlobalErrorHandler = () => {
  initSentry();
  if (installed) return;
  const ErrorUtils = global.ErrorUtils;
  if (!ErrorUtils?.setGlobalHandler) return;
  installed = true;

  const defaultHandler = ErrorUtils.getGlobalHandler?.();

  ErrorUtils.setGlobalHandler((error, isFatal) => {
    recordError(error, { fatal: !!isFatal, source: 'global' });

    // En développement, garder l'écran rouge habituel.
    if (__DEV__) {
      defaultHandler?.(error, isFatal);
      return;
    }

    if (isFatal) {
      if (listeners.size > 0) {
        listeners.forEach((listener) => {
          try {
            listener(error);
          } catch {}
        });
      } else {
        // Aucun écran de secours monté (erreur au tout début du démarrage) :
        // comportement par défaut.
        defaultHandler?.(error, isFatal);
      }
    }
    // Les erreurs non fatales sont seulement enregistrées.
  });
};
