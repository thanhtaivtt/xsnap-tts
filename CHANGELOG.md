# Changelog

New versions are listed here, newest first. Each version also has a page under [Releases](https://github.com/thanhtaivtt/xsnap-tts/releases) with its installers.

## 0.1.2

- New: a "Support XSnap TTS" button at the bottom of the sidebar. It opens the Ko-fi page in your browser if you would like to support development.

## 0.1.1 (2026-12-24)

- Fixed: long text and long subtitle lines read with Bing voices failed with "413 Payload Too Large". Text is now sent to Bing in pieces it accepts and joined back into one file, so scripts of any length work again.

## 0.1.0 (2026-12-12)

First public release.

- Text to Audio: render any length of text to one MP3 with Bing, Azure, OpenAI or Vbee voices.
- Subtitle to Audio: voice an SRT so each line starts at its timestamp; lines that run long are read slightly faster to fit.
- Voice preview, speed and pitch, and filters by country and gender.
- API & MCP server for scripts and AI agents, with an in-app guide.
- Activity page with every render and refused request.
- Updates itself: checks for a new version at launch and asks before installing.
- Signed and notarized for macOS.
