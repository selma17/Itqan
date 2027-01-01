# A lancer une seule fois dans C:\Itqan-PlayStore, apres le git checkout.
# Ajoute l'icone et la couleur des notifications au dossier android/ du PC,
# et la regle R8 qui garde le module de notifications intact dans le build de production.
$ErrorActionPreference = 'Stop'
$main = Join-Path (Get-Location) 'android\app\src\main'
$dir = Join-Path $main 'res\drawable-xxxhdpi'
New-Item -ItemType Directory -Force $dir | Out-Null
Copy-Item 'assets\notificationIcon.png' (Join-Path $dir 'notification_icon.png') -Force

$colors = Join-Path $main 'res\values\colors.xml'
$t = [IO.File]::ReadAllText($colors)
if (-not $t.Contains('notification_icon_color')) {
  $t = $t.Replace('</resources>', "  <color name=`"notification_icon_color`">#245A3A</color>`n</resources>")
  [IO.File]::WriteAllText($colors, $t)
}

$manifest = Join-Path $main 'AndroidManifest.xml'
$t = [IO.File]::ReadAllText($manifest)
if (-not $t.Contains('expo.modules.notifications.default_notification_icon')) {
  $add = "    <meta-data android:name=`"expo.modules.notifications.default_notification_color`" android:resource=`"@color/notification_icon_color`"/>`n" +
         "    <meta-data android:name=`"expo.modules.notifications.default_notification_icon`" android:resource=`"@drawable/notification_icon`"/>`n  "
  $t = $t.Replace('</application>', $add + '</application>')
  [IO.File]::WriteAllText($manifest, $t)
}
$rules = 'android\app\proguard-rules.pro'
$rules = Join-Path (Get-Location) $rules
$t = [IO.File]::ReadAllText($rules)
if (-not $t.Contains('expo.modules.notifications')) {
  [IO.File]::WriteAllText($rules, $t.TrimEnd() + "`n-keep class expo.modules.notifications.** { *; }`n")
}
Write-Host 'OK : icone et couleur des notifications en place.'
