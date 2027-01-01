# فقط مرورگرهای آزمون زنده (پروفایل موقت ea-cdp-*) را می‌بندد؛ به مرورگر خود کاربر کاری ندارد.
Get-CimInstance Win32_Process |
  Where-Object { $_.CommandLine -like '*ea-cdp-*' } |
  ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue }
(Get-CimInstance Win32_Process | Where-Object { $_.CommandLine -like '*ea-cdp-*' } | Measure-Object).Count
