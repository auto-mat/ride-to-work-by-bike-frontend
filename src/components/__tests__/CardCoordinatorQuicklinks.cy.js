import CardCoordinatorQuicklinks from '@/components/coordinator/CardCoordinatorQuicklinks.vue';
import { i18n } from '../../boot/i18n';
import { routesConf } from '../../router/routes_conf';

const links = [
  { name: 'fees', title: 'coordinator.tabFees', route: 'coordinator_fees' },
  {
    name: 'attendance',
    title: 'coordinator.tabAttendance',
    route: 'coordinator_attendance',
  },
  {
    name: 'challenges',
    title: 'coordinator.tabChallenges',
    route: 'coordinator_challenges',
  },
];

describe('<CardCoordinatorQuicklinks>', () => {
  it('has translation for all strings', () => {
    cy.testLanguageStringsInContext(
      [
        'titleCardCoordinatorQuicklinks',
        'textCardCoordinatorQuicklinks',
        'linkOpenInAdministration',
        'buttonGoToCoordinatorAdministration',
        'tabFees',
        'tabAttendance',
        'tabChallenges',
      ],
      'coordinator',
      i18n,
    );
  });

  context('desktop', () => {
    beforeEach(() => {
      cy.viewport('macbook-16');
      cy.mount(CardCoordinatorQuicklinks);
    });

    coreTests();

    it('renders links side by side', () => {
      cy.testElementsSideBySide(
        'card-coordinator-quicklinks-link-fees',
        'card-coordinator-quicklinks-link-attendance',
      );
      cy.testElementsSideBySide(
        'card-coordinator-quicklinks-link-attendance',
        'card-coordinator-quicklinks-link-challenges',
      );
    });
  });

  context('mobile', () => {
    beforeEach(() => {
      cy.viewport('iphone-6');
      cy.mount(CardCoordinatorQuicklinks);
    });

    coreTests();

    it('renders links stacked', () => {
      cy.testElementsStacked(
        'card-coordinator-quicklinks-link-fees',
        'card-coordinator-quicklinks-link-attendance',
      );
      cy.testElementsStacked(
        'card-coordinator-quicklinks-link-attendance',
        'card-coordinator-quicklinks-link-challenges',
      );
    });
  });
});

function coreTests() {
  it('renders title and text', () => {
    cy.dataCy('card-coordinator-quicklinks').should('be.visible');
    cy.dataCy('card-coordinator-quicklinks-title').should(
      'have.text',
      i18n.global.t('coordinator.titleCardCoordinatorQuicklinks'),
    );
    cy.dataCy('card-coordinator-quicklinks-text').should(
      'have.text',
      i18n.global.t('coordinator.textCardCoordinatorQuicklinks'),
    );
  });

  it('renders links to coordinator administration sections', () => {
    links.forEach((link) => {
      cy.dataCy(`card-coordinator-quicklinks-link-${link.name}`)
        .should(
          'have.attr',
          'href',
          `#${routesConf[link.route].children.fullPath}`,
        )
        .within(() => {
          cy.dataCy('card-coordinator-quicklinks-link-title').should(
            'have.text',
            i18n.global.t(link.title),
          );
          cy.dataCy('card-coordinator-quicklinks-link-text').should(
            'contain',
            i18n.global.t('coordinator.linkOpenInAdministration'),
          );
        });
    });
  });

  it('renders button to coordinator administration', () => {
    cy.dataCy('card-coordinator-quicklinks-button')
      .should('be.visible')
      .and(
        'contain',
        i18n.global.t('coordinator.buttonGoToCoordinatorAdministration'),
      )
      .and('have.attr', 'href', `#${routesConf.coordinator.children.fullPath}`);
  });
}
