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

window.ALF_SITES = {
  "fastaqim": {
    title: "Fastaqim", ar: "فَاسْتَقِمْ", meaning: "Be steadfast",
    /* A straight path rising upward. */
    icon: '<path d="M24 39V11"/><path d="M15 20l9-9 9 9"/><path d="M14 40h20"/>'
  },
  "itqaan": {
    title: "Itqaan", ar: "إتقان", meaning: "Mastery",
    /* Precision: rings closing in on one point. */
    icon: '<circle cx="24" cy="24" r="15"/><circle cx="24" cy="24" r="8.5"/><path d="M24 20l4 4-4 4-4-4z" fill="currentColor" stroke="none"/><path d="M24 4v5M24 39v5M4 24h5M39 24h5"/>'
  },
  "99-names-of-allah": {
    title: "The 99 Names of Allah", ar: "أسماء الله الحسنى", meaning: "The Most Beautiful Names",
    /* An open book with rays: knowledge that lights up. */
    icon: '<path d="M24 16c-4-3-10-3.5-15-2v22c5-1.5 11-1 15 2 4-3 10-3.5 15-2V14c-5-1.5-11-1-15 2z"/><path d="M24 16v22"/><path d="M24 4v4M15 6.5l2 3.2M33 6.5l-2 3.2"/>'
  },
  "tuhfa": {
    title: "Tuhfat al-Atfal", ar: "تحفة الأطفال", meaning: "A gift for children",
    /* A wrapped gift. */
    icon: '<rect x="9" y="21" width="30" height="18" rx="3"/><rect x="7" y="15" width="34" height="7" rx="2"/><path d="M24 15v24"/><path d="M24 15c-3-6-10-7-10-2 0 3 6 2 10 2zM24 15c3-6 10-7 10-2 0 3-6 2-10 2z"/>'
  }
};

/* Emblem for a new website that is not listed above yet. */
window.ALF_DEFAULT_ICON = '<path d="M24 8l4.5 11.5L40 24l-11.5 4.5L24 40l-4.5-11.5L8 24l11.5-4.5z"/>';

/* Buttons at the top of the home page. If Fastaqim is renamed, change these two links. */
window.ALF_LINKS = {
  quran: "https://alfirdows.github.io/fastaqim/#quran",
  adhkar: "https://alfirdows.github.io/fastaqim/#dhikr"
};
