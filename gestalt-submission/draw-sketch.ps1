Add-Type -AssemblyName System.Drawing
$out = Join-Path (Get-Location) 'gestalt-submission/02-redesign-sketch.png'
$bmp = New-Object System.Drawing.Bitmap 1600,1450
$g = [System.Drawing.Graphics]::FromImage($bmp)
$g.SmoothingMode = 'AntiAlias'
$g.Clear([System.Drawing.Color]::White)
$ink = [System.Drawing.Brushes]::Black
$blue = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(30,80,150))
$light = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(240,244,249))
$pen = New-Object System.Drawing.Pen ([System.Drawing.Color]::FromArgb(70,70,70)),2
$accent = New-Object System.Drawing.Pen ([System.Drawing.Color]::FromArgb(30,80,150)),3
function Txt($s,$x,$y,$size=22,$bold=$false,$w=1450,$h=100) {
 $style = if($bold){[System.Drawing.FontStyle]::Bold}else{[System.Drawing.FontStyle]::Regular}
 $font = New-Object System.Drawing.Font 'Segoe UI',$size,$style
 $g.DrawString($s,$font,$ink,[System.Drawing.RectangleF]::new($x,$y,$w,$h))
 $font.Dispose()
}
function Box($x,$y,$w,$h,$fill=$false) {
 if($fill){$g.FillRectangle($light,$x,$y,$w,$h)}
 $g.DrawRectangle($pen,$x,$y,$w,$h)
}
function Note($title,$body,$y,$targetX,$targetY) {
 Txt $title 1170 $y 21 $true 390 70
 Txt $body 1170 ($y+62) 18 $false 380 160
 $g.DrawLine($accent,1145,($y+32),$targetX,$targetY)
}
Txt 'Rapid Rail Explorer - proposed redesign' 45 25 32 $true
Txt 'Annotated wireframe | Source: data.gov.my/dashboard/rapid-explorer | 10 October 2026' 45 84 18
Txt 'Sketch only: lines are illustrative, not actual ridership data.' 45 118 18
Box 45 175 1070 155 $true
Txt 'Rapid Rail Explorer' 65 190 27 $true
Txt 'Compare ridership between two station selections, in both directions.' 65 240 20
Txt 'Prasarana via data.gov.my | Data as of: [date] | Updated: [date]' 65 285 18
Box 45 360 1070 355
Txt 'Shared controls - apply to BOTH charts below' 65 378 23 $true
Txt 'Station A' 65 425 18 $true
Txt 'Station B' 600 425 18 $true
Box 65 460 470 52 $true
Box 600 460 490 52 $true
Txt 'All Stations                  v' 80 467 21
Txt 'KG18: Bukit Bintang       v' 615 467 21
Txt '<->' 545 462 23 $true
Txt 'Journeys may cross rail lines; station selections are not line filters.' 65 530 18
Txt 'Time period' 65 575 18 $true
$labels = @('All monthly','All daily [selected]','1 year','6 months','1 month')
$x = 65
foreach($label in $labels){Box $x 615 190 45 $true; Txt $label ($x+8) 622 15; $x += 205}
Txt 'Date range: [start date]  o-----------------------------o  [end date]' 65 674 18
Box 45 745 1070 520
Txt 'Ridership results - same date range and vertical scale' 65 763 22 $true
Box 65 820 495 385
Box 585 820 505 385
Txt 'A -> B' 85 835 25 $true
Txt 'All Stations -> Bukit Bintang' 85 879 17
Txt 'Daily: [value]   Month: [value]' 85 915 16
Txt 'B -> A' 605 835 25 $true
Txt 'Bukit Bintang -> All Stations' 605 879 17
Txt 'Daily: [value]   Month: [value]' 605 915 16
foreach($start in @(85,605)) {
 $g.DrawLine($pen,$start,1160,$start+425,1160)
 $g.DrawLine($pen,$start,970,$start,1160)
 for($i=1;$i -le 3;$i++){$g.DrawLine([System.Drawing.Pens]::LightGray,$start,(1160-$i*50),$start+425,(1160-$i*50))}
 Txt 'Time ->' ($start+170) 1168 15
}
$pts = @([System.Drawing.Point]::new(90,1115),[System.Drawing.Point]::new(155,1090),[System.Drawing.Point]::new(220,1105),[System.Drawing.Point]::new(290,1050),[System.Drawing.Point]::new(355,1070),[System.Drawing.Point]::new(420,1010),[System.Drawing.Point]::new(505,1025))
$g.DrawLines($accent,[System.Drawing.Point[]]$pts)
$dashed = New-Object System.Drawing.Pen ([System.Drawing.Color]::FromArgb(30,80,150)),3
$dashed.DashStyle = 'Dash'
$pts2 = @([System.Drawing.Point]::new(610,1125),[System.Drawing.Point]::new(675,1100),[System.Drawing.Point]::new(740,1110),[System.Drawing.Point]::new(810,1060),[System.Drawing.Point]::new(875,1080),[System.Drawing.Point]::new(940,1030),[System.Drawing.Point]::new(1025,1040))
$g.DrawLines($dashed,[System.Drawing.Point[]]$pts2)
Txt 'Solid line = A -> B; dashed line = B -> A. Direction is also written in each title.' 65 1225 16
Box 45 1290 1070 110 $true
Txt 'Interpretation note' 65 1300 19 $true
Txt 'These are origin-destination counts. For official overall ridership, use the Public Transportation dashboard.' 65 1338 17 $false 1025 65
Note '1  Proximity' 'Keep each explanation beside the controls it explains. Put the presets and date range together.' 185 1115 550
Note '2  Common region / enclosure' 'One complete boundary groups shared controls. Separate complete frames group each chart with its title and values.' 450 1115 700
Note '3  Similarity' 'Use matching selector and chart layouts. Repeat the same time-control style; clearly mark the active choice.' 720 1090 640
Note '4  Connectedness' 'Join Station A and Station B with a two-way connector. Explicit arrows in chart titles show each direction.' 955 1115 820
Note '5  Good continuation' 'Align the header, controls, results and note to one left edge. Align chart baselines for comparison.' 1200 1115 1265
$bmp.Save($out,[System.Drawing.Imaging.ImageFormat]::Png)
$g.Dispose(); $bmp.Dispose()
Write-Output $out


