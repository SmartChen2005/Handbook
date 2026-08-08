param(
  [string]$RepositoryRoot = (Split-Path -Parent $PSScriptRoot)
)

$ErrorActionPreference = "Stop"

$snapshotRoot = Join-Path $RepositoryRoot "snapshots/game2"
$sharedRoot = Join-Path $snapshotRoot "shared"
$tempRoot = Join-Path ([System.IO.Path]::GetTempPath()) ("catwalk-timeline-" + [guid]::NewGuid().ToString("N"))

$milestones = @(
  @{ Id = "m02-keyboard-takeover"; Commit = "20bc407"; Launch = "pages/game2.html"; Paths = @("pages/game2.html", "scripts/game2.js", "styles/game2.css") },
  @{ Id = "m03-paw-storm"; Commit = "d3352d8"; Launch = "pages/game2.html"; Paths = @("pages/game2.html", "scripts/game2.js", "styles/game2.css") },
  @{ Id = "m04-cat-skills"; Commit = "d80d086"; Launch = "pages/game2.html"; Paths = @("pages/game2.html", "scripts/game2.js", "styles/game2.css") },
  @{ Id = "m05-level-gallery"; Commit = "f11bf4c"; Launch = "pages/game2.html"; Paths = @("pages/game2.html", "scripts/game2-level-data.js", "scripts/game2.js", "styles/game2.css") },
  @{ Id = "m09-single-route-editor"; Commit = "ee96983"; Launch = "pages/game2-playtest.html"; Route = $true; Paths = @("pages/game2.html", "pages/game2-editor.html", "pages/game2-playtest.html", "scripts/game2.js", "scripts/game2-editor-model.js", "scripts/game2-editor.js", "scripts/game2-level-data.js", "scripts/game2-playtest-model.js", "scripts/game2-playtest.js", "styles/game2.css", "styles/game2-editor.css", "styles/game2-playtest.css", "data/game2/catwalk-single-route.json") },
  @{ Id = "m10-pixel-street"; Commit = "54194d7"; Launch = "pages/game2-playtest.html"; Route = $true; Paths = @("pages/game2.html", "pages/game2-editor.html", "pages/game2-playtest.html", "scripts/game2.js", "scripts/game2-editor-model.js", "scripts/game2-editor.js", "scripts/game2-level-data.js", "scripts/game2-playtest-model.js", "scripts/game2-playtest.js", "styles/game2.css", "styles/game2-editor.css", "styles/game2-playtest.css", "data/game2/catwalk-single-route.json", "assets/game2/art") },
  @{ Id = "m11-desktop-hardware"; Commit = "ad3c56a"; Launch = "pages/game2-playtest.html"; Route = $true; Paths = @("pages/game2.html", "pages/game2-editor.html", "pages/game2-playtest.html", "scripts/game2.js", "scripts/game2-editor-model.js", "scripts/game2-editor.js", "scripts/game2-level-data.js", "scripts/game2-playtest-model.js", "scripts/game2-playtest.js", "styles/game2.css", "styles/game2-editor.css", "styles/game2-playtest.css", "data/game2/catwalk-single-route.json", "assets/game2/art") },
  @{ Id = "m12-persistent-mocha"; Commit = "68d6f95"; Launch = "pages/game2-playtest.html"; Route = $true; Paths = @("pages/game2.html", "pages/game2-editor.html", "pages/game2-playtest.html", "scripts/game2.js", "scripts/game2-editor-model.js", "scripts/game2-editor.js", "scripts/game2-level-data.js", "scripts/game2-playtest-model.js", "scripts/game2-playtest.js", "scripts/game2-world-cat.js", "styles/game2.css", "styles/game2-editor.css", "styles/game2-playtest.css", "data/game2/catwalk-single-route.json", "assets/game2/art") },
  @{ Id = "m13-main-menu"; Commit = "9c8eab8"; Launch = "pages/game2.html"; Route = $true; Paths = @("pages/game2.html", "pages/game2-gallery.html", "pages/game2-editor.html", "pages/game2-playtest.html", "scripts/game2-menu.js", "scripts/game2.js", "scripts/game2-editor-model.js", "scripts/game2-editor.js", "scripts/game2-level-data.js", "scripts/game2-playtest-model.js", "scripts/game2-playtest.js", "scripts/game2-world-cat.js", "styles/game2-menu.css", "styles/game2.css", "styles/game2-editor.css", "styles/game2-playtest.css", "data/game2/catwalk-single-route.json", "assets/game2/art") }
)

$retiredSnapshots = @("m01-foundation", "m06-revised-controls", "m07-yarn-and-mice", "m08-alley-threats")

function Export-GitPaths {
  param(
    [string]$Commit,
    [string[]]$Paths,
    [string]$Destination,
    [string]$ArchiveName
  )

  $archivePath = Join-Path $tempRoot $ArchiveName
  & git -C $RepositoryRoot archive --format=zip --output=$archivePath $Commit -- @Paths
  if ($LASTEXITCODE -ne 0) {
    throw "git archive failed for $Commit"
  }
  New-Item -ItemType Directory -Force -Path $Destination | Out-Null
  Expand-Archive -LiteralPath $archivePath -DestinationPath $Destination -Force
}

