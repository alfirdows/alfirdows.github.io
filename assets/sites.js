/* Alfirdows: the list of websites.
 *
 * The home page reads the alfirdows GitHub account live, so a new website
 * shows up by itself once its GitHub Pages site is turned on.
 * This file only adds a nicer title, emblem and description for each one.
 *
 * Renamed a repository? Change its key below to the new name and add the
 * old name to ALF_MOVED, so old links keep working (see 404.html).
 * Hide a repository from the home page: add the GitHub topic "alfirdows-hidden".
 */
window.ALF_OWNER = "alfirdows";

/* Old repository name -> new repository name. */
window.ALF_MOVED = {
  "tuhfa-": "tuhfa",
  // "fastaqim": "new-name",
};

/* The order on the home page. A brand-new website that is not listed here comes after these, newest first. */
window.ALF_ORDER = ["99-names-of-allah", "fastaqim", "tuhfa", "itqaan", "justvocal"];

/* short: the small label under the icon at the top of the home page. */
window.ALF_SITES = {
  "fastaqim": {
    title: "Fastaqim", short: "Fastaqim", ar: "فَاسْتَقِمْ", meaning: "Be steadfast",
    /* A straight path rising upward. */
    icon: '<path d="M24 39V11"/><path d="M15 20l9-9 9 9"/><path d="M14 40h20"/>'
  },
  "itqaan": {
    title: "Itqaan", short: "Itqaan", ar: "إتقان", meaning: "Mastery",
    /* Precision: rings closing in on one point. */
    icon: '<circle cx="24" cy="24" r="15"/><circle cx="24" cy="24" r="8.5"/><circle cx="24" cy="24" r="2.8" fill="currentColor" stroke="none"/>'
  },
  "99-names-of-allah": {
    title: "The 99 Names of Allah", short: "99 Names", ar: "أسماء الله الحسنى", meaning: "The Most Beautiful Names",
    /* An open book with rays: knowledge that lights up. */
    icon: '<path d="M24 16c-4-3-10-3.5-15-2v22c5-1.5 11-1 15 2 4-3 10-3.5 15-2V14c-5-1.5-11-1-15 2z"/><path d="M24 16v22"/><path d="M24 4v4M15 6.5l2 3.2M33 6.5l-2 3.2"/>'
  },
  "tuhfa": {
    title: "Tuhfat al-Atfal", short: "Tuhfa", ar: "تحفة الأطفال", meaning: "A gift for children",
    /* A wrapped gift. */
    icon: '<rect x="9" y="21" width="30" height="18" rx="3"/><rect x="7" y="15" width="34" height="7" rx="2"/><path d="M24 15v24"/><path d="M24 15c-3-6-10-7-10-2 0 3 6 2 10 2zM24 15c3-6 10-7 10-2 0 3-6 2-10 2z"/>'
  },
  "justvocal": {
    title: "JustVocal", short: "JustVocal", meaning: "Only the voice",
    /* A voice wave: five rounded bars. */
    icon: '<path d="M8 21v6M16 15v18M24 9v30M32 15v18M40 21v6"/>'
  }
};

/* Emblem for a new website that is not listed above yet: a browser window. No plus, star or cross shapes. */
window.ALF_DEFAULT_ICON = '<rect x="8" y="11" width="32" height="26" rx="5"/><path d="M8 19h32"/>';

/* Buttons at the top of the home page. If Fastaqim is renamed, change these two links. */
window.ALF_LINKS = {
  quran: "https://alfirdows.github.io/fastaqim/#quran",
  adhkar: "https://alfirdows.github.io/fastaqim/#dhikr"
};
