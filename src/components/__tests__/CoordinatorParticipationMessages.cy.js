import { colors } from 'quasar';
import CoordinatorParticipationMessages from '@/components/coordinator/CoordinatorParticipationMessages.vue';
import { i18n } from '../../boot/i18n';
import { rideToWorkByBikeConfig } from '../../boot/global_vars';
import route from '../../router';
import { routesConf } from '../../router/routes_conf';
import { useChallengeStore } from '../../stores/challenge';
import { useRegisterChallengeStore } from '../../stores/registerChallenge';

// colors
const { getPaletteColor, changeAlpha } = colors;
const secondaryOpacity = changeAlpha(
  getPaletteColor('secondary'),
  rideToWorkByBikeConfig.colorSecondaryBackgroundOpacity,
);

// variables
const dateRegistrationPhase = new Date('2025-02-01T00:00:00.000Z');
const dateAfterRegistrationPhase = new Date('2025-06-10T00:00:00.000Z');

/**
 * Helper function allowing to mount the component with specific route context
 * and with variables set into store.
 * @param { string } path - path on which the component renders
 * @param { Date } date - date to which the clock is set
 * @param { boolean } isUserOrganizationAdmin - admin flag
 * @param { boolean } isComplete - completed registration flag
 * @returns { void }
 */
const mountOnRoute = ({ path, date, isUserOrganizationAdmin, isComplete }) => {
  cy.clock(date, ['Date']);
  const router = route();
  cy.wrap(router.push(path)).then(() => {
    cy.mount(CoordinatorParticipationMessages, { router });
  });
  cy.fixture('apiGetThisCampaignMay.json').then((response) => {
    cy.wrap(useChallengeStore()).then((store) => {
      store.setPhaseSet(response.results[0].phase_set);
    });
  });
  if (isComplete) {
    cy.setupRegisterChallengeCompleteRegistration(useRegisterChallengeStore);
  }
  if (isUserOrganizationAdmin !== null) {
    cy.setupRegisterChallengeIsUserOrganizationAdmin(
      useRegisterChallengeStore,
      isUserOrganizationAdmin,
    );
  }
};

describe('<CoordinatorParticipationMessages>', () => {
  it('has translation for all strings', () => {
    cy.testLanguageStringsInContext(
      [
        'titleStatusParticipating',
        'textStatusParticipating',
        'titleStatusNonParticipating',
        'textStatusNonParticipating',
        'textBannerRegistrationIncomplete',
        'buttonRegisterChallenge',
      ],
      'coordinator',
      i18n,
    );
  });

  context('home page', () => {
    beforeEach(() => {
      cy.viewport('macbook-16');
    });

    it('renders participating status for participating coordinator', () => {
      mountOnRoute({
        path: routesConf['home']['children']['fullPath'],
        date: dateRegistrationPhase,
        isUserOrganizationAdmin: true,
        isComplete: true,
      });
      cy.dataCy('coordinator-participation-message-statusParticipating').should(
        'have.backgroundColor',
        secondaryOpacity,
      );
      cy.dataCy('coordinator-participation-message-statusParticipating').within(
        () => {
          cy.dataCy('coordinator-participation-message-title')
            .should('match', 'h2')
            .and(
              'have.text',
              i18n.global.t('coordinator.titleStatusParticipating'),
            );
          cy.dataCy('coordinator-participation-message-text').should(
            'have.text',
            i18n.global.t('coordinator.textStatusParticipating'),
          );
          cy.dataCy('coordinator-participation-message-button').should(
            'not.exist',
          );
        },
      );
      cy.dataCy(
        'coordinator-participation-message-statusNonParticipating',
      ).should('not.exist');
    });

    it('renders non-participating status with registration button in registration phase', () => {
      mountOnRoute({
        path: routesConf['home']['children']['fullPath'],
        date: dateRegistrationPhase,
        isUserOrganizationAdmin: true,
        isComplete: false,
      });
      cy.dataCy(
        'coordinator-participation-message-statusNonParticipating',
      ).within(() => {
        cy.dataCy('coordinator-participation-message-title').should(
          'have.text',
          i18n.global.t('coordinator.titleStatusNonParticipating'),
        );
        cy.dataCy('coordinator-participation-message-text').should(
          'have.text',
          i18n.global.t('coordinator.textStatusNonParticipating'),
        );
        cy.dataCy('coordinator-participation-message-button')
          .should('be.visible')
          .and('contain', i18n.global.t('coordinator.buttonRegisterChallenge'))
          .and(
            'have.attr',
            'href',
            `#${routesConf['register_challenge']['children']['fullPath']}`,
          );
      });
      cy.dataCy('coordinator-participation-message-statusParticipating').should(
        'not.exist',
      );
    });

    it('renders non-participating status without registration button outside registration phase', () => {
      mountOnRoute({
        path: routesConf['home']['children']['fullPath'],
        date: dateAfterRegistrationPhase,
        isUserOrganizationAdmin: true,
        isComplete: false,
      });
      cy.dataCy(
        'coordinator-participation-message-statusNonParticipating',
      ).should('be.visible');
      cy.dataCy('coordinator-participation-message-button').should('not.exist');
    });

    it('renders nothing for regular participant', () => {
      mountOnRoute({
        path: routesConf['home']['children']['fullPath'],
        date: dateRegistrationPhase,
        isUserOrganizationAdmin: false,
        isComplete: true,
      });
      cy.dataCy('coordinator-participation-message-statusParticipating').should(
        'not.exist',
      );
      cy.dataCy(
        'coordinator-participation-message-statusNonParticipating',
      ).should('not.exist');
    });

    it('renders nothing while coordinator state is not loaded', () => {
      mountOnRoute({
        path: routesConf['home']['children']['fullPath'],
        date: dateRegistrationPhase,
        isUserOrganizationAdmin: null,
        isComplete: false,
      });
      cy.dataCy('coordinator-participation-message-statusParticipating').should(
        'not.exist',
      );
      cy.dataCy(
        'coordinator-participation-message-statusNonParticipating',
      ).should('not.exist');
    });
  });

  context('profile page', () => {
    beforeEach(() => {
      cy.viewport('macbook-16');
    });

    it('renders registration message for non-participating coordinator in registration phase', () => {
      mountOnRoute({
        path: routesConf['profile_details']['children']['fullPath'],
        date: dateRegistrationPhase,
        isUserOrganizationAdmin: true,
        isComplete: false,
      });
      cy.dataCy(
        'coordinator-participation-message-linkNonParticipatingToRegistration',
      ).within(() => {
        cy.dataCy('coordinator-participation-message-title').should(
          'not.exist',
        );
        cy.dataCy('coordinator-participation-message-text').should(
          'have.text',
          i18n.global.t('coordinator.textBannerRegistrationIncomplete'),
        );
        cy.dataCy('coordinator-participation-message-button')
          .should('be.visible')
          .and('contain', i18n.global.t('coordinator.buttonRegisterChallenge'));
      });
      cy.dataCy(
        'coordinator-participation-message-statusNonParticipating',
      ).should('not.exist');
    });

    it('renders nothing outside registration phase', () => {
      mountOnRoute({
        path: routesConf['profile_details']['children']['fullPath'],
        date: dateAfterRegistrationPhase,
        isUserOrganizationAdmin: true,
        isComplete: false,
      });
      cy.dataCy(
        'coordinator-participation-message-linkNonParticipatingToRegistration',
      ).should('not.exist');
    });
  });
});
