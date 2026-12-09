# Appium Meongshop

Suite end-to-end Android memakai Appium, UiAutomator2, dan Cucumber.js. Suite mereset paket uji `id.meshop.meshop.appium` sebelum setiap skenario. Jalankan satu proses tes per emulator.

Workspace ini membaca seed dan membangun APK dari proyek [Meongshop](https://github.com/HabibiYasin/meongshop). Jika belum punya sumber aplikasi, jalankan perintah ini dari folder induk workspace Appium.

```powershell
git clone https://github.com/HabibiYasin/meongshop.git Meshop
```

Defaultnya, folder sumber `Meshop` berada sejajar dengan workspace Appium. Untuk lokasi lain, set `$env:MESHOP_SOURCE` ke root proyek di terminal yang membangun APK dan menjalankan tes.

| Skenario | Yang diperiksa |
| --- | --- |
| [Login](features/login.feature) | Akun Normal dan VIP, saldo awal, akun terblokir, dan kata sandi salah |
| [Katalog](features/catalog.feature) | Pencarian, pemulihan hasil kosong, galeri, varian wajib, dan jumlah di keranjang |
| [Checkout](features/checkout.feature) | Alamat, voucher, total, percobaan ulang pembayaran, penyelesaian pesanan, ulasan, dan riwayat setelah restart |
| [Test Lab](features/test-lab.feature) | Gangguan katalog satu kali, pemulihan melalui **Coba lagi**, delay, dan reset |

Step definitions di `steps/` memakai page objects di `pages/`. Fixture di `fixtures/` membaca produk, varian, toko, dan voucher dari seed Meshop untuk memilih produk dan menghitung total checkout.

## Terminal 1 · Jalankan server Appium

Gunakan Node.js 24 LTS, npm 10 atau lebih baru, Flutter, JDK 17, Android SDK, dan emulator aktif. Jalankan perintah dari root `Meshop Testing Appium`. Sesuaikan lokasi SDK dan JDK dengan instalasi Anda. Jalankan instalasi dependensi dan driver saat menyiapkan workspace.

```powershell
npm.cmd ci
$env:ANDROID_HOME = "$env:LOCALAPPDATA\Android\Sdk"
$env:JAVA_HOME = 'C:\Program Files\Eclipse Adoptium\jdk-17.0.20.101-hotspot'
$env:APPIUM_HOME = Join-Path (Get-Location) '.appium'
npm.cmd run appium:setup
npm.cmd run appium:doctor
npm.cmd run appium
```

Server berjalan di `http://127.0.0.1:4725`. Biarkan terminal ini terbuka selama tes.

## Terminal 2 · Bangun APK uji dan jalankan tes

Mulai dari root `Meshop Testing Appium` di terminal kedua. Pilih serial dari hasil `adb devices -l`. Bangun ulang APK setelah sumber aplikasi atau seed berubah.

```powershell
$env:ANDROID_HOME = "$env:LOCALAPPDATA\Android\Sdk"
$env:JAVA_HOME = 'C:\Program Files\Eclipse Adoptium\jdk-17.0.20.101-hotspot'
$adb = Join-Path $env:ANDROID_HOME 'platform-tools\adb.exe'
& $adb devices -l
$env:ANDROID_SERIAL = 'emulator-5554'

powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\automation\build-test-apk.ps1
if ($LASTEXITCODE -ne 0) { throw 'Build APK uji gagal.' }
& $adb -s $env:ANDROID_SERIAL install -r '.\artifacts\apk\meshop-appium.apk'
if ($LASTEXITCODE -ne 0) { throw 'Instalasi APK uji gagal.' }
```

Skrip membangun APK dari salinan sementara sumber Meshop dengan paket `id.meshop.meshop.appium` dan label **Meongshop Appium**. APK uji bisa dipasang berdampingan dengan aplikasi utama. Tambahkan `-TargetPlatform android-arm64` pada perintah build untuk perangkat ARM64.

```powershell
npm.cmd run test:dry               # Periksa Gherkin dan step definitions
npm.cmd run test:smoke             # Jalankan lima skenario utama
npm.cmd test                       # Jalankan semua skenario
npm.cmd test -- --tags '@checkout' # Jalankan skenario checkout
```

Laporan HTML dan JSON tersedia di `reports/`. Jika skenario gagal dan sesi perangkat tersedia, laporan melampirkan screenshot dan XML tampilan.

## Dokumentasi dan bukti pengujian

- [Smoke test Python dan daftar locator](docs/automation.md)
- [Bukti QA checkout dengan voucher](docs/qa-checkout.md)
- [Hasil smoke test 11 November 2026](artifacts/appium/result.json) dan [laporan verifikasi](artifacts/verification.json)
- [Hasil smoke test katalog 19 November 2026](artifacts/catalog-appium/result.json) dan [laporan verifikasi](artifacts/catalog-verification.json)
