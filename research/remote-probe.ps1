# Records an isolated, finite local probe. Compatible with Windows PowerShell 5.1 and PowerShell 7.
[CmdletBinding()]
param(
    [Parameter(Mandatory = $true)]
    [ValidatePattern('\A[A-Z0-9][A-Z0-9-]{0,39}\z')]
    [string]$RunId,

    [ValidateRange(2, 45)]
    [int]$Steps = 30,

    [ValidateRange(1, 5)]
    [int]$IntervalSeconds = 2
)

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'
$RunId = $RunId.ToUpperInvariant()

$probeFolder = Join-Path ([IO.Path]::GetTempPath()) 'GoogleAIPowerLab-RemoteProbe'
$folder = [IO.Directory]::CreateDirectory($probeFolder)
if (($folder.Attributes -band [IO.FileAttributes]::ReparsePoint) -ne 0) {
    throw 'The isolated probe directory is a link. Use a normal temporary directory.'
}

$logPath = Join-Path $folder.FullName ('probe-' + $RunId + '.ndjson')
try {
    $stream = [IO.File]::Open($logPath, [IO.FileMode]::CreateNew, [IO.FileAccess]::Write, [IO.FileShare]::Read)
} catch {
    if ([IO.File]::Exists($logPath)) {
        throw "Run $RunId already has a log. Keep it and select a new ID for a new trial."
    }
    throw
}

try {
    $clock = [Diagnostics.Stopwatch]::StartNew()
    $encoding = [Text.UTF8Encoding]::new($false)

    function Write-ProbeEvent {
        param([int]$Sequence, [string]$Event)

        $entry = [ordered]@{
            schema = 1
            run_id = $RunId
            sequence = $Sequence
            event = $Event
            utc = [DateTimeOffset]::UtcNow.ToString('o')
            elapsed_ms = $clock.ElapsedMilliseconds
            expected_steps = $Steps
            interval_s = $IntervalSeconds
        }
        $line = ($entry | ConvertTo-Json -Compress) + "`n"
        $bytes = $encoding.GetBytes($line)
        $stream.Write($bytes, 0, $bytes.Length)
        $stream.Flush($true)
        Write-Output ($line.TrimEnd())
    }

    Write-ProbeEvent -Sequence 0 -Event 'start'
    for ($sequence = 1; $sequence -le $Steps; $sequence++) {
        Start-Sleep -Seconds $IntervalSeconds
        Write-ProbeEvent -Sequence $sequence -Event 'step'
    }
    Write-ProbeEvent -Sequence ($Steps + 1) -Event 'complete'
} finally {
    $stream.Dispose()
}
