# Cosmos Housing Society Portal

A Next.js app with MongoDB-backed admin login, PDF document storage, and access-level user management.

## Features

- Admin login with seeded initial credentials
- Forced password change on first admin login
- PDF upload and document library
- MongoDB GridFS storage for PDFs
- User creation with access levels
- Document visibility based on access level

## Initial admin login

- Username: `AdminUser`
- Password: `AdminPassWord`

The first admin login must create a new password.

## Environment variables

Create a `.env.local` file in the project root with:

```bash
MONGODB_URI="your-mongodb-connection-string"
MONGODB_DB="cs_server"
```

`MONGODB_DB` is optional. If omitted, the app uses `cs_server`.

## Access levels

- Access levels run from 1 to 10
- Higher numbers can view documents created for lower levels
- Admins always have full access

## Development

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
```

## Notes

- PDFs are stored in MongoDB GridFS
- User passwords are hashed before storage
- Sessions are stored in MongoDB and protected with HTTP-only cookies
