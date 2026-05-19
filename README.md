# UCP Discord Bot — Santerra Roleplay

Bot Discord modular untuk manajemen akun UCP dengan sistem verifikasi kode 5 digit, reclaim/refund request, ganti password, dan integrasi penuh dengan SA-MP gamemode.

## Fitur

| Command | Fungsi |
|---------|--------|
| `/regis` | Daftar akun UCP baru (auto-generate password + kode verifikasi 5 digit) |
| `/verify` | Verifikasi akun UCP dengan kode 5 digit |
| `/reclaimucp` | Request klaim ulang UCP (modal form + notifikasi admin) |
| `/refunducp` | Request hapus UCP (konfirmasi button + show karakter terhapus) |
| `/changepass` | Ganti password UCP (modal input + konfirmasi) |
| `/checkplayer` | Cari player by name atau UCP |
| `/info` | Lihat info UCP + daftar karakter |

## Persyaratan

- Node.js 18+
- MySQL/MariaDB (sama dengan database server SA-MP)
- Discord Bot Token + Application ID

## Cara Install

### 1. Clone & Masuk Directory

```bash
git clone <repo-url>
cd ucp-discord-bot
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Setup Environment

```bash
cp .env.example .env
nano .env
```

Isi semua variable `.env`:

| Variable | Deskripsi |
|----------|-----------|
| `DISCORD_TOKEN` | Bot token dari Discord Developer Portal |
| `DISCORD_CLIENT_ID` | Application Client ID |
| `DISCORD_GUILD_ID` | Server ID tempat bot aktif |
| `DISCORD_ROLE_ID` | Role yang dikasih ke user setelah registrasi (opsional) |
| `ADMIN_CHANNEL_ID` | Channel untuk notifikasi reclaim/refund (opsional) |
| `DISCORD_CHANNEL_ID` | Channel untuk komunikasi discord-connector (opsional) |
| `DB_HOST` | Host database MySQL |
| `DB_USER` | User database |
| `DB_PASS` | Password database |
| `DB_NAME` | Nama database |

### 4. Setup Discord Bot

1. Buka [Discord Developer Portal](https://discord.com/developers/applications)
2. **New Application** → kasih nama → **Bot** tab → **Add Bot**
3. Copy token → paste ke `DISCORD_TOKEN` di `.env`
4. Di Bot settings, enable **Message Content Intent**
5. Copy **Client ID** dari **OAuth2** → paste ke `DISCORD_CLIENT_ID`
6. Copy **Server ID** dari Discord (enable Developer Mode, right-click server → Copy ID) → paste ke `DISCORD_GUILD_ID`
7. Invite bot ke server:
   - Di OAuth2 → URL Generator, centang `bot` + `applications.commands`
   - Copy generated URL, buka di browser

### 5. Database Migration

Jalankan SQL migration ke database yang SAMA dengan server SA-MP:

```bash
mysql -u root -p gurp < migration.sql
```

Atau copy-paste isi `migration.sql` ke phpMyAdmin / MySQL client.

Migration ini akan:
- Tambah kolom `verification_code` di tabel `playerucp`
- Buat tabel `ucp_reclaims`
- Buat tabel `ucp_refunds`

### 6. Jalankan Bot

```bash
# Development (auto-restart saat file berubah)
npm run dev

# Production
npm start
```

## Alur Registrasi & Verifikasi

```
Discord: /regis
  → Bot generate password (12 char) + salt (16 char) + hash SHA256 + kode 5 digit
  → INSERT ke playerucp (verification_code = '73821')
  → DM user: "Password: xyz, Kode: 73821"

In-Game: Player connect
  → CheckPlayerUCP cek verification_code
  → verification_code IS SET → show dialog "Masukkan kode 5 digit"
  → Player input kode → OnDialogVerifyResponse → validasi
  → Cocok → UPDATE verification_code = NULL
  → CheckUCP → show login dialog
```

## Hashing (Sync 100% dengan Gamemode)

- **Algoritma**: `SHA256(password + salt)` → uppercase hex (64 karakter)
- **Salt**: 16 karakter random ASCII 33-126 (`random(94) + 33` di PAWN)
- Validasi password: 4-20 karakter, hanya `A-Z a-z 0-9 _ [ ] ( )`

## Struktur File

```
ucp-discord-bot/
├── src/
│   ├── index.js              ← Entry point, register commands, router
│   ├── db.js                 ← MySQL connection pool + query helpers
│   ├── commands/
│   │   ├── index.js          ← Barrel export
│   │   ├── regis.js          ← /regis
│   │   ├── verify.js         ← /verify
│   │   ├── changepass.js     ← /changepass
│   │   ├── reclaimucp.js     ← /reclaimucp
│   │   ├── refunducp.js      ← /refunducp
│   │   ├── checkplayer.js    ← /checkplayer
│   │   └── info.js           ← /info
│   ├── handlers/
│   │   └── interactions.js   ← Modal submit + button click router
│   └── utils/
│       ├── hash.js           ← SHA256 + generateSalt + generatePassword
│       └── validation.js     ← isValidUcpName, isValidPassword, etc.
├── package.json
├── migration.sql
├── .env.example
├── .gitignore
└── README.md
```

## Gamemode Integration

Bot ini membutuhkan 3 file di sisi gamemode PAWN:

| File | Fungsi |
|------|--------|
| `gamemodes/MODULE/UCP.pwn` | `CMD:verify`, `OnDialogVerifyResponse`, `OnCheckVerifyCode` |
| `gamemodes/MODULE/DIALOG.pwn` | Handler `DIALOG_VERIFY_CODE` di `OnDialogResponse` |
| `gamemodes/LEGACY.pwn` | `DIALOG_VERIFY_CODE` di enum dialog |

## Catatan

- Bot menggunakan **ephemeral** response (hanya user yang trigger bisa lihat)
- Modal untuk input form (ganti password, reclaim reason)
- Button untuk konfirmasi (refund confirm/cancel)
- Embed untuk display info
- Semua query pakai parameterized query (`?`) — aman dari SQL injection
- Pool connection (max 5) — reusable, gak bikin koneksi baru tiap query
