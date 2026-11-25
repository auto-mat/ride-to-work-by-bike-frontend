import { inject } from 'vue';
import { route } from 'quasar/wrappers';
import {
  createMemoryHistory,
  createRouter,
  createWebHashHistory,
  createWebHistory,
  type RouteLocationNormalized,
  type NavigationGuardNext,
} from 'vue-router';
import { useChallengeStore } from '@/stores/challenge';
import { useLoginStore, emptyUser } from '@/stores/login';
import { useRegisterStore } from '@/stores/register';
import { useRegisterChallengeStore } from '@/stores/registerChallenge';
import routes from './routes';
import { routesConf } from './routes_conf';
import { PhaseType } from '../components/types/Challenge';
import { ROUTE_GROUPS } from '../utils/get_route_groups';
import { useJwt } from '../composables/useJwt';
import { shallowObjectEqual } from '../utils';
import type { Logger } from '../components/types/Logger';
import type { UserLogin } from '../components/types/User';

// defines important states for routing
interface RouterState {
  isAuthenticated: boolean;
  isEmailVerified: boolean;
  isAppAccessible: boolean;
  isRegistrationComplete: boolean;
  isUserOrganizationAdmin: boolean;
  isNonParticipatingCoordinator: boolean;
  isRegistrationPhaseActive: boolean;
  hasOrganizationAdmin: boolean;
}

/**
 * Logs the current router state.
 * @param {Logger | null} logger - logger instance
 * @param {RouteLocationNormalized} to - to route location
 * @param {RouteLocationNormalized} from - from route location
 * @param {RouterState} state - router state loaded from stores
 */
function logRouterState(
  logger: Logger | null,
  to: RouteLocationNormalized,
  from: RouteLocationNormalized,
  state: RouterState,
): void {
  logger?.debug(`Router path <${to.path}>.`);
  logger?.debug(`Router from path <${from.path}>.`);
  logger?.debug(`Router user is authenticated <${state.isAuthenticated}>.`);
  logger?.debug(`Router user email is verified <${state.isEmailVerified}>.`);
  logger?.debug(
    `Router registration phase is active <${state.isRegistrationPhaseActive}>.`,
  );
  logger?.debug(
    `Router registration app is accessible <${state.isAppAccessible}>`,
  );
  logger?.debug(
    `Router registration is complete <${state.isRegistrationComplete}>.`,
  );
  logger?.debug(
    `Router user is organization admin <${state.isUserOrganizationAdmin}>.`,
  );
  logger?.debug(
    `Router user is non-participating coordinator <${state.isNonParticipatingCoordinator}>.`,
  );
  logger?.debug(
    `Router organization has admin <${state.hasOrganizationAdmin}>.`,
  );
}

/**
 * Checks if the current `to` route is accessing any of the given routes.
 * @param {RouteLocationNormalized} to - to route location
 * @param {readonly string[]} routeNames - route names to check against
 * @param {Record<string, { path: string }>} routesConf - routes configuration
 * @returns {boolean} - whether the route is matched
 */
function isAccessingRoutes(
  to: RouteLocationNormalized,
  routeNames: readonly string[],
  routesConf: Record<string, { path: string }>,
): boolean {
  return to.matched.some((record) =>
    routeNames.some(
      (routeName) => record.path === routesConf[routeName]['path'],
    ),
  );
}

/**
 * Logs if the current `to` route is accessing any of the given routes.
 * @param {Logger | null} logger - logger instance
 * @param {readonly string[]} routeNames - route names to check against
 * @param {Record<string, { path: string }>} routesConf - routes configuration
 * @param {boolean} matched - whether the route is matched
 */
function logRouteCheck(
  logger: Logger | null,
  routeNames: readonly string[],
  routesConf: Record<string, { path: string }>,
  matched: boolean,
): void {
  const routePaths = routeNames
    .map((name) => routesConf[name]['path'])
    .join(', ');
  logger?.debug(
    `Router path <${routePaths}> is ${matched ? '' : 'not '}matched <${matched}>.`,
  );
}

