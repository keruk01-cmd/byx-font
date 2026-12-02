param([switch]$VerifyOnly)
$ErrorActionPreference = 'Stop'
try {
    $entries = Get-Content -LiteralPath (Join-Path $PSScriptRoot 'fonts.json') -Raw | ConvertFrom-Json
    if ($entries.Count -ne 21) { throw 'Expected exactly 21 fonts.' }
    foreach ($entry in $entries) {
        if ($entry.file -notmatch '^BYXGRID(?:Round|UltraRound)?-[A-Za-z]+\.otf$') { throw 'Invalid font filename.' }
        $source = Join-Path (Join-Path $PSScriptRoot 'Fonts') $entry.file
        if ((Get-FileHash -LiteralPath $source -Algorithm SHA256).Hash -ne $entry.sha256) {
            throw "Font verification failed: $($entry.file). Extract the entire ZIP again."
        }
    }
    if ($VerifyOnly) { Write-Host 'Verified all 21 font files. No fonts installed.'; exit 0 }
    Add-Type @'
using System;
using System.Runtime.InteropServices;
public static class BYXFontInstaller {
    [DllImport("gdi32.dll", CharSet = CharSet.Unicode)]
    public static extern int AddFontResourceEx(string path, uint flags, IntPtr reserved);
    [DllImport("user32.dll", CharSet = CharSet.Unicode, SetLastError = true)]
    public static extern IntPtr SendMessageTimeout(IntPtr window, uint message, UIntPtr wParam, IntPtr lParam, uint flags, uint timeout, out UIntPtr result);
}
'@
    $destination = Join-Path $env:LOCALAPPDATA 'Microsoft\Windows\Fonts'
    $registry = 'HKCU:\Software\Microsoft\Windows NT\CurrentVersion\Fonts'
    New-Item -ItemType Directory -Path $destination -Force | Out-Null
    New-Item -Path $registry -Force | Out-Null
    $count = 0
    foreach ($entry in $entries) {
        $source = Join-Path (Join-Path $PSScriptRoot 'Fonts') $entry.file
        $target = Join-Path $destination $entry.file
        $same = (Test-Path -LiteralPath $target) -and ((Get-FileHash -LiteralPath $target -Algorithm SHA256).Hash -eq $entry.sha256)
        if (-not $same) { Copy-Item -LiteralPath $source -Destination $target -Force }
        New-ItemProperty -Path $registry -Name ($entry.name + ' (OpenType)') -Value $target -PropertyType String -Force | Out-Null
        if ([BYXFontInstaller]::AddFontResourceEx($target, 0, [IntPtr]::Zero) -eq 0) {
            throw "Windows could not load $($entry.file). Close font-using apps and run again."
        }
        $count++
        Write-Host "[$count/21] $($entry.name)"
    }
    $result = [UIntPtr]::Zero
    [void][BYXFontInstaller]::SendMessageTimeout([IntPtr]0xffff, 0x001D, [UIntPtr]::Zero, [IntPtr]::Zero, 2, 1000, [ref]$result)
    Write-Host ''
    Write-Host 'Installed all 21 BYX GRID fonts for this Windows user.' -ForegroundColor Green
    Write-Host 'Restart your design apps to refresh their font lists.'
    exit 0
} catch {
    Write-Host "Installation failed: $($_.Exception.Message)" -ForegroundColor Red
    Write-Host 'Some fonts may already be installed. Resolve the error and run again.'
    exit 1
}
