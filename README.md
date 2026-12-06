# Text Portrait

A text portrait for my girl — built with pure CSS text clipping and a responsive full-screen layout.

## Features

- **Full-screen CSS text portrait**: Automatically fills the viewport with custom text from `src/config.json` clipped over `src/img/bg.jpg`.
- **Landscape prompt for mobile, tablet, and iPad**: Smoothly prompts portrait-oriented touch devices to rotate to landscape (`Kindly Rotate to Landscape`) with an animated heart and device hint.
- **Smooth rotation transition**: Uses native fullscreen + `screen.orientation.lock('landscape')` where supported, with a smooth CSS 90-degree landscape fallback for iOS/iPadOS and other browsers.
- **Customizable**: Update `src/config.json` for the title/text, `src/img/bg.jpg` for the portrait image, and `src/scss/_vars.scss` for font size, background color, and image filters.

## Local Development

```bash
pnpm install
pnpm dev
```

Build for production:

```bash
pnpm build
```

## Credits

Built on top of [CSS Text Portrait Builder](https://github.com/warengonzaga/css-text-portrait-builder) by [Waren Gonzaga](https://github.com/warengonzaga), licensed under the [MIT License](./license).