interface Query {
  [redirect: string]: string;
}

/**
 * Redirects to the given path.
 * @param {Logger | null} logger - logger instance
 * @param {string} path - path to redirect to
 * @param {NavigationGuardNext} next - next function
 */
function redirect({
  logger,
  path,
  next,
  query = null,
}: {
  logger: Logger | null;
  path: string;
  next: NavigationGuardNext;
  query?: Query | null;
}): void {
  logger?.debug(`Router path redirect to page URL <${path}>.`);
  if (query) next({ path: path, query: query });
  else next({ path: path });
}

/*
 * If not building with SSR mode, you can
 * directly export the Router instantiation;
 *
 * The function below can be async too; either use
 * async/await or return a Promise which resolves
 * with the Router instance.
 */

export default route(function (/* { store, ssrContext } */) {
  const logger = inject('vuejs3-logger') as Logger | null;
  const createHistory = import.meta.env.QUASAR_SERVER
    ? createMemoryHistory
    : import.meta.env.QUASAR_VUE_ROUTER_MODE === 'history'
      ? createWebHistory
      : createWebHashHistory;

  const Router = createRouter({
    scrollBehavior: () => ({ left: 0, top: 0 }),
    routes,

    // Leave this as is and make changes in quasar.conf.js instead!
    // quasar.conf.js -> build -> vueRouterMode
    // quasar.conf.js -> build -> publicPath
    history: createHistory(import.meta.env.QUASAR_VUE_ROUTER_BASE),
  });

  // turn off auth check if in Cypress tests (except for register tests)
  if (
    !window.Cypress ||
    window.Cypress.spec.name === 'register.spec.cy.js' ||
    window.Cypress.spec.name === 'router_rules.cy.js' ||
    window.Cypress.spec.name === 'register_challenge_invitation.spec.cy.js' ||
    window.Cypress.spec.name === 'login_user_with_tokens.spec.cy.js'
  ) {
    Router.afterEach(async (from, to) => {
      const logger = inject('vuejs3-logger') as Logger | null;

      const redirect = to.query && to.query.redirect;
      if (redirect) {
        logger?.debug(`Follow URL path redirection to the <${redirect}> path.`);
        Router.push(String(redirect));
      }
    });
    Router.beforeEach(async (to, from, next) => {
      const logger = inject('vuejs3-logger') as Logger | null;
      const challengeStore = useChallengeStore();
      const loginStore = useLoginStore();
      const registerStore = useRegisterStore();
      const registerChallengeStore = useRegisterChallengeStore();

      // Login by URL access, refresh token prameters

      if (to.query.accessToken && to.query.refreshToken) {
        const { readJwtExpiration, parseJwt, decodePayload } = useJwt();
        const refreshToken = to.query.refreshToken as string;
        const accessToken = to.query.accessToken as string;
        const showLoggedUserNotifyMessage =
          to.query?.showUserNotifyMessage === 'true' ? true : false;
        const restoreLoggedUser =
          to.query?.restoreLoggedUser === 'true' ? true : false;

        const { payload } = parseJwt(accessToken);
        const decodedAccessToken = decodePayload<{ user: UserLogin }>(payload);
        const jwtExpiration = readJwtExpiration(accessToken);

        const loggedUser = loginStore.getUser;

        if (
          !shallowObjectEqual(loggedUser, emptyUser) &&
          !shallowObjectEqual(loggedUser, decodedAccessToken.user)
        ) {
          // Save current user for next restoration
          if (restoreLoggedUser) {
            loginStore.setRestoredUser(loggedUser);
            loginStore.setRestoredUserAccessToken(loginStore.getAccessToken);
            loginStore.setRestoredUserRefreshToken(loginStore.getRefreshToken);
          }
          const restoreUser =
            restoreLoggedUser &&
            !shallowObjectEqual(loginStore.getRestoredUser, loggedUser);
          // Skip redirect to login page, redirect is handled below
          await loginStore.logout(restoreUser, false);

          // Enable logged user restoration
          if (restoreLoggedUser)
            loginStore.setRestoreLoggedUser(restoreLoggedUser);
        }

        if (showLoggedUserNotifyMessage)
          loginStore.setShowLoggedUserNotifyMessage(
            showLoggedUserNotifyMessage,
          );

        loginStore.setAccessToken(accessToken);
        loginStore.setRefreshToken(refreshToken);
        loginStore.setJwtExpiration(jwtExpiration);
        loginStore.setUser(decodedAccessToken.user);
        await loginStore.redirectHomeAfterLogin();
      }
      const state: RouterState = {
        isAuthenticated: await loginStore.validateAccessToken(),
        isEmailVerified: registerStore.getIsEmailVerified,
        isRegistrationPhaseActive: challengeStore.getIsChallengeInPhase(
          PhaseType.registration,
        ),
        isAppAccessible:
          challengeStore.getIsChallengeInPhase(PhaseType.registration) ||
          challengeStore.getIsChallengeInPhase(PhaseType.entryEnabled) ||
          challengeStore.getIsChallengeInPhase(PhaseType.results),
        isRegistrationComplete:
          registerChallengeStore.getIsRegistrationComplete,
        isUserOrganizationAdmin:
          registerChallengeStore.getIsUserOrganizationAdmin || false,
        isNonParticipatingCoordinator:
          registerChallengeStore.getIsNonParticipatingCoordinator || false,
        hasOrganizationAdmin:
          registerChallengeStore.getHasOrganizationAdmin || false,
      };
      logRouterState(logger, to, from, state);
      if (
        to.path.includes(routesConf['privacy_rules']['path']) &&
        !isAccessingRoutes(to, ROUTE_GROUPS.PRIVACY, routesConf)
      ) {
        redirect({
          logger: logger,
          path: routesConf['privacy']['path'],
          next: next,
        });
        return;
      }
      // Login access: ONLY access LOGIN path group
      if (
        !state.isAuthenticated &&
        !to.path.includes(routesConf['privacy_rules']['path']) &&
        !isAccessingRoutes(to, ROUTE_GROUPS.LOGIN, routesConf) &&
        !isAccessingRoutes(to, ROUTE_GROUPS.PRIVACY, routesConf)
      ) {
        logRouteCheck(logger, ROUTE_GROUPS.LOGIN, routesConf, false);
        redirect({
          logger: logger,
          path: routesConf['login']['path'],
          next: next,
          query: to.fullPath !== '/' ? { redirect: to.fullPath } : null,
        });
        return;
      }

      // Verify email access: ONLY access VERIFY_EMAIL path group
      if (
        state.isAuthenticated &&
        !state.isEmailVerified &&
        !isAccessingRoutes(to, ROUTE_GROUPS.VERIFY_EMAIL, routesConf)
      ) {
        logRouteCheck(logger, ROUTE_GROUPS.VERIFY_EMAIL, routesConf, false);
        redirect({
          logger: logger,
          path: routesConf['verify_email']['path'],
          next: next,
        });
        return;
      }
      // Challenge inactive access: ONLY access CHALLENGE_INACTIVE path group
      if (
        state.isAuthenticated &&
        state.isEmailVerified &&
        !state.isAppAccessible &&
        !isAccessingRoutes(to, ROUTE_GROUPS.CHALLENGE_INACTIVE, routesConf)
      ) {
        logRouteCheck(
          logger,
          ROUTE_GROUPS.CHALLENGE_INACTIVE,
          routesConf,
          false,
        );
        redirect({
          logger: logger,
          path: routesConf['challenge_inactive']['path'],
          next: next,
        });
        return;
      }
      // Full app + Routes + Coordinator access:
      // ONLY access FULL_APP, ROUTES and COORDINATOR path groups
      if (
        state.isAuthenticated &&
        state.isEmailVerified &&
        state.isAppAccessible &&
        state.isRegistrationComplete &&
        state.isUserOrganizationAdmin &&
        !isAccessingRoutes(
          to,
          [
            ...ROUTE_GROUPS.FULL_APP,
            ...ROUTE_GROUPS.PARTICIPANT,
            ...ROUTE_GROUPS.ROUTES,
            ...ROUTE_GROUPS.COORDINATOR,
          ],
          routesConf,
        )
      ) {
        logRouteCheck(
          logger,
          [
            ...ROUTE_GROUPS.FULL_APP,
            ...ROUTE_GROUPS.PARTICIPANT,
            ...ROUTE_GROUPS.ROUTES,
            ...ROUTE_GROUPS.COORDINATOR,
          ],
          routesConf,
          true,
        );
        redirect({
          logger: logger,
          path: routesConf['home']['path'],
          next: next,
        });
        return;
      }
      // Full app + Routes + Become Coordinator access:
      // ONLY access FULL_APP, ROUTES and BECOME_COORDINATOR path groups
      if (
        state.isAuthenticated &&
        state.isEmailVerified &&
        state.isAppAccessible &&
        state.isRegistrationComplete &&
        !state.isUserOrganizationAdmin &&
        !state.hasOrganizationAdmin &&
        !isAccessingRoutes(
          to,
          [
            ...ROUTE_GROUPS.FULL_APP,
            ...ROUTE_GROUPS.PARTICIPANT,
            ...ROUTE_GROUPS.ROUTES,
            ...ROUTE_GROUPS.BECOME_COORDINATOR,
          ],
          routesConf,
        )
      ) {
        logRouteCheck(
          logger,
          [
            ...ROUTE_GROUPS.FULL_APP,
            ...ROUTE_GROUPS.PARTICIPANT,
            ...ROUTE_GROUPS.ROUTES,
            ...ROUTE_GROUPS.BECOME_COORDINATOR,
          ],
          routesConf,
          true,
        );
        redirect({
          logger: logger,
          path: routesConf['home']['path'],
          next: next,
        });
        return;
      }
      // Full app + Routes access: ONLY access FULL_APP and ROUTES path groups
      if (
        state.isAuthenticated &&
        state.isEmailVerified &&
        state.isAppAccessible &&
        state.isRegistrationComplete &&
        !state.isUserOrganizationAdmin &&
        state.hasOrganizationAdmin &&
        !isAccessingRoutes(
          to,
          [
            ...ROUTE_GROUPS.FULL_APP,
            ...ROUTE_GROUPS.PARTICIPANT,
            ...ROUTE_GROUPS.ROUTES,
          ],
          routesConf,
        )
      ) {
        logRouteCheck(
          logger,
          [
            ...ROUTE_GROUPS.FULL_APP,
            ...ROUTE_GROUPS.PARTICIPANT,
            ...ROUTE_GROUPS.ROUTES,
          ],
          routesConf,
          true,
        );
        redirect({
          logger: logger,
          path: routesConf['home']['path'],
          next: next,
        });
        return;
      }
      // Register challenge + Coordinator application access:
      // ONLY access REGISTER_CHALLENGE and REGISTER_COORDINATOR path groups
      if (
        state.isAuthenticated &&
        state.isEmailVerified &&
        state.isAppAccessible &&
        !state.isRegistrationComplete &&
        !state.isUserOrganizationAdmin &&
        state.isRegistrationPhaseActive &&
        !state.hasOrganizationAdmin &&
        !isAccessingRoutes(
          to,
          [
            ...ROUTE_GROUPS.REGISTER_CHALLENGE,
            ...ROUTE_GROUPS.REGISTER_COORDINATOR,
          ],
          routesConf,
        )
      ) {
        logRouteCheck(
          logger,
          [
            ...ROUTE_GROUPS.REGISTER_CHALLENGE,
            ...ROUTE_GROUPS.REGISTER_COORDINATOR,
          ],
          routesConf,
          false,
        );
        redirect({
          logger: logger,
          path: routesConf['register_challenge']['path'],
          next: next,
        });
        return;
      }
      // Register challenge access: ONLY access REGISTER_CHALLENGE path group
      if (
        state.isAuthenticated &&
        state.isEmailVerified &&
        state.isAppAccessible &&
        !state.isRegistrationComplete &&
        !state.isUserOrganizationAdmin &&
        state.isRegistrationPhaseActive &&
        state.hasOrganizationAdmin &&
        !isAccessingRoutes(to, ROUTE_GROUPS.REGISTER_CHALLENGE, routesConf)
      ) {
        logRouteCheck(
          logger,
          ROUTE_GROUPS.REGISTER_CHALLENGE,
          routesConf,
          false,
        );
        redirect({
          logger: logger,
          path: routesConf['register_challenge']['path'],
          next: next,
        });
        return;
      }
      // Challenge inactive access: ONLY access CHALLENGE_INACTIVE path group
      if (
        state.isAuthenticated &&
        state.isEmailVerified &&
        state.isAppAccessible &&
        !state.isRegistrationComplete &&
        !state.isUserOrganizationAdmin &&
        !state.isRegistrationPhaseActive &&
        !isAccessingRoutes(to, ROUTE_GROUPS.CHALLENGE_INACTIVE, routesConf)
      ) {
        logRouteCheck(
          logger,
          ROUTE_GROUPS.CHALLENGE_INACTIVE,
          routesConf,
          false,
        );
        redirect({
          logger: logger,
          path: routesConf['challenge_inactive']['path'],
          next: next,
        });
        return;
      }
      // Full app + Coordinator + Register challenge access:
      // ONLY access FULL_APP, COORDINATOR and REGISTER_CHALLENGE path groups
      if (
        state.isAuthenticated &&
        state.isEmailVerified &&
        state.isAppAccessible &&
        state.isNonParticipatingCoordinator &&
        state.isRegistrationPhaseActive &&
        !isAccessingRoutes(
          to,
          [
            ...ROUTE_GROUPS.FULL_APP,
            ...ROUTE_GROUPS.COORDINATOR,
            ...ROUTE_GROUPS.REGISTER_CHALLENGE,
          ],
          routesConf,
        )
      ) {
        logRouteCheck(
          logger,
          [
            ...ROUTE_GROUPS.FULL_APP,
            ...ROUTE_GROUPS.COORDINATOR,
            ...ROUTE_GROUPS.REGISTER_CHALLENGE,
          ],
          routesConf,
          true,
        );
        redirect({
          logger: logger,
          path: routesConf['home']['path'],
          next: next,
        });
        return;
      }
      // Full app + Coordinator access: ONLY access FULL_APP and COORDINATOR path groups
      if (
        state.isAuthenticated &&
        state.isEmailVerified &&
        state.isAppAccessible &&
        state.isNonParticipatingCoordinator &&
        !state.isRegistrationPhaseActive &&
        !isAccessingRoutes(
          to,
          [...ROUTE_GROUPS.FULL_APP, ...ROUTE_GROUPS.COORDINATOR],
          routesConf,
        )
      ) {
        logRouteCheck(
          logger,
          [...ROUTE_GROUPS.FULL_APP, ...ROUTE_GROUPS.COORDINATOR],
          routesConf,
          true,
        );
        redirect({
          logger: logger,
          path: routesConf['home']['path'],
          next: next,
        });
        return;
      }

      // Allow navigation if no conditions matched
      logger?.info('Router call <next()> function.');
      next();
    });
  } else {
    logger?.info('Authentification was disabled for Cypress e2e tests.');
  }

  return Router;
});
