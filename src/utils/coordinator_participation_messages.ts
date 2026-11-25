// config
import { routesConf } from '../router/routes_conf';

export interface CoordinatorParticipationState {
  isCoordinator: boolean;
  isParticipating: boolean;
  isRegistrationPhase: boolean;
}

interface MessageButton {
  label: string;
  route: { name: string };
}

interface MessageRule {
  name: string;
  isOnRoutes: string[];
  isVisible: (state: CoordinatorParticipationState) => boolean;
  title: string | null;
  text: string;
  button:
    | (MessageButton & {
        isVisible: (state: CoordinatorParticipationState) => boolean;
      })
    | null;
}

export interface CoordinatorParticipationMessage {
  name: string;
  title: string | null;
  text: string;
  button: MessageButton | null;
}

const routesHome = [routesConf['home']['children']['name']];
const routesProfile = [
  routesConf['profile_details']['children']['name'],
  routesConf['profile_forms']['children']['name'],
  routesConf['profile_newsletter']['children']['name'],
  routesConf['profile_notifications']['children']['name'],
];

const buttonRegisterChallenge: MessageButton = {
  label: 'coordinator.buttonRegisterChallenge',
  route: { name: routesConf['register_challenge']['children']['name'] },
};

const isNonParticipatingCoordinator = (
  state: CoordinatorParticipationState,
): boolean => state.isCoordinator && !state.isParticipating;

const messageRules: MessageRule[] = [
  {
    name: 'statusParticipating',
    isOnRoutes: routesHome,
    isVisible: (state) => state.isCoordinator && state.isParticipating,
    title: 'coordinator.titleStatusParticipating',
    text: 'coordinator.textStatusParticipating',
    button: null,
  },
  {
    name: 'statusNonParticipating',
    isOnRoutes: routesHome,
    isVisible: isNonParticipatingCoordinator,
    title: 'coordinator.titleStatusNonParticipating',
    text: 'coordinator.textStatusNonParticipating',
    button: {
      ...buttonRegisterChallenge,
      isVisible: (state) => state.isRegistrationPhase,
    },
  },
  {
    name: 'linkNonParticipatingToRegistration',
    isOnRoutes: routesProfile,
    isVisible: (state) =>
      isNonParticipatingCoordinator(state) && state.isRegistrationPhase,
    title: null,
    text: 'coordinator.textBannerRegistrationIncomplete',
    button: {
      ...buttonRegisterChallenge,
      isVisible: () => true,
    },
  },
];

/**
 * Get coordinator participation messages visible for given state and route
 * @param {CoordinatorParticipationState} state - Coordinator participation state
 * @param {string} routeName - Current route name
 * @returns {CoordinatorParticipationMessage[]} - Visible messages
 */
export const getVisibleMessages = (
  state: CoordinatorParticipationState,
  routeName: string,
): CoordinatorParticipationMessage[] =>
  messageRules
    .filter(
      (rule) => rule.isOnRoutes.includes(routeName) && rule.isVisible(state),
    )
    .map((rule) => ({
      name: rule.name,
      title: rule.title,
      text: rule.text,
      button:
        rule.button && rule.button.isVisible(state)
          ? { label: rule.button.label, route: rule.button.route }
          : null,
    }));
