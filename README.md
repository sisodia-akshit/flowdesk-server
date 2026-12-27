<!-- setup steps  -->

```bash
# Install modules
npm i
```

```bash
# Setup Environment and PROJECT
npm run dev
#  or
npm start
```

<!-- Prisma commands  -->

```bash
# Genereate prisma
npx prisma generate
```

```bash
# Reset DB
npx prisma migrate reset
```

```bash
# Create a migration
npx prisma migrate dev --name <migration_name>
```

```bash
#if any migration need to add on DB run
npx prisma migrate deploy
```

<!-- Modules -->

Every new Feature must built as a module

1. Copy Module_Ref
2. paste it in module/v1 or the current version
3. rename it as you new feature that not already exist
4. create you new modules routes and all
5. add new module route in modules/v1(currentVersion)/newModuleName

<!-- Middlewares -->

verify - accessToken verification
velidate - validation (uses velidationSchema)
upload - upload file/files or image

NOTE: Please Follow Structure to import or export files
