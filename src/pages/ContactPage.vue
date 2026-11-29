<script lang="ts">
/**
 * Contact Page
 *
 * The `Contact` page shows the FAQ banner, helpdesk contacts, other contacts
 * and billing details.
 *
 * @components
 * - `PageHeading`: Component to render the page heading.
 * - `SectionHeading`: Component to render the section heading.
 * - `ContactFaqBanner`: Component to render the FAQ banner.
 * - `ContactHelpdeskCard`: Component to render the helpdesk card.
 * - `ContactAvatarCard`: Component to render the contact card with avatar.
 * - `ContactBillingCard`: Component to render the billing details.
 */

// libraries
import { computed, defineComponent, inject, onMounted, watch } from 'vue';

// components
import PageHeading from '@/components/global/PageHeading.vue';
import SectionHeading from '@/components/global/SectionHeading.vue';
import ContactFaqBanner from '@/components/contact/ContactFaqBanner.vue';
import ContactHelpdeskCard from '@/components/contact/ContactHelpdeskCard.vue';
import ContactAvatarCard from '@/components/contact/ContactAvatarCard.vue';
import ContactBillingCard from '@/components/contact/ContactBillingCard.vue';

// config
import { i18n } from '@/boot/i18n';

// stores
import { useChallengeStore } from '@/stores/challenge';

// types
import type { Composer } from 'vue-i18n';
import type { CampaignTypeBillingDetails } from '@/components/types/Challenge';
import type { Logger } from '@/components/types/Logger';

const globalI18n = i18n.global as unknown as Composer;

export default defineComponent({
  name: 'ContactPage',
  components: {
    PageHeading,
    SectionHeading,
    ContactFaqBanner,
    ContactHelpdeskCard,
    ContactAvatarCard,
    ContactBillingCard,
  },
  setup() {
    const logger = inject('vuejs3-logger') as Logger | null;
    const challengeStore = useChallengeStore();

    const isLoadingCampaignType = computed(
      (): boolean => challengeStore.getIsLoadingCampaignType,
    );
    const emailParticipants = computed(
      (): string => challengeStore.getCampaignType?.contact_email || '',
    );
    const emailCoordinators = computed(
      (): string =>
        challengeStore.getCampaignType
          ?.organization_coordinator_contact_email || '',
    );
    const emailCities = computed(
      (): string =>
        challengeStore.getCampaignType?.city_coordinator_contact_email || '',
    );

    const billingDetails = computed(
      (): CampaignTypeBillingDetails | null =>
        challengeStore.getCampaignType?.billing_details || null,
    );

    const urlFaq = computed(
      (): string => challengeStore.getCampaignType?.faq_url || '',
    );
    const urlFaqCoordinators = computed(
      (): string =>
        challengeStore.getCampaignType?.faq_organization_coordinator_url || '',
    );

    onMounted(async () => {
      await challengeStore.loadCampaignType();
    });

    // campaign type details are localized on the backend DB side
    watch(
      () => globalI18n.locale.value,
      async () => {
        logger?.info('Locale lang is changed, reload campaign type details.');
        await challengeStore.loadCampaignType();
      },
    );

    return {
      billingDetails,
      emailCities,
      emailCoordinators,
      emailParticipants,
      isLoadingCampaignType,
      urlFaq,
      urlFaqCoordinators,
    };
  },
});
</script>

<template>
  <q-page class="overflow-hidden" data-cy="q-main">
    <div class="q-px-lg q-pt-lg q-pb-xl">
      <!-- Heading -->
      <page-heading data-cy="contact-page-title">
        {{ $t('contact.titleContact') }}
      </page-heading>

      <!-- FAQ banner -->
      <contact-faq-banner
        v-if="isLoadingCampaignType || urlFaq"
        :url="urlFaq"
        :is-loading="isLoadingCampaignType"
      />

      <!-- Section: Helpdesks -->
      <section-heading class="q-mt-xl" data-cy="contact-title-help">
        {{ $t('contact.titleHelp') }}
      </section-heading>
      <div class="row q-col-gutter-lg q-mt-none">
        <div class="col-12 col-md-6">
          <contact-helpdesk-card
            :title="$t('contact.titleHelpdeskParticipants')"
            :description="$t('contact.textHelpdeskParticipants')"
            :email="emailParticipants"
            :is-loading="isLoadingCampaignType"
            data-cy="contact-helpdesk-participants"
          >
            <template #note>
              {{ $t('contact.textHelpdeskParticipantsHours') }}
            </template>
          </contact-helpdesk-card>
        </div>
        <div class="col-12 col-md-6">
          <contact-helpdesk-card
            :title="$t('contact.titleHelpdeskCoordinators')"
            :description="$t('contact.textHelpdeskCoordinators')"
            :email="emailCoordinators"
            :is-loading="isLoadingCampaignType"
            data-cy="contact-helpdesk-coordinators"
          >
            <template v-if="urlFaqCoordinators" #note>
              <span
                v-html="
                  $t('contact.textHelpdeskCoordinatorsFaq', {
                    url: urlFaqCoordinators,
                  })
                "
              />
            </template>
          </contact-helpdesk-card>
        </div>
      </div>

      <!-- Section: Other contacts -->
      <template v-if="emailCities">
        <section-heading class="q-mt-xl" data-cy="contact-title-other">
          {{ $t('contact.titleOtherContacts') }}
        </section-heading>
        <contact-avatar-card
          class="q-mt-lg"
          :avatar="$t('contact.avatarCityOrganizers')"
          :title="$t('contact.titleCityOrganizers')"
          :text="$t('contact.textCityOrganizers')"
          :email="emailCities"
          data-cy="contact-city-organizers"
        />
      </template>

      <!-- Billing details -->
      <contact-billing-card
        v-if="isLoadingCampaignType || billingDetails"
        class="q-mt-lg"
        :details="billingDetails"
        :is-loading="isLoadingCampaignType"
      />
    </div>
  </q-page>
</template>
