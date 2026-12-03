import { getVisibleMessages } from '../coordinator_participation_messages';
import { routesConf } from '../../router/routes_conf';

const routeHome = routesConf['home']['children']['name'];
const routeProfile = routesConf['profile_details']['children']['name'];
const routeRegisterChallenge =
  routesConf['register_challenge']['children']['name'];

const testCases = [
  {
    description: 'regular participant',
    state: {
      isCoordinator: false,
      isParticipating: true,
      isRegistrationPhase: true,
    },
    home: [],
    profile: [],
  },
  {
    description: 'unregistered user',
    state: {
      isCoordinator: false,
      isParticipating: false,
      isRegistrationPhase: true,
    },
    home: [],
    profile: [],
  },
  {
    description: 'participating coordinator',
    state: {
      isCoordinator: true,
      isParticipating: true,
      isRegistrationPhase: true,
    },
    home: [{ name: 'statusParticipating', hasButton: false }],
    profile: [],
  },
  {
    description: 'non-participating coordinator in registration phase',
    state: {
      isCoordinator: true,
      isParticipating: false,
      isRegistrationPhase: true,
    },
    home: [{ name: 'statusNonParticipating', hasButton: true }],
    profile: [{ name: 'linkNonParticipatingToRegistration', hasButton: true }],
  },
  {
    description: 'non-participating coordinator outside registration phase',
    state: {
      isCoordinator: true,
      isParticipating: false,
      isRegistrationPhase: false,
    },
    home: [{ name: 'statusNonParticipating', hasButton: false }],
    profile: [],
  },
];

const getComparisonObject = (messages) =>
  messages.map((message) => ({
    name: message.name,
    hasButton: message.button !== null,
  }));

describe('getVisibleMessages', () => {
  // for each configuration, check what appears on home and profile
  testCases.forEach(({ description, state, home, profile }) => {
    context(description, () => {
      it('returns expected messages on home page', () => {
        expect(
          getComparisonObject(getVisibleMessages(state, routeHome)),
        ).to.deep.equal(home);
      });

      it('returns expected messages on profile page', () => {
        expect(
          getComparisonObject(getVisibleMessages(state, routeProfile)),
        ).to.deep.equal(profile);
      });
    });
  });

  it('links registration buttons to register challenge page', () => {
    const messages = getVisibleMessages(
      {
        isCoordinator: true,
        isParticipating: false,
        isRegistrationPhase: true,
      },
      routeHome,
    );
    expect(messages[0].button.route).to.deep.equal({
      name: routeRegisterChallenge,
    });
  });

  it('returns no messages on other pages', () => {
    expect(
      getVisibleMessages(
        {
          isCoordinator: true,
          isParticipating: false,
          isRegistrationPhase: true,
        },
        routesConf['coordinator_tasks']['children']['name'],
      ),
    ).to.deep.equal([]);
  });
});
