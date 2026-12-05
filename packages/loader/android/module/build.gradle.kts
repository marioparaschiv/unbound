import java.time.ZonedDateTime
import java.time.format.DateTimeFormatter
import javax.inject.Inject

plugins {
    id("com.android.application")
}

val repositoryRoot: File = rootDir.parentFile
val controlVersion: String = repositoryRoot.resolve("ios/control").readLines()
    .first { it.startsWith("Version:") }
    .substringAfter(":")
    .trim()
// version.json is the release version; CI stamps it into ios/control, which local builds leave stale,
// so the newer one wins.
val releaseVersion: String = Regex("\"version\"\\s*:\\s*\"([^\"]+)\"")
    .find(repositoryRoot.resolve("version.json").readText())
    ?.groupValues?.get(1) ?: controlVersion
fun versionParts(version: String) = version.split(".").map { part -> part.takeWhile(Char::isDigit).toIntOrNull() ?: 0 }
val packageVersion: String = listOf(controlVersion, releaseVersion).maxWith { a, b ->
    versionParts(a).zip(versionParts(b)).map { (x, y) -> x.compareTo(y) }.firstOrNull { it != 0 } ?: 0
}
val buildNumber = providers.gradleProperty("unboundBuildNumber").orNull?.toIntOrNull()
val packageVersionCode = packageVersion.split(".").take(3).fold(0) { code, part ->
    code * 100 + (part.filter(Char::isDigit).toIntOrNull() ?: 0)
}
val resolvedVersionCode = buildNumber?.let { 1_000_000 + it } ?: packageVersionCode.coerceAtLeast(1)
val bundleURL = (providers.gradleProperty("unboundBundleURL").orNull ?: System.getenv("UNBOUND_BUNDLE_URL"))
    ?.trim()
    ?.takeIf(String::isNotEmpty)

if (bundleURL != null && !bundleURL.matches(Regex("https://[A-Za-z0-9.-]+(:[0-9]+)?/[A-Za-z0-9._~/-]*/"))) {
    throw GradleException("unboundBundleURL must be an https URL ending in /, got $bundleURL")
}
fun gitOutput(vararg arguments: String): String = providers.exec {
    commandLine("git", "-C", repositoryRoot.absolutePath, *arguments)
    isIgnoreExitValue = true
}.standardOutput.asText.get().trim()

fun buildConfigString(value: String): String = "\"" + value.filter { it.isLetterOrDigit() || it in " ._:/()-" } + "\""

val commitHash = gitOutput("rev-parse", "HEAD")
val commitShortHash = gitOutput("rev-parse", "--short", "HEAD")
val commitSubject = gitOutput("log", "-1", "--pretty=format:%s")
val commitBranch = gitOutput("branch", "--show-current").ifEmpty { "detached" }
val pullRequestNumber: String = providers.gradleProperty("unboundPrNumber").orNull
    ?: System.getenv("UNBOUND_PR_NUMBER").orEmpty()
