<script setup lang="ts">
/**
 * ProjectAbout component
 * A button opening the About dialog: the app with its version, who made it, the
 * project's links and the third-party work it ships. It credits the project, not
 * the deployment: a fork names its own curator through site.config.ts and still
 * names the author here. The native modal dialog traps focus, closes on Escape
 * and returns focus to the button.
 */
import { useId, useTemplateRef } from "vue";
import { useI18n } from "vue-i18n";

const { t } = useI18n();
const VERSION = __APP_VERSION__;
const AUTHOR = "Andrea Piras (Pivi)";
const SOURCE = "https://github.com/thisispivi/Music";
const BASE = import.meta.env.BASE_URL;
const titleId = useId();
const dialog = useTemplateRef<HTMLDialogElement>("dialog");

const LINKS = [
  { label: "source", href: SOURCE },
  { label: "githubProfile", href: "https://github.com/thisispivi" },
  { label: "author", href: "https://linktree.pivi.dev" },
] as const;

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
  <div>
    <button type="button" class="about__open" @click="dialog?.showModal()">
      {{ t("about.title") }}
    </button>
    <dialog ref="dialog" class="about" :aria-labelledby="titleId">
      <form method="dialog">
        <button class="about__close">{{ t("about.close") }}</button>
      </form>
      <div class="about__hero">
        <img :src="`${BASE}favicon.svg`" alt="" width="48" height="48" />
        <div>
          <h2 :id="titleId" class="about__name">Music</h2>
          <a
            :href="`${SOURCE}/releases/tag/v${VERSION}`"
            target="_blank"
            rel="noopener noreferrer"
            >v{{ VERSION
            }}<span class="sr-only"> {{ t("about.newTab") }}</span></a
          >
        </div>
      </div>
      <p class="about__author">
        <img :src="`${BASE}author.png`" alt="" width="28" height="28" />
        {{ t("about.by", { author: AUTHOR }) }}
      </p>
      <ul class="about__list">
        <li v-for="link in LINKS" :key="link.href">
          <a
            class="about__row"
            :href="link.href"
            target="_blank"
            rel="noopener noreferrer"
            >{{ t(`about.${link.label}`)
            }}<span class="sr-only"> {{ t("about.newTab") }}</span></a
          >
        </li>
      </ul>
      <h3 class="about__heading">{{ t("about.credits") }}</h3>
      <ul class="about__list">
        <li v-for="credit in CREDITS" :key="credit.name">
          <a
            class="about__row"
            :href="credit.href"
            target="_blank"
            rel="noopener noreferrer"
          >
            <strong>{{ credit.name }}</strong>
            <small class="muted">{{
              t(`about.uses.${credit.use}`)
            }}</small><span class="sr-only"> {{ t("about.newTab") }}</span></a
          >
        </li>
      </ul>
    </dialog>
  </div>
</template>

<style scoped>
.about__open,
.about__close {
  padding: 6px 14px;
  border-radius: 999px;
  border: 1px solid var(--glass-border);
  background: var(--glass);
  color: inherit;
  font: inherit;
  font-weight: 600;
  cursor: pointer;
}
.about {
  margin: auto;
  inline-size: min(28rem, calc(100vw - 32px));
  max-block-size: calc(100dvh - 32px);
  padding: 20px;
  border: 1px solid var(--line);
  border-radius: 16px;
  background: var(--surface);
  color: inherit;
  overflow-y: auto;
}
.about::backdrop {
  background: rgb(0 0 0 / 0.55);
}
.about form {
  display: flex;
  justify-content: flex-end;
}
.about__hero,
.about__author {
  display: flex;
  align-items: center;
  gap: 12px;
}
.about__name {
  margin: 0;
  font-size: 18px;
}
.about__author img {
  border-radius: 50%;
}
.about__heading {
  margin: 16px 0 8px;
  font-size: 13px;
}
.about__list {
  display: grid;
  gap: 4px;
  margin: 12px 0 0;
  padding: 0;
  list-style: none;
}
.about__row {
  display: grid;
  align-content: center;
  min-block-size: 44px;
  padding: 4px 12px;
  border: 1px solid var(--line);
  border-radius: 10px;
  text-decoration: none;
}
</style>
