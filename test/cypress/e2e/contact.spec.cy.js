import { routesConf } from '../../../src/router/routes_conf';
import {
  systemTimeChallengeActive,
  testDesktopSidebar,
  testMobileHeader,
} from '../support/commonTests';
import { defLocale } from '../../../src/i18n/def_locale';
import { getApiBaseUrlWithLang } from '../../../src/utils/get_api_base_url_with_lang';
import { httpInternalServerErrorStatus } from '../support/commonTests';

describe('Contact page', () => {
  beforeEach(() => {
    // set system time to be in the correct active token window
    cy.clock(systemTimeChallengeActive, ['Date']).then(() => {
      cy.task('getAppConfig').then((config) => {
        cy.wrap(config).as('config');
        // visit the login page to initialize i18n
        cy.visit('#' + routesConf['login']['path']);
        cy.window().should('have.property', 'i18n');
        cy.window().then((win) => {
          cy.wrap(win.i18n).as('i18n');
          cy.fixture('apiGetRegisterChallengeProfile').then((response) => {
            cy.interceptRegisterChallengeGetApi(config, defLocale, response);
            cy.fixture('apiGetIsUserOrganizationAdminResponseFalse').then(
              (responseIsUserOrganizationAdmin) => {
                cy.interceptIsUserOrganizationAdminGetApi(
                  config,
                  defLocale,
                  responseIsUserOrganizationAdmin,
                );
              },
            );
            cy.fixture('apiGetHasOrganizationAdminResponseFalse').then(
              (responseHasOrganizationAdmin) => {
                cy.interceptHasOrganizationAdminGetApi(
                  config,
                  defLocale,
                  response.results[0].organization_id,
                  responseHasOrganizationAdmin,
                );
              },
            );
          });
          cy.interceptMyTeamGetApi(config, defLocale);
        });
      });
    });
  });

  context('desktop', () => {
    beforeEach(() => {
      cy.viewport('macbook-16');
      cy.task('getAppConfig').then((config) => {
        cy.interceptCampaignTypeGetApi(config, defLocale);
        cy.get('@i18n').then((i18n) => {
          cy.performAuthenticatedLogin(config, i18n);
        });
      });
    });

    it('opens contact page from drawer menu with active menu item', () => {
      cy.get('@i18n').then((i18n) => {
        cy.dataCy('drawer-menu-bottom')
          .contains('.q-item', i18n.global.t('drawerMenu.contact'))
          .should('not.have.attr', 'target');
        cy.dataCy('drawer-menu-bottom')
          .contains('.q-item', i18n.global.t('drawerMenu.contact'))
          .click();
        cy.url().should(
          'include',
          '#' + routesConf['contact']['children']['fullPath'],
        );
        cy.dataCy('contact-page-title').should('be.visible');
        cy.dataCy('drawer-menu-bottom')
          .contains('.q-item', i18n.global.t('drawerMenu.contact'))
          .should('have.class', 'menu-active-item');
      });
    });

    context('on contact page', () => {
      beforeEach(() => {
        cy.visit('#' + routesConf['contact']['path']);
      });

      coreTests();
      testDesktopSidebar();

      it('reloads this campaign and campaign type on language change', () => {
        cy.get('@config').then((config) => {
          cy.fixture('apiGetCampaignType').then((campaignType) => {
            // values are localized on the backend DB side
            const campaignTypeEn = {
              ...campaignType,
              faq_url:
                'https://dopracenakole.cz/en/about-the-challenge/faq-new',
              faq_organization_coordinator_url:
                'https://dopracenakole.cz/en/faq-company-coordinators',
            };
            cy.waitForCampaignTypeGetApi();
            interceptThisCampaignWithCampaignTypeLang(config, 'en');
            cy.interceptCampaignTypeGetApi(config, 'en', campaignTypeEn);
            cy.dataCy('language-switcher-footer')
              .find('[data-cy="switcher-button-en"]')
              .click();
            cy.wait('@thisCampaignRequest');
            cy.waitForCampaignTypeGetApi(campaignTypeEn);
            cy.dataCy('contact-faq-banner-button').should(
              'have.attr',
              'href',
              campaignTypeEn.faq_url,
            );
            cy.dataCy('contact-helpdesk-coordinators')
              .find('[data-cy="contact-helpdesk-card-note"] a')
              .should(
                'have.attr',
                'href',
                campaignTypeEn.faq_organization_coordinator_url,
              );
          });
        });
      });
    });
  });

  context('mobile', () => {
    beforeEach(() => {
      cy.viewport('iphone-6');
      cy.task('getAppConfig').then((config) => {
        cy.interceptCampaignTypeGetApi(config, defLocale);
        cy.get('@i18n').then((i18n) => {
          cy.performAuthenticatedLogin(config, i18n);
        });
      });
    });

    it('opens contact page from bottom panel menu', () => {
      cy.get('@i18n').then((i18n) => {
        cy.dataCy('footer-panel-menu-hamburger').click();
        cy.dataCy('footer-panel-menu-dialog')
          .contains('.q-item', i18n.global.t('drawerMenu.contact'))
          .should('not.have.attr', 'target');
        cy.dataCy('footer-panel-menu-dialog')
          .contains('.q-item', i18n.global.t('drawerMenu.contact'))
          .click();
        cy.url().should(
          'include',
          '#' + routesConf['contact']['children']['fullPath'],
        );
        cy.dataCy('contact-page-title').should('be.visible');
        cy.dataCy('footer-panel-menu').should('be.visible');
        // dialog closes on route change, reopen it to check active item
        cy.dataCy('footer-panel-menu-hamburger').click();
        cy.dataCy('footer-panel-menu-dialog')
          .contains('.q-item', i18n.global.t('drawerMenu.contact'))
          .should('have.class', 'q-router-link--exact-active');
      });
    });

    context('on contact page', () => {
      beforeEach(() => {
        cy.visit('#' + routesConf['contact']['path']);
      });

      coreTests();
      testMobileHeader();
    });
  });

  context('language changed before visiting contact page', () => {
    beforeEach(() => {
      cy.viewport('macbook-16');
      cy.task('getAppConfig').then((config) => {
        cy.interceptCampaignTypeGetApi(config, defLocale);
        cy.get('@i18n').then((i18n) => {
          cy.performAuthenticatedLogin(config, i18n);
        });
      });
    });

    it('reloads this campaign before loading campaign type', () => {
      cy.get('@config').then((config) => {
        cy.get('@i18n').then((i18n) => {
          interceptThisCampaignWithCampaignTypeLang(config, 'en');
          cy.interceptCampaignTypeGetApi(config, 'en');
          cy.dataCy('language-switcher-footer')
            .find('[data-cy="switcher-button-en"]')
            .click();
          cy.dataCy('drawer-menu-bottom')
            .contains(
              '.q-item',
              i18n.global.t('drawerMenu.contact', {}, { locale: 'en' }),
            )
            .click();
          cy.wait('@thisCampaignRequest');
          cy.waitForCampaignTypeGetApi();
        });
      });
    });
  });

  context('campaign type request error', () => {
    beforeEach(() => {
      cy.viewport('macbook-16');
      cy.task('getAppConfig').then((config) => {
        cy.interceptCampaignTypeGetApi(
          config,
          defLocale,
          null,
          httpInternalServerErrorStatus,
        );
        cy.get('@i18n').then((i18n) => {
          cy.performAuthenticatedLogin(config, i18n);
          cy.visit('#' + routesConf['contact']['path']);
        });
      });
    });

    it('hides values from campaign type', () => {
      cy.wait('@getCampaignType');
      // helpdesk cards stay, their emails are hidden
      [
        'contact-helpdesk-participants',
        'contact-helpdesk-coordinators',
      ].forEach((card) => {
        cy.dataCy(card).should('be.visible');
        cy.dataCy(card)
          .find('[data-cy="contact-helpdesk-card-email"]')
          .should('not.exist');
        cy.dataCy(card)
          .find('[data-cy="contact-helpdesk-card-button-email"]')
          .should('not.exist');
      });
      cy.dataCy('contact-helpdesk-coordinators')
        .find('[data-cy="contact-helpdesk-card-note"]')
        .should('not.exist');
      cy.dataCy('contact-title-other').should('not.exist');
      cy.dataCy('contact-city-organizers').should('not.exist');
      cy.dataCy('contact-faq-banner').should('not.exist');
      cy.dataCy('contact-billing').should('not.exist');
    });
  });
});

