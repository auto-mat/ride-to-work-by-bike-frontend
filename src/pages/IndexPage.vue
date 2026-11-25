<template>
  <q-page class="overflow-hidden" data-cy="q-main">
    <div class="bg-white">
      <div
        class="q-px-lg q-pt-lg q-pb-xl overflow-hidden"
        :style="{ maxWidth }"
      >
        <page-heading data-cy="index-title">
          {{ $t('index.title') }}
        </page-heading>
        <!-- Messages: Coordinator participation -->
        <coordinator-participation-messages class="q-mb-lg" />
        <!-- Countdown: Event -->
        <countdown-event
          v-if="isBeforeCompetitionStart"
          :release-date="competitionStart"
          class="q-mb-xl"
          data-cy="countdown-event"
        />
        <!-- Banner: Team Member Approve -->
        <banner-team-member-approve />
        <!-- Card: Coordinator quicklinks -->
        <card-coordinator-quicklinks
          v-if="isNonParticipating"
          class="q-my-xl"
        />
        <!-- Banner: Routes -->
        <banner-routes
          v-if="
            isBannerRoutesEnabled &&
            isParticipating &&
            !isBeforeCompetitionStart &&
            !isAfterEntryPhaseEnd
          "
          :date-end="entryPhaseEnd"
          class="q-my-xl"
          data-cy="banner-routes"
        />
        <!-- Banner: App link -->
        <banner-app
          v-if="isBannerAppEnabled && isParticipating"
          :banner="bannerAppData"
          class="q-my-xl"
          data-cy="banner-app"
        />
        <!-- Section: Tachometers report -->
        <results-tachometers-report
          v-if="isResultsPhase && isParticipating"
          :src="tachometersUrl"
          class="q-my-xl"
          data-cy="index-tachometers-report"
        />
        <list-challenges />
        <!-- Section: Future challenges -->
        <template
          v-if="
            isSectionChallengesEnabled &&
            challengeStatus !== ChallengeStatusEnum.during
          "
        >
          <!-- Title -->
          <section-heading class="q-mt-xl q-mb-md" data-cy="card-list-title">
            {{ $t('index.cardListChallenge.title') }}
          </section-heading>
          <!-- Cards -->
          <section-columns
            :columns="3"
            class="q-col-gutter-lg"
            data-cy="list-challenge"
          >
            <card-challenge
              v-for="card in cardsChallenge"
              :key="card.title"
              :card="card"
              data-cy="card-list-item"
            />
          </section-columns>
        </template>
        <!-- Banner: Questionnaire -->
        <banner-image
          v-if="isBannerQuestionnaireEnabled"
          :banner="bannerImageData"
          class="q-mt-xl"
          data-cy="banner-image"
        />
        <!-- Slider: Progress -->
        <slider-progress
          v-if="
            isSliderProgressEnabled &&
            isParticipating &&
            challengeStatus === ChallengeStatusEnum.during
          "
          :title="$t('index.progressSlider.title')"
          :cards="cardsProgressSlider"
          class="q-mt-xl"
          :button="{
            title: $t('index.progressSlider.button'),
            url: urlResults,
          }"
          data-cy="slider-progress"
        />
        <!-- List: Progress -->
        <list-card-progress
          v-if="
            isListProgressEnabled &&
            isParticipating &&
            challengeStatus === ChallengeStatusEnum.during
          "
          :title="$t('index.cardListProgress.title')"
          :cards="cardsProgress"
          class="q-mt-xl"
          data-cy="list-progress"
        />
      </div>
    </div>
    <div :style="{ backgroundColor: primaryOpacity }">
      <div class="q-px-lg q-py-xl overflow-hidden" :style="{ maxWidth }">
        <heading-background
          :title="headingBgTitle"
          class="q-mb-xl"
          data-cy="heading-background"
        />
        <div
          v-if="isSectionEventsEnabled && isParticipating"
          class="q-my-xl"
          data-cy="list-event"
        >
          <card-event
            v-for="card in cardsEvent"
            :key="card.title"
            :card="card"
            class="q-mt-lg"
            data-cy="card-list-item"
          />
        </div>
        <list-card-offer
          v-if="isSectionOffersEnabled && isParticipating"
          :title="$t('index.cardListOffer.title')"
          :cards="cardsOffer"
          class="q-my-xl"
          data-cy="list-offer"
        />
        <list-card-post
          v-if="isSectionPostsEnabled && isParticipating"
          :title="$t('index.cardListPost.title')"
          :cards="cardsPost"
          :button="{
            title: $t('index.cardListPost.button'),
            url: urlCommunity,
          }"
          class="q-my-xl"
          data-cy="list-post"
        />
        <list-card-follow class="q-mt-xl" data-cy="list-card-follow" />
      </div>
    </div>
  </q-page>
