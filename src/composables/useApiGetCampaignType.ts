// libraries
import { ref, Ref } from 'vue';

// composables
import { useApi } from './useApi';

// stores
import { useLoginStore } from '../stores/login';

// types
import type { Logger } from '../components/types/Logger';
import type { CampaignType } from '../components/types/Challenge';

// utils
import { requestDefaultHeader, requestTokenHeader } from '../utils';

type UseApiGetCampaignTypeReturn = {
  campaignType: Ref<CampaignType | null>;
  isLoading: Ref<boolean>;
  loadCampaignType: (url: string) => Promise<void>;
};

/**
 * Get campaign type composable
 * Used to enable calling the API to get campaign type details
 * @param logger - Logger
 * @returns {UseApiGetCampaignTypeReturn}
 */
export const useApiGetCampaignType = (
  logger: Logger | null,
): UseApiGetCampaignTypeReturn => {
  const campaignType = ref<CampaignType | null>(null);
  const isLoading = ref<boolean>(false);
  const loginStore = useLoginStore();
  const { apiFetch } = useApi();

  /**
   * Load campaign type
   * Fetches campaign type data from absolute API URL and saves it
   * @param {string} url - Absolute campaign type API URL
   */
  const loadCampaignType = async (url: string): Promise<void> => {
    campaignType.value = null;
    logger?.info(`Get campaign type details from the API URL <${url}>.`);
    isLoading.value = true;

    // append access token into HTTP header
    const requestTokenHeader_ = { ...requestTokenHeader };
    requestTokenHeader_.Authorization +=
      await loginStore.getAccessTokenWithRefresh();

    const { data } = await apiFetch<CampaignType>({
      endpoint: url,
      method: 'get',
      translationKey: 'getCampaignType',
      showSuccessMessage: false,
      headers: Object.assign(requestDefaultHeader(), requestTokenHeader_),
      logger,
    });

    if (data) {
      campaignType.value = data;
    }

    isLoading.value = false;
  };

  return {
    campaignType,
    isLoading,
    loadCampaignType,
  };
};
