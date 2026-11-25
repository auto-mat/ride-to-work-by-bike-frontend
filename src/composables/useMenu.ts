// libraries
import { unref } from 'vue';

// config
import { routesConf } from '../router/routes_conf';

// types
import type { ComputedRef } from 'vue';
import type { Link } from '../components/types';

export const useMenu = () => {
  /**
   * Get the top menu items
   * @param {ComputedRef<boolean | null> | boolean | null}
   *   isUserOrganizationAdmin - Whether the user is an organization admin
   * @param {ComputedRef<boolean | null> | boolean | null}
   *   isUserStaff - Whether the user is staff member
   * @param {ComputedRef<string> | string } urlAdmin - RTWBB old Django frontend
   *                                                   app admin URL
   * @param {ComputedRef<boolean | null> | boolean | null}
   *   isEntryEnabled - Whether the entry is enabled
   * @param {ComputedRef<boolean | null> | boolean | null}
   *   isResultsEnabled - Whether the results are enabled
   * @param {ComputedRef<boolean | null> | boolean | null}
   *   getHasOrganizationAdmin - Whether the organization has an admin
   * @param {ComputedRef<boolean | null> | boolean | null}
   *   isNonParticipatingCoordinator - Whether the user is a coordinator
   *   without registration in the current challenge
   * @param {'may' | 'october' | 'september' | 'january'}
   *   challengeMonth - Challenge month
   * @returns {Link[]} - Array of top menu items
   */
  const getMenuTop = ({
    isUserOrganizationAdmin,
    isUserStaff,
    urlAdmin,
    isEntryEnabled,
    isResultsEnabled,
    getHasOrganizationAdmin,
    isNonParticipatingCoordinator,
    challengeMonth,
  }: {
    isUserOrganizationAdmin: ComputedRef<boolean | null> | boolean | null;
    isUserStaff: ComputedRef<boolean | null> | boolean | null;
    urlAdmin: ComputedRef<string> | string;
    isEntryEnabled: ComputedRef<boolean | null> | boolean | null;
    isResultsEnabled: ComputedRef<boolean | null> | boolean | null;
    getHasOrganizationAdmin: ComputedRef<boolean | null> | boolean | null;
    isNonParticipatingCoordinator: ComputedRef<boolean | null> | boolean | null;
    challengeMonth: 'may' | 'october' | 'september' | 'january';
  }): Link[] => {
    let menuTop: Link[] = [
      {
        url: routesConf['home']['children']['fullPath'],
        icon: 'svguse:icons/drawer_menu/icons.svg#lucide-home',
        name: 'home',
        title: 'home',
      },
    ];

    const showParticipantMenu = unref(isNonParticipatingCoordinator) === false;

    if (showParticipantMenu) {
      menuTop = [
        ...menuTop,
        {
          url: routesConf['routes']['children']['fullPath'],
          icon: 'svguse:icons/drawer_menu/icons.svg#lucide-route',
          name: 'routes',
          title: 'routes',
          disabled: !unref(isEntryEnabled),
        },
        {
          url: routesConf['results']['children']['fullPath'],
          icon: 'svguse:icons/drawer_menu/icons.svg#chart-graph',
          name: 'results',
          title: 'results',
          disabled: !unref(isResultsEnabled),
        },
        {
          url: routesConf['diplomas']['children']['fullPath'],
          icon: 'svguse:icons/drawer_menu/icons.svg#lucide-award',
          name: 'diplomas',
          title: 'diplomas',
        },
      ];
    }

    // prizes/discounts item is hidden for september/october challenge
    if (
      showParticipantMenu &&
      challengeMonth !== 'september' &&
      challengeMonth !== 'october'
    ) {
      menuTop = [
        ...menuTop,
        {
          url: routesConf['prizes']['children']['fullPath'],
          icon: 'svguse:icons/drawer_menu/icons.svg#lucide-badge-percent',
          name: 'discounts',
          title: 'discounts',
        },
      ];
    }

    const showCoordinatorMenu =
      unref(isUserOrganizationAdmin) ||
      unref(getHasOrganizationAdmin) === false;

    if (showCoordinatorMenu) {
      const coordinatorUrl = unref(isUserOrganizationAdmin)
        ? routesConf['coordinator']['children']['fullPath']
        : routesConf['become_coordinator']['children']['fullPath'];

      menuTop = [
        ...menuTop,
        {
          url: coordinatorUrl,
          icon: 'svguse:icons/drawer_menu/icons.svg#lucide-building',
          name: 'coordinator',
          title: 'coordinator',
        },
      ];
    }

    menuTop = [
      ...menuTop,
      {
        url: routesConf['profile']['children']['fullPath'],
        icon: 'svguse:icons/drawer_menu/icons.svg#ion-person-outline',
        name: 'profile',
        title: 'profile',
      },
    ];

    if (unref(isUserStaff)) {
      menuTop = [
        ...menuTop,
        {
          url: '',
          icon: 'svguse:icons/drawer_menu/icons.svg#lucide:settings-2',
          name: 'admin',
          title: 'admin',
          href: unref(urlAdmin),
        },
      ];
    }

    return menuTop;
  };

  /**
   * Get the bottom menu items
   * @param {string} urlDonate - The URL of the donate page
   * @param {string} urlContact - The URL of the contact page
   * @param {() => void} logoutAction - Optional logout action callback
   * @returns {Link[]} - Array of bottom menu items
   */
  const getMenuBottom = (
    urlDonate: string,
    urlContact: string,
    logoutAction?: () => void,
  ): Link[] => {
    const menuBottom: Link[] = [
      {
        url: '',
        icon: 'svguse:icons/drawer_menu/icons.svg#lucide-gift',
        name: 'donate',
        title: 'donate',
        href: urlDonate,
      },
      {
        url: '',
        icon: 'svguse:icons/drawer_menu/icons.svg#lucide-mail-question',
        name: 'contact',
        title: 'contact',
        href: urlContact,
      },
      {
        url: '',
        icon: 'svguse:icons/drawer_menu/icons.svg#lucide-log-out',
        name: 'logout',
        title: 'logout',
        action: logoutAction,
      },
    ];

    return menuBottom;
  };

  return { getMenuTop, getMenuBottom };
};
