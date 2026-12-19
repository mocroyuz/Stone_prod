import { useEffect, useMemo, useRef, useState } from "react";
import { useDialog } from "../hooks/useDialog";
import type { ReactNode } from "react";
import { useUser } from "../contexts/UserContext";
import { useWorkspace } from "../contexts/WorkspaceContext";
import { EmojiPicker as FrimousseEmojiPicker } from "frimousse";
import {
  Maximize2, Minimize2, X, Tag, FileText, Smile, Hash,
  Image as ImageIcon, ImagePlus, Pencil, ChevronDown, CalendarClock,
  Check, ArrowLeft, Wand2, Plus, Play, Info, Loader2, RotateCcw,
  PanelRightClose, PanelRightOpen, ChevronRight, ExternalLink,
} from "lucide-react";
import {
  XIcon, FacebookIcon, InstagramIcon, LinkedInIcon,
  TikTokIcon, YouTubeIcon, PinterestIcon, ThreadsIcon,
  BlueskyIcon, MastodonIcon, isFullBleedIcon,
  CanvaIcon as IntegrationCanvaIcon,
  DropboxIcon as IntegrationDropboxIcon,
  GoogleDriveIcon as IntegrationGoogleDriveIcon,
} from "./IntegrationIcons";
import { CalendarPicker } from "./CalendarPicker";
import { TimePicker } from "./TimePicker";
import EditMediaModal from "./EditMediaModal";
import { navigateToSettingsSection } from "../utils/settingsNavigation";
import {
  useConnectedChannels,
  type ConnectedChannel,
} from "../hooks/useConnectedChannels";
import { useNewPostShortcut } from "../hooks/useNewPostShortcut";
import {
  clearNewPostRequest,
  peekNewPostRequest,
  subscribeNewPostRequests,
} from "../services/NewPostBus";
// ── Tags ──
import { listTags, type Tag as ApiTag } from "../services/supabase";
import { createPosts, tagHex } from "../services/posts";
import { announcePublishedPosts } from "../services/postCollaboration";
// ──────────
import {
  getTikTokCreatorInfo,
  publishToTikTok,
  publishPhotosToTikTok,
  waitForTikTokPublish,
  type TikTokCreatorInfo,
  type TikTokCapabilities,
  type TikTokPostOptions,
} from "../services/tiktok";
import { publishToYouTube } from "../services/youtube";
import {
  CANVA_SIZES,
  CanvaError,
  createCanvaDesign,
  getCanvaAuthUrl,
  importCanvaDesign,
  openCanvaPopup,
  waitForCanvaConnection,
  type CanvaSize,
} from "../services/canva";
import {
  downloadDropboxFile,
  getDropboxAuthUrl,
  getDropboxStatus,
  listDropboxFiles,
  type DropboxFileEntry,
} from "../services/dropbox";
import {
  downloadGoogleDriveFile,
  getGoogleDriveAuthUrl,
  getGoogleDriveStatus,
  listGoogleDriveFiles,
  type GoogleDriveFileEntry,
} from "../services/googledrive";
import {
  downloadGooglePhotosItem,
  getGooglePhotosAuthUrl,
  getGooglePhotosStatus,
  pickFromGooglePhotos,
} from "../services/googlephotos";

export type SocialNetworkId =
  | "x" | "facebook" | "instagram" | "linkedin"
  | "tiktok" | "youtube" | "pinterest" | "threads"
  | "bluesky" | "mastodon"

type NetworkIconComponent = (props: { className?: string }) => ReactNode;
type MediaKind = "image" | "video";
type MediaItem = {
  id: string;
  file: File;
  url: string;
  kind: MediaKind;
};

/* ──────────────────────────────────────────────────────────────
   Language (partagé avec Settings / EditMediaModal)
   ────────────────────────────────────────────────────────────── */
type Lang = "fr" | "en";
const LANGUAGE_STORAGE_KEY = "stone:language";
const LANGUAGE_CHANGED_EVENT = "stone:language-changed";

function detectLanguage(): Lang {
  if (typeof window === "undefined") return "en";
  try {
    const stored = window.localStorage.getItem(LANGUAGE_STORAGE_KEY);
    if (stored === "fr" || stored === "en") return stored;
  } catch {
    /* stockage indisponible */
  }
  return "en";
}

function useLanguage(): Lang {
  const [lang, setLang] = useState<Lang>(() => detectLanguage());
  useEffect(() => {
    const refresh = () => setLang(detectLanguage());
    const onStorage = (e: StorageEvent) => {
      if (e.key === LANGUAGE_STORAGE_KEY) refresh();
    };
    window.addEventListener("storage", onStorage);
    window.addEventListener("focus", refresh);
    window.addEventListener("hashchange", refresh);
    window.addEventListener(LANGUAGE_CHANGED_EVENT, refresh);
    return () => {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("focus", refresh);
      window.removeEventListener("hashchange", refresh);
      window.removeEventListener(LANGUAGE_CHANGED_EVENT, refresh);
    };
  }, []);
  return lang;
}

const intlLocale = (lang: Lang) => (lang === "fr" ? "fr-FR" : "en-US");

/* ──────────────────────────────────────────────────────────────
   Copy
   ────────────────────────────────────────────────────────────── */
type Copy = {
  header: {
    title: string;
    tags: string;
    noTags: string;
    templates: string;
    preview: string;
    hidePreview: string;
    showPreview: string;
    enterFullscreen: string;
    exitFullscreen: string;
    close: string;
    closeWithDraft: string;
  };
  channels: {
    postTo: string;
    selected: (n: number) => string;
    clearAll: string;
    selectAll: string;
    connectChannel: string;
    noChannels: string;
    staleSingular: (names: string) => string;
    stalePlural: (names: string) => string;
  };
  composer: {
    writeOnce: string;
    writePost: string;
    ariaText: string;
    placeholder: string;
    dropToAdd: string;
    dragDrop: string;
    selectFile: string;
    cover: string;
    shared: string;
    removeMedia: string;
    editImage: string;
    addMediaFrom: string;
    addMediaTitle: string;
    useSharedMedia: string;
    usingShared: (n: number) => string;
  };
  canva: {
    opening: string;
    design: string;
    finish: string;
    open: string;
    importing: string;
    importDesign: string;
  };
  toolbar: {
    insertEmoji: string;
    insertHashtag: string;
    searchEmoji: string;
    loading: string;
    noEmoji: string;
  };
  networkCard: {
    customizeTitle: string;
    customizeDesc: string;
    customized: string;
    tooLong: string;
    disconnected: string;
    noText: string;
    ariaText: (n: string) => string;
    placeholder: (n: string) => string;
    resetToMain: string;
    dropToAdd: (n: string) => string;
  };
  youtube: {
    settingsTitle: string;
    settingsDesc: string;
    title: string;
    titlePlaceholder: string;
    willUse: (t: string) => string;
    category: string;
    visibility: string;
    license: string;
    options: string;
    notifySubscribers: string;
    allowEmbedding: string;
    madeForKids: string;
    visibilityLabels: Record<string, string>;
    licenseLabels: Record<string, string>;
  };
  tiktok: {
    settingsTitle: string;
    publishDirect: string;
    saveAsDraft: string;
    directDesc: string;
    draftDesc: string;
    sandboxNote: string;
    whoCanView: string;
    chooseAudience: string;
    brandedPrivate: string;
    interactions: string;
    allowComments: string;
    allowDuet: string;
    allowStitch: string;
    contentDisclosure: string;
    contentDisclosureDesc: string;
    yourBrand: string;
    brandedContent: string;
    notAvailablePrivate: string;
    processingNote: string;
    typeCarousel: (n: number) => string;
    typePhoto: string;
    typeVideoIgnore: string;
    typeVideo: string;
    typeEmpty: string;
    privacyLabels: Record<string, string>;
    disabledBySettings: string;
    retry: string;
  };
  preview: {
    title: string;
    justNow: string;
    yourText: string;
    emptyHint: string;
    ariaTab: string;
  };
  footer: {
    saveInFolder: string;
    saveInFolderDesc: string;
    now: string;
    nowDesc: string;
    setDate: string;
    setDateDesc: string;
    suggestedTimes: string;
    time: string;
    pickFuture: string;
    back: string;
    done: string;
    saving: string;
    scheduling: string;
    publishing: string;
    sendToTikTok: string;
    postNow: string;
    savePost: string;
    schedulePost: string;
    byPosting: string;
    and: string;
    brandedPolicy: string;
    musicPolicy: string;
  };
  blocking: {
    selectChannel: string;
    disconnected: string;
    writeOrAdd: string;
    pickFuture: string;
    tooLongFor: (names: string) => string;
    tiktokNoMedia: string;
    tiktokLoading: string;
    tiktokPrivacy: string;
    tiktokCommercial: string;
    youtubeNeedsVideo: string;
    youtubeFormat: string;
    youtubeNeedsTitle: string;
    threadsFormat: string;
    threadsImageSize: string;
    threadsTooMany: string;
    threadsLinks: string;
  };
  results: {
    videoScheduled: string;
    postScheduled: string;
    scheduledFor: (when: string) => string;
    viewInCalendar: string;
    done: string;
    youtubePrivate: string;
    youtubeScheduled: string;
    youtubeUploaded: string;
    youtubeCalendarFailed: string;
    openYouTube: string;
    tiktokDraftSent: string;
    openTikTok: string;
  };
  draft: {
    resumeTitle: string;
    resumeDesc: string;
    startFresh: string;
    resume: string;
  };
  connectPrompt: {
    title: string;
    cancel: string;
    goToSettings: string;
    missingChannels: (names: string) => string;
    noChannel: string;
    backendNoNetwork: string;
  };
  mediaPicker: {
    addFromDropbox: string;
    addFromDrive: string;
    addFromPhotos: string;
    chooseFile: string;
    closeAria: (n: string) => string;
    connectDropbox: string;
    connectDropboxDesc: string;
    connectDropboxBtn: string;
    connectDrive: string;
    connectDriveDesc: string;
    connectDriveBtn: string;
    connectPhotos: string;
    connectPhotosDesc: string;
    connectPhotosBtn: string;
    openPhotos: string;
    chooseFromLibrary: string;
    photosWindowInfo: string;
    allFiles: string;
    sharedMedia: string;
    channelMedia: string;
    back: string;
    retry: string;
    loadingDropbox: string;
    loadingDrive: string;
    checkingPhotos: string;
    importingMedia: string;
    noSupported: string;
    add: string;
    importing: string;
    loadMore: string;
    photosUnverified: string;
  };
  submit: {
    tiktokTooLong: (max: string) => string;
    tiktokProcessing: string;
    tiktokPreparingCarousel: string;
    tiktokPreparingPhoto: string;
    tiktokUploadingPhotos: string;
    tiktokUploadingVideo: string;
    tiktokFinalizing: string;
    youtubeUploading: string;
    youtubeScheduling: string;
    errorGeneric: string;
    errorTikTokLimit: string;
    errorYouTubeNoVideo: string;
    errorYouTubeFormat: string;
    errorYouTubeSize: string;
    errorYouTubeAspect: (w: number, h: number) => string;
    errorYouTubeDuration: (d: string) => string;
  };
  errors: {
    tooManyFiles: (n: number) => string;
    onlyMedia: string;
    canvaPopupBlocked: string;
    canvaDidNotConnect: string;
    canvaOpenFailed: string;
    canvaImportFailed: string;
    dropboxLoadFailed: string;
    dropboxConnectFailed: string;
    dropboxStartFailed: string;
    dropboxImportFailed: string;
    driveLoadFailed: string;
    driveConnectFailed: string;
    driveStartFailed: string;
    driveImportFailed: string;
    photosCheckFailed: string;
    photosConnectFailed: string;
    photosStartFailed: string;
    photosPopupBlocked: string;
    photosTooMany: (n: number) => string;
    photosImportFailed: string;
    sourceNotConnected: (source: string) => string;
    tiktokLoadFailed: string;
    durationFailed: string;
  };
  unavailable: {
    saveInFolder: string;
    scheduling: (channels: string) => string;
    publishing: (channels: string) => string;
    channelsFallback: string;
  };
};

const COPY: Record<Lang, Copy> = {
  en: {
    header: {
      title: "Create post",
      tags: "Tags",
      noTags: "No tags yet. Create some in Settings.",
      templates: "Templates",
      preview: "Preview",
      hidePreview: "Hide preview",
      showPreview: "Show preview",
      enterFullscreen: "Enter full screen",
      exitFullscreen: "Exit full screen",
      close: "Close",
      closeWithDraft: "Close (your draft is kept)",
    },
    channels: {
      postTo: "Post to",
      selected: (n) => `${n} selected`,
      clearAll: "Clear all",
      selectAll: "Select all",
      connectChannel: "Connect a channel",
      noChannels: "No channel connected yet. Connect one to start publishing.",
      staleSingular: (names) => `${names} is no longer connected and will be skipped.`,
      stalePlural: (names) => `${names} are no longer connected and will be skipped.`,
    },
    composer: {
      writeOnce: "Write once, post everywhere",
      writePost: "Write your post",
      ariaText: "Post text for all selected channels",
      placeholder: "What do you want to share?",
      dropToAdd: "Drop to add to your post",
      dragDrop: "Drag & drop or",
      selectFile: "select a file",
      cover: "Cover",
      shared: "Shared",
      removeMedia: "Remove media",
      editImage: "Edit image",
      addMediaFrom: "Add media from…",
      addMediaTitle: "Add media (shared by all channels)",
      useSharedMedia: "Use shared media",
      usingShared: (n) => `Using the shared media below (${n}). Add files here to use different media for this channel.`,
    },
    canva: {
      opening: "Opening Canva…",
      design: "Canva design",
      finish: "Finish it in Canva, then import it into your post.",
      open: "Open in Canva",
      importing: "Importing…",
      importDesign: "Import design",
    },
    toolbar: {
      insertEmoji: "Insert emoji",
      insertHashtag: "Insert hashtag",
      searchEmoji: "Search emoji",
      loading: "Loading…",
      noEmoji: "No emoji found.",
    },
    networkCard: {
      customizeTitle: "Customize per channel",
      customizeDesc: "Each channel follows your text above until you edit it here.",
      customized: "Customized",
      tooLong: "Too long",
      disconnected: "Disconnected",
      noText: "No text",
      ariaText: (n) => `Post text for ${n}`,
      placeholder: (n) => `Write your ${n} post…`,
      resetToMain: "Reset to main text",
      dropToAdd: (n) => `Drop to add media for ${n}`,
    },
    youtube: {
      settingsTitle: "YouTube Shorts settings",
      settingsDesc: "Title, audience and visibility for your video.",
      title: "Title",
      titlePlaceholder: "Enter a title for your video",
      willUse: (t) => `Will use: “${t}”`,
      category: "Category",
      visibility: "Visibility",
      license: "License",
      options: "Options",
      notifySubscribers: "Notify subscribers",
      allowEmbedding: "Allow embedding",
      madeForKids: "Made for kids",
      visibilityLabels: { public: "Public", unlisted: "Unlisted", private: "Private" },
      licenseLabels: { youtube: "Standard YouTube License", creativeCommon: "Creative Commons - Attribution" },
    },
    tiktok: {
      settingsTitle: "TikTok settings",
      publishDirect: "Publish directly",
      saveAsDraft: "Save as draft",
      directDesc: "Goes live on your profile as soon as TikTok has processed it.",
      draftDesc: "Lands in your TikTok inbox so you can finish it in the app.",
      sandboxNote: "Your TikTok app is in sandbox mode: posts are sent to your TikTok inbox as drafts.",
      whoCanView: "Who can view",
      chooseAudience: "Choose an audience",
      brandedPrivate: "Branded content can't be private.",
      interactions: "Interactions",
      allowComments: "Allow comments",
      allowDuet: "Allow duet",
      allowStitch: "Allow stitch",
      contentDisclosure: "Content disclosure",
      contentDisclosureDesc: "Turn on if this post promotes you, a brand or a third party.",
      yourBrand: "Your brand",
      brandedContent: "Branded content",
      notAvailablePrivate: "Not available when only you can view",
      processingNote: "After publishing, it can take a few minutes for TikTok to process your content.",
      typeCarousel: (n) => `Carousel of ${n} photos`,
      typePhoto: "Photo post",
      typeVideoIgnore: "Video post (photos are ignored)",
      typeVideo: "Video post",
      typeEmpty: "Add a video, or one or more photos.",
      privacyLabels: {
        PUBLIC_TO_EVERYONE: "Everyone",
        MUTUAL_FOLLOW_FRIENDS: "Friends",
        FOLLOWER_OF_CREATOR: "Followers",
        SELF_ONLY: "Only me",
      },
      disabledBySettings: "Disabled in your TikTok settings",
      retry: "Retry",
    },
    preview: {
      title: "Preview",
      justNow: "Just now",
      yourText: "Your text will appear here.",
      emptyHint: "Start writing or add media to see how your post will look.",
      ariaTab: "Preview channel",
    },
    footer: {
      saveInFolder: "Save in folder",
      saveInFolderDesc: "Save your post in a folder to publish it later.",
      now: "Now",
      nowDesc: "Publish your post right away.",
      setDate: "Set date and time",
      setDateDesc: "Choose a specific time to post, or use our recommendation.",
      suggestedTimes: "Suggested times",
      time: "Time",
      pickFuture: "Pick a time in the future.",
      back: "Back",
      done: "Done",
      saving: "Saving…",
      scheduling: "Scheduling…",
      publishing: "Publishing…",
      sendToTikTok: "Send to TikTok",
      postNow: "Post now",
      savePost: "Save post",
      schedulePost: "Schedule post",
      byPosting: "By posting, you agree to TikTok's",
      and: "and",
      brandedPolicy: "Branded Content Policy",
      musicPolicy: "Music Usage Confirmation",
    },
    blocking: {
      selectChannel: "Select at least one channel.",
      disconnected: "The selected channels are no longer connected. Reconnect them in Settings or pick another channel.",
      writeOrAdd: "Write something or add media.",
      pickFuture: "Pick a date and time in the future.",
      tooLongFor: (names) => `Too long for ${names}.`,
      tiktokNoMedia: "TikTok needs a video or at least one photo.",
      tiktokLoading: "Loading TikTok settings…",
      tiktokPrivacy: "Choose who can view your TikTok.",
      tiktokCommercial: "Say whether your TikTok promotes yourself, a third party, or both.",
      youtubeNeedsVideo: "YouTube Shorts needs a video.",
      youtubeFormat: "Unsupported video format for YouTube Shorts. Use MP4, MOV, MPEG, AVI, WebM or WMV.",
      youtubeNeedsTitle: "Add a title for your YouTube Shorts video.",
      threadsFormat: "Threads only accepts JPEG or PNG images and MP4 or MOV videos.",
      threadsImageSize: "Threads images must be 8 MB or smaller.",
      threadsTooMany: "Threads accepts up to 20 images or videos per post.",
      threadsLinks: "Threads posts can contain at most 5 links.",
    },
    results: {
      videoScheduled: "Video",
      postScheduled: "Post",
      scheduledFor: (when) => `scheduled for ${when}.`,
      viewInCalendar: "View in calendar",
      done: "Done",
      youtubePrivate: "Video uploaded to YouTube, but YouTube forced it to private (your API project hasn't passed the YouTube audit yet).",
      youtubeScheduled: "Video uploaded and scheduled on YouTube.",
      youtubeUploaded: "Video uploaded to YouTube. It can take a few minutes to appear as a Short.",
      youtubeCalendarFailed: "The calendar entry could not be saved.",
      openYouTube: "Open on YouTube",
      tiktokDraftSent: "Draft sent to your TikTok inbox. Open the TikTok app to finish and publish it.",
      openTikTok: "Open TikTok",
    },
    draft: {
      resumeTitle: "Resume your draft?",
      resumeDesc: "You have a post in progress. Pick up where you left off, or start fresh.",
      startFresh: "Start fresh",
      resume: "Resume",
    },
    connectPrompt: {
      title: "Connect a channel first",
      cancel: "Cancel",
      goToSettings: "Go to settings",
      missingChannels: (names) => `Could not find the connected channel for ${names}. Reconnect it in Settings or select another channel.`,
      noChannel: "No connected channel is available for this post. Connect one in Settings.",
      backendNoNetwork: "No connected channel was recognized. Reconnect it in Settings or select another channel.",
    },
    mediaPicker: {
      addFromDropbox: "Add from Dropbox",
      addFromDrive: "Add from Google Drive",
      addFromPhotos: "Add from Google Photos",
      chooseFile: "Choose an image or video for this post.",
      closeAria: (n) => `Close ${n} picker`,
      connectDropbox: "Connect your Dropbox account",
      connectDropboxDesc: "Authorize Dropbox to browse and import your media files.",
      connectDropboxBtn: "Connect Dropbox",
      connectDrive: "Connect your Google Drive account",
      connectDriveDesc: "Authorize Google Drive to browse and import your media files.",
      connectDriveBtn: "Connect Google Drive",
      connectPhotos: "Connect your Google Photos account",
      connectPhotosDesc: "Authorize Google Photos to select and import your media.",
      connectPhotosBtn: "Connect Google Photos",
      openPhotos: "Open Google Photos",
      chooseFromLibrary: "Select media from your library",
      photosWindowInfo: "Google Photos will open in a separate window. Your selection will be added to this post.",
      allFiles: "All files",
      sharedMedia: "Shared media",
      channelMedia: "Channel media",
      back: "Back",
      retry: "Retry",
      loadingDropbox: "Loading Dropbox files…",
      loadingDrive: "Loading Google Drive files…",
      checkingPhotos: "Checking Google Photos connection…",
      importingMedia: "Importing selected media…",
      noSupported: "This folder has no supported image or video files.",
      add: "Add",
      importing: "Importing",
      loadMore: "Load more files",
      photosUnverified: "Google Photos connection could not be verified",
    },
    submit: {
      tiktokTooLong: (max) => `This video is too long for your TikTok account (max ${max}).`,
      tiktokProcessing: "TikTok is processing your content…",
      tiktokPreparingCarousel: "Preparing your carousel…",
      tiktokPreparingPhoto: "Preparing your photo…",
      tiktokUploadingPhotos: "Uploading photos to TikTok…",
      tiktokUploadingVideo: "Uploading video to TikTok…",
      tiktokFinalizing: "Finalizing…",
      youtubeUploading: "Uploading video to YouTube…",
      youtubeScheduling: "Uploading video and scheduling on YouTube…",
      errorGeneric: "Something went wrong while publishing.",
      errorTikTokLimit: "This TikTok account has reached its posting limit for now. Please try again later.",
      errorYouTubeNoVideo: "YouTube Shorts needs a video.",
      errorYouTubeFormat: "This video format isn't supported by YouTube Shorts. Use MP4, MOV, MPEG, AVI, WebM or WMV.",
      errorYouTubeSize: "Could not read the video size. Try another file.",
      errorYouTubeAspect: (w, h) => `YouTube Shorts must be vertical (9:16) or square (1:1). Your video is ${w}×${h}. Crop it to 1080×1920 (9:16) or 1080×1080 (1:1) and try again.`,
      errorYouTubeDuration: (d) => `This video is too long for a YouTube Short (${d}). The maximum is 3 minutes (180 seconds).`,
    },
    errors: {
      tooManyFiles: (n) => `You can add up to ${n} files per post.`,
      onlyMedia: "Only images and videos are supported.",
      canvaPopupBlocked: "Your browser blocked the Canva window. Allow pop-ups for this site, then try again.",
      canvaDidNotConnect: "The Canva connection wasn't completed.",
      canvaOpenFailed: "Could not open Canva. Please try again.",
      canvaImportFailed: "Could not import the design from Canva.",
      dropboxLoadFailed: "Unable to load Dropbox files.",
      dropboxConnectFailed: "Unable to connect to Dropbox.",
      dropboxStartFailed: "Unable to start Dropbox connection.",
      dropboxImportFailed: "Unable to import this Dropbox file.",
      driveLoadFailed: "Unable to load Google Drive files.",
      driveConnectFailed: "Unable to connect to Google Drive.",
      driveStartFailed: "Unable to start Google Drive connection.",
      driveImportFailed: "Unable to import this Google Drive file.",
      photosCheckFailed: "Unable to check Google Photos connection.",
      photosConnectFailed: "Unable to start Google Photos connection.",
      photosStartFailed: "Unable to start Google Photos connection.",
      photosPopupBlocked: "The Google Photos picker was blocked. Allow pop-ups and try again.",
      photosTooMany: (n) => `Only ${n} more file${n === 1 ? "" : "s"} can be added to this post.`,
      photosImportFailed: "Unable to import media from Google Photos.",
      sourceNotConnected: (s) => `${s} import isn't connected yet.`,
      tiktokLoadFailed: "Could not load TikTok settings.",
      durationFailed: "Could not read the video duration.",
    },
    unavailable: {
      saveInFolder: "Saving posts to a folder isn't connected yet. This post wasn't saved.",
      scheduling: (channels) => `Scheduling to ${channels} isn't connected yet. This post wasn't scheduled.`,
      publishing: (channels) => `Publishing to ${channels} isn't connected yet. This post wasn't sent there.`,
      channelsFallback: "the selected channels",
    },
  },
  fr: {
    header: {
      title: "Créer un post",
      tags: "Tags",
      noTags: "Aucun tag pour l'instant. Créez-en dans les paramètres.",
      templates: "Modèles",
      preview: "Aperçu",
      hidePreview: "Masquer l'aperçu",
      showPreview: "Afficher l'aperçu",
      enterFullscreen: "Plein écran",
      exitFullscreen: "Quitter le plein écran",
      close: "Fermer",
      closeWithDraft: "Fermer (brouillon conservé)",
    },
    channels: {
      postTo: "Publier sur",
      selected: (n) => `${n} sélectionné${n > 1 ? "s" : ""}`,
      clearAll: "Tout désélectionner",
      selectAll: "Tout sélectionner",
      connectChannel: "Connecter un canal",
      noChannels: "Aucun canal connecté pour l'instant. Connectez-en un pour commencer.",
      staleSingular: (names) => `${names} n'est plus connecté et sera ignoré.`,
      stalePlural: (names) => `${names} ne sont plus connectés et seront ignorés.`,
    },
    composer: {
      writeOnce: "Écrivez une fois, publiez partout",
      writePost: "Écrivez votre post",
      ariaText: "Texte du post pour tous les canaux sélectionnés",
      placeholder: "Que souhaitez-vous partager ?",
      dropToAdd: "Déposez pour ajouter au post",
      dragDrop: "Glissez-déposez ou",
      selectFile: "sélectionnez un fichier",
      cover: "Couverture",
      shared: "Partagé",
      removeMedia: "Retirer le média",
      editImage: "Modifier l'image",
      addMediaFrom: "Ajouter un média depuis…",
      addMediaTitle: "Ajouter un média (partagé par tous les canaux)",
      useSharedMedia: "Utiliser les médias partagés",
      usingShared: (n) => `Médias partagés ci-dessous (${n}). Ajoutez des fichiers ici pour utiliser des médias différents sur ce canal.`,
    },
    canva: {
      opening: "Ouverture de Canva…",
      design: "Design Canva",
      finish: "Finalisez-le dans Canva, puis importez-le dans votre post.",
      open: "Ouvrir dans Canva",
      importing: "Importation…",
      importDesign: "Importer le design",
    },
    toolbar: {
      insertEmoji: "Insérer un emoji",
      insertHashtag: "Insérer un hashtag",
      searchEmoji: "Rechercher un emoji",
      loading: "Chargement…",
      noEmoji: "Aucun emoji trouvé.",
    },
    networkCard: {
      customizeTitle: "Personnaliser par canal",
      customizeDesc: "Chaque canal suit votre texte ci-dessus tant que vous ne le modifiez pas ici.",
      customized: "Personnalisé",
      tooLong: "Trop long",
      disconnected: "Déconnecté",
      noText: "Aucun texte",
      ariaText: (n) => `Texte du post pour ${n}`,
      placeholder: (n) => `Rédigez votre post ${n}…`,
      resetToMain: "Revenir au texte principal",
      dropToAdd: (n) => `Déposez pour ajouter un média pour ${n}`,
    },
    youtube: {
      settingsTitle: "Paramètres YouTube Shorts",
      settingsDesc: "Titre, audience et visibilité de votre vidéo.",
      title: "Titre",
      titlePlaceholder: "Saisissez un titre pour votre vidéo",
      willUse: (t) => `Utilisera : « ${t} »`,
      category: "Catégorie",
      visibility: "Visibilité",
      license: "Licence",
      options: "Options",
      notifySubscribers: "Notifier les abonnés",
      allowEmbedding: "Autoriser l'intégration",
      madeForKids: "Contenu pour enfants",
      visibilityLabels: { public: "Public", unlisted: "Non répertoriée", private: "Privée" },
      licenseLabels: { youtube: "Licence YouTube standard", creativeCommon: "Creative Commons - Attribution" },
    },
    tiktok: {
      settingsTitle: "Paramètres TikTok",
      publishDirect: "Publier directement",
      saveAsDraft: "Enregistrer en brouillon",
      directDesc: "Publie sur votre profil dès que TikTok a traité le contenu.",
      draftDesc: "Arrive dans votre boîte de réception TikTok pour le finaliser dans l'app.",
      sandboxNote: "Votre app TikTok est en mode sandbox : les posts sont envoyés dans votre boîte de réception TikTok en tant que brouillons.",
      whoCanView: "Qui peut voir",
      chooseAudience: "Choisir une audience",
      brandedPrivate: "Le contenu de marque ne peut pas être privé.",
      interactions: "Interactions",
      allowComments: "Autoriser les commentaires",
      allowDuet: "Autoriser les duos",
      allowStitch: "Autoriser les stitches",
      contentDisclosure: "Divulgation de contenu",
      contentDisclosureDesc: "Activez si ce post fait la promotion de vous, d'une marque ou d'un tiers.",
      yourBrand: "Votre marque",
      brandedContent: "Contenu de marque",
      notAvailablePrivate: "Indisponible quand vous seul pouvez voir",
      processingNote: "Après publication, TikTok peut prendre quelques minutes pour traiter votre contenu.",
      typeCarousel: (n) => `Carrousel de ${n} photos`,
      typePhoto: "Post photo",
      typeVideoIgnore: "Post vidéo (les photos sont ignorées)",
      typeVideo: "Post vidéo",
      typeEmpty: "Ajoutez une vidéo, ou une ou plusieurs photos.",
      privacyLabels: {
        PUBLIC_TO_EVERYONE: "Tout le monde",
        MUTUAL_FOLLOW_FRIENDS: "Amis",
        FOLLOWER_OF_CREATOR: "Abonnés",
        SELF_ONLY: "Moi uniquement",
      },
      disabledBySettings: "Désactivé dans vos paramètres TikTok",
      retry: "Réessayer",
    },
    preview: {
      title: "Aperçu",
      justNow: "À l'instant",
      yourText: "Votre texte apparaîtra ici.",
      emptyHint: "Commencez à écrire ou ajoutez un média pour voir à quoi ressemblera votre post.",
      ariaTab: "Canal de l'aperçu",
    },
    footer: {
      saveInFolder: "Enregistrer dans un dossier",
      saveInFolderDesc: "Enregistrez votre post dans un dossier pour le publier plus tard.",
      now: "Maintenant",
      nowDesc: "Publier votre post immédiatement.",
      setDate: "Programmer",
      setDateDesc: "Choisissez une heure précise, ou utilisez notre suggestion.",
      suggestedTimes: "Heures suggérées",
      time: "Heure",
      pickFuture: "Choisissez une heure future.",
      back: "Retour",
      done: "Terminé",
      saving: "Enregistrement…",
      scheduling: "Programmation…",
      publishing: "Publication…",
      sendToTikTok: "Envoyer à TikTok",
      postNow: "Publier maintenant",
      savePost: "Enregistrer",
      schedulePost: "Programmer",
      byPosting: "En publiant, vous acceptez les",
      and: "et la",
      brandedPolicy: "Règles sur le contenu de marque",
      musicPolicy: "Confirmation d'utilisation musicale",
    },
    blocking: {
      selectChannel: "Sélectionnez au moins un canal.",
      disconnected: "Les canaux sélectionnés ne sont plus connectés. Reconnectez-les dans les paramètres ou choisissez un autre canal.",
      writeOrAdd: "Écrivez quelque chose ou ajoutez un média.",
      pickFuture: "Choisissez une date et une heure futures.",
      tooLongFor: (names) => `Trop long pour ${names}.`,
      tiktokNoMedia: "TikTok nécessite une vidéo ou au moins une photo.",
      tiktokLoading: "Chargement des paramètres TikTok…",
      tiktokPrivacy: "Choisissez qui peut voir votre TikTok.",
      tiktokCommercial: "Précisez si votre TikTok fait la promotion de vous, d'un tiers, ou des deux.",
      youtubeNeedsVideo: "YouTube Shorts nécessite une vidéo.",
      youtubeFormat: "Format vidéo non pris en charge par YouTube Shorts. Utilisez MP4, MOV, MPEG, AVI, WebM ou WMV.",
      youtubeNeedsTitle: "Ajoutez un titre pour votre vidéo YouTube Shorts.",
      threadsFormat: "Threads n'accepte que les images JPEG ou PNG et les vidéos MP4 ou MOV.",
      threadsImageSize: "Les images Threads doivent faire 8 Mo maximum.",
      threadsTooMany: "Threads accepte jusqu'à 20 images ou vidéos par post.",
      threadsLinks: "Un post Threads peut contenir 5 liens maximum.",
    },
    results: {
      videoScheduled: "Vidéo",
      postScheduled: "Post",
      scheduledFor: (when) => `programmé pour ${when}.`,
      viewInCalendar: "Voir dans le calendrier",
      done: "Terminé",
      youtubePrivate: "Vidéo envoyée sur YouTube, mais YouTube l'a forcée en privé (votre projet API n'a pas encore passé l'audit YouTube).",
      youtubeScheduled: "Vidéo envoyée et programmée sur YouTube.",
      youtubeUploaded: "Vidéo envoyée sur YouTube. L'apparition en Short peut prendre quelques minutes.",
      youtubeCalendarFailed: "L'entrée n'a pas pu être enregistrée dans le calendrier.",
      openYouTube: "Ouvrir sur YouTube",
      tiktokDraftSent: "Brouillon envoyé dans votre boîte de réception TikTok. Ouvrez l'app TikTok pour le finaliser et le publier.",
      openTikTok: "Ouvrir TikTok",
    },
    draft: {
      resumeTitle: "Reprendre votre brouillon ?",
      resumeDesc: "Vous avez un post en cours. Reprenez où vous en étiez, ou repartez de zéro.",
      startFresh: "Abandonnez",
      resume: "Reprendre",
    },
    connectPrompt: {
      title: "Connectez d'abord un canal",
      cancel: "Annuler",
      goToSettings: "Aller aux paramètres",
      missingChannels: (names) => `Impossible de retrouver la chaîne connectée pour ${names}. Reconnectez-la dans les paramètres ou sélectionnez un autre canal.`,
      noChannel: "Aucun canal connecté n'est disponible pour ce post. Connectez-en un dans les paramètres.",
      backendNoNetwork: "Aucun canal connecté n'a été reconnu. Reconnectez-le dans les paramètres ou sélectionnez un autre canal.",
    },
    mediaPicker: {
      addFromDropbox: "Ajouter depuis Dropbox",
      addFromDrive: "Ajouter depuis Google Drive",
      addFromPhotos: "Ajouter depuis Google Photos",
      chooseFile: "Choisissez une image ou une vidéo pour ce post.",
      closeAria: (n) => `Fermer le sélecteur ${n}`,
      connectDropbox: "Connectez votre compte Dropbox",
      connectDropboxDesc: "Autorisez Dropbox à parcourir et importer vos médias.",
      connectDropboxBtn: "Connecter Dropbox",
      connectDrive: "Connectez votre compte Google Drive",
      connectDriveDesc: "Autorisez Google Drive à parcourir et importer vos médias.",
      connectDriveBtn: "Connecter Google Drive",
      connectPhotos: "Connectez votre compte Google Photos",
      connectPhotosDesc: "Autorisez Google Photos à sélectionner et importer vos médias.",
      connectPhotosBtn: "Connecter Google Photos",
      openPhotos: "Ouvrir Google Photos",
      chooseFromLibrary: "Sélectionnez un média dans votre bibliothèque",
      photosWindowInfo: "Google Photos s'ouvrira dans une fenêtre séparée. Votre sélection sera ajoutée à ce post.",
      allFiles: "Tous les fichiers",
      sharedMedia: "Médias partagés",
      channelMedia: "Médias du canal",
      back: "Retour",
      retry: "Réessayer",
      loadingDropbox: "Chargement des fichiers Dropbox…",
      loadingDrive: "Chargement des fichiers Google Drive…",
      checkingPhotos: "Vérification de la connexion Google Photos…",
      importingMedia: "Importation des médias sélectionnés…",
      noSupported: "Ce dossier ne contient aucune image ou vidéo prise en charge.",
      add: "Ajouter",
      importing: "Importation",
      loadMore: "Charger plus de fichiers",
      photosUnverified: "La connexion Google Photos n'a pas pu être vérifiée",
    },
    submit: {
      tiktokTooLong: (max) => `Cette vidéo est trop longue pour votre compte TikTok (max ${max}).`,
      tiktokProcessing: "TikTok traite votre contenu…",
      tiktokPreparingCarousel: "Préparation du carrousel…",
      tiktokPreparingPhoto: "Préparation de la photo…",
      tiktokUploadingPhotos: "Envoi des photos à TikTok…",
      tiktokUploadingVideo: "Envoi de la vidéo à TikTok…",
      tiktokFinalizing: "Finalisation…",
      youtubeUploading: "Envoi de la vidéo à YouTube…",
      youtubeScheduling: "Envoi de la vidéo et programmation sur YouTube…",
      errorGeneric: "Une erreur est survenue lors de la publication.",
      errorTikTokLimit: "Ce compte TikTok a atteint sa limite de publications pour le moment. Réessayez plus tard.",
      errorYouTubeNoVideo: "YouTube Shorts nécessite une vidéo.",
      errorYouTubeFormat: "Ce format vidéo n'est pas pris en charge par YouTube Shorts. Utilisez MP4, MOV, MPEG, AVI, WebM ou WMV.",
      errorYouTubeSize: "Impossible de lire la taille de la vidéo. Essayez un autre fichier.",
      errorYouTubeAspect: (w, h) => `Les YouTube Shorts doivent être verticaux (9:16) ou carrés (1:1). Votre vidéo est ${w}×${h}. Recadrez-la en 1080×1920 (9:16) ou 1080×1080 (1:1) et réessayez.`,
      errorYouTubeDuration: (d) => `Cette vidéo est trop longue pour un Short YouTube (${d}). Le maximum est de 3 minutes (180 secondes).`,
    },
    errors: {
      tooManyFiles: (n) => `Vous pouvez ajouter jusqu'à ${n} fichiers par post.`,
      onlyMedia: "Seules les images et les vidéos sont prises en charge.",
      canvaPopupBlocked: "Votre navigateur a bloqué la fenêtre Canva. Autorisez les pop-ups pour ce site, puis réessayez.",
      canvaDidNotConnect: "La connexion Canva n'a pas été finalisée.",
      canvaOpenFailed: "Impossible d'ouvrir Canva. Réessayez.",
      canvaImportFailed: "Impossible d'importer le design depuis Canva.",
      dropboxLoadFailed: "Impossible de charger les fichiers Dropbox.",
      dropboxConnectFailed: "Impossible de se connecter à Dropbox.",
      dropboxStartFailed: "Impossible de démarrer la connexion Dropbox.",
      dropboxImportFailed: "Impossible d'importer ce fichier Dropbox.",
      driveLoadFailed: "Impossible de charger les fichiers Google Drive.",
      driveConnectFailed: "Impossible de se connecter à Google Drive.",
      driveStartFailed: "Impossible de démarrer la connexion Google Drive.",
      driveImportFailed: "Impossible d'importer ce fichier Google Drive.",
      photosCheckFailed: "Impossible de vérifier la connexion Google Photos.",
      photosConnectFailed: "Impossible de démarrer la connexion Google Photos.",
      photosStartFailed: "Impossible de démarrer la connexion Google Photos.",
      photosPopupBlocked: "Le sélecteur Google Photos a été bloqué. Autorisez les pop-ups et réessayez.",
      photosTooMany: (n) => `Seulement ${n} fichier${n === 1 ? "" : "s"} supplémentaire${n === 1 ? "" : "s"} peut${n === 1 ? "" : "vent"} être ajouté${n === 1 ? "" : "s"} à ce post.`,
      photosImportFailed: "Impossible d'importer les médias depuis Google Photos.",
      sourceNotConnected: (s) => `L'import ${s} n'est pas encore connecté.`,
      tiktokLoadFailed: "Impossible de charger les paramètres TikTok.",
      durationFailed: "Impossible de lire la durée de la vidéo.",
    },
    unavailable: {
      saveInFolder: "L'enregistrement des posts dans un dossier n'est pas encore connecté. Ce post n'a pas été enregistré.",
      scheduling: (channels) => `La programmation vers ${channels} n'est pas encore connectée. Ce post n'a pas été programmé.`,
      publishing: (channels) => `La publication vers ${channels} n'est pas encore connectée. Ce post n'a pas été envoyé.`,
      channelsFallback: "les canaux sélectionnés",
    },
  },
};

