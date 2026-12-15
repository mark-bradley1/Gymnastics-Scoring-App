# Gymnastics Scoring App

A scoring app for gymnastics meets. Admins set up gyms, gymnasts, and meets. Parents and supporters follow gymnasts, enter scores, and see results and each gymnast's meet history.

The app has two parts:

- **Backend:** a Spring Boot REST API backed by MariaDB (`src/`, `pom.xml`).
- **Mobile and web app:** an Expo / React Native app that runs on iPhone, Android, and the browser (`mobile/`). On the web, it can be added to an iPhone home screen.

## Features

- **Accounts and roles:** sign-up, sign-in with HTTP Basic, and password changes. Three roles:
  - **ADMIN:** full access, including gyms, meets, and accounts.
  - **PARENT:** manages the gymnasts they're linked to and enters scores.
  - **SUPPORTER:** views results and scores.
- **Gyms and gymnasts:** each gymnast has a level, gender, gym, birth date, and linked parents. Birth dates are picked from a calendar, and age is calculated from them.
- **Follows:** any signed-in user can follow any gymnast. Followed gymnasts appear at the top of every list.
- **Meets:** one-day meets with a name, date, and optional location. Gymnasts are entered into a meet, and scores are entered per event.
- **Results:** all-around totals and places, shown as 1st, 2nd, 3rd. Tied gymnasts share a place.
- **Gymnast history:** each gymnast's meets, with place and overall score. Tap a meet to see its events.

## Tech stack

| Area | Technology |
| --- | --- |
| Backend | Java 21, Spring Boot 4.0.5, Spring Data JPA, Spring Security (BCrypt, HTTP Basic) |
| Database | MariaDB 10.11 (schema managed by Hibernate `ddl-auto=update`) |
| Mobile and web | Expo SDK 58, React Native 0.88, React Navigation, `@react-native-community/datetimepicker` |
| Hosting | Docker Compose, Caddy (automatic HTTPS), DuckDNS for free domain names |

## Repository layout

```
src/main/java/...      Spring Boot backend (controllers, services, repositories, models)
src/main/resources/    application.properties (settings come from environment variables)
mobile/                Expo app (App.js, src/screens, src/api.js, src/DateField.js, ...)
caddy/                 Caddyfile and Dockerfile for the web build and HTTPS proxy
Dockerfile             Builds the backend image
docker-compose.yml     MariaDB, backend, Caddy, and DuckDNS services
```

## API overview

All endpoints except `POST /users/register` require HTTP Basic authentication.

| Resource | Endpoints |
| --- | --- |
| Accounts | `POST /users/register`, `GET /users/me`, `PUT /users/me/password`, admin: `PUT /users/{id}/password`, `PUT /users/{id}/role` |
| Gyms | `GET /gyms`, `GET /gyms/{id}`, admin: create, update, delete |
| Gymnasts | `GET /gymnasts`, `GET /gymnasts/{id}`, create, update, delete, `POST/DELETE /gymnasts/{id}/parents` |
| Follows | `GET /follows`, `PUT /follows/{gymnastId}`, `DELETE /follows/{gymnastId}` |
| Meets | `GET /meets`, `GET /meets/{id}`, `GET /meets/{id}/results`, admin: create, update, delete |
| Meet entries | `GET /meet-entries/{id}`, update, delete |
| Scores | `GET /scores/{id}`, `GET /scores/gymnast/{gymnastId}`, `GET /scores/gym/{gymName}`, update, delete |
| Places | `GET /meets/{meetId}/places` |

## Running it locally

### Requirements

- JDK 21
- Node.js 22 or newer (older versions don't work with Expo SDK 58)
- A MariaDB or MySQL database, or the Docker Compose setup below

### Backend

The backend reads its settings from environment variables. The database password has no default, so it must be set.

```bash
export DB_URL="jdbc:mysql://localhost:3306/gymnastics-score"
export DB_USERNAME="gymapp"
export DB_PASSWORD="<your database password>"
export ADMIN_EMAIL="you@example.com"
export ADMIN_PASSWORD="<at least 8 characters>"

./mvnw spring-boot:run          # Windows: .\mvnw.cmd spring-boot:run
```

The first admin account is created at startup, from `ADMIN_EMAIL` and `ADMIN_PASSWORD`, if no admin exists yet. The API runs on port 8080 by default (`PORT` changes it).

### Mobile and web app

```bash
cd mobile
npm install
EXPO_PUBLIC_API_URL=http://localhost:8080 npx expo start --web --port 8081
```

Other options:

- `npx expo start` opens the Expo dev server for iPhone and Android (use the Expo Go app or a development build).
- The API address comes from `EXPO_PUBLIC_API_URL`. The API allows the origins listed in `CORS_ALLOWED_ORIGINS` (default: `http://localhost:8081,http://localhost:19006`).

## Deploying with Docker Compose

The Compose file runs four services: MariaDB, the backend, Caddy (which serves the web app and proxies the API over HTTPS), and DuckDNS (which keeps the domain names pointed at the home IP address).

1. Create a stack from this repository, for example in Portainer.
2. Set these environment variables for the stack. Don't put their values in the repository:

   | Variable | Purpose |
   | --- | --- |
   | `MYSQL_ROOT_PASSWORD` | MariaDB root password |
   | `MYSQL_PASSWORD` | Password for the `gymapp` database user |
   | `ADMIN_EMAIL` | Email for the first admin account |
   | `ADMIN_PASSWORD` | Password for the first admin account (at least 8 characters) |
   | `DUCKDNS_TOKEN` | Token from duckdns.org |

3. Before the first real use, set `ALLOW_MEET_DELETE_WITH_SCORES` to `false` in the backend's environment. The default is `true`, which allows deleting a meet along with its scores.
4. Forward ports 80 and 443 on the router to the server.
5. Update the domain names in `docker-compose.yml` (`EXPO_PUBLIC_API_URL`, `SUBDOMAINS`) and `caddy/Caddyfile` if your names differ from the ones in the repository.

To deploy a new version, open the stack in Portainer and choose **Pull and redeploy**.

### Backups

The database is backed up by a script on the server, not by this repository. The script runs `mariadb-dump` inside the database container and keeps the last 30 days of backups. Test restores before you rely on them.

### Remote access to the server

Use [Tailscale](https://tailscale.com) to reach Portainer and the server from outside the home network. Don't open Portainer's port on the router.

## Notes

- **Home Wi-Fi:** some home routers can't send traffic to the server's public address from inside the network. If the app doesn't load on home Wi-Fi but works on cellular, this is the likely cause.
- **Birth dates:** birth dates are personal information. The app shows a privacy notice before sign-up, and only linked parents and admins can change a gymnast's details.
- **Expo template files:** the `mobile/` folder started from the Expo template. Its `AGENTS.md` describes a different project layout, so it doesn't reflect how this app is organized.
