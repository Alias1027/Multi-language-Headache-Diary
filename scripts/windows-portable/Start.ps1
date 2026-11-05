param([ValidateRange(1024,65535)][int]$Port=8765, [switch]$NoBrowser)
$ErrorActionPreference = 'Stop'
$bundleRoot = [IO.Path]::GetFullPath($PSScriptRoot)
$nodePath = Join-Path $bundleRoot 'runtime\node.exe'
$serverPath = Join-Path $bundleRoot 'project\server\main.mjs'
$dataPath = Join-Path $bundleRoot 'data'
$pidPath = Join-Path $dataPath 'server.pid'
$url = "http://127.0.0.1:$Port"
if (!(Test-Path -LiteralPath $nodePath) -or !(Test-Path -LiteralPath $serverPath)) { throw 'Missing runtime or project. Extract the complete ZIP before starting.' }
function Get-LocalHealth {
  $request=[Net.HttpWebRequest]::Create("$url/api/health")
  $request.Proxy=$null; $request.Timeout=1000
  $response=$request.GetResponse()
  try { $reader=[IO.StreamReader]::new($response.GetResponseStream()); try { return ($reader.ReadToEnd() | ConvertFrom-Json) } finally { $reader.Dispose() } } finally { $response.Dispose() }
}
function Assert-OwnedProcess($record, $running) {
  if ($record.executable -ne $nodePath -or $record.server -ne $serverPath -or $running.Path -ne $nodePath -or $running.StartTime.ToUniversalTime().Ticks.ToString() -ne $record.started) { throw 'PID belongs to a different process or package; it was not changed.' }
  $info=Get-CimInstance Win32_Process -Filter "ProcessId = $($running.Id)"
  $expected='^"?'+[regex]::Escape($nodePath)+'"?\s+"'+[regex]::Escape($serverPath)+'"\s*$'
  if (!$info -or $info.CommandLine -notmatch $expected) { throw 'Server command line could not be verified; the process was not changed.' }
}
New-Item -ItemType Directory -Force -Path $dataPath | Out-Null
$hashProvider=[Security.Cryptography.SHA256]::Create()
try { $lockId=[BitConverter]::ToString($hashProvider.ComputeHash([Text.Encoding]::UTF8.GetBytes($bundleRoot.ToLowerInvariant()))).Replace('-','') } finally { $hashProvider.Dispose() }
$launchMutex=[Threading.Mutex]::new($false,('Local\HeadacheDiary.Start.'+$lockId))
$hasLaunchLock=$false
try {
try { $hasLaunchLock=$launchMutex.WaitOne(30000) } catch [Threading.AbandonedMutexException] { $hasLaunchLock=$true }
if (!$hasLaunchLock) { throw 'Another startup is still in progress. Please retry shortly.' }
if (Test-Path -LiteralPath $pidPath) {
  # Explicit UTF-8 supports PID records written by both PowerShell 5.1 and 7,
  # including non-ASCII bundle paths and UTF-8 files without a BOM.
  $record = Get-Content -LiteralPath $pidPath -Raw -Encoding UTF8 | ConvertFrom-Json
  $running = if ($record.id) { Get-Process -Id $record.id -ErrorAction SilentlyContinue } else { $null }
  if ($running -and $running.Path -eq $nodePath -and $running.StartTime.ToUniversalTime().Ticks.ToString() -eq $record.started) {
    Assert-OwnedProcess $record $running
    $recordPort=if ($record.port) { [int]$record.port } else { 8765 }
    if ($recordPort -ne $Port) { throw "This package is already running on port $recordPort. Stop it before changing ports." }
    $health=Get-LocalHealth
    if (!$health.ok) { throw 'The managed service is not ready. See data/server-error.log.' }
    if (!$NoBrowser) { Start-Process $url }
    Write-Host "Already running: $url"
    exit 0
  }
  if ($running) { throw 'PID belongs to a different process or package; it was not changed.' }
  Remove-Item -LiteralPath $pidPath
}
# Check any TCP listener, including programs without an /api/health endpoint.
$probe=[Net.Sockets.TcpListener]::new([Net.IPAddress]::Loopback,$Port)
try { $probe.ExclusiveAddressUse=$true; $probe.Start() }
catch { throw "Port $Port is already in use. Stop the other application or use Start.ps1 -Port <free-port>." }
finally { $probe.Stop() }
$previousData=$env:HD_DATA_DIR; $previousPort=$env:PORT
try {
  $env:HD_DATA_DIR=$dataPath; $env:PORT=$Port.ToString()
  $process=Start-Process -FilePath $nodePath -ArgumentList ('"'+$serverPath+'"') -WorkingDirectory (Join-Path $bundleRoot 'project') -WindowStyle Hidden -PassThru -RedirectStandardOutput (Join-Path $dataPath 'server.log') -RedirectStandardError (Join-Path $dataPath 'server-error.log')
} finally { $env:HD_DATA_DIR=$previousData; $env:PORT=$previousPort }
$record=@{id=$process.Id; started=$process.StartTime.ToUniversalTime().Ticks.ToString(); executable=$nodePath; server=$serverPath; port=$Port}
$record | ConvertTo-Json | Set-Content -LiteralPath $pidPath -Encoding UTF8
try {
  $health=$null
  for ($attempt=0; $attempt -lt 40; $attempt++) {
    Start-Sleep -Milliseconds 200; $process.Refresh()
    if ($process.HasExited) { throw 'Application stopped. See data/server-error.log.' }
    try { $health=Get-LocalHealth; if ($health.ok) { break } } catch { $health=$null }
  }
  if (!$health.ok) { throw 'Application did not become ready. See data/server-error.log.' }
} catch {
  $running=Get-Process -Id $process.Id -ErrorAction SilentlyContinue
  if ($running) { Assert-OwnedProcess $record $running; Stop-Process -Id $running.Id; $running.WaitForExit(5000) | Out-Null }
  if (Test-Path -LiteralPath $pidPath) { Remove-Item -LiteralPath $pidPath }
  throw
}
Write-Host "Headache Diary Lab: $url"
Write-Host 'Local experimental app. Double-click Stop.cmd when finished.'
if (!$NoBrowser) { Start-Process $url }
} finally { if ($hasLaunchLock) { $launchMutex.ReleaseMutex() }; $launchMutex.Dispose() }

