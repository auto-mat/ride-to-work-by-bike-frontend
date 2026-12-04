<script lang="ts">
/**
 * ContactBillingCard Component
 *
 * @description * Use this component to display the challenge organizer
 * billing details (from the campaign type).
 *
 * @props
 * - `details` (CampaignTypeBillingDetails | null, default: null):
 *   Billing details.
 * - `isLoading` (boolean, default: false): Shows skeleton instead of details.
 *
 * @example
 * <contact-billing-card :details="details" :is-loading="isLoading" />
 */

// libraries
import { defineComponent } from 'vue';

// config
import { rideToWorkByBikeConfig } from '../../boot/global_vars';

// types
import type { PropType } from 'vue';
import type { CampaignTypeBillingDetails } from '../types/Challenge';

export default defineComponent({
  name: 'ContactBillingCard',
  props: {
    details: {
      type: Object as PropType<CampaignTypeBillingDetails | null>,
      default: null,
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
    :style="{ 'border-radius': borderRadius }"
    data-cy="contact-billing"
  >
    <q-card-section class="q-pa-lg">
      <!-- Title -->
      <h3
        class="text-h6 text-weight-bold text-grey-10 q-my-none"
        data-cy="contact-billing-title"
      >
        {{ $t('contact.titleBilling') }}
      </h3>
      <!-- Details -->
      <q-skeleton
        v-if="isLoading"
        type="text"
        class="q-mt-md"
        data-cy="contact-billing-details-skeleton"
      />
      <div
        v-else-if="details"
        class="q-mt-md text-grey-8"
        data-cy="contact-billing-details"
      >
        <div data-cy="contact-billing-name">{{ details.name }}</div>
        <div data-cy="contact-billing-address">{{ details.address }}</div>
        <div data-cy="contact-billing-ids">
          {{ $t('contact.labelIdentificationNumber') }}:
          {{ details.company_id }} / {{ $t('contact.labelVatNumber') }}:
          {{ details.vat_number }}
        </div>
        <div data-cy="contact-billing-account">
          {{ $t('contact.labelAccountNumber') }}:
          {{ details.bank_account_number }} ({{ details.bank_name }})
        </div>
        <div data-cy="contact-billing-iban">
          {{ $t('contact.labelIban') }}: {{ details.iban }}
        </div>
        <div data-cy="contact-billing-bic-swift">
          {{ $t('contact.labelBicSwift') }}: {{ details.bic_swift }}
        </div>
      </div>
    </q-card-section>
  </q-card>
</template>
