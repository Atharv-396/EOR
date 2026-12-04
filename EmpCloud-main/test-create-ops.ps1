$ErrorActionPreference = "Continue"

# Login with the actual seeded org_admin
Write-Host "=== Initial Login ===" -ForegroundColor Cyan
try {
    $l = Invoke-RestMethod -Uri "http://localhost:3000/api/v1/auth/login" -Method POST -Body '{"email":"ananya@technova.in","password":"Welcome@123"}' -ContentType "application/json"
    Write-Host "Login OK - $($l.data.user.email) role=$($l.data.user.role)"
    $tok = $l.data.tokens.access_token
    $h = @{ Authorization = "Bearer $tok" }
} catch {
    Write-Host "Login FAIL: $($_.Exception.Message)"
    # Try to read response body
    if ($_.Exception.Response) {
        $reader = New-Object System.IO.StreamReader($_.Exception.Response.GetResponseStream())
        Write-Host "Body: $($reader.ReadToEnd())"
    }
    exit 1
}

# 1. Create department
Write-Host "`n=== 1. Create department ===" -ForegroundColor Cyan
try {
    $dept = Invoke-RestMethod -Uri "http://localhost:3000/api/v1/organizations/me/departments" -Method POST -Headers $h -Body '{"name":"Engineering"}' -ContentType "application/json"
    Write-Host "1. Create dept: OK - $($dept.data.name)"
} catch {
    $msg = $_.Exception.Message
    if ($_.Exception.Response) {
        $reader = New-Object System.IO.StreamReader($_.Exception.Response.GetResponseStream())
        $msg = $reader.ReadToEnd()
    }
    Write-Host "1. Create dept FAIL: $msg"
}

# 2. Create announcement
Write-Host "`n=== 2. Create announcement ===" -ForegroundColor Cyan
try {
    $ann = Invoke-RestMethod -Uri "http://localhost:3000/api/v1/announcements" -Method POST -Headers $h -Body '{"title":"Test MongoDB Announcement","content":"MongoDB is working!","priority":"normal","target_type":"all"}' -ContentType "application/json"
    Write-Host "2. Create announcement: OK - $($ann.data.title)"
} catch {
    $msg = $_.Exception.Message
    if ($_.Exception.Response) {
        $reader = New-Object System.IO.StreamReader($_.Exception.Response.GetResponseStream())
        $msg = $reader.ReadToEnd()
    }
    Write-Host "2. Create announcement FAIL: $msg"
}

# 3. List announcements
Write-Host "`n=== 3. List announcements ===" -ForegroundColor Cyan
try {
    $list = Invoke-RestMethod -Uri "http://localhost:3000/api/v1/announcements" -Headers $h
    Write-Host "3. List announcements: OK - total=$($list.data.total)"
} catch {
    $msg = $_.Exception.Message
    if ($_.Exception.Response) {
        $reader = New-Object System.IO.StreamReader($_.Exception.Response.GetResponseStream())
        $msg = $reader.ReadToEnd()
    }
    Write-Host "3. List announcements FAIL: $msg"
}

# 4. Create leave type
Write-Host "`n=== 4. Create leave type ===" -ForegroundColor Cyan
try {
    $lt = Invoke-RestMethod -Uri "http://localhost:3000/api/v1/leave/types" -Method POST -Headers $h -Body '{"name":"Annual Leave","days_allowed":21,"carry_forward":false,"paid":true}' -ContentType "application/json"
    Write-Host "4. Create leave type: OK - $($lt.data.name)"
} catch {
    $msg = $_.Exception.Message
    if ($_.Exception.Response) {
        $reader = New-Object System.IO.StreamReader($_.Exception.Response.GetResponseStream())
        $msg = $reader.ReadToEnd()
    }
    Write-Host "4. Create leave type FAIL: $msg"
}

# 5. Change password
Write-Host "`n=== 5. Change password ===" -ForegroundColor Cyan
try {
    $pw = Invoke-RestMethod -Uri "http://localhost:3000/api/v1/auth/change-password" -Method POST -Headers $h -Body '{"current_password":"Welcome@123","new_password":"NewPass456!"}' -ContentType "application/json"
    Write-Host "5. Change password: OK"
} catch {
    $msg = $_.Exception.Message
    if ($_.Exception.Response) {
        $reader = New-Object System.IO.StreamReader($_.Exception.Response.GetResponseStream())
        $msg = $reader.ReadToEnd()
    }
    Write-Host "5. Change password FAIL: $msg"
}

# 6. Login with new password
Write-Host "`n=== 6. Login with new password ===" -ForegroundColor Cyan
try {
    $l2 = Invoke-RestMethod -Uri "http://localhost:3000/api/v1/auth/login" -Method POST -Body '{"email":"ananya@technova.in","password":"NewPass456!"}' -ContentType "application/json"
    Write-Host "6. Login new password: OK - $($l2.data.user.email)"
} catch {
    $msg = $_.Exception.Message
    if ($_.Exception.Response) {
        $reader = New-Object System.IO.StreamReader($_.Exception.Response.GetResponseStream())
        $msg = $reader.ReadToEnd()
    }
    Write-Host "6. Login new password FAIL: $msg"
}

Write-Host "`n=== Done ===" -ForegroundColor Green