val buildTimestamp: String = ZonedDateTime.now().format(DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss z"))
val signingStoreFile = System.getenv("ANDROID_SIGNING_STORE_FILE")
val signingStorePassword = System.getenv("ANDROID_SIGNING_STORE_PASSWORD")
val signingKeyAlias = System.getenv("ANDROID_SIGNING_KEY_ALIAS")
val signingKeyPassword = System.getenv("ANDROID_SIGNING_KEY_PASSWORD")
val releaseSigningValues = listOf(signingStoreFile, signingStorePassword, signingKeyAlias, signingKeyPassword)
val hasReleaseSigning = releaseSigningValues.all { !it.isNullOrBlank() }

if (releaseSigningValues.any { !it.isNullOrBlank() } && !hasReleaseSigning) {
    throw GradleException("Android release signing requires all ANDROID_SIGNING_* values")
}

android {
    namespace = "app.unbound.android"
    compileSdk = 37
    ndkVersion = "27.3.13750724"

    sourceSets.getByName("main").assets.srcDir(repositoryRoot.resolve("tools/assets/android-icons"))
    sourceSets.getByName("main").assets.srcDir(layout.buildDirectory.dir("generated/animated-icon-assets").get().asFile)

    defaultConfig {
        applicationId = "app.unbound.android"
        minSdk = 28
        targetSdk = 36
        versionCode = resolvedVersionCode
        versionName = packageVersion

        buildConfigField("String", "COMMIT_SHORT_HASH", buildConfigString(commitShortHash))
        buildConfigField("String", "COMMIT_SUBJECT", buildConfigString(commitSubject))
        buildConfigField("String", "COMMIT_BRANCH", buildConfigString(commitBranch))
        buildConfigField("String", "BUILD_TIMESTAMP", buildConfigString(buildTimestamp))
        buildConfigField("boolean", "ATTESTATION_ENABLED", "false")

        externalNativeBuild {
            cmake {
                arguments +=
                    listOf(
                        "-DANDROID_STL=c++_static",
                        "-DANDROID_SUPPORT_FLEXIBLE_PAGE_SIZES=ON",
                        "-DUNBOUND_VERSION=$packageVersion",
                        "-DUNBOUND_PR_NUMBER=${pullRequestNumber.trim()}",
                        "-DUNBOUND_BUNDLE_URL=${bundleURL.orEmpty()}",
                    )
                cppFlags += listOf("-std=c++20", "-fexceptions", "-frtti")
            }
        }

        ndk {
            abiFilters += listOf("armeabi-v7a", "arm64-v8a", "x86_64")
        }
    }

    if (hasReleaseSigning) {
        signingConfigs {
            create("release") {
                storeFile = file(signingStoreFile!!)
                storePassword = signingStorePassword
                keyAlias = signingKeyAlias
                keyPassword = signingKeyPassword
            }
        }
    }

    buildTypes {
        debug {
            externalNativeBuild {
                cmake {
                    arguments +=
                        listOf(
                            "-DCMAKE_C_FLAGS_DEBUG=-O2 -g -fno-limit-debug-info",
                            "-DCMAKE_CXX_FLAGS_DEBUG=-O2 -g -fno-limit-debug-info",
                        )
                }
            }
        }
        release {
            buildConfigField("boolean", "ATTESTATION_ENABLED", "true")
            isMinifyEnabled = true
            proguardFiles("proguard-rules.pro")
            ndk {
                debugSymbolLevel = "FULL"
            }
            signingConfig = signingConfigs.getByName(if (hasReleaseSigning) "release" else "debug")
        }
    }

    externalNativeBuild {
        cmake {
            path = file("src/main/cpp/CMakeLists.txt")
            version = "3.22.1"
        }
    }

    buildFeatures {
        buildConfig = true
    }

    testOptions {
        unitTests.isIncludeAndroidResources = true
        unitTests.all {
            val vectors = repositoryRoot.resolve("core/tests/vectors/crypto-cross-check.txt")
            val nativeFabricVectors = repositoryRoot.resolve("core/tests/vectors/native-fabric-conformance.json")
            it.inputs.file(vectors)
            it.systemProperty("unbound.coreCryptoVectors", vectors.absolutePath)
            it.inputs.file(nativeFabricVectors)
            it.systemProperty("unbound.nativeFabricVectors", nativeFabricVectors.absolutePath)
            val jniSurface = file("src/main/cpp/JniSurface.h")
            it.inputs.file(jniSurface)
            it.systemProperty("unbound.jniSurface", jniSurface.absolutePath)
        }
    }

    packaging {
        jniLibs {
            useLegacyPackaging = true
        }
        resources {
            merges += "META-INF/xposed/*"
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
}

tasks.matching { it.name.matches(Regex("strip\\w*DebugSymbols")) }.configureEach {
    val toolsDirectory = repositoryRoot
    val stripped = outputs.files
    val hash = commitHash
    val version = packageVersion
    val commands = providers
    outputs.cacheIf { false }
    doLast {
        val libraries = stripped.files.firstOrNull { it.resolve("lib").isDirectory }?.resolve("lib")
            ?: throw GradleException("The stripped native libraries were not found")
        commands.exec {
            workingDir = toolsDirectory
            commandLine(
                "go", "run", "./tools", "attest", "stage-elf",
                "--dir", libraries.absolutePath,
                "--commit-hash", hash,
                "--package-version", version,
            )
        }.result.get().assertNormalExitValue()
    }
}

abstract class CopyBootstrapResources : DefaultTask() {
    @get:InputFiles
    abstract val scripts: ConfigurableFileCollection

    @get:OutputDirectory
    abstract val output: DirectoryProperty

    @get:Inject
    abstract val files: FileSystemOperations

    @TaskAction
    fun copy() {
        files.sync {
            from(scripts)
            into(output.dir("js"))
        }
    }
}

abstract class GenerateDiscordShapes : DefaultTask() {
    @get:InputFile
    @get:PathSensitive(PathSensitivity.NONE)
    abstract val shapes: RegularFileProperty

    @get:OutputDirectory
    abstract val output: DirectoryProperty

    @TaskAction
    fun generate() {
        val rules = groovy.json.JsonSlurper().parse(shapes.get().asFile) as Map<*, *>
        val entries = rules.entries.joinToString("") { (name, rule) ->
            val arguments = (rule as Map<*, *>).entries.joinToString(", ") { (key, value) -> "$key = ${literal(value)}" }
            "    ${literal(name)} to DiscordShape($arguments),\n"
        }
        val file = output.get().asFile.resolve("app/unbound/android/DiscordShapeRules.kt")
        file.parentFile.mkdirs()
        file.writeText("package app.unbound.android\n\ninternal val DISCORD_SHAPE_RULES: Map<String, DiscordShape> = mapOf(\n$entries)\n")
    }

    private fun literal(value: Any?): String = when (value) {
        is String -> "\"" + value.flatMap { character ->
            when (character) {
                '\\', '"', '$' -> listOf('\\', character)
                else -> listOf(character)
            }
        }.joinToString("") + "\""

        is Boolean, is Int -> value.toString()

        is List<*> -> value.joinToString(", ", "listOf(", ")") { literal(it) }

        else -> throw GradleException("discord-shapes.json has a value the loader cannot read: $value")
    }
}

val generateDiscordShapes = tasks.register<GenerateDiscordShapes>("generateDiscordShapes") {
    shapes.set(repositoryRoot.resolve("android/discord-shapes.json"))
}

val copyAnimatedIcon = tasks.register<Sync>("copyAnimatedIcon") {
    from(repositoryRoot.resolve("tools/assets/ipa-icons/animated")) {
        include("*60x60@3x.png", "UnboundAnimated.gif", "frames.json")
    }
    into(layout.buildDirectory.dir("generated/animated-icon-assets/animated-icon"))
}
// Lint reads the generated assets directory too, so its model tasks must run after the copy.
tasks.matching { it.name.matches(Regex("(merge|generate)\\w*Assets|\\w*[Ll]int\\w*")) }.configureEach { dependsOn(copyAnimatedIcon) }

val copyBootstrapResources = tasks.register<CopyBootstrapResources>("copyBootstrapResources") {
    scripts.from(fileTree(repositoryRoot.resolve("bootstrap")) { include("*.js") })
}

androidComponents {
    onVariants { variant ->
        variant.sources.assets?.addGeneratedSourceDirectory(copyBootstrapResources, CopyBootstrapResources::output)
        variant.sources.kotlin?.addGeneratedSourceDirectory(generateDiscordShapes, GenerateDiscordShapes::output)
    }
}

kotlin {
    compilerOptions {
        jvmTarget.set(org.jetbrains.kotlin.gradle.dsl.JvmTarget.JVM_17)
    }
}

dependencies {
    compileOnly("io.github.libxposed:api:102.0.0")
    implementation("io.github.libxposed:service:102.0.0")
    testImplementation("junit:junit:4.13.2")
    testImplementation("org.robolectric:robolectric:4.18.1")
}