</template>

<script lang="ts">
// libraries
import { colors } from 'quasar';
import { computed, defineComponent, inject, onMounted } from 'vue';

// adapters
import { feedAdapter } from '../adapters/feedAdapter';

// components
import BannerApp from '@/components/homepage/BannerApp.vue';
import ResultsTachometersReport from '@/components/results/ResultsTachometersReport.vue';
import BannerImage from '@/components/homepage/BannerImage.vue';
import BannerRoutes from '@/components/homepage/BannerRoutes.vue';
import BannerTeamMemberApprove from '@/components/global/BannerTeamMemberApprove.vue';
import CardChallenge from '@/components/homepage/CardChallenge.vue';
import CardCoordinatorQuicklinks from '@/components/coordinator/CardCoordinatorQuicklinks.vue';
import CardEvent from '@/components/homepage/CardEvent.vue';
import CoordinatorParticipationMessages from '@/components/coordinator/CoordinatorParticipationMessages.vue';
import CountdownEvent from '@/components/homepage/CountdownEvent.vue';
import HeadingBackground from '@/components/homepage/HeadingBackground.vue';
import ListCardFollow from '@/components/homepage/ListCardFollow.vue';
import ListCardOffer from '@/components/homepage/ListCardOffer.vue';
import ListCardPost from '@/components/homepage/ListCardPost.vue';
import ListCardProgress from '@/components/homepage/ListCardProgress.vue';
import ListChallenges from '../components/global/ListChallenges.vue';
import PageHeading from '@/components/global/PageHeading.vue';
import SectionColumns from '@/components/homepage/SectionColumns.vue';
import SectionHeading from '@/components/global/SectionHeading.vue';
import SliderProgress from '@/components/homepage/SliderProgress.vue';

// composables
import { useCompetitionPhase } from '../composables/useCompetitionPhase';

// config
import { routesConf } from '../router/routes_conf';
import { rideToWorkByBikeConfig } from '@/boot/global_vars';

// enums
import { ChallengeStatus as ChallengeStatusEnum } from '@/components/enums/Challenge';
import { ResultsReportType } from '@/components/enums/Results';

// fixtures
import listCardsFollow from '../../test/cypress/fixtures/listCardsFollow.json';
import listCardsPost from '../../test/cypress/fixtures/listCardsPost.json';
import cardsProgressSlider from '../../test/cypress/fixtures/cardsProgress.json';

// mocks
import * as homepage from '../mocks/homepage';

// stores
import { useChallengeStore } from '@/stores/challenge';
import { useRegisterChallengeStore } from '@/stores/registerChallenge';
import { useResultsStore } from '@/stores/results';
import { useFeedStore } from '../stores/feed';
import { useAdminCompetitionStore } from '../stores/adminCompetition';

// types
import type { Logger } from '../components/types/Logger';
import { PhaseType } from '../components/types/Challenge';

