<script lang="ts">
/**
 * ContactHelpdeskCard Component
 *
 * @description * Use this component to display a helpdesk contact card
 * with title, description and email.
 *
 * @props
 * - `title` (string, required): Card title.
 * - `description` (string, required): Card description.
 * - `email` (string, default: ''): Helpdesk email.
 * - `isLoading` (boolean, default: false): Shows skeleton instead of email.
 *
 * @slots
 * - `note`: Note allows for inline external link.
 *
 * @example
 * <contact-helpdesk-card :title="title" :description="text" :email="email">
 *   <template #note>Note</template>
 * </contact-helpdesk-card>
 */

// libraries
import { defineComponent } from 'vue';

// config
import { rideToWorkByBikeConfig } from '../../boot/global_vars';

export default defineComponent({
  name: 'ContactHelpdeskCard',
  props: {
    title: {
      type: String,
      required: true,
    },
    description: {
      type: String,
      required: true,
    },
    email: {
      type: String,
      default: '',
    },
    isLoading: {
      type: Boolean,
      default: false,
    },
  },
  setup() {
    const borderRadius = rideToWorkByBikeConfig.borderRadiusCard;

    return {
      borderRadius,
    };
  },
});
</script>

<template>
  <q-card
    flat
    bordered
    class="full-height contact-helpdesk-card"
    :style="{ 'border-radius': borderRadius }"
    data-cy="contact-helpdesk-card"
  >
    <q-card-section class="q-pa-lg">
      <!-- Title -->
      <h3
        class="text-h6 text-weight-bold text-grey-10 q-my-none"
        data-cy="contact-helpdesk-card-title"
      >
        {{ title }}
      </h3>
      <!-- Description -->
      <p
        class="q-mt-md q-mb-lg text-grey-8"
        data-cy="contact-helpdesk-card-description"
      >
        {{ description }}
      </p>
      <!-- Email -->
      <q-skeleton
        v-if="isLoading"
        type="text"
        width="240px"
        class="text-h6"
        style="max-width: 100%"
        data-cy="contact-helpdesk-card-email-skeleton"
      />
      <a
        v-else-if="email"
        :href="`mailto:${email}`"
        class="text-h6 text-weight-bold text-primary"
        style="text-decoration: none; word-break: break-word"
        data-cy="contact-helpdesk-card-email"
      >
        {{ email }}
      </a>
      <!-- Note -->
      <div
        v-if="$slots.note"
        class="q-mt-sm q-mb-none text-caption text-grey-8"
        data-cy="contact-helpdesk-card-note"
      >
        <slot name="note" />
      </div>
      <!-- Button: Write email -->
      <q-btn
        v-if="!isLoading && email"
        unelevated
        rounded
        no-caps
        color="primary"
        class="q-mt-lg"
        :href="`mailto:${email}`"
        :aria-label="$t('contact.ariaLabelButtonWriteEmail', { email })"
        data-cy="contact-helpdesk-card-button-email"
      >
        {{ $t('contact.buttonWriteEmail') }}
      </q-btn>
    </q-card-section>
  </q-card>
</template>

<style scoped lang="scss">
.contact-helpdesk-card {
  border-left: 4px solid var(--q-primary);
}
</style>
