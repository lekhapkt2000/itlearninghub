<#
.SYNOPSIS
  Biên dịch các sơ đồ TikZ trong thư mục này thành SVG và nhúng vào trang bài học.

  Trong HTML, mỗi sơ đồ là một thẻ rỗng (hoặc đã có SVG cũ):
    <div class="er-diagram" data-diagram="is201-w2-include" role="img" aria-label="..."></div>
  Tên lấy từ dòng "%% diagram: <tên>" ngay trước mỗi tikzpicture. Trang trong
  en/ dùng nhãn tiếng Anh, còn lại dùng tiếng Việt.

.EXAMPLE
  ./tools/diagrams/build.ps1
  ./tools/diagrams/build.ps1 -TexBin C:\TinyTeX\bin\windows

  Cần TinyTeX/TeX Live với: tlmgr install dvisvgm pgf standalone xkeyval
  Font (giấy phép OFL) tự tải về .fonts/ ở lần chạy đầu.
#>
param([string]$TexBin = '', [string]$FontDir = "$PSScriptRoot\.fonts", [string]$OutDir = "$PSScriptRoot\.build")
$ErrorActionPreference = 'Stop'
$root = (Resolve-Path "$PSScriptRoot\..\..").Path
$utf8 = New-Object Text.UTF8Encoding $false
if ($TexBin) { $env:PATH = "$TexBin;$env:PATH" }
foreach ($exe in 'xelatex', 'dvisvgm') {
  if (-not (Get-Command $exe -ErrorAction SilentlyContinue)) { throw "Không tìm thấy $exe. Cài TinyTeX hoặc truyền -TexBin." }
}

# Font
New-Item -ItemType Directory -Force $FontDir, $OutDir | Out-Null
$FontDir = (Resolve-Path $FontDir).Path; $OutDir = (Resolve-Path $OutDir).Path
$bvn = 'https://github.com/google/fonts/raw/main/ofl/bevietnampro'
$jbm = 'https://github.com/JetBrains/JetBrainsMono/raw/v2.304/fonts/ttf'
$fonts = @{ 'BeVietnamPro-Medium.ttf' = $bvn; 'BeVietnamPro-SemiBold.ttf' = $bvn; 'JetBrainsMono-Medium.ttf' = $jbm
  'JetBrainsMono-Bold.ttf' = $jbm; 'JetBrainsMono-MediumItalic.ttf' = $jbm }
foreach ($f in $fonts.Keys) {
  if (-not (Test-Path "$FontDir\$f")) { Invoke-WebRequest "$($fonts[$f])/$f" -OutFile "$FontDir\$f" -UseBasicParsing }
}

# Danh sách sơ đồ, theo đúng thứ tự trang trong file DVI
$sources = Get-ChildItem $PSScriptRoot -Filter *.tex | Where-Object Name -ne 'preamble.tex' | Sort-Object Name
$names = @(foreach ($s in $sources) {
  [regex]::Matches([IO.File]::ReadAllText($s.FullName, $utf8), '(?m)^%% diagram: (\S+)') | ForEach-Object { $_.Groups[1].Value } })
$dup = $names | Group-Object | Where-Object Count -gt 1
if ($dup) { throw "Trùng tên sơ đồ: $($dup.Name -join ', ')" }

# Biên dịch: tiếng Việt và tiếng Anh chạy song song
$langs = 'vi', 'en'
Get-ChildItem $OutDir -File | Where-Object Name -match '^(vi|en)(-\d+)?\.(tex|xdv|svg|log|aux)$' | Remove-Item -Force
$src = $PSScriptRoot -replace '\\', '/'
$jobs = foreach ($i in 0, 1) {
  $body = "\def\Lang{$i}\def\FontDir{$($FontDir -replace '\\','/')/}`n\input{`"$src/preamble`"}`n\begin{document}`n"
  $body += ($sources | ForEach-Object { "\input{`"$src/$($_.BaseName)`"}" }) -join "`n"
  [IO.File]::WriteAllText("$OutDir\$($langs[$i]).tex", "$body`n\end{document}`n", $utf8)
  Start-Process xelatex "-no-pdf -interaction=nonstopmode -halt-on-error $($langs[$i]).tex" -WorkingDirectory $OutDir -PassThru -WindowStyle Hidden
}
$jobs | ForEach-Object { $null = $_.Handle; $_.WaitForExit() }
foreach ($i in 0, 1) {
  $log = "$OutDir\$($langs[$i]).log"
  if ($jobs[$i].ExitCode -ne 0) { throw "xelatex lỗi, xem $log`n" + ((Select-String $log -Pattern '^!' -Context 0, 6 | Out-String)) }
  Select-String $log -Pattern 'Missing character' | ForEach-Object { Write-Warning $_.Line }
}
$jobs = foreach ($l in $langs) {
  Start-Process dvisvgm "--page=1- --no-fonts --precision=2 --bbox=3pt --output=$l-%p.svg --verbosity=3 $l.xdv" -WorkingDirectory $OutDir -PassThru -WindowStyle Hidden
}
$jobs | ForEach-Object { $null = $_.Handle; $_.WaitForExit(); if ($_.ExitCode -ne 0) { throw 'dvisvgm lỗi' } }

