# trading_bot

This project was created using the [Ktor Project Generator](https://start.ktor.io).

Here are some useful links to get you started:

- [Ktor Documentation](https://ktor.io/docs/home.html)
- [Ktor GitHub page](https://github.com/ktorio/ktor)
- The [Ktor Slack chat](https://app.slack.com/client/T09229ZC6/C0A974TJ9). You'll need
  to [request an invite](https://surveys.jetbrains.com/s3/kotlin-slack-sign-up) to join.

## Building & Running

To build or run the project, use one of the following tasks:

| Task                          | Description                                                          |
|-------------------------------|----------------------------------------------------------------------|
| `./gradlew test`              | Run the tests                                                        |
| `./gradlew build`             | Build everything                                                     |
| `buildFatJar`                 | Build an executable JAR of the server with all dependencies included |
| `buildImage`                  | Build the docker image to use with the fat JAR                       |
| `publishImageToLocalRegistry` | Publish the docker image locally                                     |
| `run`                         | Run the server                                                       |
| `runDocker`                   | Run using the local docker image                                     |

## Run and Deploy with Docker Compose

There are two Compose files:

- `infrastructure/docker-compose.yml` builds both images from source. Use it for local development and image publishing.
- `infrastructure/docker-compose.remote.yml` uses Docker Hub images only. Use it on a Raspberry Pi or Azure Linux VM.

Both run the same network:

```mermaid
flowchart LR
    browser[Browser :8080] --> frontend[Frontend container<br/>Nginx :80]
    frontend -->|/api over HTTPS| backend[Backend container<br/>Ktor :8081]
    backend -->|HTTPS| alpaca[Alpaca Paper API]
    security[Local security files] -. read-only mount .-> backend
    logs[Local logs directory] -. read/write mount .-> backend
```

Only the frontend is published to the host on port `8080`. The backend is reachable only over the private Compose network. Compose waits for the backend health check before starting the frontend.

### Configuration

sudo chown -R UID:GID security
sudo chmod 750 security security/tls security/auth
sudo chmod 640 security/tls/keystore.p12 security/auth/private_key.pem
sudo chmod 644 security/auth/public_key.pem
docker compose -f infrastructure/docker-compose.remote.yml up -d --force-recreate backendCompose loads a root `.env` file automatically if one exists. Provide these values either in that file or as exported shell variables; otherwise Compose substitutes empty strings and the backend will not have its credentials or keystore password:

```dotenv
APIKEY=your-alpaca-api-key
PAPERAPIKEY=your-alpaca-paper-api-key
PAPERSECRET=your-alpaca-paper-secret
SECRET=your-app-secret
KEYSTORE_PRIVATEKEY_CERTIFICATE_PASSWORD=your-keystore-password
AUTHENTIFICATION_USERNAME=your-login
AUTHENTIFICATION_PASSWORD=your-login-password
```

Replace the example values with your own if using a `.env` file. Do not commit `.env` or the security keys. The backend also needs:

```text
security/tls/keystore.p12
security/auth/private_key.pem
security/auth/public_key.pem
```

Compose mounts `security/` read-only and `logs/` read/write into the backend.

### Run locally from source

From the repository root, build and start both services:

```powershell
docker compose -f infrastructure/docker-compose.yml up --build -d
```

The frontend is available at [http://localhost:8080](http://localhost:8080). Follow logs or stop the stack with:

```powershell
docker compose -f infrastructure/docker-compose.yml logs -f
docker compose -f infrastructure/docker-compose.yml down
```

### Publish images and deploy remotely

Run the Azure pipeline `infrastructure/azure-pipelines.buildAndPushImage.yml` manually to build and push both Compose services for `linux/amd64` and `linux/arm64`. It publishes:

- `naegerr/tradingbot:latest` (backend)
- `naegerr/tradingbot-frontend:latest` (frontend)

The pipeline pushes container images; Compose YAML remains in the repository and is not pushed to Docker Hub. The test pipeline (`infrastructure/azure-pipelines.workflow.yml`) runs on commits and downloads its keys from Azure Secure Files, while image publishing is manual. The Pi or VM does not need the source tree; it needs the remote Compose file and production security files in this layout:

```text
deployment/
  .env (optional; Compose loads it automatically if present)
  infrastructure/docker-compose.remote.yml
  security/
    tls/keystore.p12
    auth/private_key.pem
    auth/public_key.pem
```

The `.env` file and security files are required on the Pi. Azure DevOps variable groups and Secure Files are only available to pipelines; they are not automatically injected into the Pi. Copy the runtime values and security files securely. If you moved the pipeline files, update their YAML paths in the Azure DevOps pipeline definitions.

### Raspberry Pi

Use a 64-bit Raspberry Pi OS, install Docker Engine and the Docker Compose plugin, and securely copy the deployment files above to the Pi. The security files and backend values are required. You can put the values in `deployment/.env` or export them in the shell before starting Compose.

From the directory containing `deployment/`, enter it, then pull the latest published images and start the services:

```sh
cd deployment
docker compose -f infrastructure/docker-compose.remote.yml pull
docker compose -f infrastructure/docker-compose.remote.yml up -d
```

Check status and follow backend logs:

```sh
docker compose -f infrastructure/docker-compose.remote.yml ps
docker compose -f infrastructure/docker-compose.remote.yml logs -f backend
```

After manually publishing updated images, run `pull` and `up -d` again to update the Pi. Stop and remove the Compose containers and network with:

```sh
docker compose -f infrastructure/docker-compose.remote.yml down
```

Buildx publishes an `arm64` image for the Pi. The Azure VM uses the `amd64` image. Both serve the frontend at `http://<host-ip-address>:8080`.

```mermaid
flowchart LR
    source[Code change] --> pipeline[Azure pipeline<br/>Buildx amd64 + arm64]
    pipeline --> hub[Docker Hub<br/>backend + frontend]
    hub --> pi[Raspberry Pi<br/>docker compose pull]
    hub --> vm[Azure Linux VM<br/>docker compose pull]
    pi --> pif[Frontend :8080]
    pif --> pib[Backend :8081]
    vm --> vmf[Frontend :8080]
    vmf --> vmb[Backend :8081]
```

For an Azure VM, install Docker Engine and the Compose plugin, copy the deployment layout above, and allow SSH only from your IP. For initial testing, restrict inbound TCP `8080` to trusted IPs; do not expose backend port `8081`. The frontend currently uses HTTP, so configure a TLS-terminating reverse proxy or Azure Application Gateway before exposing the login page publicly.

The same `pull`, `up -d`, `ps`, `logs`, and `down` commands apply to the Azure VM.

## Dependencies
This project is based on ktor and uses some supported frameworks and plugins:
- REST API with https
- TLS for security
- Koin: For simplification for Dependency Injection
- Kotlin Unit Tests
- Kotlinx-serialization for transmitting http header
- Authentification with JWT
- Exposed as database for order history
- Logging with logback
- Docker for Containerization
- Azure for CI

## Description
This project is a tradingbot which uses the Alpaca API. Ktor works as a backend and communicated with Alpaca API for ordering and requesting stock information.
The frontend is in early development stage but is in another repository.
