
<br />
<div align="center">
    A web based survival game based off survev
</div>
<br />

## Development
Start the client dev server using `pnpm dev:client` and API / game servers with `pnpm dev:server`,  
or traverse into client and server directories individually to run `pnpm dev` in each.

### Database and accounts
Accounts are optional, they require a PostgreSQL database, to disable them add `database: { enabled: false }` to `survev-config.hjson`.

After installing [PostgreSQL](https://www.postgresql.org), start the service and create a database:
```sh
sudo -u postgres initdb --locale=C.UTF-8 --encoding=UTF8 -D /var/lib/postgres/data --data-checksums

systemctl enable --now postgresql.service

sudo -u postgres createuser survev
sudo -u postgres createdb survev -O survev
```

Then populate the database with the schema:
```sh
cd server

# Run this everytime you make changes to schema.ts.
pnpm run db:generate
pnpm run db:migrate

# Start the server
pnpm run dev
# or
# pnpm run dev:api
# pnpm run dev:game
```

To interact with the database through an interface:
```sh
pnpm run db:studio 
```

To wipe the database and start over:
```sh
# Set database permissions.
sudo -u postgres psql -c "ALTER USER survev WITH PASSWORD 'survev';"

# Wipe database.
pnpm run db:wipe
```

**NOTE:** Do not run this in production!

### Caching
Caching is disabled by default. Set `cachingEnabled` to `true` in `config.ts` to use it.

Install [Redis](https://redis.io):
```sh
sudo apt install redis-server
```

Ensure Redis starts on boot and is running:
```sh
systemctl enable --now redis-server
```

## Production
See [HOSTING.md](./HOSTING.md)
