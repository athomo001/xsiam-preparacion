# Autor: Athan Espinoza — XSIAM Analyst Lab (https://github.com/athomo001/xsiam-preparacion)
# Transcribe (OCR) las imágenes de data/study_img con el OCR integrado de Windows (sin instalar nada).
# Uso (Windows PowerShell 5.1, no pwsh 7):
#   python tools/ocr_upscale.py data/study_img %TEMP%\ocr_up        (amplía las imágenes chicas para leer mejor)
#   powershell -ExecutionPolicy Bypass -File tools/ocr_images.ps1 -ImgDir %TEMP%\ocr_up -OutFile %TEMP%\ocr.json
# Luego convierte ocr.json a data/ocr_images.json ({ hash: [líneas] }) y ejecuta node tools/build_study.js
param([string]$ImgDir, [string]$OutFile)
Add-Type -AssemblyName System.Runtime.WindowsRuntime
$null = [Windows.Media.Ocr.OcrEngine, Windows.Foundation, ContentType = WindowsRuntime]
$null = [Windows.Graphics.Imaging.BitmapDecoder, Windows.Graphics, ContentType = WindowsRuntime]
$null = [Windows.Storage.StorageFile, Windows.Storage, ContentType = WindowsRuntime]
$asTask = ([System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object { $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation`1' })[0]
function Await($op, [Type]$t) { $m = $asTask.MakeGenericMethod($t); $task = $m.Invoke($null, @($op)); $task.Wait(-1) | Out-Null; $task.Result }
$lang = [Windows.Media.Ocr.OcrEngine]::AvailableRecognizerLanguages | Where-Object { $_.LanguageTag -eq 'es-MX' } | Select-Object -First 1
$engine = [Windows.Media.Ocr.OcrEngine]::TryCreateFromLanguage($lang)
$out = @{}
$files = Get-ChildItem -Path $ImgDir -File
$i = 0
foreach ($f in $files) {
  $i++
  try {
    $sf = Await ([Windows.Storage.StorageFile]::GetFileFromPathAsync($f.FullName)) ([Windows.Storage.StorageFile])
    $stream = Await ($sf.OpenAsync([Windows.Storage.FileAccessMode]::Read)) ([Windows.Storage.Streams.IRandomAccessStream])
    $dec = Await ([Windows.Graphics.Imaging.BitmapDecoder]::CreateAsync($stream)) ([Windows.Graphics.Imaging.BitmapDecoder])
    $bmp = Await ($dec.GetSoftwareBitmapAsync()) ([Windows.Graphics.Imaging.SoftwareBitmap])
    if ($bmp.PixelWidth -gt [Windows.Media.Ocr.OcrEngine]::MaxImageDimension -or $bmp.PixelHeight -gt [Windows.Media.Ocr.OcrEngine]::MaxImageDimension) { $out[$f.Name] = @{ w = $bmp.PixelWidth; h = $bmp.PixelHeight; lines = @(); skipped = $true }; $stream.Dispose(); continue }
    $res = Await ($engine.RecognizeAsync($bmp)) ([Windows.Media.Ocr.OcrResult])
    $lines = @($res.Lines | ForEach-Object { $_.Text })
    $out[$f.Name] = @{ w = $bmp.PixelWidth; h = $bmp.PixelHeight; lines = $lines }
    $stream.Dispose()
  } catch { $out[$f.Name] = @{ error = ($_.Exception.Message + " @ " + $_.InvocationInfo.Line.Trim()) } }
  if ($i % 100 -eq 0) { Write-Host "$i / $($files.Count)" }
}
$out | ConvertTo-Json -Depth 5 -Compress | Set-Content -Path $OutFile -Encoding UTF8
Write-Host "done $i"
