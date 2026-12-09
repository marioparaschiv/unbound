package app.unbound.android

import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

class LaunchClientTest {
    private val header = "<?xml version='1.0' encoding='utf-8' standalone='yes' ?>\n"

    @Test
    fun replacesPhoenixAndKeepsOtherEntries() {
        val phoenix = header + "<map>\n    <int name=\"unhealthy_phoenix_launches\" value=\"2\" />\n" +
            "    <string name=\"launch_client\">phoenix</string>\n    <string name=\"last_launch_client\">phoenix</string>\n</map>\n"
        val pinned = LaunchClient.pinned(phoenix)
        assertEquals(
            header + "<map>\n    <string name=\"launch_client\">legacy</string>\n" +
                "    <string name=\"last_launch_client\">phoenix</string>\n</map>\n",
            pinned,
        )
        assertFalse(LaunchClient.needsPinning(pinned))
    }

    @Test
    fun writesAFreshDocumentWhenDiscordHasNone() {
        assertTrue(LaunchClient.needsPinning(null))
        assertEquals(header + "<map>\n    <string name=\"launch_client\">legacy</string>\n</map>\n", LaunchClient.pinned(null))
    }

    @Test
    fun fillsAnEmptyMap() {
        assertEquals(
            header + "<map>\n    <string name=\"launch_client\">legacy</string>\n</map>\n",
            LaunchClient.pinned(header + "<map />\n"),
        )
    }
}