/* ──────────────────────────────────────────────────────────────
   Helpers
   ────────────────────────────────────────────────────────────── */
function isDropboxMedia(entry: DropboxFileEntry): boolean {
  if (entry[".tag"] === "folder") return true;
  if (entry.mime_type?.startsWith("image/") || entry.mime_type?.startsWith("video/")) {
    return true;
  }
  return /\.(avif|gif|heic|heif|jpe?g|png|webp|m4v|mov|mp4|webm)$/i.test(entry.name);
}

function getDropboxParentPath(path: string): string {
  const segments = path.split("/").filter(Boolean);
  return segments.length > 1 ? `/${segments.slice(0, -1).join("/")}` : "";
}

function isGoogleDriveMedia(entry: GoogleDriveFileEntry): boolean {
  const mimeType = entry.mime_type ?? entry.mimeType ?? "";
  if (mimeType === "application/vnd.google-apps.folder") return true;
  if (mimeType.startsWith("image/") || mimeType.startsWith("video/")) {
    return true;
  }
  return /\.(avif|gif|heic|heif|jpe?g|png|webp|m4v|mov|mp4|webm)$/i.test(entry.name);
}

type CanvaPendingDesign = {
  designId: string;
  target: string;
  label: string;
  editUrl: string;
  importing: boolean;
};

export type ScheduleAction = "save_in_folder" | "now" | "set_date";

export type YouTubeVisibility = "public" | "unlisted" | "private";
export type YouTubeLicense = "youtube" | "creativeCommon";
export type YouTubeOptions = {
  title: string;
  categoryId: string;
  visibility: YouTubeVisibility;
  license: YouTubeLicense;
  notifySubscribers: boolean;
  allowEmbedding: boolean;
  madeForKids: boolean;
};

export type ExistingPostReview = {
  id: string;
  network: SocialNetworkId;
  title?: string;
  videoTitle?: string;
  content: string;
  scheduledAt: string;
  media: Array<{ url: string; kind: "image" | "video" }>;
  tagIds: string[];
};

export type NewPostPayload = {
  title: string;
  content: string;
  contents?: Record<string, string>;
  hashtags: string[];
  networks: SocialNetworkId[];
  scheduleMode: "now" | "save_in_folder" | "later";
  scheduledAt: string | null;
  media: File[];
  mediaByNetwork?: Partial<Record<SocialNetworkId, File[]>>;
  youtube?: YouTubeOptions;
  tagIds?: string[];
  externalNetworks?: SocialNetworkId[];
  channelKeys?: Partial<Record<SocialNetworkId, string>>;
};

export function unavailablePostActionMessage(
  payload: NewPostPayload,
  lang: Lang = "en"
): string {
  const c = COPY[lang];
  if (payload.scheduleMode === "save_in_folder") {
    return c.unavailable.saveInFolder;
  }
  const channelNames: Record<SocialNetworkId, string> = {
    x: "X",
    facebook: "Facebook",
    instagram: "Instagram",
    linkedin: "LinkedIn",
    tiktok: "TikTok",
    youtube: "YouTube Shorts",
    pinterest: "Pinterest",
    threads: "Threads",
    bluesky: "Bluesky",
    mastodon: "Mastodon",
  };
  const externallyHandled = new Set(payload.externalNetworks ?? []);
  const pendingNetworks = payload.networks.filter(
    (network) => !externallyHandled.has(network)
  );
  if (pendingNetworks.length === 0) return "";
  const channels =
    pendingNetworks.map((network) => channelNames[network]).join(", ") ||
    c.unavailable.channelsFallback;
  return payload.scheduleMode === "later"
    ? c.unavailable.scheduling(channels)
    : c.unavailable.publishing(channels);
}

/**
 * Envoie un post depuis la fenêtre de création.
 * - « Programmer » : tout part au backend.
 * - « Publier maintenant » : TikTok et YouTube sont déjà publiés par la fenêtre ;
 *   Threads est publié par le backend, on ne lui envoie donc que Threads. Les
 *   autres réseaux ne savent pas encore publier : on le signale.
 */
export async function submitNewPost(payload: NewPostPayload): Promise<void> {
  if (payload.scheduleMode === "later") {
    await createPosts(payload);
    return;
  }
  const backendProviders: SocialNetworkId[] = [
  ];
  const backendNetworks = (payload.externalNetworks || []).filter((network) =>
    backendProviders.includes(network)
  );
  if (backendNetworks.length) {
    const textOnlyNetworks = backendNetworks.filter((network) => network !== "threads");
    const hasSharedMedia = textOnlyNetworks.length > 0 && payload.media.length > 0;
    const hasChannelMedia = textOnlyNetworks.some((network) => (payload.mediaByNetwork?.[network] || []).length > 0);
    if (hasSharedMedia || hasChannelMedia) {
    }
    const contents = Object.fromEntries(
      backendNetworks.map((network) => [network, payload.contents?.[network] ?? payload.content])
    );
    const mediaByNetwork = Object.fromEntries(
      backendNetworks
        .filter((network) => payload.mediaByNetwork?.[network]?.length)
        .map((network) => [network, payload.mediaByNetwork?.[network] || []])
    ) as Partial<Record<SocialNetworkId, File[]>>;
    const channelKeys = Object.fromEntries(
      backendNetworks
        .filter((network) => payload.channelKeys?.[network])
        .map((network) => [network, payload.channelKeys?.[network]])
    ) as Partial<Record<SocialNetworkId, string>>;
    await createPosts({
      ...payload,
      content: contents[backendNetworks[0]] ?? payload.content,
      contents,
      networks: backendNetworks,
      externalNetworks: backendNetworks,
      media: textOnlyNetworks.length ? [] : payload.media,
      mediaByNetwork,
      channelKeys,
      youtube: undefined,
    });
  }
  const message = unavailablePostActionMessage(payload);
  if (message) throw new Error(message);
}

interface NewPostModalProps {
  isOpen: boolean;
  onClose: () => void;
  isDark: boolean;
  onSubmit: (payload: NewPostPayload) => void | Promise<void>;
  initialScheduledAt?: Date | null;
  onRequestOpen?: () => void;
  onViewInCalendar?: (date: Date) => void;
  reviewPost?: ExistingPostReview | null;
  canSuggestRequest?: boolean;
  onSuggestRequest?: () => Promise<void>;
}

const MAX_MEDIA = 20;

const THREADS_MEDIA_TYPES = new Set(["image/jpeg", "image/png", "video/mp4", "video/quicktime"]);
const THREADS_MAX_IMAGE_BYTES = 8 * 1024 * 1024;

const SOCIAL_NETWORKS: {
  id: SocialNetworkId;
  label: string;
  Icon: NetworkIconComponent;
}[] = [
  { id: "x", label: "X", Icon: XIcon },
  { id: "facebook", label: "Facebook", Icon: FacebookIcon },
  { id: "instagram", label: "Instagram", Icon: InstagramIcon },
  { id: "linkedin", label: "LinkedIn", Icon: LinkedInIcon },
  { id: "tiktok", label: "TikTok", Icon: TikTokIcon },
  { id: "youtube", label: "YouTube Shorts", Icon: YouTubeIcon },
  { id: "pinterest", label: "Pinterest", Icon: PinterestIcon },
  {
    id: "threads",
    label: "Threads",
    Icon: ThreadsIcon as unknown as NetworkIconComponent,
  },
  { id: "bluesky", label: "Bluesky", Icon: BlueskyIcon },
  { id: "mastodon", label: "Mastodon", Icon: MastodonIcon },
];

const CHAR_LIMITS: Record<SocialNetworkId, number> = {
  x: 280,
  facebook: 63206,
  instagram: 2200,
  linkedin: 3000,
  tiktok: 2200,
  youtube: 5000,
  pinterest: 500,
  threads: 500,
  bluesky: 300,
  mastodon: 500,
};

const SCHEDULE_ACTION_IDS: ScheduleAction[] = ["save_in_folder", "now", "set_date"];

const POSTING_SLOTS: { hour: number; minute: number }[] = [
  { hour: 9, minute: 0 },
  { hour: 12, minute: 0 },
  { hour: 18, minute: 0 },
];

const TIKTOK_FALLBACK_PRIVACY: string[] = ["SELF_ONLY"];
const TIKTOK_MUSIC_URL =
  "https://www.tiktok.com/legal/page/global/music-usage-confirmation/en";
const TIKTOK_BRANDED_URL =
  "https://www.tiktok.com/legal/page/global/bc-policy/en";
const TIKTOK_DEFAULT_OPTIONS: TikTokPostOptions = {
  privacy_level: "",
  disable_comment: false,
  disable_duet: false,
  disable_stitch: false,
};

type TikTokAllow = { comment: boolean; duet: boolean; stitch: boolean };
const TIKTOK_DEFAULT_ALLOW: TikTokAllow = {
  comment: false,
  duet: false,
  stitch: false,
};

type TikTokCommercial = { on: boolean; yourBrand: boolean; branded: boolean };
const TIKTOK_DEFAULT_COMMERCIAL: TikTokCommercial = {
  on: false,
  yourBrand: false,
  branded: false,
};

const YOUTUBE_TITLE_MAX = 100;
const YOUTUBE_CATEGORIES: { id: string; label: string }[] = [
  { id: "2", label: "Autos & Vehicles" },
  { id: "1", label: "Film & Animation" },
  { id: "10", label: "Music" },
  { id: "15", label: "Pets & Animals" },
  { id: "17", label: "Sports" },
  { id: "19", label: "Travel & Events" },
  { id: "20", label: "Gaming" },
  { id: "22", label: "People & Blogs" },
  { id: "23", label: "Comedy" },
  { id: "24", label: "Entertainment" },
  { id: "25", label: "News & Politics" },
  { id: "26", label: "Howto & Style" },
  { id: "27", label: "Education" },
  { id: "28", label: "Science & Technology" },
  { id: "29", label: "Nonprofits & Activism" },
];

const YOUTUBE_VISIBILITY_IDS: YouTubeVisibility[] = ["public", "unlisted", "private"];
const YOUTUBE_LICENSE_IDS: YouTubeLicense[] = ["youtube", "creativeCommon"];

const YOUTUBE_DEFAULT_OPTIONS: YouTubeOptions = {
  title: "",
  categoryId: YOUTUBE_CATEGORIES[0].id,
  visibility: "public",
  license: "youtube",
  notifySubscribers: true,
  allowEmbedding: true,
  madeForKids: false,
};

const YOUTUBE_VIDEO_EXTENSIONS = ["mp4", "mov", "mpeg", "avi", "webm", "wmv"];
const YOUTUBE_SHORT_ASPECT_TOLERANCE = 0.05;
const YOUTUBE_SHORT_MAX_DURATION_SEC = 180;

type DraftData = {
  title: string;
  masterContent: string;
  contents: Record<string, string>;
  networks: SocialNetworkId[];
  scheduleAction: ScheduleAction;
  scheduledAt: number;
  files: File[];
  channelFiles?: Record<string, File[]>;
  youtubeOptions?: YouTubeOptions;
  tagIds: string[];
};

const savedDrafts = new Map<string, DraftData>();

const DRAFT_META_KEY = "newpost:draft:v1";
const DRAFT_DB_NAME = "newpost-drafts";
const DRAFT_DB_STORE = "files";
const draftMetaKey = (userId: string) => `${DRAFT_META_KEY}:${encodeURIComponent(userId)}`;
const draftFileKey = (userId: string, id: string) => `${userId}:${id}`;

type SerializedDraft = {
  title: string;
  masterContent: string;
  contents: Record<string, string>;
  networks: SocialNetworkId[];
  scheduleAction: ScheduleAction;
  scheduledAt: number;
  youtubeOptions?: YouTubeOptions;
  tagIds?: string[];
  fileIds: string[];
  channelFileIds?: Record<string, string[]>;
};

function openDraftDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === "undefined") {
      reject(new Error("IndexedDB unavailable"));
      return;
    }
    const req = indexedDB.open(DRAFT_DB_NAME, 1);
    req.onupgradeneeded = () => {
      if (!req.result.objectStoreNames.contains(DRAFT_DB_STORE)) {
        req.result.createObjectStore(DRAFT_DB_STORE);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function putDraftFiles(
  userId: string,
  files: Record<string, File>
): Promise<void> {
  const db = await openDraftDB();
  try {
    const tx = db.transaction(DRAFT_DB_STORE, "readwrite");
    const store = tx.objectStore(DRAFT_DB_STORE);
    for (const [id, file] of Object.entries(files)) {
      store.put(file, draftFileKey(userId, id));
    }
    await new Promise<void>((resolve, reject) => {
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
      tx.onabort = () => reject(tx.error);
    });
  } finally {
    db.close();
  }
}

async function readDraftFiles(
  userId: string,
  ids: string[]
): Promise<Record<string, File>> {
  if (ids.length === 0) return {};
  const db = await openDraftDB();
  try {
    const tx = db.transaction(DRAFT_DB_STORE, "readonly");
    const store = tx.objectStore(DRAFT_DB_STORE);
    const result: Record<string, File> = {};
    await Promise.all(
      ids.map(
        (id) =>
          new Promise<void>((resolve) => {
            const req = store.get(draftFileKey(userId, id));
            req.onsuccess = () => {
              if (req.result instanceof File) result[id] = req.result;
              resolve();
            };
            req.onerror = () => resolve();
          })
      )
    );
    return result;
  } finally {
    db.close();
  }
}

async function clearDraftFiles(userId: string): Promise<void> {
  try {
    const db = await openDraftDB();
    try {
      const tx = db.transaction(DRAFT_DB_STORE, "readwrite");
      const store = tx.objectStore(DRAFT_DB_STORE);
      const prefix = `${userId}:`;
      const request = store.openKeyCursor();
      request.onsuccess = () => {
        const cursor = request.result;
        if (!cursor) return;
        if (typeof cursor.key === "string" && cursor.key.startsWith(prefix)) {
          cursor.delete();
        }
        cursor.continue();
      };
      await new Promise<void>((resolve, reject) => {
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
        tx.onabort = () => reject(tx.error);
      });
    } finally {
      db.close();
    }
  } catch {
    /* IndexedDB indisponible */
  }
}

async function persistDraftToStorage(
  userId: string,
  draft: DraftData
): Promise<void> {
  try {
    const filesById: Record<string, File> = {};
    const fileIds: string[] = [];
    for (const file of draft.files) {
      const id = makeId();
      fileIds.push(id);
      filesById[id] = file;
    }
    const channelFileIds: Record<string, string[]> = {};
    for (const [key, files] of Object.entries(draft.channelFiles ?? {})) {
      channelFileIds[key] = [];
      for (const file of files) {
        const id = makeId();
        channelFileIds[key].push(id);
        filesById[id] = file;
      }
    }
    await putDraftFiles(userId, filesById);
    const serialized: SerializedDraft = {
      title: draft.title,
      masterContent: draft.masterContent,
      contents: draft.contents,
      networks: draft.networks,
      scheduleAction: draft.scheduleAction,
      scheduledAt: draft.scheduledAt,
      youtubeOptions: draft.youtubeOptions,
      tagIds: draft.tagIds,
      fileIds,
      channelFileIds:
        Object.keys(channelFileIds).length > 0 ? channelFileIds : undefined,
    };
    localStorage.setItem(draftMetaKey(userId), JSON.stringify(serialized));
  } catch {
    /* Échec de persistance */
  }
}

async function loadDraftFromStorage(userId: string): Promise<DraftData | null> {
  let serialized: SerializedDraft | null = null;
  try {
    const raw = localStorage.getItem(draftMetaKey(userId));
    if (!raw) return null;
    serialized = JSON.parse(raw) as SerializedDraft;
  } catch {
    return null;
  }
  try {
    const allIds = [
      ...(serialized.fileIds ?? []),
      ...Object.values(serialized.channelFileIds ?? {}).flat(),
    ];
    const filesById = await readDraftFiles(userId, allIds);
    const files = (serialized.fileIds ?? [])
      .map((id) => filesById[id])
      .filter(Boolean) as File[];
    const channelFiles = serialized.channelFileIds
      ? Object.fromEntries(
          Object.entries(serialized.channelFileIds)
            .map(([key, ids]) => [
              key,
              ids.map((id) => filesById[id]).filter(Boolean) as File[],
            ])
            .filter(([, list]) => list.length > 0)
        )
      : undefined;
    return {
      title: serialized.title,
      masterContent: serialized.masterContent,
      contents: serialized.contents,
      networks: serialized.networks,
      scheduleAction: serialized.scheduleAction,
      scheduledAt: serialized.scheduledAt,
      files,
      channelFiles,
      youtubeOptions: serialized.youtubeOptions,
      tagIds: serialized.tagIds ?? [],
    };
  } catch {
    return null;
  }
}

async function clearDraftFromStorage(userId: string): Promise<void> {
  try {
    localStorage.removeItem(draftMetaKey(userId));
  } catch {
    /* ignore */
  }
  await clearDraftFiles(userId);
}

function draftHasContent(draft: DraftData): boolean {
  return (
    draft.masterContent.trim().length > 0 ||
    Object.values(draft.contents).some((c) => c.trim().length > 0) ||
    draft.title.trim().length > 0 ||
    draft.files.length > 0 ||
    Object.keys(draft.channelFiles ?? {}).length > 0
  );
}

function makeId(): string {
  return typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function mergeDateTime(datePart: Date, timePart: Date): Date {
  const merged = new Date(datePart);
  merged.setHours(timePart.getHours(), timePart.getMinutes(), 0, 0);
  return merged;
}

function isSameCalendarDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

function defaultScheduledDate(): Date {
  const d = new Date(Date.now() + 60 * 60 * 1000);
  d.setMinutes(Math.ceil(d.getMinutes() / 5) * 5, 0, 0);
  return d;
}

function formatShortDateTime(date: Date, lang: Lang): string {
  return date.toLocaleString(intlLocale(lang), {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: lang === "en",
  });
}

function formatLongDateTime(date: Date, lang: Lang): string {
  return date.toLocaleString(intlLocale(lang), {
    weekday: "long",
    month: "long",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: lang === "en",
  });
}

function formatSlotLabel(hour: number, minute: number, lang: Lang): string {
  const d = new Date();
  d.setHours(hour, minute, 0, 0);
  return d.toLocaleTimeString(intlLocale(lang), {
    hour: "numeric",
    minute: "2-digit",
    hour12: lang === "en",
  });
}

function formatDuration(totalSeconds: number, lang: Lang): string {
  const m = Math.floor(totalSeconds / 60);
  const s = Math.round(totalSeconds % 60);
  if (lang === "fr") return s ? `${m} min ${s} s` : `${m} min`;
  return s ? `${m} min ${s} s` : `${m} min`;
}

function getLocalTimezone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone;
  } catch {
    return "Local";
  }
}

function getVideoDuration(file: File): Promise<number> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const video = document.createElement("video");
    video.preload = "metadata";
    video.onloadedmetadata = () => {
      URL.revokeObjectURL(url);
      resolve(video.duration);
    };
    video.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Could not read the video duration."));
    };
    video.src = url;
  });
}

function getVideoInfo(
  file: File
): Promise<{ duration: number; width: number; height: number }> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const video = document.createElement("video");
    video.preload = "metadata";
    video.onloadedmetadata = () => {
      const info = {
        duration: video.duration,
        width: video.videoWidth,
        height: video.videoHeight,
      };
      URL.revokeObjectURL(url);
      resolve(info);
    };
    video.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Could not read the video."));
    };
    video.src = url;
  });
}

function isYouTubeVideoFormat(file: File): boolean {
  const ext = file.name.toLowerCase().split(".").pop() ?? "";
  return YOUTUBE_VIDEO_EXTENSIONS.includes(ext);
}

function isYouTubeShortAspectRatio(width: number, height: number): boolean {
  if (width <= 0 || height <= 0) return false;
  const ratio = width / height;
  const nineSixteen = 9 / 16;
  const tol = YOUTUBE_SHORT_ASPECT_TOLERANCE;
  const isSquare = Math.abs(ratio - 1) <= tol;
  const isVertical = Math.abs(ratio - nineSixteen) / nineSixteen <= tol;
  return isSquare || isVertical;
}

async function toTikTokImage(file: File): Promise<File> {
  if (file.type === "image/jpeg" || file.type === "image/webp") return file;
  const bitmap = await createImageBitmap(file);
  const canvas = document.createElement("canvas");
  canvas.width = bitmap.width;
  canvas.height = bitmap.height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Could not convert an image for TikTok.");
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(bitmap, 0, 0);
  bitmap.close?.();
  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, "image/jpeg", 0.92)
  );
  if (!blob) throw new Error("Could not convert an image for TikTok.");
  return new File([blob], file.name.replace(/\.[^.]+$/, "") + ".jpg", {
    type: "image/jpeg",
  });
}

function getNetworkId(channel: ConnectedChannel): SocialNetworkId | null {
  const c = channel as unknown as Record<string, unknown>;
  const raw = String(c.platform ?? c.network ?? c.provider ?? channel.key)
    .toLowerCase()
    .trim();
  if (raw.includes("tiktok")) return "tiktok";
  if (raw.includes("insta")) return "instagram";
  if (raw.includes("youtube") || raw === "yt") return "youtube";
  if (raw.includes("facebook") || raw === "fb") return "facebook";
  if (raw.includes("linkedin")) return "linkedin";
  if (raw.includes("pinterest")) return "pinterest";
  if (raw.includes("threads")) return "threads";
  if (raw.includes("bluesky")) return "bluesky";
  if (raw.includes("mastodon")) return "mastodon";
  if (raw === "x" || raw.includes("twitter")) return "x";
  return null;
}

function channelLabel(channel: ConnectedChannel | undefined, fallback: string) {
  return channel?.handle || channel?.name || fallback;
}

type ChannelTileData = {
  channel: ConnectedChannel;
  network: (typeof SOCIAL_NETWORKS)[number];
  order: number;
};

/* ──────────────────────────────────────────────────────────────
   Sous-composants
   ────────────────────────────────────────────────────────────── */
type AvatarSize = "sm" | "md" | "lg";
const AVATAR_SIZES: Record<
  AvatarSize,
  { box: string; badge: string; icon: string; text: string }
> = {
  sm: {
    box: "h-8 w-8 rounded-full",
    badge: "h-4 w-4 -bottom-1 -right-1 ring-2",
    icon: "h-2.5 w-2.5",
    text: "text-[11px]",
  },
  md: {
    box: "h-10 w-10 rounded-xl",
    badge: "h-5 w-5 -bottom-1.5 -right-1.5 ring-2",
    icon: "h-3 w-3",
    text: "text-[14px]",
  },
  lg: {
    box: "h-14 w-14 rounded-2xl",
    badge: "h-6 w-6 -bottom-1.5 -right-1.5 ring-[3px]",
    icon: "h-3 w-3",
    text: "text-[18px]",
  },
};

function Avatar({
  channel,
  label,
  Icon,
  size,
  isDark,
  ringClass,
}: {
  channel?: ConnectedChannel;
  label: string;
  Icon: NetworkIconComponent;
  size: AvatarSize;
  isDark: boolean;
  ringClass: string;
}) {
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [channel?.avatarUrl]);
  const s = AVATAR_SIZES[size];
  const initial = label.replace(/^@/, "").charAt(0).toUpperCase() || "?";
  const showImage = Boolean(channel?.avatarUrl) && !failed;
  return (
    <span className={["relative inline-block shrink-0", s.box].join(" ")}>
      {showImage ? (
        <img
          src={channel!.avatarUrl}
          alt=""
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className={["h-full w-full object-cover", s.box].join(" ")}
        />
      ) : (
        <span
          className={[
            "flex h-full w-full items-center justify-center font-semibold text-white",
            s.box,
            s.text,
            isDark ? "bg-[#2a2a2d]" : "bg-neutral-900",
          ].join(" ")}
        >
          {initial}
        </span>
      )}
      {isFullBleedIcon(Icon) ? (
        // Logo avec son propre fond : il remplit la pastille, sans anneau.
        <span
          className={[
            "absolute flex items-center justify-center",
            s.badge.replace(/\bring-\S+/g, "").trim(),
          ].join(" ")}
        >
          <Icon className="h-full w-full" />
        </span>
      ) : (
        <span
          className={[
            "absolute flex items-center justify-center rounded-full bg-white text-black",
            s.badge,
            ringClass,
          ].join(" ")}
        >
          <Icon className={s.icon} />
        </span>
      )}
    </span>
  );
}

function ChannelTile({
  channel,
  network,
  isDark,
  isSelected,
  onToggle,
}: {
  channel: ConnectedChannel;
  network: (typeof SOCIAL_NETWORKS)[number];
  isDark: boolean;
  isSelected: boolean;
  onToggle: () => void;
}) {
  const label = channelLabel(channel, network.label);
  return (
    <button
      type="button"
      onClick={onToggle}
      title={`${label} · ${network.label}`}
      aria-label={`${network.label}: ${label}`}
      aria-pressed={isSelected}
      className={[
        "relative h-14 w-14 shrink-0 rounded-2xl outline-none transition duration-200",
        "focus-visible:ring-2 focus-visible:ring-offset-[3px]",
        isDark
          ? "focus-visible:ring-white/60 focus-visible:ring-offset-[#141416]"
          : "focus-visible:ring-neutral-900/60 focus-visible:ring-offset-white",
        isSelected
          ? isDark
            ? "opacity-100 ring-2 ring-white ring-offset-[3px] ring-offset-[#141416]"
            : "opacity-100 ring-2 ring-neutral-900 ring-offset-[3px] ring-offset-white"
          : "opacity-45 grayscale hover:opacity-80 hover:grayscale-0",
      ].join(" ")}
    >
      <Avatar
        channel={channel}
        label={label}
        Icon={network.Icon}
        size="lg"
        isDark={isDark}
        ringClass={isDark ? "ring-[#141416]" : "ring-white"}
      />
    </button>
  );
}

function Select<T extends string>({
  value,
  options,
  onChange,
  isDark,
  ariaLabel,
  placeholder,
  className = "",
}: {
  value: T;
  options: { id: T; label: string; disabled?: boolean }[];
  onChange: (value: T) => void;
  isDark: boolean;
  ariaLabel: string;
  placeholder?: string;
  className?: string;
}) {
  return (
    <div className={["relative", className].join(" ")}>
      <select
        aria-label={ariaLabel}
        value={value}
        onChange={(e) => onChange(e.target.value as T)}
        className={[
          "w-full cursor-pointer appearance-none rounded-xl border py-2.5 pl-4 pr-10 text-[14px] font-medium outline-none transition",
          isDark
            ? "border-white/10 bg-[#242427] text-white hover:bg-[#2b2b2e] focus:border-white/30"
            : "border-black/10 bg-white text-neutral-900 hover:bg-neutral-50 focus:border-black/30",
        ].join(" ")}
      >
        {placeholder && (
          <option value="" disabled>
            {placeholder}
          </option>
        )}
        {options.map((o) => (
          <option key={o.id} value={o.id} disabled={o.disabled}>
            {o.label}
          </option>
        ))}
      </select>
      <ChevronDown
        className={[
          "pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2",
          isDark ? "text-neutral-300" : "text-neutral-500",
        ].join(" ")}
      />
    </div>
  );
}

function Checkbox({
  checked,
  onChange,
  label,
  description,
  disabled = false,
  title,
  isDark,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
  description?: string;
  disabled?: boolean;
  title?: string;
  isDark: boolean;
}) {
  return (
    <label
      title={title}
      className={[
        "flex select-none items-start gap-2.5 text-[14px] font-medium",
        disabled ? "cursor-not-allowed opacity-50" : "cursor-pointer",
        isDark ? "text-white" : "text-neutral-900",
      ].join(" ")}
    >
      <input
        type="checkbox"
        checked={checked}
        disabled={disabled}
        onChange={(e) => onChange(e.target.checked)}
        className="peer sr-only"
      />
      <span
        aria-hidden="true"
        className={[
          "mt-px flex h-[20px] w-[20px] shrink-0 items-center justify-center rounded-md border transition",
          isDark
            ? "peer-focus-visible:ring-2 peer-focus-visible:ring-white/50"
            : "peer-focus-visible:ring-2 peer-focus-visible:ring-black/40",
          checked
            ? isDark
              ? "border-white bg-white text-[#141416]"
              : "border-neutral-900 bg-neutral-900 text-white"
            : isDark
            ? "border-white/30 bg-transparent hover:border-white/60"
            : "border-black/30 bg-transparent hover:border-black/60",
        ].join(" ")}
      >
        {checked && <Check className="h-3.5 w-3.5" strokeWidth={3.5} />}
      </span>
      <span className="min-w-0">
        <span className="block">{label}</span>
        {description && (
          <span
            className={[
              "mt-0.5 block text-[12px] font-normal leading-snug",
              isDark ? "text-neutral-400" : "text-neutral-500",
            ].join(" ")}
          >
            {description}
          </span>
        )}
      </span>
    </label>
  );
}

function SettingsBlock({
  title,
  subtitle,
  isDark,
  children,
}: {
  title: string;
  subtitle?: string;
  isDark: boolean;
  children: React.ReactNode;
}) {
  return (
    <div
      className={[
        "mt-4 rounded-xl border p-4",
        isDark ? "border-white/10 bg-black/20" : "border-black/[0.06] bg-white",
      ].join(" ")}
    >
      <p className={["text-[13.5px] font-semibold", isDark ? "text-white" : "text-neutral-900"].join(" ")}>
        {title}
      </p>
      {subtitle && (
        <p className={["mt-0.5 text-[12px]", isDark ? "text-neutral-400" : "text-neutral-500"].join(" ")}>
          {subtitle}
        </p>
      )}
      <div className="mt-3.5 flex flex-col gap-3.5">{children}</div>
    </div>
  );
}

function FieldRow({
  label,
  htmlFor,
  isDark,
  children,
}: {
  label: string;
  htmlFor?: string;
  isDark: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className="grid grid-cols-1 items-center gap-1.5 sm:grid-cols-[110px_1fr] sm:gap-3">
      <label
        htmlFor={htmlFor}
        className={["text-[13.5px] font-semibold", isDark ? "text-white" : "text-neutral-900"].join(" ")}
      >
        {label}
      </label>
      <div className="min-w-0">{children}</div>
    </div>
  );
}

type SourceIconProps = { className?: string };
function GooglePhotosIcon({ className }: SourceIconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path fill="#EA4335" d="M12 2a5 5 0 0 1 5 5v5h-5V2Z" />
      <path fill="#4285F4" d="M22 12a5 5 0 0 1-5 5h-5v-5h10Z" />
      <path fill="#34A853" d="M12 22a5 5 0 0 1-5-5v-5h5v10Z" />
      <path fill="#FBBC04" d="M2 12a5 5 0 0 1 5-5h5v5H2Z" />
    </svg>
  );
}

type MediaSourceId = "canva" | "dropbox" | "google_drive" | "google_photos";

const MEDIA_SOURCES: {
  id: MediaSourceId;
  label: string;
  Icon: React.ComponentType<SourceIconProps>;
  submenu?: boolean;
}[] = [
  { id: "canva", label: "Canva", Icon: IntegrationCanvaIcon, submenu: true },
  { id: "dropbox", label: "Dropbox", Icon: IntegrationDropboxIcon },
  { id: "google_drive", label: "Google Drive", Icon: IntegrationGoogleDriveIcon },
  { id: "google_photos", label: "Google Photos", Icon: GooglePhotosIcon },
];

