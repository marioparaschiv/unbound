package app.unbound.android

import java.io.File

object LaunchClient {
    private const val PREFERENCES = "shared_prefs/discord_fat_client.xml"
    private const val REACT_NATIVE = "legacy"
    private const val EMPTY_DOCUMENT = "<?xml version='1.0' encoding='utf-8' standalone='yes' ?>\n<map>\n</map>\n"
    private val launchEntries = Regex(
        """\s*<[a-z]+ name="(launch_client|unhealthy_phoenix_launches)"(?:[^>]*/>|[^>]*>[^<]*</[a-z]+>)""",
    )
    private val pinnedEntry = Regex("""<string name="launch_client">$REACT_NATIVE</string>""")
    private val mapOpening = Regex("""<map\s*>|<map\s*/>""")

    fun pinned(document: String?): String {
        val source = document?.takeIf { mapOpening.containsMatchIn(it) } ?: EMPTY_DOCUMENT
        val cleaned = launchEntries.replace(source, "")
        val entry = "\n    <string name=\"launch_client\">$REACT_NATIVE</string>"
        val opening = mapOpening.find(cleaned) ?: return cleaned
        val replacement = if (opening.value.endsWith("/>")) "<map>$entry\n</map>" else "${opening.value}$entry"
        return cleaned.replaceRange(opening.range, replacement)
    }

    fun needsPinning(document: String?): Boolean =
        document == null || !pinnedEntry.containsMatchIn(document) || document.contains("unhealthy_phoenix_launches")

    fun pinReactNative(dataDirectory: String) {
        val preferences = File(dataDirectory, PREFERENCES)
        val current = preferences.takeIf(File::exists)?.readText()
        if (!needsPinning(current)) return
        preferences.parentFile?.mkdirs()
        val staged = File(preferences.parentFile, "${preferences.name}.unbound")
        staged.writeText(pinned(current))
        if (!staged.renameTo(preferences)) {
            staged.delete()
            Logger.warning(LogCategory.DEFAULT, "Failed to pin Discord's launch client in $preferences.")
            return
        }
        Logger.info(LogCategory.DEFAULT, "Pinned Discord to React Native; its native Phoenix client can't run Unbound.")
    }
}
