import ContactFaqBanner from '@/components/contact/ContactFaqBanner.vue';
import { i18n } from '../../boot/i18n';

// variables
const url = 'https://dopracenakole.cz/o-vyzve/faq';

describe('<ContactFaqBanner>', () => {
  it('has translation for all strings', () => {
    cy.testLanguageStringsInContext(
      ['titleFaq', 'textFaq', 'buttonFaq', 'ariaLabelButtonFaq'],
      'contact',
      i18n,
    );
  });

  context('with URL', () => {
    beforeEach(() => {
      cy.mount(ContactFaqBanner, {
        props: { url },
      });
      cy.viewport('macbook-16');
    });

    it('renders title and text', () => {
      cy.dataCy('contact-faq-banner').should('be.visible');
      cy.dataCy('contact-faq-banner-title')
        .should('be.visible')
        .and('contain', i18n.global.t('contact.titleFaq'));
      cy.dataCy('contact-faq-banner-text')
        .should('be.visible')
        .and('contain', i18n.global.t('contact.textFaq'));
    });

    it('renders button opening the URL in a new tab', () => {
      cy.dataCy('contact-faq-banner-button-skeleton').should('not.exist');
      cy.dataCy('contact-faq-banner-button')
        .should('be.visible')
        .and('contain', i18n.global.t('contact.buttonFaq'))
        .and(
          'have.attr',
          'aria-label',
          i18n.global.t('contact.ariaLabelButtonFaq'),
        );
      cy.dataCy('contact-faq-banner-button').should('have.attr', 'href', url);
      cy.dataCy('contact-faq-banner-button').should(
        'have.attr',
        'target',
        '_blank',
      );
      cy.dataCy('contact-faq-banner-button').should(
        'have.attr',
        'rel',
        'noopener',
      );
    });
  });

  context('loading', () => {
    beforeEach(() => {
      cy.mount(ContactFaqBanner, {
        props: { url: '', isLoading: true },
      });
      cy.viewport('macbook-16');
    });

    it('renders skeleton instead of button', () => {
      cy.dataCy('contact-faq-banner-title').should('be.visible');
      cy.dataCy('contact-faq-banner-button-skeleton').should('be.visible');
      cy.dataCy('contact-faq-banner-button').should('not.exist');
    });
  });
});
