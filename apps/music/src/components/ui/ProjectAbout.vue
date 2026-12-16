<script setup lang="ts">
/**
 * ProjectAbout component
 * Who made the project, its source, its version and the third-party work it
 * ships. It credits the project, not the deployment: a fork names its own
 * curator through site.config.ts and still names the author here.
 */
import { useI18n } from "vue-i18n";

const { t } = useI18n();
const VERSION = __APP_VERSION__;
const AUTHOR = "Andrea Piras (Pivi)";
const SOURCE = "https://github.com/thisispivi/Music";

const LINKS = [
  { label: "github.com/thisispivi", href: "https://github.com/thisispivi" },
  { label: "linktree.pivi.dev", href: "https://linktree.pivi.dev" },
];

const CREDITS = [
  { name: "Spotify", href: "https://developer.spotify.com/", use: "spotify" },
  { name: "Inter", href: "https://rsms.me/inter/", use: "font" },
  {
    name: "Montserrat",
    href: "https://fonts.google.com/specimen/Montserrat",
    use: "font",
  },
  {
    name: "circle-flags",
    href: "https://github.com/HatScripts/circle-flags",
    use: "flags",
  },
  { name: "Lucide", href: "https://lucide.dev/license", use: "icons" },
  { name: "sharp", href: "https://sharp.pixelplumbing.com/", use: "palettes" },
] as const;
</script>

<template>
  <div class="about">
    <p class="about__line">
      <span>{{ t("about.by", { author: AUTHOR }) }}</span>
      <a
        v-for="link in LINKS"
        :key="link.href"
        :href="link.href"
        target="_blank"
        rel="noopener noreferrer"
        >{{ link.label
        }}<span class="sr-only"> {{ t("about.newTab") }}</span></a
      >
      <a :href="SOURCE" target="_blank" rel="noopener noreferrer"
        >{{ t("about.source")
        }}<span class="sr-only"> {{ t("about.newTab") }}</span></a
      >
      <a
        :href="`${SOURCE}/releases/tag/v${VERSION}`"
        target="_blank"
        rel="noopener noreferrer"
        >v{{ VERSION }}<span class="sr-only"> {{ t("about.newTab") }}</span></a
      >
    </p>
    <details>
      <summary>{{ t("about.credits") }}</summary>
      <ul>
        <li v-for="credit in CREDITS" :key="credit.name">
          <a :href="credit.href" target="_blank" rel="noopener noreferrer"
            >{{ credit.name
            }}<span class="sr-only"> {{ t("about.newTab") }}</span></a
          >
          · {{ t(`about.uses.${credit.use}`) }}
        </li>
      </ul>
    </details>
  </div>
</template>

<style scoped>
.about {
  display: grid;
  gap: 8px;
}
.about__line {
  display: flex;
  flex-wrap: wrap;
  gap: 4px 14px;
}
.about summary {
  cursor: pointer;
}
.about ul {
  display: grid;
  gap: 4px;
  margin: 8px 0 0;
  padding: 0;
  list-style: none;
}
</style>
