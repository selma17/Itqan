import { registerRootComponent } from 'expo';

import App from './App';
import { installGlobalErrorHandler } from './src/utils/errorReporting';

// Avant tout rendu : une erreur JS fatale ne doit plus fermer l'app.
installGlobalErrorHandler();

// registerRootComponent calls AppRegistry.registerComponent('main', () => App);
// It also ensures that whether you load the app in Expo Go or in a native build,
// the environment is set up appropriately
registerRootComponent(App);
