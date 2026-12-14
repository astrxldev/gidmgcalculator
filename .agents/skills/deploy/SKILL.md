---
name: deploy
description: Deploy the gaming-tools working tree to Astral, build and publish gidmgcalculator there, then run kuber up --no-build.
---

# Deploy gaming-tools

Run from the local repository root when the user requests deployment. Stop on any failed step. Use a fresh release directory so deleted files cannot survive from a previous build.

1. In PowerShell, upload the whole working tree including untracked files, dotfiles and the root .env required by compose.yml. Keep secrets out of logs. Skip Git history, installed dependencies and generated output.

```powershell
if (!(Test-Path .env -PathType Leaf)) { throw 'Missing .env' }
$id = [guid]::NewGuid().ToString('N')
$archive = Join-Path $env:TEMP "$id.tar.gz"
$release = "gidmg-release.$id"
try {
    tar -czf $archive --exclude=.git --exclude=node_modules --exclude=.next --exclude=dist --exclude=dist-demo --exclude=.cache .
    if ($LASTEXITCODE) { throw 'Archive failed' }
    ssh astral "mkdir -m 700 $release"
    if ($LASTEXITCODE) { throw 'Remote directory creation failed' }
    scp $archive "astral:$release/source.tar.gz"
    if ($LASTEXITCODE) { throw 'Upload failed' }
} finally {
    if (Test-Path -LiteralPath $archive) { Remove-Item -LiteralPath $archive }
}
```

2. Run this Bash block on astral via SSH from the new release directory (substitute the actual $release value). Dockerfile runs npm ci and the application build. Kuber resolves the published latest tag, so capture the digest printed by docker push.

```bash
set -eu
cd "$HOME/$release"
umask 077
tar -xzf source.tar.gz
rm source.tar.gz
export KUBECONFIG="$HOME/.kube/config"
image=127.0.0.1:28764/kuber/gaming-tools-gidmgcalculator:latest
docker build -t "$image" .
kubectl -n registry port-forward svc/trow 28764:8000 >forward.log 2>&1 &
pid=$!
trap 'kill "$pid" 2>/dev/null || true' EXIT
for i in {1..30}; do
  kill -0 "$pid"
  grep -q 'Forwarding from 127.0.0.1' forward.log && break
  sleep 1
done
grep -q 'Forwarding from 127.0.0.1' forward.log
docker push "$image"
```

3. Only after a successful push, run locally in the original project directory using the configured Kuber client.

```powershell
kuber up --no-build
if ($LASTEXITCODE) { throw 'Deployment failed' }
kuber ps
ssh astral 'export KUBECONFIG=$HOME/.kube/config; kubectl -n gaming-tools rollout status deployment/gidmgcalculator --timeout=5m && kubectl -n gaming-tools get deployment gidmgcalculator -o wide'
```

Confirm 1/1 ready and compare the deployed image.astrxl.dev digest with the push digest. Report any mismatch or failure without retrying the rollout blindly. Clean up only the temporary release directory created for this run after verifying its exact path, including on failure. Report the digest and rollout result.
