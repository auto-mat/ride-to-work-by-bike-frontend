import { useMenu } from '../useMenu';

// composables
const { getMenuTop } = useMenu();

const urlAdmin = 'http://example.com/admin';

const participant = {
  isUserOrganizationAdmin: false,
  getHasOrganizationAdmin: true,
  isNonParticipatingCoordinator: false,
  isUserStaff: false,
  challengeMonth: 'may',
  isEntryEnabled: true,
  isResultsEnabled: true,
};

const testCases = [
  {
    description: 'participant',
    params: participant,
    items: ['home', 'routes', 'results', 'diplomas', 'discounts', 'profile'],
    disabledItems: [],
  },
  {
    description: 'participant - organization without coordinator',
    params: { ...participant, getHasOrganizationAdmin: false },
    items: [
      'home',
      'routes',
      'results',
      'diplomas',
      'discounts',
      'coordinator',
      'profile',
    ],
    disabledItems: [],
  },
  {
    description: 'participant - staff',
    params: { ...participant, isUserStaff: true },
    items: [
      'home',
      'routes',
      'results',
      'diplomas',
      'discounts',
      'profile',
      'admin',
    ],
    disabledItems: [],
  },
  {
    description: 'participant - october challenge',
    params: { ...participant, challengeMonth: 'october' },
    items: ['home', 'routes', 'results', 'diplomas', 'profile'],
    disabledItems: [],
  },
  {
    description: 'participant - september challenge',
    params: { ...participant, challengeMonth: 'september' },
    items: ['home', 'routes', 'results', 'diplomas', 'profile'],
    disabledItems: [],
  },
  {
    description: 'participant - january challenge',
    params: { ...participant, challengeMonth: 'january' },
    items: ['home', 'routes', 'results', 'diplomas', 'discounts', 'profile'],
    disabledItems: [],
  },
  {
    description: 'participant - entry and results phase inactive',
    params: { ...participant, isEntryEnabled: false, isResultsEnabled: false },
    items: ['home', 'routes', 'results', 'diplomas', 'discounts', 'profile'],
    disabledItems: ['routes', 'results'],
  },
  {
    description: 'participating coordinator',
    params: { ...participant, isUserOrganizationAdmin: true },
    items: [
      'home',
      'routes',
      'results',
      'diplomas',
      'discounts',
      'coordinator',
      'profile',
    ],
    disabledItems: [],
  },
  {
    description: 'non-participating coordinator',
    params: {
      ...participant,
      isUserOrganizationAdmin: true,
      isNonParticipatingCoordinator: true,
    },
    items: ['home', 'coordinator', 'profile'],
    disabledItems: [],
  },
  {
    description: 'non-participating coordinator - staff',
    params: {
      ...participant,
      isUserOrganizationAdmin: true,
      isNonParticipatingCoordinator: true,
      isUserStaff: true,
    },
    items: ['home', 'coordinator', 'profile', 'admin'],
    disabledItems: [],
  },
  {
    description: 'participation state not loaded',
    params: {
      ...participant,
      isUserOrganizationAdmin: null,
      isNonParticipatingCoordinator: null,
    },
    items: ['home', 'profile'],
    disabledItems: [],
  },
];

describe('useMenu', () => {
  describe('getMenuTop', () => {
    testCases.forEach(({ description, params, items, disabledItems }) => {
      it(`returns menu items for ${description}`, () => {
        const menuTop = getMenuTop({ ...params, urlAdmin });
        expect(menuTop.map((item) => item.name)).to.deep.equal(items);
        expect(
          menuTop.filter((item) => item.disabled).map((item) => item.name),
        ).to.deep.equal(disabledItems);
      });
    });
  });
});
