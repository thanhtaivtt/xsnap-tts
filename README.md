<p align="center">
  <img src="assets/icon.svg" width="96" height="96" alt="XSnap TTS icon">
</p>

<h1 align="center">XSnap TTS</h1>

<p align="center">
  Turn text and SRT subtitles into natural MP3 voice-overs, right on your desktop.<br>
  Free Bing voices, plus Azure, OpenAI and Vbee. API and MCP built in.
</p>

<p align="center">
  <a href="https://github.com/thanhtaivtt/xsnap-tts/releases/latest"><b>Download the latest version</b></a>
</p>

---

## What it does

- **Text to Audio.** Paste or open a script and get one MP3, however long the text. Long scripts are split and joined for you.
- **Subtitle to Audio.** Open an `.srt` file and get a voice track where each line starts at its own timestamp, ready to drop under your video. A line too long for its slot is read a little faster, so the timing holds.
- **Hundreds of voices.** Bing voices work for free with no account. Bring your own Azure Speech or OpenAI key for more, or connect Vbee for natural Vietnamese voices and dubbing.
- **Preview before you render.** Listen to any voice, adjust speed and pitch, and filter by country and gender.
- **For scripts and AI agents.** Turn on the built-in server to render from `curl`, n8n or your own scripts, or let Claude Code, Cursor and Claude Desktop call it over MCP. The app includes a guide with ready-to-copy examples.
- **Activity.** See every render and every request the server refused, with the reason.

## Download and install

Get the installer for your system from the [latest release](https://github.com/thanhtaivtt/xsnap-tts/releases/latest):

| System | File |
|---|---|
| macOS, Apple Silicon (M1 and later) | `XSnap.TTS_x.y.z_aarch64.dmg` |
| macOS, Intel | `XSnap.TTS_x.y.z_x64.dmg` |
| Windows 10 and 11 | `XSnap.TTS_x.y.z_x64-setup.exe` or `.msi` |

Requires macOS 10.15 or later, or Windows 10 or later. On Windows, the installer adds Microsoft Edge WebView2 if it is missing.

XSnap TTS is not yet signed with an Apple or Microsoft certificate, so the first launch shows a warning:

- **macOS:** if it says the app is damaged or from an unidentified developer, right-click the app in Applications and choose **Open**. If that does not help, run this in Terminal:
  ```sh
  xattr -cr "/Applications/XSnap TTS.app"
  ```
- **Windows:** when SmartScreen appears, click **More info**, then **Run anyway**.

After that, the app keeps itself up to date: it checks for a new version when it starts and asks before installing it. You can also check from Settings → About.

## Your keys and your text

- Azure, OpenAI and Vbee keys are saved only on your computer and are sent only to the provider they belong to.
- Text and subtitles go only to the voice provider you pick. Bing voices come from the read-aloud feature of Bing Translator.
- The optional API server is off by default. When it is on, it listens only on your computer unless you choose to open it to your local network, which always requires an API key.

## API and MCP in short

Turn the server on from the **API & MCP** page. It listens on `http://127.0.0.1:8765` by default.

```sh
curl -X POST http://127.0.0.1:8765/api/v1/text-to-audio \
  -H "Content-Type: application/json" \
  -d '{"voice": "vi-VN-HoaiMyNeural", "text": "Xin chào"}'
```

For Claude Code:

```sh
claude mcp add --transport http xsnap-tts http://127.0.0.1:8765/mcp
```

The **Guide** tab in the app documents every route, tool, parameter and error, using your own address and key.

## Report a problem

Open an [issue](https://github.com/thanhtaivtt/xsnap-tts/issues/new/choose). Include your app version (Settings → About), your system, and what you were doing. The Activity page often shows the exact error.

## License

XSnap TTS is free to download and use, including for commercial work. It may not be resold, redistributed or modified. See [LICENSE](LICENSE) for the full terms.

Copyright © 2026 thanhtaivtt.
