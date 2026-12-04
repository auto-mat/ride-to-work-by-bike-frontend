<script lang="ts">
/**
 * ContactAvatarCard Component
 *
 * @description * Use this component to display a contact card with
 * avatar letter, title, text and email link.
 *
 * @props
 * - `avatar` (string, required): Avatar letter.
 * - `title` (string, required): Contact title.
 * - `text` (string, required): Contact text.
 * - `email` (string, required): Contact email.
 *
 * @example
 * <contact-avatar-card avatar="M" :title="title" :text="text" :email="email" />
 */

// libraries
import { defineComponent } from 'vue';

// config
import { rideToWorkByBikeConfig } from '@/boot/global_vars';

export default defineComponent({
  name: 'ContactAvatarCard',
  props: {
    avatar: {
      type: String,
      required: true,
    },
    title: {
      type: String,
      required: true,
    },
    text: {
      type: String,
      required: true,
    },
    email: {
      type: String,
      required: true,
    },
  },
  setup() {
    const avatarSize = '56px';
    const borderRadius = rideToWorkByBikeConfig.borderRadiusCard;

    return {
      avatarSize,
      borderRadius,
    };
  },
});
</script>

<template>
  <q-card
    flat
    bordered
    :style="{ 'border-radius': borderRadius }"
    data-cy="contact-avatar-card"
  >
    <q-card-section class="q-pa-lg flex items-center gap-24">
      <!-- Avatar -->
      <q-avatar
        :size="avatarSize"
        color="blue-grey-1"
        text-color="primary"
        class="text-h6 text-weight-bold"
        aria-hidden="true"
        data-cy="contact-avatar-card-avatar"
      >
        {{ avatar }}
      </q-avatar>
      <!-- Title and text -->
      <div class="col-12 col-sm">
        <h3
          class="text-h6 text-weight-bold text-grey-10 q-my-none"
          data-cy="contact-avatar-card-title"
        >
          {{ title }}
        </h3>
        <p
          class="q-mt-sm q-mb-none text-grey-8"
          data-cy="contact-avatar-card-text"
        >
          {{ text }}
        </p>
      </div>
      <!-- Email -->
      <a
        :href="`mailto:${email}`"
        class="text-subtitle1 text-weight-bold text-primary"
        style="text-decoration: none; word-break: break-word"
        data-cy="contact-avatar-card-email"
      >
        {{ email }}
      </a>
    </q-card-section>
  </q-card>
</template>
