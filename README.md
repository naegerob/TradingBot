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

## Run with Docker Compose

Install Docker Engine/Desktop with the Docker Compose plugin. Compose reads these values from your current shell environment, so you can use the same PowerShell variables as with `docker run`. These are the variable names Compose expects (the block is also suitable for a root `.env` file):

```dotenv
APIKEY=your-alpaca-api-key
PAPERAPIKEY=your-alpaca-paper-api-key
PAPERSECRET=your-alpaca-paper-secret
SECRET=your-app-secret
KEYSTORE_PRIVATEKEY_CERTIFICATE_PASSWORD=your-keystore-password
AUTHENTIFICATION_USERNAME=your-login
AUTHENTIFICATION_PASSWORD=your-login-password
```

With your variables set in PowerShell, run Compose from the repository root. Alternatively, put the values in a root `.env` file and add `--env-file .env` to the Compose commands. Don’t commit the `.env` file or keys.

The backend also requires these files under `security/`:

- `security/tls/keystore.p12`
- `security/auth/private_key.pem`
- `security/auth/public_key.pem`

From the repository root, build and start both the backend and frontend:

```powershell
docker compose -f Docker/docker-compose.yml up --build -d backend frontend
```

The frontend is available at [http://localhost:8080](http://localhost:8080). To view service logs or stop the services:

```sh
docker compose -f Docker/docker-compose.yml logs -f
docker compose -f Docker/docker-compose.yml down
```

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
