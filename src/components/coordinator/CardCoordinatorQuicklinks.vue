<script lang="ts">
/**
 * CardCoordinatorQuicklinks Component
 *
 * @description * Use this component to show quick links into company
 * coordinator administration.
 *
 * Note: This component is used on `IndexPage` for non-participating
 * coordinators.
 *
 * @example
 * <card-coordinator-quicklinks />
 */

// libraries
import { colors } from 'quasar';
import { defineComponent } from 'vue';

// config
import { rideToWorkByBikeConfig } from '../../boot/global_vars';
import { routesConf } from '../../router/routes_conf';

export default defineComponent({
  name: 'CardCoordinatorQuicklinks',
  setup() {
    const { borderRadiusCard, borderRadiusCardSmall } = rideToWorkByBikeConfig;
    const { getPaletteColor, changeAlpha } = colors;
    const primaryOpacity = changeAlpha(
      getPaletteColor('primary'),
      rideToWorkByBikeConfig.colorPrimaryOpacity,
    );

    const links = [
      {
        name: 'fees',
        title: 'coordinator.tabFees',
        url: routesConf['coordinator_fees']['children']['fullPath'],
      },
      {
        name: 'attendance',
        title: 'coordinator.tabAttendance',
        url: routesConf['coordinator_attendance']['children']['fullPath'],
      },
      {
        name: 'challenges',
        title: 'coordinator.tabChallenges',
        url: routesConf['coordinator_challenges']['children']['fullPath'],
      },
    ];
    const urlCoordinator = routesConf['coordinator']['children']['fullPath'];

    return {
      borderRadiusCard,
      borderRadiusCardSmall,
      links,
      primaryOpacity,
      urlCoordinator,
    };
  },
});
</script>

<template>
  <q-card
    flat
    bordered
    :style="{ 'border-radius': borderRadiusCard }"
    data-cy="card-coordinator-quicklinks"
  >
    <q-card-section>
      <!-- Title -->
      <h3
        class="text-h6 text-weight-bold q-my-none"
        data-cy="card-coordinator-quicklinks-title"
      >
        {{ $t('coordinator.titleCardCoordinatorQuicklinks') }}
      </h3>
      <!-- Text -->
      <p
        class="text-grey-8 q-mt-sm q-mb-none"
        data-cy="card-coordinator-quicklinks-text"
      >
        {{ $t('coordinator.textCardCoordinatorQuicklinks') }}
      </p>
    </q-card-section>
    <q-card-section class="q-pt-none">
      <!-- Links -->
      <div class="row q-col-gutter-md">
        <div v-for="link in links" :key="link.name" class="col-12 col-sm-4">
          <router-link
            :to="link.url"
            class="block q-pa-md text-grey-10"
            :style="{
              'border-radius': borderRadiusCardSmall,
              backgroundColor: primaryOpacity,
              textDecoration: 'none',
            }"
            :data-cy="`card-coordinator-quicklinks-link-${link.name}`"
          >
            <div
              class="text-subtitle1 text-weight-bold text-primary"
              data-cy="card-coordinator-quicklinks-link-title"
            >
              {{ $t(link.title) }}
            </div>
            <div
              class="text-caption text-grey-8"
              data-cy="card-coordinator-quicklinks-link-text"
            >
              {{ $t('coordinator.linkOpenInAdministration') }} ›
            </div>
          </router-link>
        </div>
      </div>
      <!-- Button: Coordinator administration -->
      <q-btn
        unelevated
        rounded
        color="primary"
        class="q-mt-lg"
        :label="$t('coordinator.buttonGoToCoordinatorAdministration')"
        :to="urlCoordinator"
        data-cy="card-coordinator-quicklinks-button"
      />
    </q-card-section>
  </q-card>
</template>
