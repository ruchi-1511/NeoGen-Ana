# NeoGenAna API Overview — Mobile Developer Reference

## Base URL

```
http://<server-ip>:3001
```

> The app dynamically resolves the host from the device running the web app.  
> For local dev: `http://localhost:3001`  
> For LAN: `http://<machine-ip>:3001`

---

## Authentication

All protected routes require a **Bearer token** in the `Authorization` header.

```
Authorization: Bearer <token>
```

The token is returned in the `data.token` field after a successful login response.

---

## Common Response Format

```json
{
  "code": 2000,
  "messageKey": "success",
  "data": { ... }
}
```

| `code` | Meaning |
|--------|---------|
| `2000` | Success |
| `4000` | Already exists / conflict |
| Other  | Failure |

---

## Auth Header Fields (sent in body for most POST requests)

Most API calls require these fields in the request body for server-side user identification:

| Field | Description |
|-------|-------------|
| `loginEmail` | Logged-in user's email |
| `loginUserName` | Logged-in user's username |

---

## Pages & Corresponding API Endpoints

| Page | Route | Endpoints Used |
|------|-------|---------------|
| Login | `/login` | `POST /auth/login` |
| Sign Up | `/signup` | `POST /auth/registration` |
| Forgot Password | `/forgot-password` | `POST /auth/forgotPassword` |
| Dashboard | `/dashboard` | `POST /patient/list`, `POST /appointment/list`, `POST /todo/list`, `POST /todo/add`, `POST /appointment/add`, `POST /manage/hospital/listUsers` |
| Search Procedure | `/searchprocedure` | `POST /patient/list` |
| Appointment | `/appointment` | `POST /appointment/list`, `POST /appointment/add`, `POST /manage/hospital/listUsers` |
| Procedure (Patient Form) | `/procedure` | `POST /patient/open`, `POST /patient/save` |
| Intraoperative | `/intraoperative` | `POST /patient/open`, `POST /patient/save` |
| General Anesthesia | `/general-anesthesia` | `POST /patient/open`, `POST /patient/save` |
| Regional Anesthesia | `/regional-anesthesia` | `POST /patient/open`, `POST /patient/save` |
| Duration of Anesthesia | `/duration-of-anesthesia` | `POST /patient/open`, `POST /patient/save` |
| Intra-Op Drug Given | `/intra-operative-drug-given` | `POST /patient/open`, `POST /patient/save` |
| Intra-Op Complication | `/intra-operative-complication` | `POST /patient/open`, `POST /patient/save` |
| Graph Monitoring | `/graphMonitoring` | `POST /patient/open`, `POST /patient/save` |
| Post-Op Pain Management | `/post-op-pain-management` | `POST /patient/open`, `POST /patient/save` |
| Post-Op Comp Management | `/post-op-comp-management` | `POST /patient/open`, `POST /patient/save` |
| Recovery Criteria | `/recovery-criteria` | `POST /patient/open`, `POST /patient/save` |
| Comment & Close | `/commentandclose` | `POST /patient/open`, `POST /patient/save` |
| Preview | `/preview` | `POST /patient/open`, `POST /patient/save` |
| View Profile | `/view-profile` | `POST /manage/hospital/listUsers`, `POST /manage/hospital/creditHistory`, `POST /patient/list` |
| Create User | `/create-user` | `POST /speciality/list`, `POST /manage/user/create`, `POST /manage/hospital/listUsers` |
| Update User | `/update-user` | `POST /speciality/list`, `POST /manage/user/update`, `POST /auth/changePassword` |

---

## Local Storage Keys

| Key | Description |
|-----|-------------|
| `userdata` | JSON object of logged-in user (token, email, userName, role, hospital) |
| `patientId` | Currently active patient/procedure ID |
| `success` | Flash message string (temporary) |
