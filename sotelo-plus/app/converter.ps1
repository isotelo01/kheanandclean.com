<# : Sotelo Plus Converter
@echo off
title Sotelo Plus Converter
set "SPFILE=%~f0"
powershell -NoProfile -ExecutionPolicy Bypass -Command "Invoke-Expression ([IO.File]::ReadAllText($env:SPFILE))"
echo.
pause
exit /b
#>
# Turns big movie files into MP4s for Sotelo Plus. It gets them from the server PC and sends them back. Keep this window open.
$Where = @(@@ADDRESSES@@); $Key = '@@KEY@@'
$ErrorActionPreference = 'Stop'; $ProgressPreference = 'SilentlyContinue'
$Win = ($env:OS -eq 'Windows_NT'); $Mine = Join-Path $(if ($Win) { $env:LOCALAPPDATA } else { [IO.Path]::GetTempPath() }) 'SoteloPlusConverter'
[void][IO.Directory]::CreateDirectory($Mine)
$Zip = 'https://github.com/GyanD/codexffmpeg/releases/download/7.1.1/ffmpeg-7.1.1-essentials_build.zip'; $Sum = '04861D3339C5EBE38B56C19A15CF2C0CC97F5DE4FA8910E4D47E5E6404E4A2D4'
$FF = if ($env:SP_FFMPEG) { $env:SP_FFMPEG } else { Join-Path $Mine 'ffmpeg.exe' }; $Curl = if ($Win) { 'curl.exe' } else { 'curl' }

function Say($t, $c = 'White') { Write-Host $t -ForegroundColor $c }
function Ask($what, $b) { Invoke-RestMethod -UseBasicParsing -Method Post -TimeoutSec 20 -Uri "http://$script:At/helper/$Key/$what" -ContentType 'application/json' -Body (ConvertTo-Json $b -Compress) }

Say 'Sotelo Plus Converter' Yellow
Say 'Keep this window open. Pick the movies in Sotelo Plus, on the Back end, under Convert movies.'
Say ''

# The part that does the converting (ffmpeg, free). Downloaded once, and checked.
if (-not (Test-Path -LiteralPath $FF)) {
  Say 'First time: getting the converter, about 92 MB...'
  [Net.ServicePointManager]::SecurityProtocol = [Net.ServicePointManager]::SecurityProtocol -bor [Net.SecurityProtocolType]::Tls12
  $z = Join-Path $Mine 'ffmpeg.zip'
  try {
    Invoke-WebRequest -UseBasicParsing -Uri $Zip -OutFile $z
    if ((Get-FileHash -LiteralPath $z -Algorithm SHA256).Hash -ne $Sum) { throw 'The download was damaged. Close this and open it again.' }
    Add-Type -AssemblyName System.IO.Compression.FileSystem
    $a = [IO.Compression.ZipFile]::OpenRead($z)
    try { $e = $a.Entries | Where-Object { $_.FullName -like '*/bin/ffmpeg.exe' } | Select-Object -First 1; [IO.Compression.ZipFileExtensions]::ExtractToFile($e, "$FF.new", $true) } finally { $a.Dispose() }
    Move-Item -LiteralPath "$FF.new" -Destination $FF -Force
  } catch { Say "It didn't download: $($_.Exception.Message)" Red; return } finally { if (Test-Path -LiteralPath $z) { Remove-Item -LiteralPath $z -Force } }
}
# Keeps the PC from going to sleep while this window is open.
if ($Win) { try { Add-Type -Namespace SP -Name Awake -MemberDefinition '[DllImport("kernel32.dll")] public static extern uint SetThreadExecutionState(uint f);'; [void][SP.Awake]::SetThreadExecutionState([uint32]2147483649) } catch { } }

