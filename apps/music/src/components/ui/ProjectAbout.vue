<script setup lang="ts">
/**
 * ProjectAbout component
 * A button opening the About dialog: the app with its version, who made it, the
 * project's links, the Spotify attribution and the third-party work it ships. It
 * credits the project, not the deployment: a fork names its own curator through
 * site.config.ts, linked here beside the author. The native modal dialog traps
 * focus, closes on Escape or a press outside, and returns focus to the button.
 */
import { site } from "@site";
import { useId, useTemplateRef } from "vue";
import { useI18n } from "vue-i18n";

import SpotifyMark from "@/components/player/SpotifyMark.vue";

import AppIcon from "./AppIcon.vue";

const { t } = useI18n();
const VERSION = __APP_VERSION__;
const AUTHOR = "Andrea Piras (Pivi)";
const AUTHOR_URL = "https://linktree.pivi.dev/";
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
  { label: "author", href: AUTHOR_URL, icon: "heart" },
] as const;

/* The deployment's curator, unless that is the author. */
const CURATOR =
  site.owner && new URL(site.owner.url).href !== AUTHOR_URL
    ? site.owner
    : undefined;

const CREDITS = [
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
    <button type="button" class="chip" @click="dialog?.showModal()">
      <AppIcon name="info" class="about__icon" />
      {{ t("about.title") }}
    </button>
    <dialog
      ref="dialog"
      class="about glass-pop"
      :aria-labelledby="titleId"
      @mousedown.self="dialog?.close()"
    >
      <div class="about__body">
        <div class="about__hero">
          <img
            class="about__logo"
            :src="`${BASE}favicon.svg`"
            alt=""
            width="52"
            height="52"
          />
          <div class="about__identity">
            <div class="about__title">
              <h2 :id="titleId" class="about__name">Music</h2>
              <a
                class="about__version tabular"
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
          <form method="dialog" class="about__dismiss">
            <button class="about__close" :aria-label="t('about.close')">
              <AppIcon name="close" />
            </button>
          </form>
        </div>
        <ul class="about__links">
          <li v-for="link in LINKS" :key="link.href">
            <a
              class="chip about__link"
              :href="link.href"
              target="_blank"
              rel="noopener noreferrer"
              ><AppIcon :name="link.icon" class="about__icon" />{{
                t(`about.${link.label}`)
              }}<span class="sr-only"> {{ t("about.newTab") }}</span></a
            >
          </li>
          <li v-if="CURATOR">
            <a
              class="chip about__link"
              :href="CURATOR.url"
              target="_blank"
              rel="noopener noreferrer"
              ><AppIcon name="tracks" class="about__icon" />{{
                t("about.curator", { owner: CURATOR.name })
              }}<span class="sr-only"> {{ t("about.newTab") }}</span></a
            >
          </li>
        </ul>
        <h3 class="about__heading">{{ t("about.credits") }}</h3>
        <a
          class="about__card about__card--spotify"
          href="https://open.spotify.com"
          target="_blank"
          rel="noopener noreferrer"
        >
          <SpotifyMark class="about__spotify" />
          <span class="about__credit">
            <strong>Spotify</strong>
            <small class="muted">{{ t("about.spotify") }}</small>
          </span>
          <AppIcon name="external" class="about__external" />
          <span class="sr-only">{{ t("about.newTab") }}</span>
        </a>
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
              <AppIcon name="external" class="about__external" />
              <span class="sr-only">{{ t("about.newTab") }}</span></a
            >
          </li>
        </ul>
      </div>
    </dialog>
  </div>
</template>

<style scoped>
.about {
  margin: auto;
  inline-size: min(560px, calc(100vw - 32px));
  max-inline-size: none;
  max-block-size: calc(100dvh - 32px);
  padding: 0;
  border-radius: var(--radius-lg);
  background: var(--glass-strong);
  color: var(--text);
  overflow-y: auto;
  overscroll-behavior: contain;
  transition:
    opacity 180ms ease,
    transform 220ms cubic-bezier(0.22, 1, 0.36, 1);
}
.about::backdrop {
  background: color-mix(in oklab, var(--bg) 45%, transparent);
  backdrop-filter: blur(6px);
}
@starting-style {
  .about[open] {
    opacity: 0;
    transform: translateY(10px) scale(0.98);
  }
}
.about__body {
  padding: clamp(14px, 3vw, 20px);
}
.about__icon {
  color: var(--accent);
  font-size: 16px;
}
.about__hero {
  position: relative;
  display: flex;
  align-items: center;
  gap: clamp(12px, 3vw, 16px);
  padding: clamp(14px, 3vw, 20px);
  border: 1px solid var(--glass-border);
  border-radius: var(--radius-md);
  background:
    radial-gradient(
      circle at 0% 0%,
      color-mix(in oklab, var(--c1) 45%, transparent),
      transparent 60%
    ),
    radial-gradient(
      circle at 100% 0%,
      color-mix(in oklab, var(--c2) 30%, transparent),
      transparent 55%
    ),
    radial-gradient(
      circle at 70% 120%,
      color-mix(in oklab, var(--c3) 32%, transparent),
      transparent 60%
    ),
    var(--glass);
}
.about__logo {
  flex: none;
  border-radius: 14px;
}
.about__identity {
  flex: 1;
  min-width: 0;
}
.about__title {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px 10px;
  padding-inline-end: 40px;
}
.about__name {
  margin: 0;
  font-size: 22px;
  font-weight: 750;
  line-height: 1.1;
}
.about__version {
  padding: 3px 10px;
  border: 1px solid var(--glass-border);
  border-radius: 999px;
  background: var(--glass-strong);
  font-size: 12px;
  font-weight: 600;
  text-decoration: none;
}
.about__version:hover {
  color: var(--accent);
}
.about__author {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 10px 0 0;
  font-size: 14px;
}
.about__author img {
  flex: none;
  border: 1px solid var(--glass-border);
  border-radius: 50%;
  background: var(--glass-strong);
}
.about__dismiss {
  position: absolute;
  inset-block-start: 8px;
  inset-inline-end: 8px;
}
.about__close {
  display: grid;
  place-items: center;
  inline-size: 40px;
  block-size: 40px;
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: transparent;
  color: var(--text);
  font-size: 18px;
  cursor: pointer;
  transition: background 160ms ease;
}
.about__close:hover {
  background: var(--glass-strong);
}
.about__links,
.about__credits {
  margin: 0;
  padding: 0;
  list-style: none;
}
.about__links {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-block-start: 14px;
}
.about__link {
  min-block-size: 44px;
}
.about__heading {
  margin: 20px 0 8px;
  font-size: 15px;
  font-weight: 650;
}
.about__credits {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 8px;
  margin-block-start: 8px;
}
.about__card {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  block-size: 100%;
  min-block-size: 44px;
  padding: 10px 14px;
  border: 1px solid var(--glass-border);
  border-radius: var(--radius-md);
  background: var(--glass);
  font-size: 14px;
  text-decoration: none;
  transition:
    background 160ms ease,
    border-color 160ms ease;
}
.about__card:hover {
  background: var(--glass-strong);
  border-color: color-mix(in oklab, var(--accent) 45%, var(--glass-border));
}
.about__card--spotify {
  block-size: auto;
}
.about__spotify {
  flex: none;
  color: var(--spotify);
  font-size: 26px;
}
.about__external {
  flex: none;
  color: var(--muted);
}
.about__credit {
  display: grid;
  flex: 1;
  min-width: 0;
}
</style>
