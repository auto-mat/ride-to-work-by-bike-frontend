import ContactBillingCard from '@/components/contact/ContactBillingCard.vue';
import { i18n } from '../../boot/i18n';

describe('<ContactBillingCard>', () => {
  it('has translation for all strings', () => {
    cy.testLanguageStringsInContext(
      [
        'titleBilling',
        'labelIdentificationNumber',
        'labelVatNumber',
        'labelAccountNumber',
      ],
      'contact',
      i18n,
    );
  });

  context('with details', () => {
    beforeEach(() => {
      cy.fixture('apiGetCampaignType').then((campaignType) => {
        cy.wrap(campaignType.billing_details).as('details');
        cy.mount(ContactBillingCard, {
          props: { details: campaignType.billing_details },
        });
        cy.viewport('macbook-16');
      });
    });

    it('renders title', () => {
      cy.dataCy('contact-billing').should('be.visible');
      cy.dataCy('contact-billing-title')
        .should('be.visible')
        .and('have.text', i18n.global.t('contact.titleBilling'));
    });

    it('renders one line per billing detail', () => {
      cy.get('@details').then((details) => {
        cy.dataCy('contact-billing-details-skeleton').should('not.exist');
        cy.dataCy('contact-billing-name')
          .should('be.visible')
          .invoke('text')
          .then((text) => {
            cy.stripWhitespace(text).should('equal', details.name);
          });
        cy.dataCy('contact-billing-address')
          .should('be.visible')
          .invoke('text')
          .then((text) => {
            cy.stripWhitespace(text).should('equal', details.address);
          });
        cy.dataCy('contact-billing-ids')
          .should('be.visible')
          .invoke('text')
          .then((text) => {
            cy.stripWhitespace(text).should(
              'equal',
              `${i18n.global.t('contact.labelIdentificationNumber')}: ` +
                `${details.company_id} / ` +
                `${i18n.global.t('contact.labelVatNumber')}: ${details.vat_number}`,
            );
          });
        cy.dataCy('contact-billing-account')
          .should('be.visible')
          .invoke('text')
          .then((text) => {
            cy.stripWhitespace(text).should(
              'equal',
              `${i18n.global.t('contact.labelAccountNumber')}: ` +
                `${details.bank_account_number} (${details.bank_name})`,
            );
          });
        cy.dataCy('contact-billing-iban')
          .should('be.visible')
          .invoke('text')
          .then((text) => {
            cy.stripWhitespace(text).should(
              'equal',
              `${i18n.global.t('contact.labelIban')}: ${details.iban}`,
            );
          });
        cy.dataCy('contact-billing-bic-swift')
          .should('be.visible')
          .invoke('text')
          .then((text) => {
            cy.stripWhitespace(text).should(
              'equal',
              `${i18n.global.t('contact.labelBicSwift')}: ${details.bic_swift}`,
            );
          });
      });
    });
  });

  context('loading', () => {
    beforeEach(() => {
      cy.mount(ContactBillingCard, {
        props: { details: null, isLoading: true },
      });
      cy.viewport('macbook-16');
    });

    it('renders skeleton instead of details', () => {
      cy.dataCy('contact-billing-title').should('be.visible');
      cy.dataCy('contact-billing-details-skeleton').should('be.visible');
      cy.dataCy('contact-billing-details').should('not.exist');
    });
  });

  context('without details', () => {
    beforeEach(() => {
      cy.mount(ContactBillingCard, {
        props: { details: null },
      });
      cy.viewport('macbook-16');
    });

    it('does not render details', () => {
      cy.dataCy('contact-billing-details-skeleton').should('not.exist');
      cy.dataCy('contact-billing-details').should('not.exist');
    });
  });
});
