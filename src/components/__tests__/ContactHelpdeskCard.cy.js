import ContactHelpdeskCard from '@/components/contact/ContactHelpdeskCard.vue';
import { i18n } from '../../boot/i18n';

// variables
const props = {
  title: 'Title',
  description: 'Description',
  email: 'kontakt@dopracenakole.cz',
};
const note = 'Note';

describe('<ContactHelpdeskCard>', () => {
  it('has translation for all strings', () => {
    cy.testLanguageStringsInContext(
      ['buttonWriteEmail', 'ariaLabelButtonWriteEmail'],
      'contact',
      i18n,
    );
  });

  context('with email and note', () => {
    beforeEach(() => {
      cy.mount(ContactHelpdeskCard, {
        props,
        slots: { note },
      });
      cy.viewport('macbook-16');
    });

    it('renders title, description and note', () => {
      cy.dataCy('contact-helpdesk-card').should('be.visible');
      cy.dataCy('contact-helpdesk-card-title')
        .should('be.visible')
        .and('contain', props.title);
      cy.dataCy('contact-helpdesk-card-description')
        .should('be.visible')
        .and('contain', props.description);
      cy.dataCy('contact-helpdesk-card-note')
        .should('be.visible')
        .and('contain', note);
    });

    it('renders email and write email button', () => {
      cy.dataCy('contact-helpdesk-card-email-skeleton').should('not.exist');
      cy.dataCy('contact-helpdesk-card-email')
        .should('be.visible')
        .and('contain', props.email)
        .and('have.attr', 'href', `mailto:${props.email}`);
      cy.dataCy('contact-helpdesk-card-button-email')
        .should('be.visible')
        .and('contain', i18n.global.t('contact.buttonWriteEmail'))
        .and(
          'have.attr',
          'aria-label',
          i18n.global.t('contact.ariaLabelButtonWriteEmail', {
            email: props.email,
          }),
        );
      cy.dataCy('contact-helpdesk-card-button-email').should(
        'have.attr',
        'href',
        `mailto:${props.email}`,
      );
    });
  });

  context('without email and note', () => {
    beforeEach(() => {
      cy.mount(ContactHelpdeskCard, {
        props: { ...props, email: '' },
      });
      cy.viewport('macbook-16');
    });

    it('renders texts without email, button and note', () => {
      cy.dataCy('contact-helpdesk-card-title').should('be.visible');
      cy.dataCy('contact-helpdesk-card-description').should('be.visible');
      cy.dataCy('contact-helpdesk-card-email').should('not.exist');
      cy.dataCy('contact-helpdesk-card-button-email').should('not.exist');
      cy.dataCy('contact-helpdesk-card-note').should('not.exist');
    });
  });

  context('loading', () => {
    beforeEach(() => {
      cy.mount(ContactHelpdeskCard, {
        props: { ...props, email: '', isLoading: true },
      });
      cy.viewport('macbook-16');
    });

    it('renders skeleton instead of email and button', () => {
      cy.dataCy('contact-helpdesk-card-title').should('be.visible');
      cy.dataCy('contact-helpdesk-card-email-skeleton').should('be.visible');
      cy.dataCy('contact-helpdesk-card-email').should('not.exist');
      cy.dataCy('contact-helpdesk-card-button-email').should('not.exist');
    });
  });
});
