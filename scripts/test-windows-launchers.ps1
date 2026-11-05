param(
  [Parameter(Mandatory=$true)][string]$NodePath,
  [Parameter(Mandatory=$true)][string]$Destination
)
$ErrorActionPreference='Stop'
if ($env:OS -ne 'Windows_NT') { throw 'This check requires Windows.' }
$testRoot=[IO.Path]::GetFullPath($Destination)
if (Test-Path -LiteralPath $testRoot) { throw 'Use a new empty test destination; existing files are never removed.' }
$node=(Get-Item -LiteralPath $NodePath).FullName
$source=[IO.Path]::GetFullPath((Join-Path $PSScriptRoot '..'))
if ($testRoot -eq $source -or $testRoot.StartsWith($source.TrimEnd('\')+'\',[StringComparison]::OrdinalIgnoreCase)) { throw 'Test output must be outside source.' }
$bundle=Join-Path $testRoot '头痛日记 disposable bundle'
& $node (Join-Path $PSScriptRoot 'prepare-release.mjs') $bundle
if ($LASTEXITCODE -ne 0) { throw 'Source preparation failed.' }
New-Item -ItemType Directory -Path (Join-Path $bundle 'runtime') | Out-Null
Copy-Item -LiteralPath $node -Destination (Join-Path $bundle 'runtime\node.exe')
foreach ($name in @('Start.ps1','Start.cmd','Stop.ps1','Stop.cmd','Test.cmd')) {
  Copy-Item -LiteralPath (Join-Path $PSScriptRoot ('windows-portable\'+$name)) -Destination (Join-Path $bundle $name)
}
& (Join-Path $PSScriptRoot 'test-portable.ps1') -Bundle $bundle -EvidenceDirectory (Join-Path $testRoot 'evidence')
