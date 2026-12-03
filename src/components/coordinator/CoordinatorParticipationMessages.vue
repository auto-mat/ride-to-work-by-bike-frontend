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
    const secondaryOpacity = changeAlpha(
      getPaletteColor('secondary'),
      rideToWorkByBikeConfig.colorSecondaryBackgroundOpacity,
    );

    const isLargeScreen = computed((): boolean => {
      return Screen.gt.sm;
    });

    return {
      borderRadius,
      isLargeScreen,
      messages,
      secondaryOpacity,
    };
  },
});
</script>

<template>
  <div v-if="messages.length">
    <q-banner
      v-for="message in messages"
      :key="message.name"
      :inline-actions="isLargeScreen"
      rounded
      class="text-grey-10 q-mb-md"
      :style="{
        'border-radius': borderRadius,
        backgroundColor: secondaryOpacity,
      }"
      :data-cy="`coordinator-participation-message-${message.name}`"
    >
      <div class="q-py-sm">
        <!-- Title -->
        <h2
          v-if="message.title"
          class="text-subtitle1 text-weight-bold q-mt-none q-mb-sm"
          data-cy="coordinator-participation-message-title"
        >
          {{ $t(message.title) }}
        </h2>
        <!-- Text -->
        <div
          class="text-body2 text-grey-8"
          data-cy="coordinator-participation-message-text"
        >
          {{ $t(message.text) }}
        </div>
      </div>
      <template v-if="message.button" v-slot:action>
        <!-- Button -->
        <q-btn
          flat
          rounded
          color="grey-7"
          class="text-caption"
          :label="$t(message.button.label)"
          :to="message.button.route"
          data-cy="coordinator-participation-message-button"
        />
      </template>
    </q-banner>
  </div>
</template>
