import ContactAvatarCard from '@/components/contact/ContactAvatarCard.vue';

// variables
const props = {
  avatar: 'M',
  title: 'Title',
  text: 'Text',
  email: 'mesta@dopracenakole.cz',
};

describe('<ContactAvatarCard>', () => {
  beforeEach(() => {
    cy.mount(ContactAvatarCard, { props });
    cy.viewport('macbook-16');
  });

  it('renders avatar, title and text', () => {
    cy.dataCy('contact-avatar-card').should('be.visible');
    cy.dataCy('contact-avatar-card-avatar')
      .should('be.visible')
      .and('contain', props.avatar)
      .and('have.attr', 'aria-hidden', 'true');
    cy.dataCy('contact-avatar-card-title')
      .should('be.visible')
      .and('contain', props.title);
    cy.dataCy('contact-avatar-card-text')
      .should('be.visible')
      .and('contain', props.text);
  });

  it('renders email link', () => {
    cy.dataCy('contact-avatar-card-email')
      .should('be.visible')
      .and('contain', props.email)
      .and('have.attr', 'href', `mailto:${props.email}`);
  });
});
