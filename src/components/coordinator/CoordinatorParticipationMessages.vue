<script lang="ts">
/**
 * CoordinatorParticipationMessages Component
 *
 * @description * Use this component to show messages about coordinator's
 * participation in the current challenge.
 *
 * Note: This component is used on `IndexPage` and `ProfilePage`.
 *
 * @example
 * <coordinator-participation-messages />
 */

// libraries
import { Screen, colors } from 'quasar';
import { computed, defineComponent } from 'vue';

// composables
import { useCoordinatorParticipationMessages } from '../../composables/useCoordinatorParticipationMessages';

// config
import { rideToWorkByBikeConfig } from '../../boot/global_vars';

export default defineComponent({
  name: 'CoordinatorParticipationMessages',
  setup() {
    const { messages } = useCoordinatorParticipationMessages();
    const { borderRadiusCardSmall: borderRadius } = rideToWorkByBikeConfig;
    const { getPaletteColor, changeAlpha } = colors;
    const primaryOpacity = changeAlpha(
      getPaletteColor('primary'),
      rideToWorkByBikeConfig.colorPrimaryOpacity,
    );

    const isLargeScreen = computed((): boolean => {
      return Screen.gt.sm;
    });

    return {
      borderRadius,
      isLargeScreen,
      messages,
      primaryOpacity,
    };
  },
});
</script>

<template>
  <div v-if="messages.length">
    <q-banner
      v-for="message in messages"
      :key="message.name"
      dense
      :inline-actions="isLargeScreen"
      rounded
      class="text-grey-10 q-mb-md"
      :style="{
        'border-radius': borderRadius,
        backgroundColor: primaryOpacity,
      }"
      :data-cy="`coordinator-participation-message-${message.name}`"
    >
      <div class="q-ma-none q-px-sm">
        <!-- Title -->
        <div
          v-if="message.title"
          class="text-weight-bold"
          data-cy="coordinator-participation-message-title"
        >
          {{ $t(message.title) }}
        </div>
        <!-- Text -->
        <div data-cy="coordinator-participation-message-text">
          {{ $t(message.text) }}
        </div>
      </div>
      <template v-if="message.button" v-slot:action>
        <!-- Button -->
        <q-btn
          flat
          color="primary"
          :label="$t(message.button.label)"
          :to="message.button.route"
          data-cy="coordinator-participation-message-button"
        />
      </template>
    </q-banner>
  </div>
</template>
