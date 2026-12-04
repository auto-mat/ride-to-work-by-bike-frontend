<script lang="ts">
/**
 * ContactFaqBanner Component
 *
 * @description * Use this component to suggest the public FAQ page before
 * contacting the helpdesk. The FAQ opens in a new tab.
 *
 * @props
 * - `url` (string, default: ''): FAQ URL.
 * - `isLoading` (boolean, default: false): Shows skeleton instead of button.
 *
 * @example
 * <contact-faq-banner :url="urlFaq" :is-loading="isLoading" />
 */

// libraries
import { colors } from 'quasar';
import { defineComponent } from 'vue';

// config
import { rideToWorkByBikeConfig } from '../../boot/global_vars';

const { getPaletteColor, changeAlpha } = colors;

export default defineComponent({
  name: 'ContactFaqBanner',
  props: {
    url: {
      type: String,
      default: '',
    },
    isLoading: {
      type: Boolean,
      default: false,
    },
  },
  setup() {
    const avatarSize = '56px';
    const borderRadius = rideToWorkByBikeConfig.borderRadiusCard;
    const colorPrimaryOpacity = changeAlpha(
      getPaletteColor('primary'),
      rideToWorkByBikeConfig.colorPrimaryOpacity,
    );

    return {
      avatarSize,
      borderRadius,
      colorPrimaryOpacity,
    };
  },
});
</script>

<template>
  <div
    class="q-pa-lg flex items-center gap-24"
    :style="{ borderRadius, backgroundColor: colorPrimaryOpacity }"
    data-cy="contact-faq-banner"
  >
    <!-- Icon -->
    <q-avatar
      :size="avatarSize"
      color="primary"
      text-color="white"
      class="text-h5 text-weight-bold"
      aria-hidden="true"
      >?</q-avatar
    >
    <!-- Text -->
    <div class="col-12 col-sm">
      <h2
        class="text-h6 text-weight-bold text-grey-10 q-my-none"
        data-cy="contact-faq-banner-title"
      >
        {{ $t('contact.titleFaq') }}
      </h2>
      <p
        class="q-mt-xs q-mb-none text-grey-8"
        data-cy="contact-faq-banner-text"
      >
        {{ $t('contact.textFaq') }}
      </p>
    </div>
    <!-- Button: Open FAQ -->
    <q-skeleton
      v-if="isLoading"
      type="QBtn"
      width="140px"
      class="rounded-borders"
      style="max-width: 100%"
      data-cy="contact-faq-banner-button-skeleton"
    />
    <q-btn
      v-else
      unelevated
      rounded
      no-caps
      color="white"
      text-color="primary"
      :href="url"
      target="_blank"
      rel="noopener"
      :aria-label="$t('contact.ariaLabelButtonFaq')"
      data-cy="contact-faq-banner-button"
    >
      {{ $t('contact.buttonFaq') }}
    </q-btn>
  </div>
</template>
