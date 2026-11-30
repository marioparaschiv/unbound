---
media:
    - image: media/channel-header.jpg
      alt: Clean Channel Names showing #development-chat as "development chat" in the chat header.
    - image: media/channel-list.jpg
      alt: Clean Channel Names showing the Unbound server's channels as plain words, with spaces instead of dashes.
    - image: media/settings.jpg
      alt: Clean Channel Names' settings, with dashes as spaces and channels that keep their original names.
---

## :sparkle: What it does

- :text: Channel names show as plain words: dashes become spaces, emoji and decorative separators go, and fancy letters become plain ones.
- :star: The advanced cleaning turns `💬┃𝗴𝗲𝗻𝗲𝗿𝗮𝗹-ᴄʜᴀᴛ` into `💬┃general chat`: fancy letters become plain ones, while emoji and the separators you choose stay.
- :palette: Names can be shown in title case, as `Hello world`, or with each word capitalized, as `Hello World`.
- :pen: A channel's settings still show its real name, so editing it never saves the cleaned one.
- :code-fork: After Equicord's CleanChannelName, the Dashless plugin for Vendetta, and Mara-Li's Channel Polish.

## :gear: Settings

- **Cleaning:** how every kind of channel is cleaned, unless its own settings choose another. **Simple**, the default, removes emoji and separators. **Advanced** keeps them and removes only fancy letters. **Off** leaves names as written.
- **Letter case:** how every kind of channel is capitalized, unless its own settings choose another: unchanged, the default, title case, as `Hello world`, or each word capitalized, as `Hello World`.
- **Dashes as spaces:** show channel names with spaces between words instead of dashes.
- **Characters to keep:** the characters the advanced cleaning never removes, separated by commas. It starts with the `│, ┃, ・, ︙` separators.
- **Keep original names:** channels that keep their names as their server set them.

Each kind of channel has its own settings: text, voice, forum and media channels, categories, announcement, public and private threads, and group DMs.

- **Cleaning:** follow the global cleaning, the default, or pick another for this kind of channel.
- **Own characters to keep:** a list that replaces the global one for the advanced cleaning of this kind of channel.
- **Dashes as spaces:** follows the global switch until you change it, which overrides it for this kind of channel. **Follow the global setting** undoes that. Voice channels always show spaces, so they have none.
- **Letter case:** follow the global letter case, the default, or pick another for this kind of channel.

Announcement and stage channels follow the global settings.

## :server: Server overrides

Add a server to give it its own settings for each kind of channel, starting from a copy of the global ones, or turn **Clean channel names** off to show its original names. Removing it makes it follow the global settings again.

## :circle-info: Good to know

- The advanced cleaning keeps Latin letters, including common accented ones, currency symbols, punctuation, emoji and your characters to keep. It removes other writing systems, such as Cyrillic, Greek or Japanese: use the simple cleaning or turn it off for the channels that use them, or add the characters you need.
- A name made only of removed characters is shown unchanged.
