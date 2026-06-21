Set-Location -Path "$PSScriptRoot\.."

docker build -t pm-backend .
if ($LASTEXITCODE -ne 0) {
    Write-Error "Docker build failed."
    exit $LASTEXITCODE
}

docker rm -f pm-backend 2>$null
docker run -d --name pm-backend --env-file .env -p 8000:8000 pm-backend
if ($LASTEXITCODE -ne 0) {
    Write-Error "Docker run failed."
    exit $LASTEXITCODE
}

Write-Host "Backend container started at http://localhost:8000"
