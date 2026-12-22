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

import AppIcon from "./AppIcon.vue";

const { t } = useI18n();
const VERSION = __APP_VERSION__;
const AUTHOR = "Andrea Piras (Pivi)";
const SOURCE = "https://github.com/thisispivi/Music";
const BASE = import.meta.env.BASE_URL;
const titleId = useId();
const dialog = useTemplateRef<HTMLDialogElement>("dialog");

const LINKS = [
  { label: "source", href: SOURCE, icon: "code" },
  {
    label: "githubProfile",
    href: "https://github.com/thisispivi",
    icon: "user",
  },
  { label: "author", href: "https://linktree.pivi.dev", icon: "heart" },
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
        <img
          class="about__logo"
          :src="`${BASE}favicon.svg`"
          alt=""
          width="48"
          height="48"
        />
        <div class="about__identity">
          <div class="about__title">
            <h2 :id="titleId" class="about__name">Music</h2>
            <a
              class="about__version"
              :href="`${SOURCE}/releases/tag/v${VERSION}`"
              target="_blank"
              rel="noopener noreferrer"
              >v{{ VERSION
              }}<span class="sr-only"> {{ t("about.newTab") }}</span></a
            >
          </div>
          <p class="about__author">
            <img :src="`${BASE}author.png`" alt="" width="32" height="32" />
            {{ t("about.by", { author: AUTHOR }) }}
          </p>
        </div>
      </div>
      <ul class="about__links">
        <li v-for="link in LINKS" :key="link.href">
          <a
            class="about__link"
            :href="link.href"
            target="_blank"
            rel="noopener noreferrer"
            ><AppIcon :name="link.icon" />{{ t(`about.${link.label}`)
            }}<span class="sr-only"> {{ t("about.newTab") }}</span></a
          >
        </li>
      </ul>
      <h3 class="about__heading">{{ t("about.credits") }}</h3>
      <ul class="about__credits">
        <li v-for="credit in CREDITS" :key="credit.name">
          <a
            class="about__card"
            :href="credit.href"
            target="_blank"
            rel="noopener noreferrer"
          >
            <span class="about__credit">
              <strong>{{ credit.name }}</strong>
              <small class="muted">{{ t(`about.uses.${credit.use}`) }}</small>
            </span>
            <AppIcon name="external" />
            <span class="sr-only">{{ t("about.newTab") }}</span></a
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
.about__hero {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 16px;
  padding: 18px;
  border-radius: 12px;
  background: linear-gradient(
    135deg,
    color-mix(in srgb, var(--accent) 22%, transparent),
    color-mix(in srgb, var(--text) 4%, transparent) 70%
  );
}
.about__logo {
  border-radius: 12px;
}
.about__identity {
  flex: 1 1 11rem;
  min-width: 0;
}
.about__title,
.about__author {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}
.about__name {
  margin: 0;
  font-size: 18px;
}
.about__version {
  padding: 2px 8px;
  border-radius: 999px;
  background: var(--surface);
  font-size: 12px;
  font-weight: 600;
  text-decoration: none;
}
.about__author {
  flex-wrap: nowrap;
  margin: 8px 0 0;
  color: var(--muted);
  font-size: 14px;
}
.about__author img {
  flex: none;
  border: 1px solid var(--line);
  border-radius: 50%;
  background: var(--surface);
}
.about__links,
.about__credits {
  margin: 12px 0 0;
  padding: 0;
  list-style: none;
}
.about__links {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.about__credits {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(170px, 1fr));
  gap: 8px;
  margin-top: 8px;
}
.about__heading {
  margin: 18px 0 0;
  color: var(--muted);
  font-size: 13px;
}
.about__link,
.about__card {
  display: flex;
  align-items: center;
  gap: 8px;
  min-block-size: 44px;
  font-size: 14px;
  text-decoration: none;
}
.about__link {
  padding: 0 14px;
  border: 1px solid var(--line);
  border-radius: 999px;
}
.about__card {
  justify-content: space-between;
  block-size: 100%;
  padding: 8px 12px;
  border-radius: 9px;
  background: color-mix(in srgb, var(--text) 5%, transparent);
}
.about__link:hover,
.about__card:hover {
  background: color-mix(in srgb, var(--text) 10%, transparent);
}
.about__credit {
  display: grid;
  min-width: 0;
}
</style>
