# Database Setup Guide

## Step 1: Create the Database

Before running migrations, you need to create the database in MySQL:

```sql
CREATE DATABASE fuel_utilization CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

Or using MySQL command line:
```bash
mysql -u root -p -e "CREATE DATABASE fuel_utilization CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
```

## Step 2: Configure .env File

Edit the `.env` file in the backend directory and update the database settings:

```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=fuel_utilization
DB_USERNAME=root
DB_PASSWORD=your_password_here
```

**Important:** Replace `your_password_here` with your actual MySQL root password. If you don't have a password, leave it empty:
```env
DB_PASSWORD=
```

## Step 3: Test Database Connection

Test the connection:
```bash
php artisan tinker
```

Then in tinker:
```php
DB::connection()->getPdo();
```

If successful, you'll see no errors. Exit tinker with `exit`.

## Step 4: Run Migrations

Once the database is created and configured, run:

```bash
php artisan migrate --seed
```

This will:
- Create all necessary tables
- Seed the database with demo data (users, trucks, drivers, routes, etc.)

## Troubleshooting

### Error: "Access denied for user"
- Check your MySQL username and password in `.env`
- Verify MySQL is running
- Ensure the user has permissions to create databases

### Error: "Unknown database 'fuel_utilization'"
- Make sure you created the database first (Step 1)
- Verify the database name in `.env` matches the created database

### Error: "Connection refused"
- Check if MySQL service is running
- Verify `DB_HOST` and `DB_PORT` in `.env` are correct
- Default MySQL port is 3306

### Clear Configuration Cache
If you change `.env` values, clear the config cache:
```bash
php artisan config:clear
php artisan cache:clear
```

## Default Users After Seeding

After running `php artisan migrate --seed`, you can login with:

- **Admin**: phone: `1234567890`, password: `password`
- **Distribution**: phone: `1234567891`, password: `password`
- **Logistics**: phone: `1234567892`, password: `password`
- **Records**: phone: `1234567893`, password: `password`
- **Driver**: phone: `1234567894`, password: `password`