/**
 * Intercept this campaign API in given language, the backend returns
 * the campaign type API URL with the same language
 * @param {Object} config - App global config
 * @param {String} lang - Locale lang string e.g. en
 */
function interceptThisCampaignWithCampaignTypeLang(config, lang) {
  cy.fixture('apiGetThisCampaign').then((thisCampaign) => {
    thisCampaign.results[0].campaign_type = getApiBaseUrlWithLang(
      null,
      thisCampaign.results[0].campaign_type,
      config.apiDefaultLang,
      lang,
    );
    cy.interceptThisCampaignGetApi(config, lang, thisCampaign);
  });
}

function coreTests() {
  it('loads campaign type with auth token', () => {
    cy.waitForCampaignTypeGetApi();
  });

  it('renders page heading and FAQ banner', () => {
    cy.fixture('apiGetCampaignType').then((campaignType) => {
      cy.get('@i18n').then((i18n) => {
        cy.dataCy('contact-page-title')
          .should('be.visible')
          .and('contain', i18n.global.t('contact.titleContact'));
        cy.dataCy('contact-faq-banner-button')
          .should('be.visible')
          .and('have.attr', 'href', campaignType.faq_url);
      });
    });
  });

  it('renders helpdesk cards', () => {
    cy.fixture('apiGetCampaignType').then((campaignType) => {
      cy.get('@i18n').then((i18n) => {
        cy.dataCy('contact-title-help')
          .should('be.visible')
          .and('contain', i18n.global.t('contact.titleHelp'));
        // participants
        cy.dataCy('contact-helpdesk-participants')
          .should('be.visible')
          .and('contain', i18n.global.t('contact.titleHelpdeskParticipants'))
          .and('contain', i18n.global.t('contact.textHelpdeskParticipants'))
          .and(
            'contain',
            i18n.global.t('contact.textHelpdeskParticipantsHours'),
          );
        // coordinators
        cy.dataCy('contact-helpdesk-coordinators')
          .should('be.visible')
          .and('contain', i18n.global.t('contact.titleHelpdeskCoordinators'))
          .and('contain', i18n.global.t('contact.textHelpdeskCoordinators'));
        cy.dataCy('contact-helpdesk-coordinators')
          .find('[data-cy="contact-helpdesk-card-note"]')
          .should('be.visible')
          .then(($el) => {
            cy.stripHtmlTags(
              i18n.global.t('contact.textHelpdeskCoordinatorsFaq', {
                url: campaignType.faq_organization_coordinator_url,
              }),
            ).then((text) => {
              expect($el.text().trim()).to.equal(text);
            });
          });
        cy.dataCy('contact-helpdesk-coordinators')
          .find('[data-cy="contact-helpdesk-card-note"] a')
          .should(
            'have.attr',
            'href',
            campaignType.faq_organization_coordinator_url,
          )
          .and('have.attr', 'target', '_blank');
      });
    });
  });

  it('renders contact emails from campaign type', () => {
    cy.fixture('apiGetCampaignType').then((campaignType) => {
      const {
        contact_email: emailParticipants,
        organization_coordinator_contact_email: emailCoordinators,
        city_coordinator_contact_email: emailCities,
      } = campaignType;
      cy.wait('@getCampaignType');
      // participants
      cy.dataCy('contact-helpdesk-participants')
        .find('[data-cy="contact-helpdesk-card-email"]')
        .should('be.visible')
        .and('contain', emailParticipants)
        .and('have.attr', 'href', `mailto:${emailParticipants}`);
      cy.dataCy('contact-helpdesk-participants')
        .find('[data-cy="contact-helpdesk-card-button-email"]')
        .should('have.attr', 'href', `mailto:${emailParticipants}`);
      // coordinators
      cy.dataCy('contact-helpdesk-coordinators')
        .find('[data-cy="contact-helpdesk-card-email"]')
        .should('be.visible')
        .and('contain', emailCoordinators)
        .and('have.attr', 'href', `mailto:${emailCoordinators}`);
      cy.dataCy('contact-helpdesk-coordinators')
        .find('[data-cy="contact-helpdesk-card-button-email"]')
        .should('have.attr', 'href', `mailto:${emailCoordinators}`);
      // city organizers
      cy.dataCy('contact-city-organizers')
        .find('[data-cy="contact-avatar-card-email"]')
        .should('be.visible')
        .and('contain', emailCities)
        .and('have.attr', 'href', `mailto:${emailCities}`);
    });
  });

  it('renders other contacts and billing details', () => {
    cy.fixture('apiGetCampaignType').then((campaignType) => {
      cy.get('@i18n').then((i18n) => {
        cy.dataCy('contact-title-other')
          .should('be.visible')
          .and('contain', i18n.global.t('contact.titleOtherContacts'));
        cy.dataCy('contact-city-organizers')
          .should('be.visible')
          .and('contain', i18n.global.t('contact.avatarCityOrganizers'))
          .and('contain', i18n.global.t('contact.titleCityOrganizers'))
          .and('contain', i18n.global.t('contact.textCityOrganizers'));
        cy.dataCy('contact-billing')
          .should('be.visible')
          .and('contain', campaignType.billing_details.name);
      });
    });
  });
}
