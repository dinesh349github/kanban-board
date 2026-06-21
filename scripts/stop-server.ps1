Set-Location -Path "$PSScriptRoot\.."

try {
    docker stop pm-backend | Out-Null
    docker rm pm-backend | Out-Null
    Write-Host "Backend container stopped and removed."
} catch {
    Write-Warning "No running backend container found."
}
