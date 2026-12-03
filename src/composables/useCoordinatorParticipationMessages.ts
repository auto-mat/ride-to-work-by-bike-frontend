// libraries
import { computed } from 'vue';
import { useRoute } from 'vue-router';

// stores
import { useChallengeStore } from '../stores/challenge';
import { useRegisterChallengeStore } from '../stores/registerChallenge';

// types
import { PhaseType } from '../components/types/Challenge';
import type { CoordinatorParticipationMessage } from '../utils/coordinator_participation_messages';

// utils
import { getVisibleMessages } from '../utils/coordinator_participation_messages';

export const useCoordinatorParticipationMessages = () => {
  const route = useRoute();
  const challengeStore = useChallengeStore();
  const registerChallengeStore = useRegisterChallengeStore();

  const isLoading = computed<boolean>(
    () =>
      registerChallengeStore.getIsUserOrganizationAdmin === null ||
      registerChallengeStore.getIsLoadingUserOrganizationAdmin ||
      registerChallengeStore.getIsLoadingRegisterChallenge,
  );

  const messages = computed<CoordinatorParticipationMessage[]>(() => {
    if (isLoading.value) return [];
    return getVisibleMessages(
      {
        isCoordinator:
          registerChallengeStore.getIsUserOrganizationAdmin === true,
        isParticipating: registerChallengeStore.getIsRegistrationComplete,
        isRegistrationPhase: challengeStore.getIsChallengeInPhase(
          PhaseType.registration,
        ),
      },
      String(route.name),
    );
  });

  return { messages };
};
