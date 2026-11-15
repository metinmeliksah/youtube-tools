(function () {
  try {
    var match = document.cookie.match(/(?:^|; )yttools-theme=([^;]+)/);
    var cookieTheme = match ? decodeURIComponent(match[1]) : null;
    var localTheme = window.localStorage.getItem('yttools-theme');
    var saved = cookieTheme || localTheme || 'system';
    var resolved =
      saved === 'light' || saved === 'dark'
        ? saved
        : window.matchMedia('(prefers-color-scheme: dark)').matches
          ? 'dark'
          : 'light';
    document.documentElement.setAttribute('data-theme', resolved);
  } catch {
    document.documentElement.setAttribute('data-theme', 'dark');
  }
})();
