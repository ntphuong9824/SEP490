Add-Type -AssemblyName System.IO.Compression.FileSystem
$zipPath = "D:\SEP490\CareBridge\Document\02_Requirements\Report1_Project Introduction.docx"
$zip = [System.IO.Compression.ZipFile]::OpenRead($zipPath)
$entry = $zip.Entries | Where-Object { $_.Name -eq "document.xml" }
$stream = $entry.Open()
$reader = New-Object System.IO.StreamReader($stream)
$content = $reader.ReadToEnd()
$reader.Close()
$zip.Dispose()
$text = $content -replace '<[^>]+>', ' '
$text = $text -replace '\s+', ' '
$text | Out-File -FilePath "D:\SEP490\CareBridge\Document\02_Requirements\extracted_text.txt" -Encoding UTF8
Write-Host "Done. Length: $($text.Length)"