export default defineComponent({
  name: 'IndexPage',
  components: {
    BannerApp,
    ResultsTachometersReport,
    BannerImage,
    BannerRoutes,
    BannerTeamMemberApprove,
    CardChallenge,
    CardCoordinatorQuicklinks,
    CardEvent,
    CoordinatorParticipationMessages,
    CountdownEvent,
    HeadingBackground,
    ListCardFollow,
    ListCardOffer,
    ListCardPost,
    ListCardProgress,
    ListChallenges,
    PageHeading,
    SectionColumns,
    SectionHeading,
    SliderProgress,
  },
  setup() {
    const logger = inject('vuejs3-logger') as Logger | null;
    const registerChallengeStore = useRegisterChallengeStore();
    const resultsStore = useResultsStore();
    const feedStore = useFeedStore();
    const isLoadingPosts = computed(() => feedStore.getIsLoading);

    const isBannerRoutesEnabled = false;
    const isBannerAppEnabled = false;
    const isSectionChallengesEnabled = false;
    const isBannerQuestionnaireEnabled = false;
    const isSliderProgressEnabled = false;
    const isListProgressEnabled = false;
    const isSectionEventsEnabled = false;
    const isSectionOffersEnabled = false;
    const isSectionPostsEnabled = false;

    const isNonParticipating = computed(
      () => registerChallengeStore.getIsNonParticipatingCoordinator === true,
    );
    const isParticipating = computed(
      () => registerChallengeStore.getIsNonParticipatingCoordinator === false,
    );

    const challengeStore = useChallengeStore();
    const challengeStatus = challengeStore.getChallengeStatus;
    const isResultsPhase = computed(() =>
      challengeStore.getIsChallengeInPhase(PhaseType.results),
    );

    const cardsFollow = listCardsFollow;
    const cardsPost = listCardsPost;

    const urlCommunity = routesConf['community']['path'];
    const urlResults = routesConf['results']['path'];
    const tachometersUrl = computed(
      () =>
        resultsStore.getResultsUrl(ResultsReportType.tachometers)
          ?.data_report_url ?? '',
    );

    const cardsOffer = computed(() =>
      feedAdapter.toCardOffer(feedStore.getPostsOffer),
    );

    const adminCompetitionStore = useAdminCompetitionStore();

    onMounted(async () => {
      // make sure phase set is loaded
      if (!challengeStore.getPhaseSet.length) {
        await challengeStore.loadPhaseSet();
      }
      // if the information is not set, check if user is coordinator
      if (registerChallengeStore.getIsUserOrganizationAdmin === null) {
        await registerChallengeStore.checkIsUserOrganizationAdmin();
      }
      // if citySlug is not available, try reloading register challenge data
      if (!registerChallengeStore.getCityWpSlug) {
        await registerChallengeStore.loadRegisterChallengeToStore();
      }
      // load my team data if not available (requires teamId from register challenge data)
      if (!registerChallengeStore.getMyTeam) {
        logger?.info('My team data is not available, loading my team data.');
        await registerChallengeStore.loadMyTeamToStore(logger);
      }
      // if citySlug is available, load posts, else we can't load posts
      if (
        isSectionOffersEnabled &&
        isParticipating.value &&
        registerChallengeStore.getCityWpSlug
      ) {
        // refresh feed data if needed
        await feedStore.attemptFeedRefresh(
          registerChallengeStore.getCityWpSlug,
        );
      }
      // load competitions if not available
      if (!adminCompetitionStore.getCompetitions?.length) {
        await adminCompetitionStore.loadCompetitions();
      }
      if (isParticipating.value) {
        resultsStore.loadTachometersUrl();
      }
    });

    const {
      competitionStart,
      entryPhaseEnd,
      isBeforeCompetitionStart,
      isAfterEntryPhaseEnd,
    } = useCompetitionPhase();

    // colors
    const { getPaletteColor, changeAlpha } = colors;
    const primaryOpacity = changeAlpha(
      getPaletteColor('primary'),
      rideToWorkByBikeConfig.colorPrimaryOpacity,
    );

    const maxWidth = rideToWorkByBikeConfig.containerContentWidth;

    return {
      badgeList: homepage.badgeList,
      bannerAppData: homepage.bannerApp,
      bannerImageData: homepage.bannerImage,
      cardsChallenge: homepage.cardsChallenge,
      cardsEvent: homepage.cardsEvent,
      cardsFollow,
      cardsOffer,
      cardsPost,
      cardsProgress: homepage.cardsProgress,
      cardsProgressSlider,
      challengeStatus,
      ChallengeStatusEnum,
      maxWidth,
      headingBgTitle: homepage.headingBgTitle,
      primaryOpacity,
      competitionStart,
      entryPhaseEnd,
      urlCommunity,
      urlResults,
      isLoadingPosts,
      isBeforeCompetitionStart,
      isAfterEntryPhaseEnd,
      isBannerRoutesEnabled,
      isBannerAppEnabled,
      isSectionChallengesEnabled,
      isBannerQuestionnaireEnabled,
      isSliderProgressEnabled,
      isListProgressEnabled,
      isSectionEventsEnabled,
      isSectionOffersEnabled,
      isSectionPostsEnabled,
      isNonParticipating,
      isParticipating,
      isResultsPhase,
      tachometersUrl,
    };
  },
});
</script>

<style scoped lang="scss">
.bg-gray-lighter {
  background-color: var(--q-gray-lighter);
}
</style>
