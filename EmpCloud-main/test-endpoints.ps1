$l = Invoke-RestMethod -Uri "http://localhost:3000/api/v1/auth/login" -Method POST -Body '{"email":"jane.smith.mongo@test.com","password":"TestPass123!"}' -ContentType "application/json"
$tok = $l.data.tokens.access_token
$h = @{ Authorization = "Bearer $tok" }

$tests = @(
    @{ name="GET users"; url="/api/v1/users" },
    @{ name="GET announcements"; url="/api/v1/announcements" },
    @{ name="GET leave types"; url="/api/v1/leave/types" },
    @{ name="GET employees"; url="/api/v1/employees" },
    @{ name="GET departments"; url="/api/v1/organizations/me/departments" },
    @{ name="GET modules"; url="/api/v1/modules" },
    @{ name="GET subscriptions"; url="/api/v1/subscriptions" },
    @{ name="GET notifications"; url="/api/v1/notifications" },
    @{ name="GET policies"; url="/api/v1/policies" },
    @{ name="GET documents"; url="/api/v1/documents" }
)

foreach ($t in $tests) {
    try {
        $r = Invoke-RestMethod -Uri "http://localhost:3000$($t.url)" -Headers $h -ErrorAction Stop
        Write-Host "✅ $($t.name): OK"
    } catch {
        $msg = $_.ToString()
        if ($msg.length -gt 100) { $msg = $msg.Substring(0,100) }
        Write-Host "❌ $($t.name): $msg"
    }
}
