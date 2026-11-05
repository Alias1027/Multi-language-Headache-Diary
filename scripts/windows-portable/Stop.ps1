$ErrorActionPreference = 'Stop'
$nodePath = Join-Path $PSScriptRoot 'runtime\node.exe'
$serverPath = Join-Path $PSScriptRoot 'project\server\main.mjs'
$pidPath = Join-Path $PSScriptRoot 'data\server.pid'
if (!(Test-Path -LiteralPath $pidPath)) { Write-Host 'No managed service is running.'; exit 0 }
# Match Start.ps1: do not interpret UTF-8 paths using the Windows ANSI code page.
$record = Get-Content -LiteralPath $pidPath -Raw -Encoding UTF8 | ConvertFrom-Json
$running = if ($record.id) { Get-Process -Id $record.id -ErrorAction SilentlyContinue } else { $null }
if ($running) {
  if ($record.executable -ne $nodePath -or $record.server -ne $serverPath -or $running.Path -ne $nodePath -or $running.StartTime.ToUniversalTime().Ticks.ToString() -ne $record.started) { throw 'PID belongs to a different process or package; it was not stopped.' }
  $info=Get-CimInstance Win32_Process -Filter "ProcessId = $($running.Id)"
  $expected='^"?'+[regex]::Escape($nodePath)+'"?\s+"'+[regex]::Escape($serverPath)+'"\s*$'
  if (!$info -or $info.CommandLine -notmatch $expected) { throw 'Server command line could not be verified; the process was not stopped.' }
  Stop-Process -Id $record.id
  if (!$running.WaitForExit(5000)) { throw 'Service has not stopped yet. Please retry.' }
}
Remove-Item -LiteralPath $pidPath
Write-Host 'Stopped. Diary data is preserved.'
