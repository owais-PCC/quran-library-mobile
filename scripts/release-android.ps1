# Builds the signed Play Store bundle. On first run it also creates the upload key,
# asking you for a password. Run from the project folder:
#   powershell -ExecutionPolicy Bypass -File scripts\release-android.ps1
$ErrorActionPreference = "Stop"
Set-Location (Split-Path $PSScriptRoot -Parent)

if (-not $env:JAVA_HOME) {
    $env:JAVA_HOME = (Get-ChildItem "C:\Program Files\Eclipse Adoptium" | Select-Object -First 1).FullName
}
$keytool = Join-Path $env:JAVA_HOME "bin\keytool.exe"
$properties = "android\keystore.properties"
# Outside the project, so it cannot be committed or deleted with a fresh clone.
$keystore = Join-Path $env:USERPROFILE "quran-library-keys\upload.jks"

function Read-Password($prompt) {
    $secure = Read-Host $prompt -AsSecureString
    [Runtime.InteropServices.Marshal]::PtrToStringAuto([Runtime.InteropServices.Marshal]::SecureStringToBSTR($secure))
}

if (-not (Test-Path $properties)) {
    if (Test-Path $keystore) {
        $password = Read-Password "Password for the existing key $keystore"
    } else {
        Write-Host "Creating your upload key. Choose a password of at least 6 characters and save it in a password manager."
        $password = Read-Password "New password"
        if ($password -ne (Read-Password "Repeat it")) { throw "The passwords do not match." }
    }
    # Java reads the properties file as Latin-1.
    if ($password.Length -lt 6 -or $password -match "[^\x20-\x7E]") { throw "Use 6 or more plain English letters, digits or symbols." }

    $env:QL_KEY_PASSWORD = $password
    try {
        if (-not (Test-Path $keystore)) {
            New-Item -ItemType Directory -Force (Split-Path $keystore) | Out-Null
            & $keytool -genkeypair -keystore $keystore -storetype PKCS12 -alias upload -keyalg RSA -keysize 2048 `
                -validity 10000 -dname "CN=Quran Library, O=Tezz Technologies" -storepass:env QL_KEY_PASSWORD -keypass:env QL_KEY_PASSWORD
            if ($LASTEXITCODE -ne 0) { throw "keytool could not create the key." }
        }
        & $keytool -list -keystore $keystore -alias upload -storepass:env QL_KEY_PASSWORD | Out-Null
        if ($LASTEXITCODE -ne 0) { throw "Wrong password for $keystore." }
    } finally {
        Remove-Item Env:QL_KEY_PASSWORD
    }

    $escaped = $password.Replace("\", "\\")
    if ($escaped.StartsWith(" ")) { $escaped = "\" + $escaped }
    @(
        "storeFile=$($keystore.Replace('\', '/'))"
        "storePassword=$escaped"
        "keyAlias=upload"
        "keyPassword=$escaped"
    ) | Set-Content $properties -Encoding Ascii
}

# npm and gradle write warnings to stderr; only their exit codes matter.
$ErrorActionPreference = "Continue"
$env:NODE_OPTIONS = "--max-old-space-size=4096"  # the web build can run out of memory without it
npm run build:android
if ($LASTEXITCODE -ne 0) { throw "Web build failed." }
Set-Location android
.\gradlew.bat bundleRelease
if ($LASTEXITCODE -ne 0) { throw "Android build failed." }
Set-Location ..

$bundle = "android\app\build\outputs\bundle\release\app-release.aab"
Write-Host "`nUpload this to Play Console: $((Resolve-Path $bundle).Path)"
Write-Host "Keep safe (and back up): $keystore and its password."
Write-Host "Key fingerprint, for Firebase sign-in:"
& $keytool -printcert -jarfile $bundle | Select-String "SHA1:"
