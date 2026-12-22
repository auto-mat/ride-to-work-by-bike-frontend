// ***********************************************************
// This example support/component.js is processed and
// loaded automatically before your component test files.
//
// This is a great place to put global configuration and
// behavior that modifies Cypress.
//
// You can change the location of this file or turn off
// automatically serving support files with the
// 'component.supportFile' configuration option.
//
// You can read more here:
// https://on.cypress.io/configuration
// ***********************************************************

import './commands';
import { addMatchImageSnapshotCommand } from 'cypress-image-snapshot/command';
import installLogsCollector from 'cypress-terminal-report/src/installLogsCollector';

addMatchImageSnapshotCommand();
// restore clock because logs collector relies on it
afterEach(() => {
  // calling cy.clock returns the active instance, which we can restore
  cy.clock({ log: false }).then((clock) => clock.restore({ log: false }));
});
installLogsCollector();

// Quasar styles
import 'quasar/src/css/index.sass'; // Or 'quasar/dist/quasar.prod.css' if no CSS preprocessor is installed
// Change this if you have a different entrypoint for the main scss.
import '../../../src/css/app.scss'; // Or '@/css/app.css' if no CSS preprocessor is installed

// ICON SETS
// If you use multiple or different icon-sets then the default, be sure to import them here.
import '@quasar/extras/material-icons';
import '@quasar/extras/material-icons/material-icons.css';
import '@quasar/extras/mdi-v5';
import '@quasar/extras/mdi-v5/mdi-v5.css';
import '@quasar/extras/ionicons-v4';
import '@quasar/extras/ionicons-v4/ionicons-v4.css';
import '@quasar/extras/fontawesome-v5';
import '@quasar/extras/fontawesome-v5/fontawesome-v5.css';
import '@quasar/extras/material-symbols-sharp';
import '@quasar/extras/material-symbols-sharp/material-symbols-sharp.css';

import { installQuasarPlugin } from '@quasar/quasar-app-extension-testing-e2e-cypress';
import { Dialog, Notify } from 'quasar';
import VuePlugin from '@quasar/quasar-ui-qcalendar';
import '@quasar/quasar-ui-qcalendar/dist/QCalendarMonth.css';
import { createPinia } from 'pinia';

import { rideToWorkByBikeConfig } from '../../../src/boot/global_vars';
import OpenLayersMap from 'vue3-openlayers';

// Since Cypress v10 we cannot import `config` directly from VTU as Cypress bundles its own version of it
// See https://github.com/cypress-io/cypress/issues/22611
import { mount, VueTestUtils } from 'cypress/vue';
const { config } = VueTestUtils;

// Example to import i18n from boot and use as plugin
// import { i18n } from '@/boot/i18n';

// You can modify the global config here for all tests or pass in the configuration per test
// For example use the actual i18n instance or mock it
// config.global.plugins.push(i18n);
// We do not mock `$t` since it now overrides global translate function

// Overwrite the transition and transition-group stubs which are stubbed by test-utils by default.
// We do want transitions to show when doing visual testing :)
config.global.stubs = {};

installQuasarPlugin({
  plugins: {
    Dialog,
    Notify,
  },
  config: {
    notify: {
      position: rideToWorkByBikeConfig.notifyMessagePosition,
    },
  },
});

import VueLogger from 'vuejs3-logger';
import { register } from 'swiper/element/bundle';
import { Plugin } from 'vue-responsive-video-background-player';

import { options as loggerOptions } from '../../../src/boot/logger';
import { i18n as i18nApp } from '../../../src/boot/i18n';
import { bus } from '../../../src/boot/bus';
// Import Vue router
import route from '../../../src/router';
import { initVars } from '../../../src/boot/global_vars';

// Initialize global variables
initVars();

Cypress.Commands.add('mount', (component, options = {}) => {
  // Setup options object
  options.global = options.global || {};
  options.global.plugins = options.global.plugins || [];

  // create router if one is not provided
  if (!options.router) {
    options.router = route();
  }

  // Register Swiper third party lib component
  register();

  // Add i18n plugin
  options.global.plugins.push({
    install(app) {
      app.use(options.router);
      app.use(i18nApp);
      app.use(VueLogger, loggerOptions);
      app.use(VuePlugin);
      app.use(createPinia());
      app.use(OpenLayersMap);
      app.provide('bus', bus);
      app.use(Plugin);
    },
  });

  return mount(component, options);
});
