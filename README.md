# PetClinic React Web

Independent React + TypeScript frontend for the Spring PetClinic REST backend. All owner and veterinarian data comes from the REST API.

## Local development

Run the Spring Boot backend on localhost:9966, then run `npm ci` and `npm run dev` here. Open http://localhost:5173. Vite proxies `/api` to the backend. The API owner search supports the surname prefix and ignores surrounding spaces in the training branch.

`npm run build` type-checks and generates the static site in `dist/`.

## AIOS TEST

Register project `petclinic-web`, runtime `static`, port `8080`. The Dockerfile builds the React app and packages Nginx. Nginx proxies `/api/` to `delivery-test-petclinic-api:8080` on the AIOS TEST network (uses `AIOS_ENV`). Deploy `petclinic-api` first. AIOS service preview supports GET requests; owner creation can be exercised locally or through an authorized business gateway.
