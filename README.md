# Christmas Letter and Katalk Wrapped

A static website with a Christmas video, letter and 29-slide recap. The site works under a project subdirectory. It needs no build step, database, API keys or external media service.

## Preview

From this directory, run `python -m http.server 8000 --bind 127.0.0.1`, then open [the local preview](http://127.0.0.1:8000/). Use HTTP so the browser can load animated stickers. If autoplay is blocked, tap Open letter or press the music play button.

## Customize

- Wrapped opens directly from `index.html`. For the optional intro, open and edit the letter in `christmas.html`. Search for `EDIT YOUR LETTER HERE`. Replace the placeholder before sharing.
- Edit `present.html` for slide 29.
- `index.html` and `wrapped.html` load the slides from `js/` and styles from `css/`.
- `js/summary.js` contains the recap data, selected phrases and artwork references.
- `js/playback.js` assigns music by slide number in `trackGroups`. The audio files in `music/` already start at the intended offsets. Slides 10 and 22 have their own character playback.
- Keep the relative folder layout and filename case intact.

## Publishing

Use this directory as the repository root. The entry file is `index.html`. For GitHub Pages, choose **Settings → Pages → Deploy from a branch → main → / (root)**, then save. See the [GitHub Pages publishing guide](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site).

Review the letter, names, selected chat phrases, dates and statistics before sharing. GitHub Pages can be public even with a private repository. Site visitors can download the files, including music and artwork. Only distribute media you have permission to share. Keep the original chat exports, private databases and caches outside this repository.