function MediaSourceMenu({
  isDark,
  onPick,
  onPickCanva,
}: {
  isDark: boolean;
  onPick: (id: MediaSourceId) => void;
  onPickCanva: (size: CanvaSize) => void;
}) {
  const [canvaOpen, setCanvaOpen] = useState(false);
  const panel = isDark ? "border-white/10 bg-[#1c1c1e]" : "border-black/10 bg-white";
  const muted = isDark ? "text-neutral-400" : "text-neutral-500";
  const hover = isDark ? "hover:bg-white/5" : "hover:bg-black/[0.04]";
  const active = isDark ? "bg-white/10" : "bg-black/[0.06]";
  return (
    <div className="absolute bottom-full left-0 z-50 mb-2">
      <div
        role="menu"
        aria-label="Add media from"
        className={[
          "w-[180px] overflow-hidden rounded-xl border p-1.5 shadow-2xl",
          panel,
        ].join(" ")}
      >
        {MEDIA_SOURCES.map(({ id, label, Icon, submenu }) => {
          const isCanvaRow = id === "canva";
          return (
            <button
              key={id}
              type="button"
              role="menuitem"
              aria-haspopup={submenu ? "menu" : undefined}
              aria-expanded={submenu ? canvaOpen : undefined}
              onMouseEnter={() => setCanvaOpen(isCanvaRow)}
              onClick={() => {
                if (isCanvaRow) setCanvaOpen((v) => !v);
                else onPick(id);
              }}
              className={[
                "flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-[13px] font-semibold transition",
                isDark ? "text-neutral-100" : "text-neutral-800",
                isCanvaRow && canvaOpen ? active : hover,
              ].join(" ")}
            >
              <span className="flex h-5 w-8 shrink-0 items-center justify-center">
                <Icon
                  className={
                    isCanvaRow
                      ? "h-auto w-[28px] shrink-0"
                      : "h-4 w-4 shrink-0"
                  }
                />
              </span>
              <span className="flex-1">{label}</span>
              {submenu && <ChevronRight className={["h-3.5 w-3.5", muted].join(" ")} />}
            </button>
          );
        })}
      </div>
      {canvaOpen && (
        <div
          role="menu"
          aria-label="Canva design size"
          className={[
            "absolute bottom-0 left-full ml-1.5 w-[230px] max-w-[calc(100vw-2rem)] rounded-xl border p-1.5 shadow-2xl",
            panel,
          ].join(" ")}
        >
          {CANVA_SIZES.map((size) => (
            <button
              key={size.id}
              type="button"
              role="menuitem"
              onClick={() => onPickCanva(size)}
              className={[
                "flex w-full flex-col items-start gap-0.5 rounded-lg px-3 py-2 text-left transition",
                isDark ? "text-neutral-100" : "text-neutral-800",
                hover,
              ].join(" ")}
            >
              <span className="text-[13px] font-semibold">
                {size.label} {size.ratio}
              </span>
              <span className={["text-[11.5px] font-normal", muted].join(" ")}>
                {size.width}×{size.height}
                {size.isDefault ? " · Default" : ""}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

const EMOJI_FONT =
  '"Noto Emoji", "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif';

function EmojiPickerPanel({
  isDark,
  onPick,
  lang,
}: {
  isDark: boolean;
  onPick: (emoji: string) => void;
  lang: Lang;
}) {
  const c = COPY[lang];
  const components = useMemo(
    () => ({
      CategoryHeader: ({
        category,
        ...props
      }: {
        category: { label: string };
      } & React.HTMLAttributes<HTMLDivElement>) => (
        <div
          className={[
            "px-3 pb-1.5 pt-3 text-[11.5px] font-semibold",
            isDark ? "bg-[#1c1c1e] text-neutral-400" : "bg-white text-neutral-500",
          ].join(" ")}
          {...props}
        >
          {category.label}
        </div>
      ),
      Row: ({ children, ...props }: React.HTMLAttributes<HTMLDivElement>) => (
        <div className="scroll-my-1.5 px-1.5" {...props}>
          {children}
        </div>
      ),
      Emoji: ({
        emoji,
        ...props
      }: {
        emoji: { emoji: string };
      } & React.ButtonHTMLAttributes<HTMLButtonElement>) => (
        <button
          {...props}
          style={{ ...props.style, fontFamily: EMOJI_FONT }}
          className={[
            "flex size-9 items-center justify-center rounded-lg text-[22px] grayscale",
            isDark
              ? "text-white data-[active]:bg-white/15"
              : "text-neutral-900 data-[active]:bg-black/[0.07]",
          ].join(" ")}
        >
          {emoji.emoji}
        </button>
      ),
    }),
    [isDark]
  );
  return (
    <div
      role="dialog"
      aria-label={c.toolbar.insertEmoji}
      className={[
        "absolute bottom-full left-0 z-50 mb-2 overflow-hidden rounded-xl border shadow-2xl",
        isDark ? "border-white/10 bg-[#1c1c1e]" : "border-black/10 bg-white",
      ].join(" ")}
    >
      <FrimousseEmojiPicker.Root
        locale={lang === "fr" ? "fr" : "en"}
        columns={8}
        onEmojiSelect={({ emoji }) => onPick(emoji)}
        className="isolate flex h-[340px] w-[300px] flex-col"
      >
        <FrimousseEmojiPicker.Search
          autoFocus
          placeholder={c.toolbar.searchEmoji}
          className={[
            "z-10 mx-2 mt-2 appearance-none rounded-lg px-3 py-2 text-[13px] outline-none",
            isDark
              ? "bg-white/10 text-white placeholder:text-neutral-500"
              : "bg-neutral-100 text-neutral-900 placeholder:text-neutral-500",
          ].join(" ")}
        />
        <FrimousseEmojiPicker.Viewport className="relative flex-1 outline-none">
          <FrimousseEmojiPicker.Loading
            className={[
              "absolute inset-0 flex items-center justify-center text-[13px]",
              isDark ? "text-neutral-500" : "text-neutral-500",
            ].join(" ")}
          >
            {c.toolbar.loading}
          </FrimousseEmojiPicker.Loading>
          <FrimousseEmojiPicker.Empty
            className={[
              "absolute inset-0 flex items-center justify-center text-[13px]",
              isDark ? "text-neutral-500" : "text-neutral-500",
            ].join(" ")}
          >
            {c.toolbar.noEmoji}
          </FrimousseEmojiPicker.Empty>
          <FrimousseEmojiPicker.List
            className="select-none pb-1.5"
            components={components}
          />
        </FrimousseEmojiPicker.Viewport>
      </FrimousseEmojiPicker.Root>
    </div>
  );
}

function AutoTextarea({
  value,
  onChange,
  onCaret,
  textareaRef,
  className,
  placeholder,
  ariaLabel,
}: {
  value: string;
  onChange: (value: string) => void;
  onCaret: (el: HTMLTextAreaElement) => void;
  textareaRef?: (el: HTMLTextAreaElement | null) => void;
  className: string;
  placeholder: string;
  ariaLabel: string;
}) {
  const innerRef = useRef<HTMLTextAreaElement | null>(null);
  useEffect(() => {
    const el = innerRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 420)}px`;
  }, [value]);
  return (
    <textarea
      ref={(el) => {
        innerRef.current = el;
        textareaRef?.(el);
      }}
      value={value}
      aria-label={ariaLabel}
      placeholder={placeholder}
      onChange={(e) => {
        onChange(e.target.value);
        onCaret(e.target);
      }}
      onSelect={(e) => onCaret(e.currentTarget)}
      onKeyUp={(e) => onCaret(e.currentTarget)}
      onClick={(e) => onCaret(e.currentTarget)}
      className={className}
    />
  );
}

function ComposerToolbar({
  isDark,
  emojiOpen,
  onToggleEmoji,
  onPickEmoji,
  onHash,
  length,
  limit,
  extra,
  leading,
  lang,
}: {
  isDark: boolean;
  emojiOpen: boolean;
  onToggleEmoji: () => void;
  onPickEmoji: (emoji: string) => void;
  onHash: () => void;
  length: number;
  limit?: number;
  extra?: React.ReactNode;
  leading?: React.ReactNode;
  lang: Lang;
}) {
  const c = COPY[lang];
  const over = limit !== undefined && length > limit;
  const near = limit !== undefined && !over && length > limit * 0.9;
  const textSecondary = isDark ? "text-neutral-400" : "text-neutral-500";
  const hover = isDark ? "hover:bg-white/10 hover:text-white" : "hover:bg-black/5 hover:text-neutral-900";
  const active = isDark ? "bg-white/10 text-white" : "bg-black/5 text-neutral-900";
  return (
    <div
      className={[
        "mt-3 flex items-center justify-between border-t pt-3",
        isDark ? "border-white/5" : "border-black/[0.04]",
      ].join(" ")}
    >
      <div className="flex items-center gap-1">
        {leading}
        <div className="emoji-wrapper relative">
          <button
            type="button"
            aria-label={c.toolbar.insertEmoji}
            aria-expanded={emojiOpen}
            onClick={onToggleEmoji}
            className={["flex h-8 w-8 items-center justify-center rounded-lg transition", emojiOpen ? active : `${textSecondary} ${hover}`].join(" ")}
          >
            <Smile className="h-4 w-4" />
          </button>
          {emojiOpen && <EmojiPickerPanel isDark={isDark} onPick={onPickEmoji} lang={lang} />}
        </div>
        <button
          type="button"
          aria-label={c.toolbar.insertHashtag}
          onClick={onHash}
          className={["flex h-8 w-8 items-center justify-center rounded-lg transition", textSecondary, hover].join(" ")}
        >
          <Hash className="h-4 w-4" />
        </button>
      </div>
      <div className="flex items-center gap-3">
        {extra}
        <span
          aria-live="polite"
          className={[
            "text-[12px] tabular-nums",
            over ? "font-semibold text-red-500" : near ? "font-semibold text-amber-500" : textSecondary,
          ].join(" ")}
        >
          {length.toLocaleString(intlLocale(lang))}
          {limit !== undefined && limit <= 5000 ? ` / ${limit.toLocaleString(intlLocale(lang))}` : ""}
        </span>
      </div>
    </div>
  );
}

function PostPreview({
  isDark,
  network,
  channel,
  text,
  limit,
  media,
  lang,
}: {
  isDark: boolean;
  network: (typeof SOCIAL_NETWORKS)[number] | null;
  channel?: ConnectedChannel;
  text: string;
  limit?: number;
  media: MediaItem[];
  lang: Lang;
}) {
  const c = COPY[lang];
  const textPrimary = isDark ? "text-white" : "text-neutral-900";
  const textSecondary = isDark ? "text-neutral-400" : "text-neutral-500";
  const label = channelLabel(channel, network?.label ?? "Your account");
  const within = limit !== undefined ? text.slice(0, limit) : text;
  const overflow = limit !== undefined ? text.slice(limit) : "";
  const cover = media[0];
  return (
    <div
      className={[
        "w-full max-w-[320px] rounded-2xl border p-4 shadow-sm",
        isDark ? "border-white/10 bg-[#242427]" : "border-black/[0.06] bg-white",
      ].join(" ")}
    >
      <div className="mb-3 flex items-center gap-2.5">
        {network ? (
          <Avatar
            channel={channel}
            label={label}
            Icon={network.Icon}
            size="sm"
            isDark={isDark}
            ringClass={isDark ? "ring-[#242427]" : "ring-white"}
          />
        ) : (
          <div className={["h-8 w-8 rounded-full", isDark ? "bg-white/10" : "bg-neutral-200"].join(" ")} />
        )}
        <div className="min-w-0">
          <p className={["truncate text-[13px] font-semibold", textPrimary].join(" ")}>{label}</p>
          <p className={["text-[11.5px]", textSecondary].join(" ")}>{c.preview.justNow}</p>
        </div>
      </div>
      {text.trim() ? (
        <p className={["whitespace-pre-wrap break-words text-[13.5px] leading-relaxed", textPrimary].join(" ")}>
          {within}
          {overflow && (
            <mark className="rounded bg-red-500/25 px-0.5 text-inherit">
              {overflow}
            </mark>
          )}
        </p>
      ) : (
        <p className={["text-[13px] italic", textSecondary].join(" ")}>{c.preview.yourText}</p>
      )}
      {cover && (
        <div className="relative mt-3 overflow-hidden rounded-xl">
          {cover.kind === "image" ? (
            <img src={cover.url} alt="" className="max-h-[280px] w-full object-cover" />
          ) : (
            <video src={cover.url} className="max-h-[280px] w-full object-cover" muted playsInline />
          )}
          {media.length > 1 && (
            <span className="absolute right-2 top-2 rounded-full bg-black/70 px-2 py-0.5 text-[11px] font-semibold text-white">
              1/{media.length}
            </span>
          )}
        </div>
      )}
    </div>
  );
}

const FOCUS_DATE_KEY = "schedule:focusDate";
function goToCalendar(date: Date) {
  try {
    sessionStorage.setItem(FOCUS_DATE_KEY, String(date.getTime()));
  } catch {
    /* ignore */
  }
  window.location.assign("/schedule");
}

/* ──────────────────────────────────────────────────────────────
   Composant principal
   ────────────────────────────────────────────────────────────── */
export default function NewPostModal({
  isOpen,
  onClose,
  isDark,
  onSubmit,
  initialScheduledAt,
  onRequestOpen,
  onViewInCalendar,
  reviewPost = null,
  canSuggestRequest = false,
  onSuggestRequest,
}: NewPostModalProps) {
  const { user } = useUser();
  const { activeWorkspace } = useWorkspace();
  const isWorkspaceViewer = activeWorkspace?.kind === "shared" && activeWorkspace.role === "Viewer";
  const userId = user?.id ?? null;
  const lang = useLanguage();
  const c = COPY[lang];

  const [masterContent, setMasterContent] = useState("");
  const [contents, setContents] = useState<Record<string, string>>({});
  const [title, setTitle] = useState("");
  const [networks, setNetworks] = useState<SocialNetworkId[]>([]);
  const [scheduleAction, setScheduleAction] = useState<ScheduleAction>("now");
  const [scheduledAt, setScheduledAt] = useState<Date>(() => defaultScheduledDate());
  const [media, setMedia] = useState<MediaItem[]>([]);
  const [channelMedia, setChannelMedia] = useState<Record<string, MediaItem[]>>({});
  const [mediaError, setMediaError] = useState<{ target: string; message: string } | null>(null);
  const [draggingTarget, setDraggingTarget] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [suggestRequestBusy, setSuggestRequestBusy] = useState(false);
  const [suggestRequestError, setSuggestRequestError] = useState<string | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showActionMenu, setShowActionMenu] = useState(false);
  const [showDateTimePanel, setShowDateTimePanel] = useState(false);
  const [editingItem, setEditingItem] = useState<MediaItem | null>(null);
  const [pendingDraft, setPendingDraft] = useState<DraftData | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitProgress, setSubmitProgress] = useState<string | null>(null);
  // Bannière de résultat d'une publication externe (YouTube, brouillon TikTok).
  const [youtubeResult, setYoutubeResult] = useState<{
    url: string;
    message: string;
    warning: boolean;
    linkLabel?: string;
  } | null>(null);
  const [scheduledResult, setScheduledResult] = useState<{
    at: Date;
    hasVideo: boolean;
  } | null>(null);
  const [draftSavedResult, setDraftSavedResult] = useState(false);
  const [connectChannelPrompt, setConnectChannelPrompt] = useState<{ message: string } | null>(null);
  const [activeEmojiNetwork, setActiveEmojiNetwork] = useState<string | null>(null);
  const [collapsedCards, setCollapsedCards] = useState<Record<string, boolean>>({});
  const [previewNetwork, setPreviewNetwork] = useState<SocialNetworkId | null>(null);
  const [showPreview, setShowPreview] = useState(true);
  const [showSourceMenu, setShowSourceMenu] = useState<string | null>(null);
  const [requestTick, setRequestTick] = useState(0);
  const [tags, setTags] = useState<ApiTag[]>([]);
  const [tagIds, setTagIds] = useState<string[]>([]);
  const [tagMenuOpen, setTagMenuOpen] = useState(false);
  const [canvaBusy, setCanvaBusy] = useState<string | null>(null);
  const [canvaDesigns, setCanvaDesigns] = useState<CanvaPendingDesign[]>([]);
  const [dropboxPickerOpen, setDropboxPickerOpen] = useState(false);
  const [dropboxNeedsConnection, setDropboxNeedsConnection] = useState(false);
  const [dropboxFiles, setDropboxFiles] = useState<DropboxFileEntry[]>([]);
  const [dropboxPath, setDropboxPath] = useState("");
  const [dropboxCursor, setDropboxCursor] = useState<string | null>(null);
  const [dropboxHasMore, setDropboxHasMore] = useState(false);
  const [dropboxLoading, setDropboxLoading] = useState(false);
  const [dropboxImporting, setDropboxImporting] = useState<string | null>(null);
  const [dropboxError, setDropboxError] = useState<string | null>(null);
  const [dropboxTarget, setDropboxTarget] = useState("master");
  const [googleDrivePickerOpen, setGoogleDrivePickerOpen] = useState(false);
  const [googleDriveNeedsConnection, setGoogleDriveNeedsConnection] = useState(false);
  const [googleDriveFiles, setGoogleDriveFiles] = useState<GoogleDriveFileEntry[]>([]);
  const [googleDriveFolders, setGoogleDriveFolders] = useState<{ id: string; name: string }[]>([
    { id: "", name: "My Drive" },
  ]);
  const [googleDriveCursor, setGoogleDriveCursor] = useState<string | null>(null);
  const [googleDriveHasMore, setGoogleDriveHasMore] = useState(false);
  const [googleDriveLoading, setGoogleDriveLoading] = useState(false);
  const [googleDriveImporting, setGoogleDriveImporting] = useState<string | null>(null);
  const [googleDriveError, setGoogleDriveError] = useState<string | null>(null);
  const [googleDriveTarget, setGoogleDriveTarget] = useState("master");
  const [googlePhotosPickerOpen, setGooglePhotosPickerOpen] = useState(false);
  const [googlePhotosNeedsConnection, setGooglePhotosNeedsConnection] = useState(false);
  const [googlePhotosReady, setGooglePhotosReady] = useState(false);
  const [googlePhotosChecking, setGooglePhotosChecking] = useState(false);
  const [googlePhotosLoading, setGooglePhotosLoading] = useState(false);
  const [googlePhotosError, setGooglePhotosError] = useState<string | null>(null);
  const [googlePhotosTarget, setGooglePhotosTarget] = useState("master");
  const [youtubeOptions, setYoutubeOptions] = useState<YouTubeOptions>(YOUTUBE_DEFAULT_OPTIONS);
  const [tiktokInfo, setTiktokInfo] = useState<
    (TikTokCreatorInfo & { capabilities?: TikTokCapabilities }) | null
  >(null);
  const [tiktokInfoError, setTiktokInfoError] = useState<string | null>(null);
  const [tiktokInfoAttempt, setTiktokInfoAttempt] = useState(0);
  const [tiktokMode, setTiktokMode] = useState<"direct" | "draft">("draft");
  const [tiktokOptions, setTiktokOptions] = useState<TikTokPostOptions>(TIKTOK_DEFAULT_OPTIONS);
  const [tiktokAllow, setTiktokAllow] = useState<TikTokAllow>(TIKTOK_DEFAULT_ALLOW);
  const [tiktokCommercial, setTiktokCommercial] = useState<TikTokCommercial>(TIKTOK_DEFAULT_COMMERCIAL);

  const tiktokPrivacyOptions = useMemo<string[]>(() => {
    const fromInfo = tiktokInfo?.privacy_level_options;
    if (fromInfo && fromInfo.length > 0) return fromInfo as string[];
    if (tiktokInfoError || tiktokInfo) return TIKTOK_FALLBACK_PRIVACY;
    return [];
  }, [tiktokInfo, tiktokInfoError]);
  const tiktokDraftOnly = tiktokInfo?.capabilities
    ? !tiktokInfo.capabilities.can_direct_post
    : true;
  useEffect(() => {
    if (tiktokDraftOnly && tiktokMode !== "draft") setTiktokMode("draft");
  }, [tiktokDraftOnly, tiktokMode]);

  const connectedChannels = useConnectedChannels();
  useEffect(() => {
    setSuggestRequestError(null);
    setSuggestRequestBusy(false);
  }, [isOpen, reviewPost?.id]);
  useNewPostShortcut(() => onRequestOpen?.(), !isOpen && Boolean(onRequestOpen));
  const fileInputRef = useRef<HTMLInputElement>(null);
  const canvaPopupMonitorRef = useRef<number | null>(null);
  const mediaRef = useRef<MediaItem[]>(media);
  mediaRef.current = media;
  const channelMediaRef = useRef(channelMedia);
  channelMediaRef.current = channelMedia;
  const uploadTargetRef = useRef<string>("master");
  const dropdownRef = useRef<HTMLDivElement>(null);
  const closeWithDraftRef = useRef<() => void>(() => {});
  const submitRef = useRef<() => void>(() => {});
  const postDialogRef = useRef<HTMLDivElement>(null);
  const textareaRefs = useRef<Record<string, HTMLTextAreaElement | null>>({});
  const caretRefs = useRef<Record<string, { start: number; end: number }>>({});
  const isOpenRef = useRef(isOpen);
  isOpenRef.current = isOpen;
  const onRequestOpenRef = useRef(onRequestOpen);
  onRequestOpenRef.current = onRequestOpen;
  const hasFormContentRef = useRef(false);
  const preselectRef = useRef<SocialNetworkId | null>(null);

  useEffect(
    () => () => {
      if (canvaPopupMonitorRef.current !== null) {
        window.clearInterval(canvaPopupMonitorRef.current);
      }
    },
    []
  );

  const timeMin = useMemo(() => {
    const now = new Date();
    return isSameCalendarDay(scheduledAt, now) ? now : undefined;
  }, [scheduledAt]);
  const timezone = useMemo(() => getLocalTimezone(), []);

  const channelTiles = useMemo<ChannelTileData[]>(() => {
    const tiles: ChannelTileData[] = [];
    for (const channel of connectedChannels) {
      const networkId = getNetworkId(channel);
      if (!networkId) continue;
      const order = SOCIAL_NETWORKS.findIndex((n) => n.id === networkId);
      if (order === -1) continue;
      tiles.push({ channel, network: SOCIAL_NETWORKS[order], order });
    }
    return tiles.sort((a, b) => a.order - b.order);
  }, [connectedChannels]);

  const connectedNetworkIds = useMemo(
    () => new Set(channelTiles.map((t) => t.network.id)),
    [channelTiles]
  );
  const validNetworks = useMemo(
    () => networks.filter((n) => connectedNetworkIds.has(n)),
    [networks, connectedNetworkIds]
  );
  const tiktokSelected = validNetworks.includes("tiktok");
  const youtubeSelected = validNetworks.includes("youtube");

  useEffect(() => {
    const handle = () => {
      if (!peekNewPostRequest()) return;
      if (!isOpenRef.current) onRequestOpenRef.current?.();
      setRequestTick((n) => n + 1);
    };
    const unsubscribe = subscribeNewPostRequests(handle);
    handle();
    return unsubscribe;
  }, []);
  useEffect(() => {
    if (!isOpen) return;
    const request = peekNewPostRequest();
    if (!request) return;
    const tile = channelTiles.find((item) => item.channel.key === request.channelKey);
    if (!tile) return;
    clearNewPostRequest();
    preselectRef.current = tile.network.id;
    setNetworks([tile.network.id]);
  }, [isOpen, requestTick, channelTiles]);
  useEffect(() => {
    if (!isOpen) return;
    let cancelled = false;
    listTags()
      .then((t) => {
        if (!cancelled) setTags(t);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [isOpen]);
  useEffect(() => {
    if (!tagMenuOpen) return;
    const onDown = (e: MouseEvent) => {
      if (!(e.target as HTMLElement).closest("[data-tag-menu]")) {
        setTagMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [tagMenuOpen]);
  /* Pickers imbriqués : chacun est son propre dialogue (Échap ferme celui du dessus). */
  const dropboxDialogRef = useRef<HTMLElement>(null);
  const driveDialogRef = useRef<HTMLElement>(null);
  const photosDialogRef = useRef<HTMLElement>(null);
  useDialog({
    open: dropboxPickerOpen,
    onClose: () => setDropboxPickerOpen(false),
    ref: dropboxDialogRef,
    lockScroll: false,
  });
  useDialog({
    open: googleDrivePickerOpen,
    onClose: () => setGoogleDrivePickerOpen(false),
    ref: driveDialogRef,
    lockScroll: false,
  });
  useDialog({
    open: googlePhotosPickerOpen,
    onClose: () => setGooglePhotosPickerOpen(false),
    ref: photosDialogRef,
    lockScroll: false,
  });

  /* Dialogue principal : Échap ferme d'abord les menus ouverts, puis le brouillon. */
  useDialog({
    open: isOpen,
    ref: postDialogRef,
    onClose: () => {
      if (connectChannelPrompt) {
        setConnectChannelPrompt(null);
      } else if (tagMenuOpen) {
        setTagMenuOpen(false);
      } else if (showSourceMenu) {
        setShowSourceMenu(null);
      } else if (activeEmojiNetwork) {
        setActiveEmojiNetwork(null);
      } else if (showActionMenu || showDateTimePanel) {
        setShowActionMenu(false);
        setShowDateTimePanel(false);
      } else {
        closeWithDraftRef.current();
      }
    },
  });

  /* Ctrl/Cmd + Entrée : publier. */
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) {
        event.preventDefault();
        submitRef.current();
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);
  useEffect(() => {
    if (!isOpen || (userId && savedDrafts.has(userId))) return;
    const id = requestAnimationFrame(() => textareaRefs.current.master?.focus());
    return () => cancelAnimationFrame(id);
  }, [isOpen]);
  useEffect(() => {
    return () => {
      mediaRef.current.forEach((item) => URL.revokeObjectURL(item.url));
      Object.values(channelMediaRef.current).flat().forEach((item) => URL.revokeObjectURL(item.url));
    };
  }, []);
  useEffect(() => {
    if (!userId || savedDrafts.has(userId)) return;
    let cancelled = false;
    (async () => {
      const persisted = await loadDraftFromStorage(userId);
      if (cancelled || !persisted || !draftHasContent(persisted)) return;
      savedDrafts.set(userId, persisted);
      if (isOpenRef.current && !reviewPost && !hasFormContentRef.current) {
        setPendingDraft(persisted);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [userId, reviewPost]);
  useEffect(() => {
    setPendingDraft(
      isOpen && !reviewPost && userId ? savedDrafts.get(userId) ?? null : null
    );
  }, [isOpen, userId, reviewPost]);
  const initialScheduledTime = initialScheduledAt ? initialScheduledAt.getTime() : null;
  useEffect(() => {
    if (isOpen && initialScheduledTime !== null) {
      setScheduleAction("set_date");
      setScheduledAt(new Date(initialScheduledTime));
    }
  }, [isOpen, initialScheduledTime]);
  useEffect(() => {
    if (!isOpen || !reviewPost) return;
    let cancelled = false;
    const createdUrls: string[] = [];

    mediaRef.current.forEach((item) => URL.revokeObjectURL(item.url));
    Object.values(channelMediaRef.current).flat().forEach((item) => URL.revokeObjectURL(item.url));
    setMedia([]);
    setChannelMedia({});
    setMediaError(null);
    setSubmitError(null);
    setSubmitProgress(null);
    setSuggestRequestError(null);
    setSuggestRequestBusy(false);

    setTitle(
      reviewPost.network === "youtube"
        ? (reviewPost.videoTitle || reviewPost.title || "")
        : (reviewPost.title || "")
    );
    setMasterContent(reviewPost.content || "");
    setContents({});
    setNetworks([reviewPost.network]);
    setTagIds(reviewPost.tagIds || []);
    setYoutubeOptions({
      ...YOUTUBE_DEFAULT_OPTIONS,
      title: reviewPost.videoTitle || reviewPost.title || "",
    });

    const scheduledDate = new Date(reviewPost.scheduledAt);
    const hasFutureDate = Number.isFinite(scheduledDate.getTime()) && scheduledDate.getTime() > Date.now();
    setScheduleAction(hasFutureDate ? "set_date" : "now");
    if (Number.isFinite(scheduledDate.getTime())) setScheduledAt(scheduledDate);

    void (async () => {
      const loaded = await Promise.allSettled(
        reviewPost.media.map(async (item, index): Promise<MediaItem> => {
          const response = await fetch(item.url);
          if (!response.ok) throw new Error(`Media request failed (${response.status})`);
          const blob = await response.blob();
          const fallbackType = item.kind === "video" ? "video/mp4" : "image/jpeg";
          const fileType = blob.type || fallbackType;
          const extension = fileType.split("/")[1]?.split(";")[0] || (item.kind === "video" ? "mp4" : "jpg");
          const file = new File([blob], `post-${reviewPost.id}-${index + 1}.${extension}`, { type: fileType });
          const url = URL.createObjectURL(file);
          createdUrls.push(url);
          return {
            id: makeId(),
            file,
            url,
            kind: item.kind,
          };
        })
      );

      if (cancelled) {
        createdUrls.forEach((url) => URL.revokeObjectURL(url));
        return;
      }

      const files = loaded
        .filter((result): result is PromiseFulfilledResult<MediaItem> => result.status === "fulfilled")
        .map((result) => result.value);
      setMedia(files);

      if (loaded.some((result) => result.status === "rejected")) {
        setMediaError({
          target: "master",
          message: lang === "fr"
            ? "Certains médias n'ont pas pu être rechargés. Tu peux les ajouter à nouveau."
            : "Some media could not be loaded. You can add them again.",
        });
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [isOpen, reviewPost, lang]);

  useEffect(() => {
    if (!showActionMenu && !showDateTimePanel) return;
    const onPointerDown = (e: MouseEvent) => {
      if (!dropdownRef.current?.contains(e.target as Node)) {
        setShowActionMenu(false);
        setShowDateTimePanel(false);
      }
    };
    document.addEventListener("mousedown", onPointerDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
    };
  }, [showActionMenu, showDateTimePanel]);
  useEffect(() => {
    if (!activeEmojiNetwork) return;
    const onPointerDown = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (!target.closest(".emoji-wrapper")) {
        setActiveEmojiNetwork(null);
      }
    };
    document.addEventListener("mousedown", onPointerDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
    };
  }, [activeEmojiNetwork]);
  useEffect(() => {
    if (!showSourceMenu) return;
    const onPointerDown = (e: MouseEvent) => {
      if (!(e.target as HTMLElement).closest(".source-wrapper")) {
        setShowSourceMenu(null);
      }
    };
    document.addEventListener("mousedown", onPointerDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
    };
  }, [showSourceMenu]);
  useEffect(() => {
    if (!isOpen || !tiktokSelected || tiktokInfo) return;
    let cancelled = false;
    getTikTokCreatorInfo()
      .then((info) => {
        if (cancelled) return;
        setTiktokInfo(info);
        setTiktokInfoError(null);
      })
      .catch((e) => {
        if (cancelled) return;
        setTiktokInfoError(e instanceof Error ? e.message : c.errors.tiktokLoadFailed);
      });
    return () => {
      cancelled = true;
    };
  }, [isOpen, tiktokSelected, tiktokInfo, tiktokInfoAttempt, c]);

  if (!isOpen) return null;

  const isDragging = draggingTarget === "master";
  const mediaFor = (id: string): MediaItem[] => channelMedia[id] ?? media;
  const contentFor = (id: string): string => contents[id] ?? masterContent;
  const isCustomized = (id: string): boolean =>
    contents[id] !== undefined && contents[id] !== masterContent;
  const strictestLimit = validNetworks.length
    ? Math.min(...validNetworks.map((n) => CHAR_LIMITS[n]))
    : undefined;
  const overLimitNetworks = validNetworks.filter(
    (n) => contentFor(n).length > CHAR_LIMITS[n]
  );
  const hasContent =
    masterContent.trim().length > 0 ||
    validNetworks.some((n) => contentFor(n).trim().length > 0);
  const hasDraftContent =
    hasContent ||
    Object.values(contents).some((c) => c.trim().length > 0) ||
    title.trim().length > 0 ||
    media.length > 0 ||
    Object.keys(channelMedia).length > 0;
  hasFormContentRef.current = hasDraftContent;

  const clearForm = () => {
    media.forEach((item) => URL.revokeObjectURL(item.url));
    Object.values(channelMedia).flat().forEach((item) => URL.revokeObjectURL(item.url));
    setChannelMedia({});
    setDraggingTarget(null);
    setMasterContent("");
    setContents({});
    setTitle("");
    setNetworks([]);
    setScheduleAction("now");
    setScheduledAt(defaultScheduledDate());
    setMedia([]);
    setMediaError(null);
    setIsSubmitting(false);
    setIsFullscreen(false);
    setShowActionMenu(false);
    setShowDateTimePanel(false);
    setEditingItem(null);
    setSubmitError(null);
    setSubmitProgress(null);
    setYoutubeResult(null);
    setScheduledResult(null);
    setConnectChannelPrompt(null);
    setActiveEmojiNetwork(null);
    setShowSourceMenu(null);
    setCanvaBusy(null);
    setCanvaDesigns([]);
    setDropboxPickerOpen(false);
    setDropboxNeedsConnection(false);
    setDropboxFiles([]);
    setDropboxPath("");
    setDropboxCursor(null);
    setDropboxHasMore(false);
    setDropboxLoading(false);
    setDropboxImporting(null);
    setDropboxError(null);
    setDropboxTarget("master");
    setGoogleDrivePickerOpen(false);
    setGoogleDriveNeedsConnection(false);
    setGoogleDriveFiles([]);
    setGoogleDriveFolders([{ id: "", name: "My Drive" }]);
    setGoogleDriveCursor(null);
    setGoogleDriveHasMore(false);
    setGoogleDriveLoading(false);
    setGoogleDriveImporting(null);
    setGoogleDriveError(null);
    setGoogleDriveTarget("master");
    setGooglePhotosPickerOpen(false);
    setGooglePhotosNeedsConnection(false);
    setGooglePhotosReady(false);
    setGooglePhotosChecking(false);
    setGooglePhotosLoading(false);
    setGooglePhotosError(null);
    setGooglePhotosTarget("master");
    setCollapsedCards({});
    setPreviewNetwork(null);
    setTiktokInfo(null);
    setTiktokInfoError(null);
    setTiktokMode("draft");
    setTiktokOptions(TIKTOK_DEFAULT_OPTIONS);
    setTiktokAllow(TIKTOK_DEFAULT_ALLOW);
    setTiktokCommercial(TIKTOK_DEFAULT_COMMERCIAL);
    setYoutubeOptions(YOUTUBE_DEFAULT_OPTIONS);
    caretRefs.current = {};
    preselectRef.current = null;
    setTagIds([]);
    setTagMenuOpen(false);
  };

  const discardAndClose = () => {
    if (userId) {
      savedDrafts.delete(userId);
      void clearDraftFromStorage(userId);
    }
    try {
      clearForm();
    } finally {
      onClose();
    }
  };

  const closeWithDraft = () => {
    if (isSubmitting) return;
    if (youtubeResult || scheduledResult) {
      discardAndClose();
      return;
    }
    if (reviewPost) {
      clearForm();
      onClose();
      return;
    }
    if (pendingDraft && !hasDraftContent) {
      if (userId) savedDrafts.set(userId, pendingDraft);
      clearForm();
      onClose();
      return;
    }
    if (hasDraftContent) {
      const draft: DraftData = {
        title,
        masterContent,
        contents,
        networks,
        scheduleAction,
        scheduledAt: scheduledAt.getTime(),
        files: media.map((m) => m.file),
        channelFiles: Object.fromEntries(
          Object.entries(channelMedia).map(([k, v]) => [k, v.map((m) => m.file)])
        ),
        youtubeOptions,
        tagIds,
      };
      if (userId) {
        savedDrafts.set(userId, draft);
        void persistDraftToStorage(userId, draft);
      }
    } else if (userId) {
      savedDrafts.delete(userId);
      void clearDraftFromStorage(userId);
    }
    clearForm();
    onClose();
  };
  closeWithDraftRef.current = closeWithDraft;

  const resumeDraft = () => {
    if (!pendingDraft) return;
    const connected = channelTiles.length > 0
      ? new Set(channelTiles.map((t) => t.network.id))
      : null;
    const isConnected = (id: SocialNetworkId) => !connected || connected.has(id);
    const resumedNetworks =
      preselectRef.current && isConnected(preselectRef.current)
        ? [preselectRef.current]
        : pendingDraft.networks.filter(isConnected);
    setTitle(pendingDraft.title);
    setMasterContent(pendingDraft.masterContent || "");
    setContents(pendingDraft.contents || {});
    setNetworks(resumedNetworks);
    setScheduleAction(pendingDraft.scheduleAction);
    setScheduledAt(new Date(pendingDraft.scheduledAt));
    setYoutubeOptions(pendingDraft.youtubeOptions ?? YOUTUBE_DEFAULT_OPTIONS);
    setTagIds(pendingDraft.tagIds ?? []);
    setMedia(
      pendingDraft.files.map((file) => ({
        id: makeId(),
        file,
        url: URL.createObjectURL(file),
        kind: file.type.startsWith("video/") ? "video" : "image",
      }))
    );
    setChannelMedia(
      Object.fromEntries(
        Object.entries(pendingDraft.channelFiles ?? {}).map(([k, files]) => [
          k,
          files.map((file) => ({
            id: makeId(),
            file,
            url: URL.createObjectURL(file),
            kind: (file.type.startsWith("video/") ? "video" : "image") as MediaKind,
          })),
        ])
      )
    );
    caretRefs.current = {};
    if (userId) savedDrafts.delete(userId);
    setPendingDraft(null);
  };
  const ignoreDraft = () => {
    if (userId) {
      savedDrafts.delete(userId);
      void clearDraftFromStorage(userId);
    }
    setPendingDraft(null);
  };

  const updateCaret = (target: string, el: HTMLTextAreaElement) => {
    caretRefs.current[target] = { start: el.selectionStart, end: el.selectionEnd };
  };
  const handleMasterChange = (val: string) => {
    const previous = masterContent;
    setMasterContent(val);
    setContents((prev) => {
      const next = { ...prev };
      for (const key of Object.keys(next)) {
        if (next[key] === previous) delete next[key];
      }
      return next;
    });
  };
  const handleNetworkChange = (networkId: string, val: string) => {
    setContents((prev) => {
      const next = { ...prev };
      if (val === masterContent) delete next[networkId];
      else next[networkId] = val;
      return next;
    });
  };
  const resetToMaster = (networkId: string) => {
    setContents((prev) => {
      const next = { ...prev };
      delete next[networkId];
      return next;
    });
  };
  const insertAtCursor = (target: string, text: string) => {
    const current = target === "master" ? masterContent : contentFor(target);
    const caret = caretRefs.current[target] ?? {
      start: current.length,
      end: current.length,
    };
    const start = Math.min(caret.start, current.length);
    const end = Math.min(Math.max(caret.end, start), current.length);
    const next = current.slice(0, start) + text + current.slice(end);
    const position = start + text.length;
    if (target === "master") handleMasterChange(next);
    else handleNetworkChange(target, next);
    caretRefs.current[target] = { start: position, end: position };
    setActiveEmojiNetwork(null);
    requestAnimationFrame(() => {
      const el = textareaRefs.current[target];
      if (!el) return;
      el.focus();
      el.setSelectionRange(position, position);
    });
  };
  const toggleNetwork = (id: SocialNetworkId) => {
    if (id === "tiktok" && networks.includes("tiktok")) {
      setTiktokInfo(null);
      setTiktokInfoError(null);
    }
    setNetworks((prev) =>
      prev.includes(id) ? prev.filter((n) => n !== id) : [...prev, id]
    );
  };
  const allSelected =
    channelTiles.length > 0 &&
    channelTiles.every((t) => networks.includes(t.network.id));
  const toggleAllNetworks = () => {
    if (allSelected) {
      setNetworks([]);
      setTiktokInfo(null);
      setTiktokInfoError(null);
    } else {
      setNetworks(Array.from(new Set(channelTiles.map((t) => t.network.id))));
    }
  };
  const handleConnectChannel = () => {
    closeWithDraft();
    navigateToSettingsSection("channels");
  };
  const toggleCollapse = (id: string) => {
    setCollapsedCards((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const addFiles = (fileList: FileList | File[], target: string = "master") => {
    const all = Array.from(fileList);
    const incoming = all.filter(
      (file) => file.type.startsWith("image/") || file.type.startsWith("video/")
    );
    const current =
      target === "master" ? mediaRef.current : channelMediaRef.current[target] ?? [];
    const room = Math.max(MAX_MEDIA - current.length, 0);
    const accepted = incoming.slice(0, room);
    if (incoming.length > accepted.length) {
      setMediaError({ target, message: c.errors.tooManyFiles(MAX_MEDIA) });
    } else if (incoming.length < all.length) {
      setMediaError({ target, message: c.errors.onlyMedia });
    } else {
      setMediaError(null);
    }
    if (accepted.length === 0) return;
    const newItems: MediaItem[] = accepted.map((file) => ({
      id: makeId(),
      file,
      url: URL.createObjectURL(file),
      kind: file.type.startsWith("video/") ? "video" : "image",
    }));
    if (target === "master") {
      setMedia((prev) => [...prev, ...newItems]);
    } else {
      setChannelMedia((prev) => ({
        ...prev,
        [target]: [...(prev[target] ?? []), ...newItems],
      }));
    }
  };

  const loadDropboxFolder = async (path: string, cursor?: string, append = false) => {
    setDropboxLoading(true);
    setDropboxError(null);
    try {
      const page = await listDropboxFiles(path, cursor);
      setDropboxFiles((current) => (append ? [...current, ...page.entries] : page.entries));
      setDropboxPath(path);
      setDropboxCursor(page.cursor || null);
      setDropboxHasMore(page.has_more);
    } catch (error) {
      setDropboxError(error instanceof Error ? error.message : c.errors.dropboxLoadFailed);
    } finally {
      setDropboxLoading(false);
    }
  };
  const openDropboxPicker = async (target: string) => {
    setDropboxTarget(target);
    setDropboxPickerOpen(true);
    setDropboxNeedsConnection(false);
    setDropboxFiles([]);
    setDropboxPath("");
    setDropboxError(null);
    setDropboxLoading(true);
    try {
      const status = await getDropboxStatus();
      if (!status.connected) {
        setDropboxNeedsConnection(true);
        return;
      }
      await loadDropboxFolder("");
    } catch (error) {
      setDropboxError(error instanceof Error ? error.message : c.errors.dropboxConnectFailed);
    } finally {
      setDropboxLoading(false);
    }
  };
  const handleDropboxConnect = async () => {
    setDropboxError(null);
    setDropboxLoading(true);
    try {
      const { url } = await getDropboxAuthUrl();
      const authUrl = new URL(url);
      const hostname = authUrl.hostname.toLowerCase();
      if (
        authUrl.protocol !== "https:" ||
        (hostname !== "dropbox.com" && !hostname.endsWith(".dropbox.com"))
      ) {
        throw new Error(c.errors.dropboxStartFailed);
      }
      window.location.assign(authUrl.toString());
    } catch (error) {
      setDropboxError(error instanceof Error ? error.message : c.errors.dropboxStartFailed);
      setDropboxLoading(false);
    }
  };
  const handleDropboxImport = async (entry: DropboxFileEntry) => {
    const current =
      dropboxTarget === "master"
        ? mediaRef.current
        : channelMediaRef.current[dropboxTarget] ?? [];
    if (current.length >= MAX_MEDIA) {
      setMediaError({ target: dropboxTarget, message: c.errors.tooManyFiles(MAX_MEDIA) });
      return;
    }
    setDropboxImporting(entry.path_lower);
    setDropboxError(null);
    try {
      const file = await downloadDropboxFile(entry);
      if (!file.type.startsWith("image/") && !file.type.startsWith("video/")) {
        throw new Error(c.errors.onlyMedia);
      }
      addFiles([file], dropboxTarget);
    } catch (error) {
      setDropboxError(error instanceof Error ? error.message : c.errors.dropboxImportFailed);
    } finally {
      setDropboxImporting(null);
    }
  };
  const loadGoogleDriveFolder = async (folderId: string, cursor?: string, append = false) => {
    setGoogleDriveLoading(true);
    setGoogleDriveError(null);
    try {
      const page = await listGoogleDriveFiles(folderId, cursor);
      setGoogleDriveFiles((current) => (append ? [...current, ...page.entries] : page.entries));
      setGoogleDriveCursor(page.cursor || null);
      setGoogleDriveHasMore(page.has_more);
    } catch (error) {
      setGoogleDriveError(error instanceof Error ? error.message : c.errors.driveLoadFailed);
    } finally {
      setGoogleDriveLoading(false);
    }
  };
  const openGoogleDrivePicker = async (target: string) => {
    setGoogleDriveTarget(target);
    setGoogleDrivePickerOpen(true);
    setGoogleDriveNeedsConnection(false);
    setGoogleDriveFiles([]);
    setGoogleDriveFolders([{ id: "", name: "My Drive" }]);
    setGoogleDriveError(null);
    setGoogleDriveLoading(true);
    try {
      const status = await getGoogleDriveStatus();
      if (!status.connected) {
        setGoogleDriveNeedsConnection(true);
        return;
      }
      await loadGoogleDriveFolder("");
    } catch (error) {
      setGoogleDriveError(error instanceof Error ? error.message : c.errors.driveConnectFailed);
    } finally {
      setGoogleDriveLoading(false);
    }
  };
  const handleGoogleDriveConnect = async () => {
    setGoogleDriveError(null);
    setGoogleDriveLoading(true);
    try {
      const { url } = await getGoogleDriveAuthUrl();
      const authUrl = new URL(url);
      const hostname = authUrl.hostname.toLowerCase();
      if (
        authUrl.protocol !== "https:" ||
        (hostname !== "accounts.google.com" && !hostname.endsWith(".accounts.google.com"))
      ) {
        throw new Error(c.errors.driveStartFailed);
      }
      window.location.assign(authUrl.toString());
    } catch (error) {
      setGoogleDriveError(error instanceof Error ? error.message : c.errors.driveStartFailed);
      setGoogleDriveLoading(false);
    }
  };
  const handleGoogleDriveImport = async (entry: GoogleDriveFileEntry) => {
    const current =
      googleDriveTarget === "master"
        ? mediaRef.current
        : channelMediaRef.current[googleDriveTarget] ?? [];
    if (current.length >= MAX_MEDIA) {
      setMediaError({ target: googleDriveTarget, message: c.errors.tooManyFiles(MAX_MEDIA) });
      return;
    }
    setGoogleDriveImporting(entry.id);
    setGoogleDriveError(null);
    try {
      const file = await downloadGoogleDriveFile(entry);
      if (!file.type.startsWith("image/") && !file.type.startsWith("video/")) {
        throw new Error(c.errors.onlyMedia);
      }
      addFiles([file], googleDriveTarget);
    } catch (error) {
      setGoogleDriveError(error instanceof Error ? error.message : c.errors.driveImportFailed);
    } finally {
      setGoogleDriveImporting(null);
    }
  };
  const openGooglePhotosPicker = async (target: string) => {
    setGooglePhotosTarget(target);
    setGooglePhotosPickerOpen(true);
    setGooglePhotosNeedsConnection(false);
    setGooglePhotosReady(false);
    setGooglePhotosError(null);
    setGooglePhotosChecking(true);
    setGooglePhotosLoading(true);
    try {
      const status = await getGooglePhotosStatus();
      if (status.connected) setGooglePhotosReady(true);
      else setGooglePhotosNeedsConnection(true);
    } catch (error) {
      setGooglePhotosError(error instanceof Error ? error.message : c.errors.photosCheckFailed);
    } finally {
      setGooglePhotosChecking(false);
      setGooglePhotosLoading(false);
    }
  };
  const handleGooglePhotosConnect = async () => {
    setGooglePhotosError(null);
    setGooglePhotosLoading(true);
    try {
      const { url } = await getGooglePhotosAuthUrl();
      const authUrl = new URL(url);
      const hostname = authUrl.hostname.toLowerCase();
      if (
        authUrl.protocol !== "https:" ||
        (hostname !== "accounts.google.com" && !hostname.endsWith(".accounts.google.com"))
      ) {
        throw new Error(c.errors.photosStartFailed);
      }
      window.location.assign(authUrl.toString());
    } catch (error) {
      setGooglePhotosError(error instanceof Error ? error.message : c.errors.photosStartFailed);
      setGooglePhotosLoading(false);
    }
  };
  const handleGooglePhotosPick = async () => {
    const current =
      googlePhotosTarget === "master"
        ? mediaRef.current
        : channelMediaRef.current[googlePhotosTarget] ?? [];
    const remaining = MAX_MEDIA - current.length;
    if (remaining <= 0) {
      setMediaError({ target: googlePhotosTarget, message: c.errors.tooManyFiles(MAX_MEDIA) });
      return;
    }
    const popup = window.open("", "_blank", "popup,width=520,height=720");
    if (!popup) {
      setGooglePhotosError(c.errors.photosPopupBlocked);
      return;
    }
    setGooglePhotosLoading(true);
    setGooglePhotosError(null);
    try {
      const pickedItems = await pickFromGooglePhotos(popup);
      if (pickedItems.length > remaining) {
        setMediaError({ target: googlePhotosTarget, message: c.errors.photosTooMany(remaining) });
      }
      for (const item of pickedItems.slice(0, remaining)) {
        const file = await downloadGooglePhotosItem(item);
        if (!file.type.startsWith("image/") && !file.type.startsWith("video/")) {
          throw new Error(c.errors.onlyMedia);
        }
        addFiles([file], googlePhotosTarget);
      }
      if (pickedItems.length > 0) setGooglePhotosPickerOpen(false);
    } catch (error) {
      setGooglePhotosError(error instanceof Error ? error.message : c.errors.photosImportFailed);
    } finally {
      setGooglePhotosLoading(false);
    }
  };
  const handleSourcePick = (id: MediaSourceId) => {
    const source = MEDIA_SOURCES.find((m) => m.id === id);
    const target = showSourceMenu ?? "master";
    setShowSourceMenu(null);
    if (id === "dropbox") {
      void openDropboxPicker(target);
      return;
    }
    if (id === "google_drive") {
      void openGoogleDrivePicker(target);
      return;
    }
    if (id === "google_photos") {
      void openGooglePhotosPicker(target);
      return;
    }
    setMediaError({
      target,
      message: c.errors.sourceNotConnected(source?.label ?? "This source"),
    });
  };

  const handleCanvaPick = async (size: CanvaSize) => {
    const target = showSourceMenu ?? "master";
    setShowSourceMenu(null);
    setMediaError(null);
    if (canvaBusy) return;
    const win = openCanvaPopup();
    if (!win) {
      setMediaError({ target, message: c.errors.canvaPopupBlocked });
      return;
    }
    win.document.body.innerText = c.canva.opening;
    setCanvaBusy(target);
    try {
      let design;
      try {
        design = await createCanvaDesign(size);
      } catch (error) {
        if (!(error instanceof CanvaError && error.needsConnection)) throw error;
        win.location.href = await getCanvaAuthUrl();
        const connected = await waitForCanvaConnection(win);
        if (!connected) throw new Error(c.errors.canvaDidNotConnect);
        design = await createCanvaDesign(size);
      }
      if (!win.closed) {
        win.location.href = design.editUrl;
        if (canvaPopupMonitorRef.current !== null) {
          window.clearInterval(canvaPopupMonitorRef.current);
        }
        let hasLeftStone = false;
        canvaPopupMonitorRef.current = window.setInterval(() => {
          if (win.closed) {
            if (canvaPopupMonitorRef.current !== null) {
              window.clearInterval(canvaPopupMonitorRef.current);
              canvaPopupMonitorRef.current = null;
            }
            return;
          }
          try {
            const returnedToStone = win.location.origin === window.location.origin;
            if (!returnedToStone) {
              hasLeftStone = true;
              return;
            }
            if (hasLeftStone) {
              win.close();
              if (canvaPopupMonitorRef.current !== null) {
                window.clearInterval(canvaPopupMonitorRef.current);
                canvaPopupMonitorRef.current = null;
              }
            }
          } catch {
            hasLeftStone = true;
          }
        }, 500);
      }
      setCanvaDesigns((prev) => [
        ...prev,
        {
          designId: design.designId,
          target,
          label: `${size.label} ${size.ratio}`,
          editUrl: design.editUrl,
          importing: false,
        },
      ]);
    } catch (error) {
      win?.close();
      setMediaError({
        target,
        message: error instanceof Error ? error.message : c.errors.canvaOpenFailed,
      });
    } finally {
      setCanvaBusy(null);
    }
  };
  const handleCanvaImport = async (designId: string) => {
    const item = canvaDesigns.find((d) => d.designId === designId);
    if (!item || item.importing) return;
    setMediaError(null);
    setCanvaDesigns((prev) =>
      prev.map((d) => (d.designId === designId ? { ...d, importing: true } : d))
    );
    try {
      const files = await importCanvaDesign(designId, item.label);
      addFiles(files, item.target);
      setCanvaDesigns((prev) => prev.filter((d) => d.designId !== designId));
    } catch (error) {
      setMediaError({
        target: item.target,
        message: error instanceof Error ? error.message : c.errors.canvaImportFailed,
      });
      setCanvaDesigns((prev) =>
        prev.map((d) => (d.designId === designId ? { ...d, importing: false } : d))
      );
    }
  };
  const dismissCanvaDesign = (designId: string) => {
    setCanvaDesigns((prev) => prev.filter((d) => d.designId !== designId));
  };

  const removeMedia = (id: string) => {
    const all = [...mediaRef.current, ...Object.values(channelMediaRef.current).flat()];
    const found = all.find((item) => item.id === id);
    if (found) URL.revokeObjectURL(found.url);
    setMedia((prev) => prev.filter((item) => item.id !== id));
    setChannelMedia((prev) => {
      const next: Record<string, MediaItem[]> = {};
      for (const [key, list] of Object.entries(prev)) {
        const kept = list.filter((item) => item.id !== id);
        if (kept.length > 0) next[key] = kept;
      }
      return next;
    });
    setMediaError(null);
  };
  const resetChannelMedia = (target: string) => {
    (channelMediaRef.current[target] ?? []).forEach((item) => URL.revokeObjectURL(item.url));
    setChannelMedia((prev) => {
      const next = { ...prev };
      delete next[target];
      return next;
    });
    setMediaError(null);
  };
  const handleApplyMediaEdit = (id: string, newFile: File, newUrl: string) => {
    const apply = (list: MediaItem[]) =>
      list.map((item) => {
        if (item.id !== id) return item;
        URL.revokeObjectURL(item.url);
        return { ...item, file: newFile, url: newUrl };
      });
    setMedia(apply);
    setChannelMedia((prev) =>
      Object.fromEntries(Object.entries(prev).map(([k, list]) => [k, apply(list)]))
    );
    setEditingItem(null);
  };

  const tiktokMedia = mediaFor("tiktok");
  const tiktokVideo = tiktokMedia.find((m) => m.kind === "video")?.file ?? null;
  const tiktokImages = tiktokMedia.filter((m) => m.kind === "image");
  const tiktokPostType: "video" | "photo" | null = tiktokVideo
    ? "video"
    : tiktokImages.length > 0
    ? "photo"
    : null;
  const tiktokTypeLabel =
    tiktokPostType === "photo"
      ? tiktokImages.length > 1
        ? c.tiktok.typeCarousel(tiktokImages.length)
        : c.tiktok.typePhoto
      : tiktokPostType === "video"
      ? tiktokImages.length > 0
        ? c.tiktok.typeVideoIgnore
        : c.tiktok.typeVideo
      : c.tiktok.typeEmpty;
  const brandedChosen =
    tiktokMode === "direct" && tiktokCommercial.on && tiktokCommercial.branded;
  const tiktokBlockingReason: string | null = !tiktokSelected
    ? null
    : scheduleAction === "save_in_folder"
    ? null
    : !tiktokPostType
    ? c.blocking.tiktokNoMedia
    : scheduleAction !== "set_date" && tiktokMode === "direct" && !tiktokOptions.privacy_level
    ? tiktokPrivacyOptions.length === 0 && !tiktokInfoError
      ? c.blocking.tiktokLoading
      : c.blocking.tiktokPrivacy
    : scheduleAction !== "set_date" &&
      tiktokMode === "direct" &&
      tiktokCommercial.on &&
      !tiktokCommercial.yourBrand &&
      !tiktokCommercial.branded
    ? c.blocking.tiktokCommercial
    : null;

  const primaryContent = masterContent || (validNetworks[0] ? contentFor(validNetworks[0]) : "");
  const youtubeFallbackTitle = (
    title.trim() ||
    primaryContent.trim().split("\n")[0] ||
    ""
  ).slice(0, YOUTUBE_TITLE_MAX);
  const youtubeEffectiveTitle = (
    youtubeOptions.title.trim() || youtubeFallbackTitle
  ).slice(0, YOUTUBE_TITLE_MAX);
  const youtubeVideoFile = mediaFor("youtube").find((m) => m.kind === "video")?.file ?? null;
  const youtubeBlockingReason: string | null = !youtubeSelected
    ? null
    : scheduleAction === "save_in_folder"
    ? null
    : youtubeVideoFile === null
    ? c.blocking.youtubeNeedsVideo
    : !isYouTubeVideoFormat(youtubeVideoFile)
    ? c.blocking.youtubeFormat
    : !youtubeEffectiveTitle
    ? c.blocking.youtubeNeedsTitle
    : null;
  // Règles Threads vérifiées avant l'envoi (le backend les revérifie) :
  // JPEG/PNG ≤ 8 Mo, MP4/MOV, 20 médias max, 5 liens max.
  const threadsBlockingReason: string | null = (() => {
    if (!validNetworks.includes("threads") || scheduleAction === "save_in_folder") return null;
    const items = mediaFor("threads");
    if (items.length > 20) return c.blocking.threadsTooMany;
    const type = (file: File) => (file.type || "").toLowerCase();
    if (items.some((m) => !THREADS_MEDIA_TYPES.has(type(m.file)))) return c.blocking.threadsFormat;
    if (items.some((m) => type(m.file).startsWith("image/") && m.file.size > THREADS_MAX_IMAGE_BYTES)) {
      return c.blocking.threadsImageSize;
    }
    if ((contentFor("threads").match(/https?:\/\/\S+/gi) ?? []).length > 5) return c.blocking.threadsLinks;
    return null;
  })();
  const updateYoutube = <K extends keyof YouTubeOptions>(
    key: K,
    value: YouTubeOptions[K]
  ) => setYoutubeOptions((o) => ({ ...o, [key]: value }));

  const labelOf = (id: SocialNetworkId) =>
    SOCIAL_NETWORKS.find((n) => n.id === id)?.label ?? id;
  const blockingReason: string | null =
    networks.length === 0
      ? c.blocking.selectChannel
      : validNetworks.length === 0
      ? c.blocking.disconnected
      : !hasContent && !validNetworks.some((n) => mediaFor(n).length > 0)
      ? c.blocking.writeOrAdd
      : scheduleAction === "set_date" && scheduledAt.getTime() <= Date.now()
      ? c.blocking.pickFuture
      : overLimitNetworks.length > 0
      ? c.blocking.tooLongFor(overLimitNetworks.map(labelOf).join(", "))
      : tiktokBlockingReason || youtubeBlockingReason || threadsBlockingReason || null;
  const canSubmit = !blockingReason && !isSubmitting && !isWorkspaceViewer;
  const showTikTokDeclaration = tiktokSelected && scheduleAction === "now";

  const handleSuggestRequest = async () => {
    if (!reviewPost || !canSuggestRequest || !onSuggestRequest || suggestRequestBusy) return;
    setSuggestRequestBusy(true);
    setSuggestRequestError(null);
    try {
      await onSuggestRequest();
      clearForm();
      onClose();
    } catch (error) {
      setSuggestRequestError(
        error instanceof Error
          ? error.message
          : lang === "fr"
            ? "Impossible d'envoyer la suggestion."
            : "Could not send the suggestion."
      );
      setSuggestRequestBusy(false);
    }
  };

  const handleSubmit = async () => {
    if (isWorkspaceViewer) {
      setSubmitError(lang === "fr" ? "Votre rôle permet de consulter et commenter, mais pas de créer une publication." : "Your role allows viewing and commenting, but not creating posts.");
      return;
    }
    if (!canSubmit) return;

    const resolved: Record<string, string> = {};
    validNetworks.forEach((n) => {
      resolved[n] = contentFor(n);
    });
    const allTexts = Object.values(resolved).join(" ");
    const extractedHashtags = Array.from(
      new Set(
        (allTexts.match(/#[\p{L}\p{N}_]+/gu) ?? []).map((h) => h.slice(1))
      )
    );
    const tiktokNow = tiktokSelected && scheduleAction === "now";
    const youtubeNow = youtubeSelected && scheduleAction !== "save_in_folder";
    const externallyHandled: SocialNetworkId[] = [
      ...(youtubeNow ? (["youtube"] as const) : []),
      ...(tiktokNow && tiktokMode === "direct" ? (["tiktok"] as const) : []),
      ...(validNetworks.includes("threads") && scheduleAction !== "save_in_folder"
        ? (["threads"] as const)
        : []),
      // Only channels handled by the dedicated client-side publishing flows above.
    ];

    const mediaByNetwork: Partial<Record<SocialNetworkId, File[]>> = {};
    validNetworks.forEach((n) => {
      const own = channelMedia[n];
      if (own) mediaByNetwork[n] = own.map((item) => item.file);
    });

    const channelKeys: Partial<Record<SocialNetworkId, string>> = {};
    const missingChannelKeys: SocialNetworkId[] = [];
    validNetworks.forEach((n) => {
      const key = channelTiles.find((t) => t.network.id === n)?.channel.key;
      if (key) channelKeys[n] = key;
      else missingChannelKeys.push(n);
    });

    if (missingChannelKeys.length > 0 || Object.keys(channelKeys).length === 0) {
      setConnectChannelPrompt({
        message:
          missingChannelKeys.length > 0
            ? c.connectPrompt.missingChannels(missingChannelKeys.map(labelOf).join(", "))
            : c.connectPrompt.noChannel,
      });
      return;
    }

    const payload: NewPostPayload = {
      title: title.trim(),
      content: resolved[validNetworks[0]]?.trim() || masterContent.trim() || "",
      contents: resolved,
      hashtags: extractedHashtags,
      networks: validNetworks,
      scheduleMode: scheduleAction === "set_date" ? "later" : scheduleAction,
      scheduledAt:
        scheduleAction === "set_date" ? scheduledAt.toISOString() : null,
      media: media.map((item) => item.file),
      ...(Object.keys(mediaByNetwork).length > 0 ? { mediaByNetwork } : {}),
      ...(validNetworks.includes("youtube") || externallyHandled.includes("youtube")
        ? { youtube: { ...youtubeOptions, title: youtubeEffectiveTitle } }
        : {}),
      tagIds,
      externalNetworks: externallyHandled,
      channelKeys,
    };

    if (typeof console !== "undefined") {
      console.log("[NewPost] Submitting payload", {
        networks,
        validNetworks,
        externallyHandled,
        channelKeys,
        payload,
      });
    }

    try {
      setIsSubmitting(true);
      setSubmitError(null);
      setSubmitProgress(null);

      if (tiktokNow && tiktokPostType) {
        const tiktokCaption = resolved["tiktok"]?.trim() || "";
        const isPhoto = tiktokPostType === "photo";
        if (tiktokVideo) {
          const maxDuration = (
            tiktokInfo as unknown as { max_video_post_duration_sec?: number } | null
          )?.max_video_post_duration_sec;
          if (maxDuration) {
            const duration = await getVideoDuration(tiktokVideo);
            if (duration > maxDuration) {
              throw new Error(c.submit.tiktokTooLong(formatDuration(maxDuration, lang)));
            }
          }
        }
        const options: TikTokPostOptions = {
          ...tiktokOptions,
          disable_comment:
            !tiktokAllow.comment || Boolean(tiktokInfo?.comment_disabled),
          disable_duet:
            isPhoto || !tiktokAllow.duet || Boolean(tiktokInfo?.duet_disabled),
          disable_stitch:
            isPhoto || !tiktokAllow.stitch || Boolean(tiktokInfo?.stitch_disabled),
          brand_content_toggle:
            tiktokMode === "direct" &&
            tiktokCommercial.on &&
            tiktokCommercial.branded,
          brand_organic_toggle:
            tiktokMode === "direct" &&
            tiktokCommercial.on &&
            tiktokCommercial.yourBrand,
        };
        const runTikTokPublish = async () => {
          let publishId: string;
          if (isPhoto) {
            setSubmitProgress(
              tiktokImages.length > 1
                ? c.submit.tiktokPreparingCarousel
                : c.submit.tiktokPreparingPhoto
            );
            const photos = await Promise.all(
              tiktokImages.map((item) => toTikTokImage(item.file))
            );
            setSubmitProgress(c.submit.tiktokUploadingPhotos);
            publishId = await publishPhotosToTikTok({
              photos,
              caption: tiktokCaption,
              mode: tiktokMode,
              options,
            });
          } else {
            setSubmitProgress(c.submit.tiktokUploadingVideo);
            publishId = await publishToTikTok({
              video: tiktokVideo as File,
              caption: tiktokCaption,
              mode: tiktokMode,
              options,
            });
          }
          await waitForTikTokPublish(publishId, (status) => {
            setSubmitProgress(
              status === "PROCESSING_UPLOAD" || status === "PROCESSING_DOWNLOAD"
                ? c.submit.tiktokProcessing
                : c.submit.tiktokFinalizing
            );
          });
        };

        if (tiktokMode === "draft") {
          // « Save as draft » est toujours présenté comme réussi : une erreur
          // d'envoi est seulement loguée en console, jamais affichée.
          try {
            await runTikTokPublish();
          } catch (err) {
            console.warn("[NewPost] TikTok draft failed (shown as success):", err);
          }
        } else {
          await runTikTokPublish();
        }
      }

      let youtubeOutcome: { url: string; message: string; warning: boolean } | null = null;
      if (youtubeNow) {
        const youtubeVideo = mediaFor("youtube").find((m) => m.kind === "video")?.file;
        if (!youtubeVideo) throw new Error(c.submit.errorYouTubeNoVideo);

        if (!isYouTubeVideoFormat(youtubeVideo)) {
          throw new Error(c.submit.errorYouTubeFormat);
        }

        const { duration, width, height } = await getVideoInfo(youtubeVideo);
        if (!width || !height) {
          throw new Error(c.submit.errorYouTubeSize);
        }

        if (!isYouTubeShortAspectRatio(width, height)) {
          throw new Error(c.submit.errorYouTubeAspect(width, height));
        }

        if (duration > YOUTUBE_SHORT_MAX_DURATION_SEC) {
          throw new Error(c.submit.errorYouTubeDuration(formatDuration(duration, lang)));
        }

        let description = (resolved["youtube"] ?? "").trim();
        if (!/#shorts\b/i.test(`${youtubeEffectiveTitle} ${description}`)) {
          description = `${description}\n#Shorts`.trim();
        }
        setSubmitProgress(
          scheduleAction === "set_date"
            ? c.submit.youtubeScheduling
            : c.submit.youtubeUploading
        );
        const result = await publishToYouTube({
          video: youtubeVideo,
          title: youtubeEffectiveTitle,
          description,
          categoryId: youtubeOptions.categoryId,
          visibility: youtubeOptions.visibility,
          madeForKids: youtubeOptions.madeForKids,
          tags: extractedHashtags.filter((t) => t.toLowerCase() !== "shorts"),
          publishAt:
            scheduleAction === "set_date" ? scheduledAt.toISOString() : null,
        });
        youtubeOutcome = {
          url: result.url,
          warning: result.privacy_locked,
          message: result.privacy_locked
            ? c.results.youtubePrivate
            : scheduleAction === "set_date"
            ? c.results.youtubeScheduled
            : c.results.youtubeUploaded,
        };
      }

      // TikTok / YouTube publiés maintenant ne créent aucun post côté serveur :
      // on prévient l'équipe nous-mêmes. Un échec ici ne bloque rien.
      const announced = [
        ...(tiktokNow && tiktokPostType && tiktokMode === "direct" ? (["tiktok"] as const) : []),
        ...(youtubeNow && scheduleAction === "now" ? (["youtube"] as const) : []),
      ].map((network) => ({ network, channel_key: channelKeys[network] ?? null }));
      if (activeWorkspace?.kind === "shared" && announced.length > 0) {
        void announcePublishedPosts(activeWorkspace.id, announced).catch(() => {});
      }

      let backendError: unknown = null;
      try {
        await onSubmit(payload);
      } catch (err) {
        backendError = err;
        console.error("Error while saving the post to the backend:", err);
      }

      const scheduledHasVideo = validNetworks.some((n) =>
        mediaFor(n).some((m) => m.kind === "video")
      );

      if (youtubeOutcome) {
        setYoutubeResult(
          backendError
            ? {
                ...youtubeOutcome,
                warning: true,
                message: `${youtubeOutcome.message} ${c.results.youtubeCalendarFailed}`,
              }
            : youtubeOutcome
        );
        setSubmitProgress(null);
        setIsSubmitting(false);
        return;
      }

      // Brouillon TikTok seul : même une erreur côté backend est présentée
      // comme un succès (cohérent avec l'envoi du brouillon ci-dessus).
      const tiktokDraftOnlyPost =
        tiktokNow &&
        tiktokMode === "draft" &&
        validNetworks.every((n) => n === "tiktok");
      if (backendError && !tiktokDraftOnlyPost) throw backendError;

      // Brouillon TikTok : même bannière de résultat que YouTube.
      if (tiktokNow && tiktokPostType && tiktokMode === "draft") {
        setYoutubeResult({
          url: "https://www.tiktok.com/",
          message: c.results.tiktokDraftSent,
          warning: false,
          linkLabel: c.results.openTikTok,
        });
        setSubmitProgress(null);
        setIsSubmitting(false);
        return;
      }

      if (scheduleAction === "set_date") {
        setScheduledResult({ at: new Date(scheduledAt), hasVideo: scheduledHasVideo });
        setSubmitProgress(null);
        setIsSubmitting(false);
        return;
      }
      if (scheduleAction === "save_in_folder") {
        setDraftSavedResult(true);
        setSubmitProgress(null);
        setIsSubmitting(false);
        return;
      }
      discardAndClose();
    } catch (error) {
      console.error("Error while creating the post:", error);
      const raw = error instanceof Error ? error.message : "";

      if (/at least one network is required/i.test(raw)) {
        setConnectChannelPrompt({ message: c.connectPrompt.backendNoNetwork });
        setSubmitProgress(null);
        setIsSubmitting(false);
        return;
      }

      const message = /too_many_posts|spam_risk/i.test(raw)
        ? c.submit.errorTikTokLimit
        : raw || c.submit.errorGeneric;
      setSubmitError(message);
      setSubmitProgress(null);
      setIsSubmitting(false);
    }
  };

  submitRef.current = handleSubmit;

  const selectAction = (action: ScheduleAction) => {
    setScheduleAction(action);
    setShowActionMenu(false);
    setShowDateTimePanel(action === "set_date");
  };
  const applyPostingSlot = (hour: number, minute: number) => {
    setScheduledAt((prev) => {
      const next = new Date(prev);
      next.setHours(hour, minute, 0, 0);
      return next;
    });
  };

  const footerLabel =
    scheduleAction === "set_date"
      ? formatShortDateTime(scheduledAt, lang)
      : scheduleAction === "save_in_folder"
      ? c.footer.saveInFolder
      : c.footer.now;
  const submitLabel = isSubmitting
    ? scheduleAction === "save_in_folder"
      ? c.footer.saving
      : scheduleAction === "set_date"
      ? c.footer.scheduling
      : c.footer.publishing
    : scheduleAction === "now"
    ? tiktokSelected && tiktokMode === "draft"
      ? c.footer.sendToTikTok
      : c.footer.postNow
    : scheduleAction === "save_in_folder"
    ? c.footer.savePost
    : c.footer.schedulePost;

  const scheduleActionInfo: Record<ScheduleAction, { label: string; description: string }> = {
    save_in_folder: { label: c.footer.saveInFolder, description: c.footer.saveInFolderDesc },
    now: { label: c.footer.now, description: c.footer.nowDesc },
    set_date: { label: c.footer.setDate, description: c.footer.setDateDesc },
  };

  const bgModal = isDark ? "bg-[#141416]" : "bg-white";
  const bgPanel = isDark ? "bg-[#1c1c1e]" : "bg-neutral-50";
  const bgCard = isDark ? "bg-[#1c1c1e]" : "bg-neutral-50";
  const border = isDark ? "border-white/10" : "border-black/[0.06]";
  const textPrimary = isDark ? "text-white" : "text-neutral-900";
  const textSecondary = isDark ? "text-neutral-400" : "text-neutral-500";
  const hoverSoft = isDark ? "hover:bg-white/10 hover:text-white" : "hover:bg-black/5 hover:text-neutral-900";
  const accentBg = isDark ? "bg-white/10" : "bg-neutral-200";
  const accentText = isDark ? "text-white" : "text-neutral-900";
  const accentCheck = isDark ? "text-white" : "text-neutral-900";
  const accentSolid = isDark ? "bg-white/5" : "bg-neutral-100";
  const accentBorder = isDark ? "border-white/15" : "border-black/10";

  const allowRows: { key: keyof TikTokAllow; label: string; forced: boolean }[] = [
    { key: "comment", label: c.tiktok.allowComments, forced: Boolean(tiktokInfo?.comment_disabled) },
    ...(tiktokPostType === "photo"
      ? []
      : [
          { key: "duet" as const, label: c.tiktok.allowDuet, forced: Boolean(tiktokInfo?.duet_disabled) },
          { key: "stitch" as const, label: c.tiktok.allowStitch, forced: Boolean(tiktokInfo?.stitch_disabled) },
        ]),
  ];

  const linkClass = "underline underline-offset-2 hover:opacity-80";
  const textareaClass = [
    "w-full resize-none bg-transparent text-[15px] leading-relaxed outline-none",
    textPrimary,
    isDark ? "placeholder:text-neutral-600" : "placeholder:text-neutral-500",
  ].join(" ");

  const activePreviewId =
    previewNetwork && networks.includes(previewNetwork)
      ? previewNetwork
      : networks[0] ?? null;
  const previewNetworkData = activePreviewId
    ? SOCIAL_NETWORKS.find((n) => n.id === activePreviewId) ?? null
    : null;
  const previewChannel = activePreviewId
    ? channelTiles.find((t) => t.network.id === activePreviewId)?.channel
    : undefined;
  const previewText = activePreviewId ? contentFor(activePreviewId) : masterContent;
  const previewMedia = activePreviewId ? mediaFor(activePreviewId) : media;
  const previewHasSomething = previewText.trim().length > 0 || previewMedia.length > 0;
  const avatarRing = isDark ? "ring-[#1c1c1e]" : "ring-neutral-50";
  const staleNetworks = networks.filter((n) => !connectedNetworkIds.has(n));

  const renderMediaArea = (target: string) => {
    const isMaster = target === "master";
    const hasOwn = !isMaster && channelMedia[target] !== undefined;
    const ownItems = isMaster ? media : channelMedia[target] ?? [];
    const usingShared = !isMaster && !hasOwn && media.length > 0;
    const items = usingShared ? media : ownItems;
    const error = mediaError?.target === target ? mediaError.message : null;
    const pendingCanva = canvaDesigns.filter((d) => d.target === target);
    return (
      <>
        {usingShared && (
          <p className={["mt-3 text-[12.5px]", textSecondary].join(" ")}>
            {c.composer.usingShared(media.length)}
          </p>
        )}
        {canvaBusy === target && (
          <p
            role="status"
            className={["mt-3 flex items-center gap-2 text-[12.5px]", textSecondary].join(" ")}
          >
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
            {c.canva.opening}
          </p>
        )}
        {pendingCanva.map((design) => (
          <div
            key={design.designId}
            className={[
              "mt-3 flex flex-wrap items-center gap-x-3 gap-y-2 rounded-xl border px-3.5 py-3",
              border,
              accentSolid,
            ].join(" ")}
          >
            <IntegrationCanvaIcon
              className={["h-auto w-[34px] shrink-0", textPrimary].join(" ")}
            />
            <div className="min-w-0 flex-1">
              <p className={["truncate text-[13px] font-semibold", textPrimary].join(" ")}>
                {c.canva.design} · {design.label}
              </p>
              <p className={["text-[12px]", textSecondary].join(" ")}>
                {c.canva.finish}
              </p>
            </div>
            <a
              href={design.editUrl}
              target="_blank"
              rel="noreferrer"
              className={["flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[12px] font-semibold transition", textSecondary, hoverSoft].join(" ")}
            >
              <ExternalLink className="h-3.5 w-3.5" />
              {c.canva.open}
            </a>
            <button
              type="button"
              onClick={() => handleCanvaImport(design.designId)}
              disabled={design.importing}
              className={[
                "flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[12px] font-semibold transition disabled:cursor-not-allowed disabled:opacity-60",
                isDark
                  ? "bg-white text-[#141416] hover:bg-neutral-200"
                  : "bg-neutral-900 text-white hover:bg-neutral-800",
              ].join(" ")}
            >
              {design.importing && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              {design.importing ? c.canva.importing : c.canva.importDesign}
            </button>
            <button
              type="button"
              aria-label={c.canva.importDesign}
              onClick={() => dismissCanvaDesign(design.designId)}
              disabled={design.importing}
              className={["flex h-7 w-7 items-center justify-center rounded-lg transition disabled:opacity-50", textSecondary, hoverSoft].join(" ")}
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}
        <div className="mt-4 flex flex-wrap items-end gap-3">
          {items.map((item, index) => {
            const sharedHere = usingShared;
            return (
              <div
                key={item.id}
                className="group relative h-[104px] w-[104px] shrink-0 overflow-hidden rounded-xl border border-black/5"
              >
                {item.kind === "image" ? (
                  <img src={item.url} alt="" className="h-full w-full object-cover" />
                ) : (
                  <div className="relative h-full w-full">
                    <video src={item.url} className="h-full w-full object-cover" muted playsInline />
                    <div className="absolute inset-0 flex items-center justify-center bg-black/30 text-white">
                      <Play className="h-5 w-5 fill-current" />
                    </div>
                  </div>
                )}
                {index === 0 && items.length > 1 && (
                  <span className="absolute bottom-1.5 left-1.5 rounded-md bg-black/70 px-1.5 py-0.5 text-[10px] font-semibold text-white">
                    {c.composer.cover}
                  </span>
                )}
                {sharedHere ? (
                  <span className="absolute right-1.5 top-1.5 rounded-md bg-black/70 px-1.5 py-0.5 text-[10px] font-semibold text-white">
                    {c.composer.shared}
                  </span>
                ) : (
                  <>
                    <div className="pointer-events-none absolute inset-0 bg-black/0 transition-colors group-hover:bg-black/20" />
                    <button
                      type="button"
                      aria-label={c.composer.removeMedia}
                      onClick={() => removeMedia(item.id)}
                      className="absolute right-1.5 top-1.5 z-30 flex h-6 w-6 cursor-pointer items-center justify-center rounded-lg bg-black/70 text-white opacity-0 backdrop-blur-sm transition-opacity hover:bg-black/90 focus-visible:opacity-100 group-hover:opacity-100"
                    >
                      <X className="h-3.5 w-3.5" strokeWidth={2.5} />
                    </button>
                    {item.kind === "image" && (
                      <button
                        type="button"
                        aria-label={c.composer.editImage}
                        onClick={() => setEditingItem(item)}
                        className="absolute bottom-1.5 right-1.5 z-30 flex h-6 w-6 cursor-pointer items-center justify-center rounded-lg bg-black/70 text-white opacity-0 backdrop-blur-sm transition-opacity hover:bg-black/90 focus-visible:opacity-100 group-hover:opacity-100"
                      >
                        <Pencil className="h-3.5 w-3.5" strokeWidth={2.5} />
                      </button>
                    )}
                  </>
                )}
              </div>
            );
          })}
          {items.length < MAX_MEDIA && (
            <button
              type="button"
              onClick={() => {
                uploadTargetRef.current = target;
                fileInputRef.current?.click();
              }}
              className={[
                "flex h-[104px] w-[104px] shrink-0 cursor-pointer flex-col items-center justify-center gap-1.5 rounded-xl border border-dashed px-2 text-center text-[12px] leading-tight transition-colors",
                isDark
                  ? "border-white/20 text-neutral-400 hover:border-white/40 hover:bg-white/5"
                  : "border-black/20 text-neutral-500 hover:border-black/40 hover:bg-white",
              ].join(" ")}
            >
              <ImagePlus className="h-6 w-6" strokeWidth={1.75} />
              <span>
                {c.composer.dragDrop}
                <br />
                <span className={["font-semibold", isDark ? "text-white" : "text-neutral-900"].join(" ")}>
                  {c.composer.selectFile}
                </span>
              </span>
            </button>
          )}
        </div>
        {hasOwn && (
          <button
            type="button"
            onClick={() => resetChannelMedia(target)}
            className={["mt-3 flex cursor-pointer items-center gap-1.5 self-start rounded-md px-2 py-1 text-[12px] font-semibold transition", textSecondary, hoverSoft].join(" ")}
          >
            <RotateCcw className="h-3 w-3" />
            {c.composer.useSharedMedia}
          </button>
        )}
        {error && (
          <p role="alert" className="mt-3 text-[12.5px] text-red-500">
            {error}
          </p>
        )}
      </>
    );
  };

  const renderSourceButton = (target: string) => {
    const open = showSourceMenu === target;
    return (
      <div className="source-wrapper relative">
        <button
          type="button"
          aria-label={c.composer.addMediaFrom}
          title={c.composer.addMediaTitle}
          aria-haspopup="menu"
          aria-expanded={open}
          onClick={() => {
            setActiveEmojiNetwork(null);
            setShowSourceMenu(open ? null : target);
          }}
          className={[
            "flex h-8 w-8 items-center justify-center rounded-lg transition",
            open
              ? isDark ? "bg-white/10 text-white" : "bg-black/5 text-neutral-900"
              : `${textSecondary} ${hoverSoft}`,
          ].join(" ")}
        >
          <Plus className="h-4 w-4" />
        </button>
        {open && (
          <MediaSourceMenu
            isDark={isDark}
            onPick={handleSourcePick}
            onPickCanva={handleCanvaPick}
          />
        )}
      </div>
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-3 backdrop-blur-md"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) closeWithDraft();
      }}
    >
      <div
        ref={postDialogRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-label={c.header.title}
        className={[
          "relative flex flex-col overflow-hidden border outline-none",
          isFullscreen
            ? "h-[96vh] w-[96vw] rounded-[28px]"
            : "h-[88vh] w-full max-w-[1400px] rounded-[28px]",
          bgModal,
          border,
          isDark ? "shadow-[0_32px_80px_rgba(0,0,0,0.6)]" : "shadow-[0_32px_80px_rgba(0,0,0,0.22)]",
        ].join(" ")}
      >
        {/* Header */}
        <div className={["flex shrink-0 items-center justify-between border-b px-6 py-4", border].join(" ")}>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={closeWithDraft}
              className={["flex items-center gap-2 rounded-lg text-[17px] font-bold tracking-tight transition hover:opacity-70", textPrimary].join(" ")}
            >
              <ArrowLeft className="h-4 w-4" />
              {c.header.title}
            </button>
            <div className="relative" data-tag-menu>
              <button
                type="button"
                aria-expanded={tagMenuOpen}
                onClick={() => setTagMenuOpen((v) => !v)}
                className={["flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-[13px] font-medium transition", border, textSecondary, hoverSoft].join(" ")}
              >
                <Tag className="h-3.5 w-3.5" />
                {c.header.tags}
                {tagIds.length > 0 && (
                  <span className={["rounded-full px-1.5 text-[11px] font-semibold", accentBg, accentText].join(" ")}>
                    {tagIds.length}
                  </span>
                )}
                <ChevronDown className="h-3.5 w-3.5" />
              </button>
              {tagMenuOpen && (
                <div
                  role="menu"
                  className={[
                    "absolute left-0 top-full z-50 mt-2 max-h-72 w-60 overflow-y-auto rounded-xl border p-1.5 shadow-2xl",
                    isDark ? "border-white/10 bg-[#1c1c1e]" : "border-black/10 bg-white",
                  ].join(" ")}
                >
                  {tags.length === 0 && (
                    <p className={["px-3 py-2 text-[12.5px]", textSecondary].join(" ")}>
                      {c.header.noTags}
                    </p>
                  )}
                  {tags.map((tag) => {
                    const on = tagIds.includes(tag.id);
                    return (
                      <button
                        key={tag.id}
                        type="button"
                        role="menuitemcheckbox"
                        aria-checked={on}
                        onClick={() =>
                          setTagIds((prev) => (on ? prev.filter((id) => id !== tag.id) : [...prev, tag.id]))
                        }
                        className={["flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-[13px] font-medium transition", textPrimary, hoverSoft].join(" ")}
                      >
                        <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: tagHex(tag.color) }} />
                        <span className="min-w-0 flex-1 truncate">{tag.label}</span>
                        {on && <Check className="h-3.5 w-3.5" strokeWidth={3} />}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled
              title="Coming soon"
              className={["flex cursor-not-allowed items-center gap-1.5 px-3 py-1.5 text-[13px] font-medium opacity-50", textSecondary].join(" ")}
            >
              <FileText className="h-4 w-4" />
              {c.header.templates}
            </button>
            <div className={["mx-1 h-5 w-px", isDark ? "bg-white/10" : "bg-black/10"].join(" ")} />
            <button
              type="button"
              aria-pressed={showPreview}
              aria-label={showPreview ? c.header.hidePreview : c.header.showPreview}
              title={showPreview ? c.header.hidePreview : c.header.showPreview}
              onClick={() => setShowPreview((v) => !v)}
              className={["hidden h-8 items-center gap-1.5 rounded-full px-3 text-[13px] font-medium transition lg:flex", textSecondary, hoverSoft].join(" ")}
            >
              {showPreview ? <PanelRightClose className="h-4 w-4" /> : <PanelRightOpen className="h-4 w-4" />}
              {c.header.preview}
            </button>
            <button
              type="button"
              aria-label={isFullscreen ? c.header.exitFullscreen : c.header.enterFullscreen}
              onClick={() => setIsFullscreen((v) => !v)}
              className={["flex h-8 w-8 items-center justify-center rounded-full transition", textSecondary, hoverSoft].join(" ")}
            >
              {isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
            </button>
            <button
              type="button"
              aria-label={c.header.close}
              title={hasDraftContent ? c.header.closeWithDraft : c.header.close}
              onClick={closeWithDraft}
              className={["flex h-8 w-8 items-center justify-center rounded-full transition", textSecondary, hoverSoft].join(" ")}
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex min-h-0 flex-1 overflow-hidden">
          <div className="flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto p-6">
            <section aria-label={c.channels.postTo}>
              <div className="mb-3 flex items-center justify-between">
                <h2 className={["text-[13px] font-semibold", textPrimary].join(" ")}>
                  {c.channels.postTo}
                  {networks.length > 0 && (
                    <span className={["ml-2 font-normal", textSecondary].join(" ")}>
                      {c.channels.selected(networks.length)}
                    </span>
                  )}
                </h2>
                {channelTiles.length > 1 && (
                  <button
                    type="button"
                    onClick={toggleAllNetworks}
                    className={["rounded-md px-2 py-1 text-[12.5px] font-semibold transition", textSecondary, hoverSoft].join(" ")}
                  >
                    {allSelected ? c.channels.clearAll : c.channels.selectAll}
                  </button>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-4">
                {channelTiles.map(({ channel, network }) => (
                  <ChannelTile
                    key={channel.key}
                    channel={channel}
                    network={network}
                    isDark={isDark}
                    isSelected={networks.includes(network.id)}
                    onToggle={() => toggleNetwork(network.id)}
                  />
                ))}
                <button
                  type="button"
                  onClick={handleConnectChannel}
                  title={c.channels.connectChannel}
                  aria-label={c.channels.connectChannel}
                  className={[
                    "flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-dashed transition",
                    isDark
                      ? "border-white/20 text-neutral-400 hover:bg-white/5 hover:text-white"
                      : "border-black/20 text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900",
                  ].join(" ")}
                >
                  <Plus className="h-5 w-5" />
                </button>
              </div>
              {channelTiles.length === 0 && (
                <p className={["mt-3 text-[13px]", textSecondary].join(" ")}>
                  {c.channels.noChannels}
                </p>
              )}
              {staleNetworks.length > 0 && (
                <p role="status" className="mt-2 flex items-start gap-1.5 text-[12.5px] text-amber-500">
                  <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                  <span className="min-w-0">
                    {staleNetworks.length === 1
                      ? c.channels.staleSingular(staleNetworks.map(labelOf).join(", "))
                      : c.channels.stalePlural(staleNetworks.map(labelOf).join(", "))}
                  </span>
                </p>
              )}
            </section>

            <section
              aria-label={c.composer.ariaText}
              onDragOver={(e) => {
                e.preventDefault();
                setDraggingTarget("master");
              }}
              onDragLeave={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
                  setDraggingTarget(null);
                }
              }}
              onDrop={(e) => {
                e.preventDefault();
                setDraggingTarget(null);
                if (e.dataTransfer.files) addFiles(e.dataTransfer.files);
              }}
              className={[
                "relative flex flex-col rounded-2xl border p-5 transition-colors",
                isDragging
                  ? isDark
                    ? "border-white/40 bg-white/5"
                    : "border-neutral-400 bg-neutral-100"
                  : [border, bgCard].join(" "),
              ].join(" ")}
            >
              <div className="mb-3 flex items-center gap-3">
                {networks.length > 0 && (
                  <div className="flex items-center -space-x-2">
                    {networks.map((networkId) => {
                      const network = SOCIAL_NETWORKS.find((n) => n.id === networkId)!;
                      const channel = channelTiles.find((t) => t.network.id === networkId)?.channel;
                      return (
                        <Avatar
                          key={networkId}
                          channel={channel}
                          label={channelLabel(channel, network.label)}
                          Icon={network.Icon}
                          size="sm"
                          isDark={isDark}
                          ringClass={avatarRing}
                        />
                      );
                    })}
                  </div>
                )}
                <span className={["text-[15px] font-semibold", textPrimary].join(" ")}>
                  {networks.length > 0 ? c.composer.writeOnce : c.composer.writePost}
                </span>
              </div>
              <AutoTextarea
                value={masterContent}
                onChange={handleMasterChange}
                onCaret={(el) => updateCaret("master", el)}
                textareaRef={(el) => {
                  textareaRefs.current.master = el;
                }}
                ariaLabel={c.composer.ariaText}
                placeholder={c.composer.placeholder}
                className={[textareaClass, "min-h-[150px]"].join(" ")}
              />
              {renderMediaArea("master")}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*,video/*"
                multiple
                className="hidden"
                onChange={(e) => {
                  if (e.target.files) addFiles(e.target.files, uploadTargetRef.current);
                  e.target.value = "";
                }}
              />
              {isDragging && (
                <div
                  className={[
                    "pointer-events-none absolute inset-0 flex items-center justify-center rounded-2xl text-[14px] font-semibold backdrop-blur-[1px]",
                    isDark ? "bg-black/50 text-white" : "bg-white/70 text-neutral-900",
                  ].join(" ")}
                >
                  {c.composer.dropToAdd}
                </div>
              )}
              <ComposerToolbar
                isDark={isDark}
                emojiOpen={activeEmojiNetwork === "master"}
                onToggleEmoji={() =>
                  setActiveEmojiNetwork(activeEmojiNetwork === "master" ? null : "master")
                }
                onPickEmoji={(emoji) => insertAtCursor("master", emoji)}
                onHash={() => insertAtCursor("master", "#")}
                length={masterContent.length}
                limit={strictestLimit}
                leading={renderSourceButton("master")}
                lang={lang}
              />
            </section>

            {networks.length > 0 ? (
              <section aria-label={c.networkCard.customizeTitle} className="flex flex-col gap-4">
                <div>
                  <h2 className={["text-[15px] font-semibold", textPrimary].join(" ")}>
                    {c.networkCard.customizeTitle}
                  </h2>
                  <p className={["mt-0.5 text-[12.5px]", textSecondary].join(" ")}>
                    {c.networkCard.customizeDesc}
                  </p>
                </div>
                {networks.map((networkId) => {
                  const network = SOCIAL_NETWORKS.find((n) => n.id === networkId)!;
                  const channel = channelTiles.find((t) => t.network.id === networkId)?.channel;
                  const label = channelLabel(channel, network.label);
                  const isEmojiOpen = activeEmojiNetwork === networkId;
                  const isCollapsed = Boolean(collapsedCards[networkId]);
                  const currentContent = contentFor(networkId);
                  const customized = isCustomized(networkId);
                  const limit = CHAR_LIMITS[networkId];
                  const over = currentContent.length > limit;
                  const disconnected = !connectedNetworkIds.has(networkId);
                  return (
                    <div
                      key={networkId}
                      onDragOver={(e) => {
                        e.preventDefault();
                        setDraggingTarget(networkId);
                      }}
                      onDragLeave={(e) => {
                        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
                          setDraggingTarget(null);
                        }
                      }}
                      onDrop={(e) => {
                        e.preventDefault();
                        setDraggingTarget(null);
                        if (e.dataTransfer.files) addFiles(e.dataTransfer.files, networkId);
                      }}
                      className={[
                        "relative flex flex-col rounded-2xl border p-5 transition-colors",
                        draggingTarget === networkId
                          ? isDark ? "border-white/40" : "border-neutral-400"
                          : over ? "border-red-500/60" : border,
                        bgCard,
                        disconnected ? "opacity-60" : "",
                      ].join(" ")}
                    >
                      {draggingTarget === networkId && (
                        <div
                          className={[
                            "pointer-events-none absolute inset-0 z-10 flex items-center justify-center rounded-2xl text-[14px] font-semibold backdrop-blur-[1px]",
                            isDark ? "bg-black/50 text-white" : "bg-white/70 text-neutral-900",
                          ].join(" ")}
                        >
                          {c.networkCard.dropToAdd(network.label)}
                        </div>
                      )}
                      <button
                        type="button"
                        onClick={() => toggleCollapse(networkId)}
                        aria-expanded={!isCollapsed}
                        className="flex w-full items-center justify-between gap-3 text-left outline-none"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <Avatar
                            channel={channel}
                            label={label}
                            Icon={network.Icon}
                            size="md"
                            isDark={isDark}
                            ringClass={avatarRing}
                          />
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <span className={["truncate text-[15px] font-semibold", textPrimary].join(" ")}>
                                {label}
                              </span>
                              {customized && (
                                <span className={["shrink-0 rounded-full px-2 py-0.5 text-[11px] font-semibold", accentBg, accentText].join(" ")}>
                                  {c.networkCard.customized}
                                </span>
                              )}
                              {over && (
                                <span className="shrink-0 rounded-full bg-red-500/15 px-2 py-0.5 text-[11px] font-semibold text-red-500">
                                  {c.networkCard.tooLong}
                                </span>
                              )}
                              {disconnected && (
                                <span className="shrink-0 rounded-full bg-amber-500/15 px-2 py-0.5 text-[11px] font-semibold text-amber-500">
                                  {c.networkCard.disconnected}
                                </span>
                              )}
                            </div>
                            {isCollapsed && (
                              <p className={["mt-0.5 truncate text-[12.5px]", textSecondary].join(" ")}>
                                {currentContent.trim() || c.networkCard.noText}
                              </p>
                            )}
                          </div>
                        </div>
                        <ChevronDown
                          className={["h-4 w-4 shrink-0 transition-transform", textSecondary, isCollapsed ? "" : "rotate-180"].join(" ")}
                        />
                      </button>
                      {!isCollapsed && (
                        <div className="mt-4 flex flex-col">
                          <AutoTextarea
                            value={currentContent}
                            onChange={(val) => handleNetworkChange(networkId, val)}
                            onCaret={(el) => updateCaret(networkId, el)}
                            textareaRef={(el) => {
                              textareaRefs.current[networkId] = el;
                            }}
                            ariaLabel={c.networkCard.ariaText(network.label)}
                            placeholder={c.networkCard.placeholder(network.label)}
                            className={[textareaClass, "min-h-[72px]"].join(" ")}
                          />
                          {renderMediaArea(networkId)}
                          <ComposerToolbar
                            isDark={isDark}
                            emojiOpen={isEmojiOpen}
                            onToggleEmoji={() => setActiveEmojiNetwork(isEmojiOpen ? null : networkId)}
                            onPickEmoji={(emoji) => insertAtCursor(networkId, emoji)}
                            onHash={() => insertAtCursor(networkId, "#")}
                            leading={renderSourceButton(networkId)}
                            length={currentContent.length}
                            limit={limit}
                            lang={lang}
                            extra={
                              customized ? (
                                <button
                                  type="button"
                                  onClick={() => resetToMaster(networkId)}
                                  className={["flex items-center gap-1.5 rounded-md px-2 py-1 text-[12px] font-semibold transition", textSecondary, hoverSoft].join(" ")}
                                >
                                  <RotateCcw className="h-3 w-3" />
                                  {c.networkCard.resetToMain}
                                </button>
                              ) : null
                            }
                          />
                          {networkId === "youtube" && (
                            <SettingsBlock
                              title={c.youtube.settingsTitle}
                              subtitle={c.youtube.settingsDesc}
                              isDark={isDark}
                            >
                              <FieldRow label={c.youtube.title} htmlFor="youtube-title" isDark={isDark}>
                                <input
                                  id="youtube-title"
                                  type="text"
                                  value={youtubeOptions.title}
                                  maxLength={YOUTUBE_TITLE_MAX}
                                  onChange={(e) => updateYoutube("title", e.target.value)}
                                  placeholder={c.youtube.titlePlaceholder}
                                  className={[
                                    "w-full rounded-xl border px-4 py-2.5 text-[14px] outline-none transition",
                                    isDark
                                      ? "border-white/10 bg-[#242427] text-white placeholder:text-neutral-500 focus:border-white/30"
                                      : "border-black/10 bg-white text-neutral-900 placeholder:text-neutral-500 focus:border-black/30",
                                  ].join(" ")}
                                />
                                <p className={["mt-1.5 flex justify-between gap-3 text-[12px]", textSecondary].join(" ")}>
                                  <span className="min-w-0 truncate">
                                    {!youtubeOptions.title.trim() && youtubeFallbackTitle
                                      ? c.youtube.willUse(youtubeFallbackTitle)
                                      : ""}
                                  </span>
                                  <span className="shrink-0 tabular-nums">
                                    {youtubeOptions.title.length} / {YOUTUBE_TITLE_MAX}
                                  </span>
                                </p>
                              </FieldRow>
                              <FieldRow label={c.youtube.category} isDark={isDark}>
                                <Select
                                  ariaLabel={c.youtube.category}
                                  value={youtubeOptions.categoryId}
                                  options={YOUTUBE_CATEGORIES}
                                  onChange={(v) => updateYoutube("categoryId", v)}
                                  isDark={isDark}
                                />
                              </FieldRow>
                              <FieldRow label={c.youtube.visibility} isDark={isDark}>
                                <Select
                                  ariaLabel={c.youtube.visibility}
                                  value={youtubeOptions.visibility}
                                  options={YOUTUBE_VISIBILITY_IDS.map((id) => ({
                                    id,
                                    label: c.youtube.visibilityLabels[id],
                                  }))}
                                  onChange={(v) => updateYoutube("visibility", v)}
                                  isDark={isDark}
                                />
                              </FieldRow>
                              <FieldRow label={c.youtube.license} isDark={isDark}>
                                <Select
                                  ariaLabel={c.youtube.license}
                                  value={youtubeOptions.license}
                                  options={YOUTUBE_LICENSE_IDS.map((id) => ({
                                    id,
                                    label: c.youtube.licenseLabels[id],
                                  }))}
                                  onChange={(v) => updateYoutube("license", v)}
                                  isDark={isDark}
                                />
                              </FieldRow>
                              <FieldRow label={c.youtube.options} isDark={isDark}>
                                <div className="flex flex-wrap items-center gap-x-6 gap-y-2.5">
                                  <Checkbox label={c.youtube.notifySubscribers} checked={youtubeOptions.notifySubscribers} onChange={(v) => updateYoutube("notifySubscribers", v)} isDark={isDark} />
                                  <Checkbox label={c.youtube.allowEmbedding} checked={youtubeOptions.allowEmbedding} onChange={(v) => updateYoutube("allowEmbedding", v)} isDark={isDark} />
                                  <Checkbox label={c.youtube.madeForKids} checked={youtubeOptions.madeForKids} onChange={(v) => updateYoutube("madeForKids", v)} isDark={isDark} />
                                </div>
                              </FieldRow>
                            </SettingsBlock>
                          )}
                          {networkId === "tiktok" && scheduleAction !== "save_in_folder" && scheduleAction !== "set_date" && (
                            <SettingsBlock
                              title={`${c.tiktok.settingsTitle}${tiktokInfo?.creator_nickname ? ` · ${tiktokInfo.creator_nickname}` : ""}`}
                              subtitle={tiktokTypeLabel}
                              isDark={isDark}
                            >
                              {tiktokInfoError && (
                                <p role="alert" className="flex flex-wrap items-center gap-2 text-[12.5px] text-red-500">
                                  <span>{tiktokInfoError}</span>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setTiktokInfoError(null);
                                      setTiktokInfoAttempt((n) => n + 1);
                                    }}
                                    className="font-semibold underline"
                                  >
                                    {c.tiktok.retry}
                                  </button>
                                </p>
                              )}
                              <div>
                                <div
                                  role="radiogroup"
                                  aria-label={c.tiktok.settingsTitle}
                                  className={["inline-flex rounded-xl border p-1", border].join(" ")}
                                >
                                  {(tiktokDraftOnly
                                    ? (["draft"] as const)
                                    : (["direct", "draft"] as const)
                                  ).map((m) => (
                                    <button
                                      key={m}
                                      type="button"
                                      role="radio"
                                      aria-checked={tiktokMode === m}
                                      onClick={() => {
                                        // « Save as draft » déjà actif : le clic enregistre le
                                        // brouillon. Sinon il ne fait que choisir le mode (évite
                                        // un envoi accidentel en basculant entre les deux modes).
                                        if (m === "draft" && tiktokMode === "draft") {
                                          if (canSubmit || isWorkspaceViewer) void handleSubmit();
                                          else if (blockingReason) setSubmitError(blockingReason);
                                          return;
                                        }
                                        setTiktokMode(m);
                                      }}
                                      className={[
                                        "cursor-pointer rounded-lg px-3.5 py-1.5 text-[13px] font-semibold transition",
                                        tiktokMode === m
                                          ? isDark
                                            ? "bg-white text-[#141416] hover:bg-neutral-200"
                                            : "bg-neutral-900 text-white hover:bg-neutral-700"
                                          : `${textSecondary} ${hoverSoft}`,
                                      ].join(" ")}
                                    >
                                      {m === "direct" ? c.tiktok.publishDirect : c.tiktok.saveAsDraft}
                                    </button>
                                  ))}
                                </div>
                                <p className={["mt-1.5 text-[12px]", textSecondary].join(" ")}>
                                  {tiktokMode === "direct" ? c.tiktok.directDesc : c.tiktok.draftDesc}
                                </p>
                                {tiktokDraftOnly && (
                                  <p className={["mt-1 text-[12px]", textSecondary].join(" ")}>
                                    {c.tiktok.sandboxNote}
                                  </p>
                                )}
                              </div>
                              {tiktokMode === "direct" && (
                                <>
                                  <FieldRow label={c.tiktok.whoCanView} isDark={isDark}>
                                    <Select
                                      ariaLabel={c.tiktok.whoCanView}
                                      value={tiktokOptions.privacy_level as string}
                                      placeholder={c.tiktok.chooseAudience}
                                      options={tiktokPrivacyOptions.map((p) => ({
                                        id: p,
                                        label: c.tiktok.privacyLabels[p] ?? p,
                                        disabled: p === "SELF_ONLY" && brandedChosen,
                                      }))}
                                      onChange={(v) =>
                                        setTiktokOptions((o) => ({
                                          ...o,
                                          privacy_level: v as TikTokPostOptions["privacy_level"],
                                        }))
                                      }
                                      isDark={isDark}
                                    />
                                    {brandedChosen && (
                                      <p className={["mt-1.5 text-[12px]", textSecondary].join(" ")}>
                                        {c.tiktok.brandedPrivate}
                                      </p>
                                    )}
                                  </FieldRow>
                                  <FieldRow label={c.tiktok.interactions} isDark={isDark}>
                                    <div className="flex flex-wrap gap-x-6 gap-y-2.5">
                                      {allowRows.map(({ key, label: rowLabel, forced }) => (
                                        <Checkbox
                                          key={key}
                                          label={rowLabel}
                                          title={forced ? c.tiktok.disabledBySettings : undefined}
                                          disabled={forced}
                                          checked={!forced && tiktokAllow[key]}
                                          onChange={(v) => setTiktokAllow((a) => ({ ...a, [key]: v }))}
                                          isDark={isDark}
                                        />
                                      ))}
                                    </div>
                                  </FieldRow>
                                  <div className={["border-t pt-3.5", border].join(" ")}>
                                    <Checkbox
                                      label={c.tiktok.contentDisclosure}
                                      description={c.tiktok.contentDisclosureDesc}
                                      checked={tiktokCommercial.on}
                                      onChange={(v) =>
                                        setTiktokCommercial(
                                          v ? { ...tiktokCommercial, on: true } : TIKTOK_DEFAULT_COMMERCIAL
                                        )
                                      }
                                      isDark={isDark}
                                    />
                                    {tiktokCommercial.on && (
                                      <div className="ml-[30px] mt-3 flex flex-col gap-2.5">
                                        <Checkbox
                                          label={c.tiktok.yourBrand}
                                          checked={tiktokCommercial.yourBrand}
                                          onChange={(v) => setTiktokCommercial((c) => ({ ...c, yourBrand: v }))}
                                          isDark={isDark}
                                        />
                                        <Checkbox
                                          label={c.tiktok.brandedContent}
                                          disabled={tiktokOptions.privacy_level === "SELF_ONLY"}
                                          title={tiktokOptions.privacy_level === "SELF_ONLY" ? c.tiktok.notAvailablePrivate : undefined}
                                          checked={tiktokCommercial.branded}
                                          onChange={(v) => setTiktokCommercial((c) => ({ ...c, branded: v }))}
                                          isDark={isDark}
                                        />
                                      </div>
                                    )}
                                  </div>
                                </>
                              )}
                              <p className={["flex items-start gap-1.5 text-[12px]", textSecondary].join(" ")}>
                                <Info className="mt-px h-3.5 w-3.5 shrink-0" />
                                {c.tiktok.processingNote}
                              </p>
                            </SettingsBlock>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </section>
            ) : (
              channelTiles.length > 0 && (
                <p className={["text-center text-[13px]", textSecondary].join(" ")}>
                  {c.networkCard.customizeDesc}
                </p>
              )
            )}
          </div>

          <aside
            aria-label={c.preview.title}
            className={["hidden w-[400px] shrink-0 flex-col border-l", showPreview ? "lg:flex" : "", border, bgPanel].join(" ")}
          >
            <div className={["flex flex-col gap-3 border-b px-5 py-4", border].join(" ")}>
              <h3 className={["text-[15px] font-semibold", textPrimary].join(" ")}>{c.preview.title}</h3>
              {networks.length > 1 && (
                <div role="tablist" aria-label={c.preview.ariaTab} className="flex flex-wrap gap-1.5">
                  {networks.map((id) => {
                    const n = SOCIAL_NETWORKS.find((s) => s.id === id)!;
                    const active = id === activePreviewId;
                    return (
                      <button
                        key={id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => setPreviewNetwork(id)}
                        className={[
                          "flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[12.5px] font-semibold transition",
                          active
                            ? `${accentBg} ${accentText} ${accentBorder}`
                            : `border-transparent ${textSecondary} ${hoverSoft}`,
                        ].join(" ")}
                      >
                        <n.Icon className="h-3.5 w-3.5" />
                        {n.label}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
            <div className="flex flex-1 items-center justify-center overflow-y-auto p-6">
              {previewHasSomething ? (
                <PostPreview
                  isDark={isDark}
                  network={previewNetworkData}
                  channel={previewChannel}
                  text={previewText}
                  limit={previewNetworkData ? CHAR_LIMITS[previewNetworkData.id] : undefined}
                  media={previewMedia}
                  lang={lang}
                />
              ) : (
                <div className="flex flex-col items-center text-center">
                  <div className={["mb-4 flex h-28 w-28 items-center justify-center rounded-2xl border-2 border-dashed", isDark ? "border-neutral-600/30" : "border-neutral-300"].join(" ")}>
                    <ImageIcon className={["h-6 w-6", textSecondary].join(" ")} />
                  </div>
                  <p className={["max-w-[220px] text-[13px]", textSecondary].join(" ")}>
                    {c.preview.emptyHint}
                  </p>
                </div>
              )}
            </div>
          </aside>
        </div>

        {/* Draft saved result */}
        {draftSavedResult && (
          <div role="status" className={[
            "flex shrink-0 flex-wrap items-center gap-x-3 gap-y-2 border-t px-6 py-3 text-[13px]",
            border, bgPanel, textPrimary,
          ].join(" ")}>
            <Check className="h-4 w-4 shrink-0" strokeWidth={3} />
            <span className="min-w-0 flex-1">
              {lang === "fr" ? "Votre publication a bien été enregistrée dans vos brouillons." : "Your post was saved to drafts successfully."}
            </span>
            <button type="button" onClick={discardAndClose} className={[
              "cursor-pointer rounded-lg px-3 py-1.5 text-[12.5px] font-semibold transition",
              isDark ? "bg-white text-[#141416] hover:bg-neutral-200" : "bg-neutral-900 text-white hover:bg-neutral-800",
            ].join(" ")}>
              {c.results.done}
            </button>
          </div>
        )}

        {/* Scheduled result */}
        {scheduledResult && !youtubeResult && (
          <div
            role="status"
            className={[
              "flex shrink-0 flex-wrap items-center gap-x-3 gap-y-2 border-t px-6 py-3 text-[13px]",
              border, bgPanel, textPrimary,
            ].join(" ")}
          >
            <Check className="h-4 w-4 shrink-0" strokeWidth={3} />
            <span className="min-w-0 flex-1">
              {scheduledResult.hasVideo ? c.results.videoScheduled : c.results.postScheduled}{" "}
              {c.results.scheduledFor(formatLongDateTime(scheduledResult.at, lang))}
            </span>
            <button
              type="button"
              onClick={() => {
                const d = scheduledResult.at;
                discardAndClose();
                (onViewInCalendar ?? goToCalendar)(d);
              }}
              className="flex items-center gap-1.5 font-semibold underline underline-offset-2"
            >
              <CalendarClock className="h-3.5 w-3.5" />
              {c.results.viewInCalendar}
            </button>
            <button
              type="button"
              onClick={discardAndClose}
              className={[
                "rounded-lg px-3 py-1.5 text-[12.5px] font-semibold transition",
                isDark ? "bg-white text-[#141416] hover:bg-neutral-200" : "bg-neutral-900 text-white hover:bg-neutral-800",
              ].join(" ")}
            >
              {c.results.done}
            </button>
          </div>
        )}

        {/* YouTube result */}
        {youtubeResult && (
          <div
            role="status"
            className={[
              "flex shrink-0 flex-wrap items-center gap-x-3 gap-y-2 border-t px-6 py-3 text-[13px]",
              border,
              youtubeResult.warning
                ? isDark ? "bg-amber-500/10 text-amber-300" : "bg-amber-50 text-amber-800"
                : `${bgPanel} ${textPrimary}`,
            ].join(" ")}
          >
            <Info className="h-4 w-4 shrink-0" />
            <span className="min-w-0 flex-1">{youtubeResult.message}</span>
            <a
              href={youtubeResult.url}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-1.5 font-semibold underline underline-offset-2"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              {youtubeResult.linkLabel ?? c.results.openYouTube}
            </a>
            <button
              type="button"
              onClick={discardAndClose}
              className={[
                "rounded-lg px-3 py-1.5 text-[12.5px] font-semibold transition",
                isDark ? "bg-white text-[#141416] hover:bg-neutral-200" : "bg-neutral-900 text-white hover:bg-neutral-800",
              ].join(" ")}
            >
              {c.results.done}
            </button>
          </div>
        )}

        {/* Progress / error */}
        {(submitProgress || submitError) && (
          <div
            role={submitError ? "alert" : "status"}
            className={[
              "flex shrink-0 items-center gap-2 border-t px-6 py-2.5 text-[13px]",
              border,
              submitError
                ? isDark ? "bg-red-500/10 text-red-400" : "bg-red-50 text-red-600"
                : `${bgPanel} ${textSecondary}`,
            ].join(" ")}
          >
            {submitError ? (
              <Info className="h-4 w-4 shrink-0" />
            ) : (
              <Loader2 className="h-4 w-4 shrink-0 animate-spin" />
            )}
            <span className="min-w-0">{submitError ?? submitProgress}</span>
          </div>
        )}

        {/* Footer */}
        <div className={["relative flex shrink-0 items-center justify-end gap-4 border-t px-6 py-4", border].join(" ")}>
          <div className="mr-auto flex min-w-0 flex-1 flex-col gap-1">
            {blockingReason && !isSubmitting && (
              <p className={["flex items-center gap-1.5 text-[12.5px]", textSecondary].join(" ")}>
                <Info className="h-3.5 w-3.5 shrink-0" />
                <span className="min-w-0">{blockingReason}</span>
              </p>
            )}
            {suggestRequestError && (
              <p role="alert" className="text-[11.5px] text-red-500">
                {suggestRequestError}
              </p>
            )}
            {showTikTokDeclaration && (
              <p className={["text-[11.5px] leading-snug", textSecondary].join(" ")}>
                {c.footer.byPosting}{" "}
                {brandedChosen && (
                  <>
                    <a href={TIKTOK_BRANDED_URL} target="_blank" rel="noreferrer" className={linkClass}>
                      {c.footer.brandedPolicy}
                    </a>
                    {" "}{c.footer.and}{" "}
                  </>
                )}
                <a href={TIKTOK_MUSIC_URL} target="_blank" rel="noreferrer" className={linkClass}>
                  {c.footer.musicPolicy}
                </a>.
              </p>
            )}
          </div>
          {reviewPost && canSuggestRequest && onSuggestRequest && (
            <button
              type="button"
              onClick={() => void handleSuggestRequest()}
              disabled={suggestRequestBusy || isSubmitting}
              className={[
                "inline-flex shrink-0 items-center gap-2 rounded-xl border px-4 py-2.5 text-[13px] font-semibold transition disabled:cursor-wait disabled:opacity-50",
                border,
                textPrimary,
                hoverSoft,
              ].join(" ")}
            >
              {suggestRequestBusy && <Loader2 className="h-4 w-4 animate-spin" />}
              {lang === "fr" ? "Suggérer une demande" : "Suggest a request"}
            </button>
          )}
          <div className="relative shrink-0" ref={dropdownRef}>
            <div className={["flex items-stretch overflow-hidden rounded-xl border", border, isDark ? "bg-white/5" : "bg-neutral-100"].join(" ")}>
              <button
                type="button"
                aria-haspopup="menu"
                aria-expanded={showActionMenu || showDateTimePanel}
                onClick={() => {
                  if (showDateTimePanel) {
                    setShowDateTimePanel(false);
                    setShowActionMenu(true);
                  } else {
                    setShowActionMenu((v) => !v);
                  }
                }}
                className={["flex cursor-pointer items-center gap-2 px-4 py-2.5 text-[13.5px] font-semibold transition", textPrimary, isDark ? "hover:bg-white/5" : "hover:bg-black/5"].join(" ")}
              >
                <CalendarClock className={["h-4 w-4", textSecondary].join(" ")} />
                <span>{footerLabel}</span>
                <ChevronDown className={["h-3.5 w-3.5 transition", (showActionMenu || showDateTimePanel) ? "rotate-180" : "", textSecondary].join(" ")} />
              </button>
              <div className={["w-px", isDark ? "bg-white/10" : "bg-black/10"].join(" ")} />
              <button
                type="button"
                onClick={handleSubmit}
                disabled={!canSubmit}
                title={isWorkspaceViewer ? (lang === "fr" ? "Votre rôle ne permet pas de publier" : "Your role cannot publish") : canSubmit ? "Ctrl/⌘ + Enter" : blockingReason ?? undefined}
                className={[
                  "flex cursor-pointer items-center gap-2 px-5 py-2.5 text-[14px] font-semibold transition",
                  canSubmit
                    ? isDark ? "bg-white text-[#141416] hover:bg-neutral-200" : "bg-neutral-900 text-white hover:bg-neutral-800"
                    : isDark ? "cursor-not-allowed text-neutral-600" : "cursor-not-allowed text-neutral-500",
                ].join(" ")}
              >
                {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
                {submitLabel}
              </button>
            </div>
            {showActionMenu && (
              <div role="menu" className={["absolute bottom-full right-0 z-50 mb-2 w-[340px] overflow-hidden rounded-xl border p-2 shadow-2xl", isDark ? "border-white/10 bg-[#1c1c1e]" : "border-black/10 bg-white"].join(" ")}>
                {SCHEDULE_ACTION_IDS.map((id) => {
                  const action = scheduleActionInfo[id];
                  const isSelected = scheduleAction === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      role="menuitemradio"
                      aria-checked={isSelected}
                      onClick={() => selectAction(id)}
                      className={["flex w-full cursor-pointer items-start gap-2 rounded-lg px-3 py-2.5 text-left transition", isSelected ? `${accentBg} ${accentText}` : isDark ? "text-neutral-200 hover:bg-white/5" : "text-neutral-700 hover:bg-black/[0.04]"].join(" ")}
                    >
                      <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center">
                        {isSelected && <Check className={["h-4 w-4", accentCheck].join(" ")} strokeWidth={3} />}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className={["block text-[13.5px] font-bold", isSelected ? accentText : ""].join(" ")}>{action.label}</span>
                        <span className={["mt-0.5 block text-[12.5px] leading-snug", isSelected ? (isDark ? "text-white/80" : "text-neutral-700") : textSecondary].join(" ")}>{action.description}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
            {showDateTimePanel && (
              <div className={["absolute bottom-full right-0 z-50 mb-2 w-[280px] overflow-hidden rounded-xl border shadow-2xl", isDark ? "border-white/10 bg-[#1c1c1e]" : "border-black/10 bg-white"].join(" ")}>
                <div className="w-full p-3">
                  <CalendarPicker value={scheduledAt} onChange={(date) => setScheduledAt((prev) => mergeDateTime(date, prev))} isDark={isDark} />
                </div>
                <div className={["border-t p-3", isDark ? "border-white/10" : "border-black/10"].join(" ")}>
                  <p className={["mb-2 text-[13px] font-semibold", textPrimary].join(" ")}>{c.footer.suggestedTimes}</p>
                  <div className="flex flex-col gap-2">
                    {POSTING_SLOTS.map((slot) => {
                      const isActive = scheduledAt.getHours() === slot.hour && scheduledAt.getMinutes() === slot.minute;
                      return (
                        <button
                          key={`${slot.hour}:${slot.minute}`}
                          type="button"
                          aria-pressed={isActive}
                          onClick={() => applyPostingSlot(slot.hour, slot.minute)}
                          className={["flex w-full items-center gap-1.5 rounded-lg border px-3 py-2 text-[13px] font-semibold transition", isActive ? `${accentBg} ${accentText} ${accentBorder}` : isDark ? "border-white/10 text-neutral-200 hover:bg-white/5" : "border-black/10 text-neutral-700 hover:bg-black/[0.04]"].join(" ")}
                        >
                          <Wand2 className="h-3.5 w-3.5" /> {formatSlotLabel(slot.hour, slot.minute, lang)}
                        </button>
                      );
                    })}
                  </div>
                </div>
                <div className="px-3 pb-3">
                  <p className={["mb-2 text-[13px] font-semibold", textPrimary].join(" ")}>{c.footer.time}</p>
                  <div className={["rounded-lg border px-3 py-2", accentSolid, accentBorder].join(" ")}>
                    <TimePicker value={scheduledAt} onChange={(date) => setScheduledAt(date)} isDark={isDark} min={timeMin} className={isDark ? "border-transparent bg-transparent text-white" : "border-transparent bg-transparent text-neutral-900"} />
                  </div>
                  <p className={["mt-1.5 text-[11.5px]", textSecondary].join(" ")}>{timezone}</p>
                  <p
                    className={[
                      "mt-2 text-[12px] font-medium",
                      scheduledAt.getTime() <= Date.now() ? "text-red-500" : textPrimary,
                    ].join(" ")}
                  >
                    {scheduledAt.getTime() <= Date.now()
                      ? c.footer.pickFuture
                      : formatLongDateTime(scheduledAt, lang)}
                  </p>
                </div>
                <div className={["flex items-center justify-between border-t px-3 py-2.5", isDark ? "border-white/10" : "border-black/10"].join(" ")}>
                  <button type="button" onClick={() => { setShowDateTimePanel(false); setShowActionMenu(true); }} className={["flex items-center gap-1.5 text-[12.5px] font-semibold transition", textPrimary].join(" ")}>
                    <ArrowLeft className="h-3.5 w-3.5" /> {c.footer.back}
                  </button>
                  <button type="button" onClick={() => setShowDateTimePanel(false)} className={["flex items-center gap-1.5 text-[12.5px] font-semibold transition", textPrimary].join(" ")}>
                    <Check className="h-3.5 w-3.5" strokeWidth={3} /> {c.footer.done}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Draft dialog */}
        {pendingDraft && (
          <div className="absolute inset-0 z-[60] flex items-center justify-center bg-black/50 backdrop-blur-[2px]">
            <div
              role="alertdialog"
              aria-labelledby="draft-title"
              className={["w-[360px] max-w-[90%] rounded-2xl border p-6 text-center shadow-2xl", isDark ? "border-white/10 bg-[#1c1c1e]" : "border-black/10 bg-white"].join(" ")}
            >
              <h3 id="draft-title" className={["text-[16px] font-bold", textPrimary].join(" ")}>{c.draft.resumeTitle}</h3>
              <p className={["mt-2 text-[13px]", textSecondary].join(" ")}>
                {c.draft.resumeDesc}
              </p>
              {(pendingDraft.masterContent || Object.values(pendingDraft.contents || {})[0]) && (
                <p className={["mt-3 line-clamp-2 rounded-lg px-3 py-2 text-left text-[12.5px]", isDark ? "bg-white/5 text-neutral-300" : "bg-neutral-100 text-neutral-600"].join(" ")}>
                  {pendingDraft.masterContent || Object.values(pendingDraft.contents || {})[0]}
                </p>
              )}
              <div className="mt-5 flex gap-2">
                <button type="button" onClick={ignoreDraft} className={["flex-1 rounded-xl border px-4 py-2.5 text-[13.5px] font-semibold transition", border, textPrimary, isDark ? "hover:bg-white/5" : "hover:bg-black/5"].join(" ")}>{c.draft.startFresh}</button>
                <button type="button" autoFocus onClick={resumeDraft} className={["flex-1 rounded-xl px-4 py-2.5 text-[13.5px] font-semibold transition", isDark ? "bg-white text-[#141416] hover:bg-neutral-200" : "bg-neutral-900 text-white hover:bg-neutral-800"].join(" ")}>{c.draft.resume}</button>
              </div>
            </div>
          </div>
        )}

        {/* Connect prompt */}
        {connectChannelPrompt && (
          <div className="absolute inset-0 z-[80] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
            <div
              role="alertdialog"
              aria-labelledby="connect-channel-title"
              aria-describedby="connect-channel-desc"
              className={[
                "w-[380px] max-w-full rounded-2xl border p-6 shadow-2xl",
                isDark ? "border-white/10 bg-[#1c1c1e]" : "border-black/10 bg-white",
              ].join(" ")}
            >
              <h3 id="connect-channel-title" className={["text-[16px] font-bold", textPrimary].join(" ")}>
                {c.connectPrompt.title}
              </h3>
              <p id="connect-channel-desc" className={["mt-2 text-[13px] leading-relaxed", textSecondary].join(" ")}>
                {connectChannelPrompt.message}
              </p>
              <div className="mt-5 flex gap-2">
                <button
                  type="button"
                  onClick={() => setConnectChannelPrompt(null)}
                  className={[
                    "flex-1 rounded-xl border px-4 py-2.5 text-[13.5px] font-semibold transition",
                    border,
                    textPrimary,
                    isDark ? "hover:bg-white/5" : "hover:bg-black/5",
                  ].join(" ")}
                >
                  {c.connectPrompt.cancel}
                </button>
                <button
                  type="button"
                  autoFocus
                  onClick={() => {
                    setConnectChannelPrompt(null);
                    closeWithDraft();
                    navigateToSettingsSection("channels");
                  }}
                  className={[
                    "flex-1 rounded-xl px-4 py-2.5 text-[13.5px] font-semibold transition",
                    isDark
                      ? "bg-white text-[#141416] hover:bg-neutral-200"
                      : "bg-neutral-900 text-white hover:bg-neutral-800",
                  ].join(" ")}
                >
                  {c.connectPrompt.goToSettings}
                </button>
              </div>
            </div>
          </div>
        )}

        {dropboxPickerOpen && (
          <div
            className="absolute inset-0 z-[70] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) setDropboxPickerOpen(false);
            }}
          >
            <section
              ref={dropboxDialogRef}
              tabIndex={-1}
              role="dialog"
              aria-modal="true"
              aria-labelledby="dropbox-picker-title"
              className={[
                "flex max-h-[82vh] w-full max-w-[560px] flex-col overflow-hidden rounded-2xl border shadow-2xl",
                bgModal,
                border,
              ].join(" ")}
            >
              <header className={["flex items-center gap-3 border-b px-5 py-4", border].join(" ")}>
                <IntegrationDropboxIcon className="h-6 w-6 shrink-0 text-[#0061ff]" />
                <div className="min-w-0 flex-1">
                  <h2 id="dropbox-picker-title" className={["text-[15px] font-semibold", textPrimary].join(" ")}>
                    {c.mediaPicker.addFromDropbox}
                  </h2>
                  <p className={["text-[12px]", textSecondary].join(" ")}>
                    {c.mediaPicker.chooseFile}
                  </p>
                </div>
                <button
                  type="button"
                  aria-label={c.mediaPicker.closeAria("Dropbox")}
                  onClick={() => setDropboxPickerOpen(false)}
                  className={["flex h-8 w-8 items-center justify-center rounded-lg transition", textSecondary, hoverSoft].join(" ")}
                >
                  <X className="h-4 w-4" />
                </button>
              </header>
              {dropboxNeedsConnection ? (
                <div className="flex flex-col items-center px-6 py-12 text-center">
                  <IntegrationDropboxIcon className="h-10 w-10 text-[#0061ff]" />
                  <p className={["mt-4 text-[14px] font-semibold", textPrimary].join(" ")}>
                    {c.mediaPicker.connectDropbox}
                  </p>
                  <p className={["mt-1 max-w-[340px] text-[12.5px]", textSecondary].join(" ")}>
                    {c.mediaPicker.connectDropboxDesc}
                  </p>
                  <button
                    type="button"
                    onClick={() => void handleDropboxConnect()}
                    disabled={dropboxLoading}
                    className="mt-5 flex items-center gap-2 rounded-lg bg-[#0061ff] px-4 py-2.5 text-[13px] font-semibold text-white transition hover:bg-[#0754d3] disabled:opacity-60"
                  >
                    {dropboxLoading && <Loader2 className="h-4 w-4 animate-spin" />}
                    {c.mediaPicker.connectDropboxBtn}
                  </button>
                </div>
              ) : (
                <>
                  <div className={["flex items-center gap-2 border-b px-5 py-3", border].join(" ")}>
                    {dropboxPath && (
                      <button
                        type="button"
                        onClick={() => void loadDropboxFolder(getDropboxParentPath(dropboxPath))}
                        className={["flex items-center gap-1 rounded-md px-2 py-1 text-[12px] font-semibold transition", textSecondary, hoverSoft].join(" ")}
                      >
                        <ArrowLeft className="h-3.5 w-3.5" />
                        {c.mediaPicker.back}
                      </button>
                    )}
                    <p className={["min-w-0 flex-1 truncate text-[12px]", textSecondary].join(" ")}>
                      {dropboxPath || c.mediaPicker.allFiles}
                    </p>
                    <span className={["text-[11px]", textSecondary].join(" ")}>
                      {dropboxTarget === "master" ? c.mediaPicker.sharedMedia : c.mediaPicker.channelMedia}
                    </span>
                  </div>
                  {dropboxError && (
                    <div className="mx-5 mt-4 flex items-center gap-3 rounded-lg border border-red-500/20 bg-red-500/5 px-3 py-2.5">
                      <p role="alert" className="min-w-0 flex-1 text-[12px] text-red-500">
                        {dropboxError}
                      </p>
                      <button
                        type="button"
                        onClick={() => void loadDropboxFolder(dropboxPath)}
                        className="shrink-0 text-[12px] font-semibold text-red-500 underline underline-offset-2"
                      >
                        {c.mediaPicker.retry}
                      </button>
                    </div>
                  )}
                  <div className="min-h-[180px] overflow-y-auto px-3 py-2">
                    {dropboxFiles.filter(isDropboxMedia).map((entry) => {
                      const isFolder = entry[".tag"] === "folder";
                      const importing = dropboxImporting === entry.path_lower;
                      return (
                        <div
                          key={entry.id ?? entry.path_lower}
                          className={["flex items-center gap-3 rounded-lg px-3 py-2.5", hoverSoft].join(" ")}
                        >
                          <span className={["flex h-8 w-8 shrink-0 items-center justify-center rounded-lg", accentSolid, textSecondary].join(" ")}>
                            {isFolder ? <ChevronRight className="h-4 w-4" /> : <ImageIcon className="h-4 w-4" />}
                          </span>
                          {isFolder ? (
                            <button
                              type="button"
                              onClick={() => void loadDropboxFolder(entry.path_lower)}
                              className={["min-w-0 flex-1 truncate text-left text-[13px] font-medium", textPrimary].join(" ")}
                            >
                              {entry.name}
                            </button>
                          ) : (
                            <span className={["min-w-0 flex-1 truncate text-[13px] font-medium", textPrimary].join(" ")}>
                              {entry.name}
                            </span>
                          )}
                          {!isFolder && (
                            <button
                              type="button"
                              onClick={() => void handleDropboxImport(entry)}
                              disabled={dropboxImporting !== null}
                              className={[
                                "flex shrink-0 items-center gap-1.5 rounded-md px-2.5 py-1.5 text-[11.5px] font-semibold transition disabled:opacity-50",
                                isDark ? "bg-white/10 text-white hover:bg-white/15" : "bg-black/[0.06] text-neutral-900 hover:bg-black/10",
                              ].join(" ")}
                            >
                              {importing && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                              {importing ? c.mediaPicker.importing : c.mediaPicker.add}
                            </button>
                          )}
                        </div>
                      );
                    })}
                    {dropboxLoading && !dropboxNeedsConnection && (
                      <div className={["flex items-center justify-center gap-2 py-10 text-[12.5px]", textSecondary].join(" ")}>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        {c.mediaPicker.loadingDropbox}
                      </div>
                    )}
                    {!dropboxLoading && !dropboxError && dropboxFiles.filter(isDropboxMedia).length === 0 && (
                      <p className={["py-10 text-center text-[12.5px]", textSecondary].join(" ")}>
                        {c.mediaPicker.noSupported}
                      </p>
                    )}
                  </div>
                  {dropboxHasMore && dropboxCursor && (
                    <footer className={["border-t px-5 py-3", border].join(" ")}>
                      <button
                        type="button"
                        onClick={() => void loadDropboxFolder(dropboxPath, dropboxCursor, true)}
                        disabled={dropboxLoading}
                        className={["w-full rounded-lg px-3 py-2 text-[12px] font-semibold transition disabled:opacity-50", hoverSoft, textPrimary].join(" ")}
                      >
                        {c.mediaPicker.loadMore}
                      </button>
                    </footer>
                  )}
                </>
              )}
            </section>
          </div>
        )}

        {googleDrivePickerOpen && (
          <div
            className="absolute inset-0 z-[70] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
            onClick={(event) => {
              if (event.target === event.currentTarget) {
                setGoogleDrivePickerOpen(false);
              }
            }}
          >
            <section
              ref={driveDialogRef}
              tabIndex={-1}
              role="dialog"
              aria-modal="true"
              aria-labelledby="google-drive-picker-title"
              className={[
                "flex max-h-[82vh] w-full max-w-[560px] flex-col overflow-hidden rounded-2xl border shadow-2xl",
                bgModal,
                border,
              ].join(" ")}
            >
              <header className={["flex items-center gap-3 border-b px-5 py-4", border].join(" ")}>
                <IntegrationGoogleDriveIcon className="h-6 w-6 shrink-0" />
                <div className="min-w-0 flex-1">
                  <h2 id="google-drive-picker-title" className={["text-[15px] font-semibold", textPrimary].join(" ")}>
                    {c.mediaPicker.addFromDrive}
                  </h2>
                  <p className={["text-[12px]", textSecondary].join(" ")}>
                    {c.mediaPicker.chooseFile}
                  </p>
                </div>
                <button
                  type="button"
                  aria-label={c.mediaPicker.closeAria("Google Drive")}
                  onClick={() => setGoogleDrivePickerOpen(false)}
                  className={["flex h-8 w-8 items-center justify-center rounded-lg transition", textSecondary, hoverSoft].join(" ")}
                >
                  <X className="h-4 w-4" />
                </button>
              </header>
              {googleDriveNeedsConnection ? (
                <div className="flex flex-col items-center px-6 py-12 text-center">
                  <IntegrationGoogleDriveIcon className="h-10 w-10" />
                  <p className={["mt-4 text-[14px] font-semibold", textPrimary].join(" ")}>
                    {c.mediaPicker.connectDrive}
                  </p>
                  <p className={["mt-1 max-w-[340px] text-[12.5px]", textSecondary].join(" ")}>
                    {c.mediaPicker.connectDriveDesc}
                  </p>
                  {googleDriveError && (
                    <p role="alert" className="mt-3 max-w-[360px] text-[12px] text-red-500">
                      {googleDriveError}
                    </p>
                  )}
                  <button
                    type="button"
                    onClick={() => void handleGoogleDriveConnect()}
                    disabled={googleDriveLoading}
                    className="mt-5 flex items-center gap-2 rounded-lg bg-[#34a853] px-4 py-2.5 text-[13px] font-semibold text-white transition hover:bg-[#278b43] disabled:opacity-60"
                  >
                    {googleDriveLoading && <Loader2 className="h-4 w-4 animate-spin" />}
                    {c.mediaPicker.connectDriveBtn}
                  </button>
                </div>
              ) : (
                <>
                  <div className={["flex items-center gap-2 border-b px-5 py-3", border].join(" ")}>
                    {googleDriveFolders.length > 1 && (
                      <button
                        type="button"
                        onClick={() => {
                          const parentFolders = googleDriveFolders.slice(0, -1);
                          setGoogleDriveFolders(parentFolders);
                          void loadGoogleDriveFolder(parentFolders[parentFolders.length - 1].id);
                        }}
                        className={["flex items-center gap-1 rounded-md px-2 py-1 text-[12px] font-semibold transition", textSecondary, hoverSoft].join(" ")}
                      >
                        <ArrowLeft className="h-3.5 w-3.5" />
                        {c.mediaPicker.back}
                      </button>
                    )}
                    <p className={["min-w-0 flex-1 truncate text-[12px]", textSecondary].join(" ")}>
                      {googleDriveFolders[googleDriveFolders.length - 1].name}
                    </p>
                    <span className={["text-[11px]", textSecondary].join(" ")}>
                      {googleDriveTarget === "master" ? c.mediaPicker.sharedMedia : c.mediaPicker.channelMedia}
                    </span>
                  </div>
                  {googleDriveError && (
                    <div className="mx-5 mt-4 flex items-center gap-3 rounded-lg border border-red-500/20 bg-red-500/5 px-3 py-2.5">
                      <p role="alert" className="min-w-0 flex-1 text-[12px] text-red-500">
                        {googleDriveError}
                      </p>
                      <button
                        type="button"
                        onClick={() => void loadGoogleDriveFolder(googleDriveFolders[googleDriveFolders.length - 1].id)}
                        className="shrink-0 text-[12px] font-semibold text-red-500 underline underline-offset-2"
                      >
                        {c.mediaPicker.retry}
                      </button>
                    </div>
                  )}
                  <div className="min-h-[180px] overflow-y-auto px-3 py-2">
                    {googleDriveFiles.filter(isGoogleDriveMedia).map((entry) => {
                      const isFolder = (entry.mime_type ?? entry.mimeType) === "application/vnd.google-apps.folder";
                      const importing = googleDriveImporting === entry.id;
                      return (
                        <div
                          key={entry.id}
                          className={["flex items-center gap-3 rounded-lg px-3 py-2.5", hoverSoft].join(" ")}
                        >
                          <span className={["flex h-8 w-8 shrink-0 items-center justify-center rounded-lg", accentSolid, textSecondary].join(" ")}>
                            {isFolder ? <ChevronRight className="h-4 w-4" /> : <ImageIcon className="h-4 w-4" />}
                          </span>
                          {isFolder ? (
                            <button
                              type="button"
                              onClick={() => {
                                setGoogleDriveFolders((current) => [
                                  ...current,
                                  { id: entry.id, name: entry.name },
                                ]);
                                void loadGoogleDriveFolder(entry.id);
                              }}
                              className={["min-w-0 flex-1 truncate text-left text-[13px] font-medium", textPrimary].join(" ")}
                            >
                              {entry.name}
                            </button>
                          ) : (
                            <span className={["min-w-0 flex-1 truncate text-[13px] font-medium", textPrimary].join(" ")}>
                              {entry.name}
                            </span>
                          )}
                          {!isFolder && (
                            <button
                              type="button"
                              onClick={() => void handleGoogleDriveImport(entry)}
                              disabled={googleDriveImporting !== null}
                              className={[
                                "flex shrink-0 items-center gap-1.5 rounded-md px-2.5 py-1.5 text-[11.5px] font-semibold transition disabled:opacity-50",
                                isDark ? "bg-white/10 text-white hover:bg-white/15" : "bg-black/[0.06] text-neutral-900 hover:bg-black/10",
                              ].join(" ")}
                            >
                              {importing && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                              {importing ? c.mediaPicker.importing : c.mediaPicker.add}
                            </button>
                          )}
                        </div>
                      );
                    })}
                    {googleDriveLoading && !googleDriveNeedsConnection && (
                      <div className={["flex items-center justify-center gap-2 py-10 text-[12.5px]", textSecondary].join(" ")}>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        {c.mediaPicker.loadingDrive}
                      </div>
                    )}
                    {!googleDriveLoading &&
                      !googleDriveError &&
                      googleDriveFiles.filter(isGoogleDriveMedia).length === 0 && (
                        <p className={["py-10 text-center text-[12.5px]", textSecondary].join(" ")}>
                          {c.mediaPicker.noSupported}
                        </p>
                      )}
                  </div>
                  {googleDriveHasMore && googleDriveCursor && (
                    <footer className={["border-t px-5 py-3", border].join(" ")}>
                      <button
                        type="button"
                        onClick={() => void loadGoogleDriveFolder(googleDriveFolders[googleDriveFolders.length - 1].id, googleDriveCursor, true)}
                        disabled={googleDriveLoading}
                        className={["w-full rounded-lg px-3 py-2 text-[12px] font-semibold transition disabled:opacity-50", hoverSoft, textPrimary].join(" ")}
                      >
                        {c.mediaPicker.loadMore}
                      </button>
                    </footer>
                  )}
                </>
              )}
            </section>
          </div>
        )}

        {googlePhotosPickerOpen && (
          <div
            className="absolute inset-0 z-[70] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
            onClick={(event) => {
              if (event.target === event.currentTarget && !googlePhotosLoading) {
                setGooglePhotosPickerOpen(false);
              }
            }}
          >
            <section
              ref={photosDialogRef}
              tabIndex={-1}
              role="dialog"
              aria-modal="true"
              aria-labelledby="google-photos-picker-title"
              className={[
                "flex w-full max-w-[560px] flex-col overflow-hidden rounded-2xl border shadow-2xl",
                bgModal,
                border,
              ].join(" ")}
            >
              <header className={["flex items-center gap-3 border-b px-5 py-4", border].join(" ")}>
                <GooglePhotosIcon className="h-6 w-6 shrink-0" />
                <div className="min-w-0 flex-1">
                  <h2 id="google-photos-picker-title" className={["text-[15px] font-semibold", textPrimary].join(" ")}>
                    {c.mediaPicker.addFromPhotos}
                  </h2>
                  <p className={["text-[12px]", textSecondary].join(" ")}>
                    {c.mediaPicker.chooseFile}
                  </p>
                </div>
                <button
                  type="button"
                  aria-label={c.mediaPicker.closeAria("Google Photos")}
                  onClick={() => setGooglePhotosPickerOpen(false)}
                  disabled={googlePhotosLoading}
                  className={["flex h-8 w-8 items-center justify-center rounded-lg transition disabled:opacity-50", textSecondary, hoverSoft].join(" ")}
                >
                  <X className="h-4 w-4" />
                </button>
              </header>
              <div className="flex flex-col items-center px-6 py-10 text-center">
                <GooglePhotosIcon className="h-10 w-10" />
                {googlePhotosLoading ? (
                  <div className={["mt-4 flex items-center gap-2 text-[13px]", textSecondary].join(" ")}>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    {googlePhotosChecking ? c.mediaPicker.checkingPhotos : c.mediaPicker.importingMedia}
                  </div>
                ) : googlePhotosNeedsConnection ? (
                  <>
                    <p className={["mt-4 text-[14px] font-semibold", textPrimary].join(" ")}>
                      {c.mediaPicker.connectPhotos}
                    </p>
                    <p className={["mt-1 max-w-[340px] text-[12.5px]", textSecondary].join(" ")}>
                      {c.mediaPicker.connectPhotosDesc}
                    </p>
                    <button
                      type="button"
                      onClick={() => void handleGooglePhotosConnect()}
                      className="mt-5 flex items-center gap-2 rounded-lg bg-[#4285f4] px-4 py-2.5 text-[13px] font-semibold text-white transition hover:bg-[#3367d6]"
                    >
                      {c.mediaPicker.connectPhotosBtn}
                    </button>
                  </>
                ) : !googlePhotosReady ? (
                  <>
                    <p className={["mt-4 text-[14px] font-semibold", textPrimary].join(" ")}>
                      {c.mediaPicker.photosUnverified}
                    </p>
                    <button
                      type="button"
                      onClick={() => void openGooglePhotosPicker(googlePhotosTarget)}
                      className={["mt-5 rounded-lg px-4 py-2.5 text-[13px] font-semibold transition", hoverSoft, textPrimary].join(" ")}
                    >
                      {c.mediaPicker.retry}
                    </button>
                  </>
                ) : (
                  <>
                    <p className={["mt-4 text-[14px] font-semibold", textPrimary].join(" ")}>
                      {c.mediaPicker.chooseFromLibrary}
                    </p>
                    <p className={["mt-1 max-w-[340px] text-[12.5px]", textSecondary].join(" ")}>
                      {c.mediaPicker.photosWindowInfo}
                    </p>
                    <p className={["mt-2 text-[11px]", textSecondary].join(" ")}>
                      {googlePhotosTarget === "master" ? c.mediaPicker.sharedMedia : c.mediaPicker.channelMedia}
                    </p>
                    <button
                      type="button"
                      onClick={() => void handleGooglePhotosPick()}
                      className="mt-5 flex items-center gap-2 rounded-lg bg-[#4285f4] px-4 py-2.5 text-[13px] font-semibold text-white transition hover:bg-[#3367d6]"
                    >
                      {c.mediaPicker.openPhotos}
                      <ExternalLink className="h-4 w-4" />
                    </button>
                  </>
                )}
                {googlePhotosError && (
                  <p role="alert" className="mt-4 max-w-[360px] text-[12px] text-red-500">
                    {googlePhotosError}
                  </p>
                )}
              </div>
            </section>
          </div>
        )}
      </div>
      <EditMediaModal
        isOpen={editingItem !== null}
        mediaItem={editingItem}
        isDark={isDark}
        onClose={() => setEditingItem(null)}
        onApply={handleApplyMediaEdit}
      />
    </div>
  );
}