function Convert-One($j) {
  $out = Join-Path $Mine "$($j.id).mp4"; $src = "http://$script:At/helper/$Key/src/$($j.id)/movie"; $t0 = Get-Date
  Say "$($j.n)" Yellow
  $v = if ($j.same) { '-c:v copy' } else { '-c:v libx264 -preset fast -crf 20 -pix_fmt yuv420p -vf "bwdif=mode=send_frame:deint=interlaced,scale=trunc(iw*sar/2)*2:trunc(ih/2)*2,setsar=1,scale=''min(1920,iw)'':-2"' }
  $s = if ($j.aac) { '-c:a copy' } else { '-c:a aac -ac 2 -b:a 192k' }
  $i = New-Object Diagnostics.ProcessStartInfo; $i.FileName = $FF; $i.UseShellExecute = $false; $i.RedirectStandardOutput = $true
  $i.Arguments = "-y -nostdin -v error -progress pipe:1 -reconnect 1 -reconnect_streamed 1 -reconnect_delay_max 30 -i `"$src`" -map 0:v:0 -map 0:a:0? $v $s -sn -dn -map_chapters 0 -movflags +faststart `"$out`""
  $p = [Diagnostics.Process]::Start($i); $last = Get-Date; $stop = $false
  try {
    try { $p.PriorityClass = 'BelowNormal' } catch { }
    while ($null -ne ($line = $p.StandardOutput.ReadLine())) {
      if ($line -match '^out_time_(?:us|ms)=(\d+)' -and $j.t -gt 0) { $pc = [Math]::Min(99, [Math]::Floor([double]$Matches[1] / 10000 / $j.t))
        if (((Get-Date) - $last).TotalSeconds -ge 3) { $last = Get-Date; Write-Host -NoNewline "`r  $pc%   "; try { $r = Ask "at/$($j.id)" @{ pc = $pc }; if ($r.stop) { $stop = $true; $p.Kill(); break } } catch { } } }
    }
    $p.WaitForExit()
  } finally { if (-not $p.HasExited) { $p.Kill() } }
  Write-Host -NoNewline "`r"
  if ($stop) { Say '  Stopped.'; if (Test-Path -LiteralPath $out) { Remove-Item -LiteralPath $out -Force }; return }
  if ($p.ExitCode -ne 0 -or -not (Test-Path -LiteralPath $out)) { Say '  This one did not convert.' Red; try { [void](Ask "at/$($j.id)" @{ bad = 1 }) } catch { }; if (Test-Path -LiteralPath $out) { Remove-Item -LiteralPath $out -Force }; return }
  $mb = [Math]::Round((Get-Item -LiteralPath $out).Length / 1MB); Say "  Converted, $mb MB. Sending it back..."
  $ErrorActionPreference = 'Continue'; $sent = $false
  for ($n = 0; $n -lt 3 -and -not $sent; $n++) { $said = & $Curl -s -S --max-time 14400 -w '%{http_code}' -T $out "http://$script:At/helper/$Key/out/$($j.id)"; $sent = "$said" -match '200$'; if (-not $sent) { if ("$said" -match '409$') { break }; Start-Sleep 10 } }
  Remove-Item -LiteralPath $out -Force
  if ($sent) { Say ("  Done in {0} minutes. It's in Sotelo Plus." -f [Math]::Max(1, [Math]::Round(((Get-Date) - $t0).TotalMinutes))) Green } else { Say "  It didn't go back: $said" Red }
}

# Finds the server PC, then waits for movies.
$script:At = $null; $told = ''
while ($true) {
  $j = $null; $ok = $false
  foreach ($a in @(@($script:At) + $Where | Where-Object { $_ } | Select-Object -Unique)) { $script:At = $a; try { $j = Ask 'next' @{ pc = [Environment]::MachineName }; $ok = $true; break } catch { if ($_.Exception.Response -and [int]$_.Exception.Response.StatusCode -eq 404) { Say 'This copy is old. Download it again from the Back end.' Red; return } } }
  $now = if ($ok) { 'ready' } else { 'gone' }
  if ($j.id) { $told = ''; try { Convert-One $j } catch { Say "  Something went wrong: $($_.Exception.Message)" Red; try { [void](Ask "at/$($j.id)" @{ bad = 1 }) } catch { }; Start-Sleep 5 }; if ($env:SP_ONCE) { return }; continue }
  if ($now -ne $told) { $told = $now; if ($ok) { Say 'Ready. Waiting for movies.' Green } else { Say "Can't reach the server PC. It keeps trying. Is this PC on the home network?" Red } }
  Start-Sleep 5
}
