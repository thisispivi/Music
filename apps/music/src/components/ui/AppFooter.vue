<script setup lang="ts">
/**
 * AppFooter component
 * When the data was synced, the version and commit the site was built from, and
 * the About dialog. The links to them need the repository of site.config.ts.
 */
import { site } from "@site";
import { useI18n } from "vue-i18n";

import ProjectAbout from "@/components/ui/ProjectAbout.vue";
import { playlistRepository } from "@/repositories/PlaylistRepository.ts";
import { formatDate } from "@/utils/format.ts";

const { t } = useI18n();
const meta = playlistRepository.meta();
const VERSION = __APP_VERSION__;
const COMMIT = __APP_COMMIT__;
const REPOSITORY = site.repository;
</script>

<template>
  <footer class="footer">
    <p class="footer__meta muted tabular">
      {{ t("footer.updated", { date: formatDate(meta.generatedAt) }) }}
      <template v-if="REPOSITORY">
        ·
        <a
          v-tooltip="t('footer.release')"
          :href="`${REPOSITORY}/releases/tag/v${VERSION}`"
          target="_blank"
          rel="noopener"
          >v{{ VERSION }}</a
        >
        <template v-if="COMMIT">
          ·
          <a
            v-tooltip="t('footer.commit')"
            :href="`${REPOSITORY}/commit/${COMMIT}`"
            target="_blank"
            rel="noopener"
            >{{ COMMIT.slice(0, 7) }}</a
          >
        </template>
      </template>
    </p>
    <ProjectAbout />
  </footer>
</template>

<style scoped>
.footer {
  display: flex;
  flex-wrap: wrap;
  gap: 12px 24px;
  align-items: center;
  justify-content: space-between;
  max-inline-size: 1200px;
  margin: 56px auto 0;
  padding: 24px var(--gutter) 0;
  /* On phones, room for the floating tab bar. */
  --tabs-room: 0px;
  padding-block-end: calc(
    32px + var(--tabs-room) + env(safe-area-inset-bottom, 0px)
  );
  border-top: 1px solid var(--line);
  font-size: 13px;
  box-sizing: content-box;
}
.footer p {
  margin: 0;
}
.footer__meta a {
  text-decoration: none;
  border-radius: 5px;
  transition:
    color 160ms ease,
    background 160ms ease,
    box-shadow 160ms ease;
}
.footer__meta a:hover {
  color: var(--accent);
  background: color-mix(in oklab, var(--accent) 16%, transparent);
  box-shadow: 0 0 0 3px color-mix(in oklab, var(--accent) 16%, transparent);
}
@media (max-width: 640px) {
  .footer {
    --tabs-room: 76px;
  }
}
</style>
