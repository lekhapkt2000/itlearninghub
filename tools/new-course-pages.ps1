<#
  Tạo các trang đồ án cho một môn mới từ templates/course-portal/.

  Cách dùng (chạy ở thư mục gốc repo):
    powershell -ExecutionPolicy Bypass -File tools/new-course-pages.ps1 -Code IS201 -Name "Phân tích thiết kế hệ thống thông tin"

  Tạo trong courses/<code>/:
    dang-ky-de-tai.html, danh-sach-de-tai.html, tim-nhom.html, tien-do.html, lich-bao-ve.html
  Không ghi đè file đã có (dùng -Force nếu muốn tạo lại). Không đụng tới index.html.
  Mỗi trang tự nhận mã môn qua <body data-course="...">, nội dung cụ thể (chủ đề, mức độ,
  lớp, số thành viên, mốc tiến độ...) lấy từ cấu hình môn trong dashboard > Môn học.
#>
param(
  [Parameter(Mandatory = $true)][string]$Code,
  [Parameter(Mandatory = $true)][string]$Name,
  [switch]$Force
)

$ErrorActionPreference = 'Stop'
$Code = $Code.Trim().ToUpper()
if ($Code -notmatch '^[A-Z]{2,4}\d{3}[A-Z]?$') { throw "Mã môn không hợp lệ: $Code (ví dụ: IS201)" }

$root = Split-Path -Parent $PSScriptRoot
$tplDir = Join-Path $root 'templates\course-portal'
$outDir = Join-Path $root ('courses\' + $Code.ToLower())
$utf8 = New-Object System.Text.UTF8Encoding($false)

$layout = [IO.File]::ReadAllText((Join-Path $tplDir '_layout.html'), $utf8)
$pages = 'dang-ky-de-tai.html', 'danh-sach-de-tai.html', 'tim-nhom.html', 'tien-do.html', 'lich-bao-ve.html'

if (-not (Test-Path $outDir)) { New-Item -ItemType Directory -Path $outDir | Out-Null }

function Expand-Tokens([string]$s) {
  return $s.Replace('{{CODE}}', $Code).Replace('{{NAME}}', $Name)
}

foreach ($page in $pages) {
  $dest = Join-Path $outDir $page
  if ((Test-Path $dest) -and -not $Force) { Write-Host "Bỏ qua (đã có): $dest"; continue }

  $raw = [IO.File]::ReadAllText((Join-Path $tplDir $page), $utf8) -replace "`r`n", "`n"
  $sep = $raw.IndexOf("`n---`n")
  if ($sep -lt 0) { throw "Template thiếu dòng '---': $page" }
  $meta = @{ title = ''; desc = ''; tag = ''; h1 = ''; meta = ''; meta_attr = ''; scripts = @() }
  foreach ($line in $raw.Substring(0, $sep).Split("`n")) {
    if ($line -match '^@(\w+) ?(.*)$') {
      if ($Matches[1] -eq 'scripts') { $meta.scripts += '  ' + $Matches[2] } else { $meta[$Matches[1]] = $Matches[2] }
    }
  }
  $content = $raw.Substring($sep + 5).TrimEnd("`n")

  $html = $layout -replace "`r`n", "`n"
  $html = $html.Replace('{{TITLE}}', $meta.title).Replace('{{DESC}}', $meta.desc).Replace('{{TAG}}', $meta.tag)
  $html = $html.Replace('{{H1}}', $meta.h1).Replace('{{META_ATTR}}', $meta.meta_attr).Replace('{{META}}', $meta.meta)
  $html = $html.Replace('{{SCRIPTS}}', ($meta.scripts -join "`n")).Replace('{{CONTENT}}', $content)
  $html = [regex]::Replace($html, '\{\{A:([^}]+)\}\}', { param($m) if ($m.Groups[1].Value -eq $page) { ' class="active" aria-current="page"' } else { '' } })
  $html = Expand-Tokens $html
  if ($html -match '\{\{[A-Z_:]') { throw "Còn token chưa thay trong $page" }

  [IO.File]::WriteAllText($dest, $html, $utf8)
  Write-Host "Đã tạo: $dest"
}

Write-Host ''
Write-Host "Tiếp theo: Thêm link tới các trang này vào courses/$($Code.ToLower())/index.html và bật môn $Code trong dashboard > Môn học."