# Màu cố định -> biến CSS của site
$colors = @{ '#111827' = 'var(--ink)'; '#6b7280' = 'var(--muted)'; '#2563eb' = 'var(--primary)'; '#d1d5db' = 'var(--line-strong)'
  '#eff4ff' = 'var(--tint)'; '#fdfdfd' = 'var(--surface)'; '#fefefe' = '#fff'; '#000' = 'var(--ink)' }
$svg = @{}
foreach ($l in $langs) {
  $files = @(Get-ChildItem $OutDir -Filter "$l-*.svg" | Sort-Object { [int]($_.BaseName -replace '\D') })
  if ($files.Count -ne $names.Count) { throw "$l`: $($files.Count) trang SVG nhưng có $($names.Count) sơ đồ" }
  for ($k = 0; $k -lt $names.Count; $k++) {
    $t = [IO.File]::ReadAllText($files[$k].FullName, $utf8)
    $box = [regex]::Match($t, "viewBox='([^']+)'").Groups[1].Value
    $t = $t.Substring($t.IndexOf('>', $t.IndexOf('<svg')) + 1)
    $t = $t.Substring(0, $t.LastIndexOf('</svg>')) -replace "'", '"' -replace "\s*\r?\n\s*", ''
    $t = [regex]::Replace($t, '#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3}\b(?=")', { param($m)
        $c = $colors[$m.Value.ToLower()]; if (-not $c) { throw "Màu lạ $($m.Value) trong $($names[$k])" }; $c })
    $t = $t -replace ' id="', " id=`"$($names[$k])-" -replace 'href="#', "href=`"#$($names[$k])-" -replace 'url\(#', "url(#$($names[$k])-"
    $w = [math]::Ceiling([double]::Parse(($box -split ' ')[2], [Globalization.CultureInfo]::InvariantCulture))
    # Sơ đồ rộng: trên điện thoại cho cuộn ngang thay vì thu nhỏ đến mức không đọc được
    $min = [math]::Min($w, 480)
    $svg["$l/$($names[$k])"] = "<svg viewBox=`"$box`" style=`"max-width:${w}px;min-width:${min}px`" aria-hidden=`"true`">$t</svg>"
  }
}

# Nhúng vào HTML
$used = @{}
foreach ($l in $langs) {
  $dir = if ($l -eq 'en') { "$root\en\courses" } else { "$root\courses" }
  foreach ($f in Get-ChildItem $dir -Recurse -Filter *.html) {
    $old = [IO.File]::ReadAllText($f.FullName, $utf8)
    $new = [regex]::Replace($old, '(?s)(<div class="er-diagram" data-diagram="([^"]+)"[^>]*>).*?(</div>)', { param($m)
        $n = $m.Groups[2].Value; $s = $svg["$l/$n"]
        if (-not $s) { throw "$($f.Name): không có sơ đồ '$n'" }
        $used[$n] = 1; $m.Groups[1].Value + $s + $m.Groups[3].Value })
    if ($new -cne $old) { [IO.File]::WriteAllText($f.FullName, $new, $utf8); "Cập nhật $($f.FullName.Substring($root.Length + 1))" }
  }
}
"$($names.Count) sơ đồ x 2 ngôn ngữ."
$names | Where-Object { -not $used[$_] } | ForEach-Object { Write-Warning "Chưa trang nào dùng: $_" }