function Write-Utf8NoBom {
  param([string]$FilePath, [string]$Value)
  [System.IO.File]::WriteAllText($FilePath, $Value, [System.Text.UTF8Encoding]::new($false))
}

function Read-Utf8 {
  param([string]$FilePath)
  return [System.IO.File]::ReadAllText($FilePath, [System.Text.Encoding]::UTF8)
}

function Update-SnapshotHtml {
  param([string]$FilePath)

  if (-not (Test-Path -LiteralPath $FilePath)) {
    return
  }

  $html = Read-Utf8 -FilePath $FilePath
  $html = $html.Replace('../assets/game2/vendor/phaser.min.js', '../../shared/phaser.min.js')
  $html = $html.Replace('href="../index.html"', 'href="../../../../index.html" target="_top"')
  $html = $html.Replace('href="./game2-timeline.html"', 'href="../../../../pages/game2-timeline.html" target="_top"')
  Write-Utf8NoBom -FilePath $FilePath -Value $html
}

try {
  New-Item -ItemType Directory -Force -Path $tempRoot, $snapshotRoot, $sharedRoot | Out-Null

  foreach ($retiredId in $retiredSnapshots) {
    $retiredPath = [System.IO.Path]::GetFullPath((Join-Path $snapshotRoot $retiredId))
    $verifiedRoot = [System.IO.Path]::GetFullPath($snapshotRoot) + [System.IO.Path]::DirectorySeparatorChar
    if ($retiredPath.StartsWith($verifiedRoot, [System.StringComparison]::OrdinalIgnoreCase) -and (Test-Path -LiteralPath $retiredPath)) {
      Remove-Item -LiteralPath $retiredPath -Recurse -Force
    }
  }

  $sharedExtract = Join-Path $tempRoot "shared-extract"
  Export-GitPaths -Commit "20bc407" -Paths @("assets/game2/vendor/phaser.min.js") -Destination $sharedExtract -ArchiveName "shared.zip"
  Copy-Item -LiteralPath (Join-Path $sharedExtract "assets/game2/vendor/phaser.min.js") -Destination (Join-Path $sharedRoot "phaser.min.js") -Force

  foreach ($milestone in $milestones) {
    $destination = Join-Path $snapshotRoot $milestone.Id
    Export-GitPaths -Commit $milestone.Commit -Paths $milestone.Paths -Destination $destination -ArchiveName ($milestone.Id + ".zip")

    Get-ChildItem -LiteralPath (Join-Path $destination "pages") -Filter "*.html" | ForEach-Object {
      Update-SnapshotHtml -FilePath $_.FullName
    }

    if (-not $milestone.Route) {
      Get-ChildItem -LiteralPath (Join-Path $destination "pages") -Filter "*.html" | ForEach-Object {
        $html = Read-Utf8 -FilePath $_.FullName
        $html = $html.Replace('href="./game2-editor.html"', 'href="../../../../pages/game2-editor.html" target="_top"')
        $html = $html.Replace('href="./game2-playtest.html"', 'href="../../../../pages/game2-playtest.html" target="_top"')
        Write-Utf8NoBom -FilePath $_.FullName -Value $html
      }
    }

    if ($milestone.Route) {
      $storageKey = "catwalk-timeline-snapshot-" + $milestone.Id
      foreach ($scriptName in @("game2-editor.js", "game2-playtest.js")) {
        $scriptPath = Join-Path $destination ("scripts/" + $scriptName)
        $script = Read-Utf8 -FilePath $scriptPath
        $script = $script.Replace('catwalk-single-route-editor-v1', $storageKey)
        Write-Utf8NoBom -FilePath $scriptPath -Value $script
      }

      $routePath = Join-Path $destination "data/game2/catwalk-single-route.json"
      $routeBytes = [System.Text.Encoding]::UTF8.GetBytes((Read-Utf8 -FilePath $routePath))
      $routeBase64 = [Convert]::ToBase64String($routeBytes)
      $seedScript = @"
(() => {
  const storageKey = "$storageKey";
  const routeJson = decodeURIComponent(escape(atob("$routeBase64")));
  localStorage.setItem(storageKey, routeJson);
})();
"@
      Write-Utf8NoBom -FilePath (Join-Path $destination "scripts/snapshot-route.js") -Value $seedScript

      foreach ($pageName in @("game2-editor.html", "game2-playtest.html")) {
        $pagePath = Join-Path $destination ("pages/" + $pageName)
        $page = Read-Utf8 -FilePath $pagePath
        $page = $page.Replace('    <script src="../scripts/game2-level-data.js', "    <script src=`"../scripts/snapshot-route.js`"></script>`r`n    <script src=`"../scripts/game2-level-data.js")
        Write-Utf8NoBom -FilePath $pagePath -Value $page
      }
    }

    $metadata = [ordered]@{
      milestone = $milestone.Id
      commit = $milestone.Commit
      launch = $milestone.Launch
      generatedAt = "deterministic-export"
    } | ConvertTo-Json
    Write-Utf8NoBom -FilePath (Join-Path $destination "snapshot.json") -Value $metadata
  }
}
finally {
  if (Test-Path -LiteralPath $tempRoot) {
    Remove-Item -LiteralPath $tempRoot -Recurse -Force
  }
}

Write-Host "Generated $($milestones.Count) distinct Catwalk timeline snapshots in $snapshotRoot"
