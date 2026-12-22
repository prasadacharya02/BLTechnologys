# Next.js public images

Static assets live under `next-app/public/images/` and are referenced in the app by URL paths beginning with `/images/`. Service artwork and client marks supplied for this site are wired into `next-app/data/siteData.js`.

## Service images

| Official service label | Public image path | Data entry |
| --- | --- | --- |
| CCTV | `/images/services/cctv-surveillance.png` | `SERVICES` |
| Biometric Time Attendance | `/images/services/biometric-systems.png` | `SERVICES` |
| Projectors | `/images/services/projector-installation.png` | `SERVICES` |
| Burglar Alarm System | `/images/services/burglar-alarm.png` | `SERVICES` |
| EPBAX | `/images/services/epbax-intercom.png` | `SERVICES` |
| Fire Suppressor | `/images/services/fire-suppression.png` | `SERVICES` |
| Networking | `/images/services/networking-solutions.png` | `SERVICES` |
| GPS Tracking System | `/images/services/gps-tracking.png` | `OTHER_SERVICES` |

The official listing provides service names only; detailed catalogue copy is intentionally omitted until confirmed. Additional official entries, including Web Development and Mobile App Development, use the existing icon placeholder when no supplied artwork exists. Data Recovery, Desktop Repair and IT and Security Solutions are retained in `UNVERIFIED_SERVICES` for client confirmation and are not shown as official public offerings.

The image files are original supplied PNGs, preserving their white backgrounds and logo/product details.

## Client logos

The twelve supplied client marks are configured in `CLIENTS` and appear in the Home and About client grids:

- `/images/clients/vro-hospitality.png`
- `/images/clients/ultrafilter-international.png`
- `/images/clients/lal.png`
- `/images/clients/paradise-residential-school.png`
- `/images/clients/garg-traders.png`
- `/images/clients/jubilant-foodworks.png`
- `/images/clients/erm-group.png`
- `/images/clients/techno-pack.png`
- `/images/clients/gi-passion-to-perform.png`
- `/images/clients/vnr-precisions.png`
- `/images/clients/mbm-green-woods.png`
- `/images/clients/auk-computing.png`

## Technology and brand partner logos

The twelve supplied manufacturer/technology marks are configured in `PARTNERS` and appear in the partner grid:

- `/images/partners/macbook.png`
- `/images/partners/hp.png`
- `/images/partners/lenovo.png`
- `/images/partners/dell.png`
- `/images/partners/asus.png`
- `/images/partners/hikvision.png`
- `/images/partners/bosch.png`
- `/images/partners/system-sensor.png`
- `/images/partners/essl.png`
- `/images/partners/samsung.png`
- `/images/partners/honeywell.png`
- `/images/partners/dahua.png`

## Existing shared artwork

- About artwork: `/images/about-technology-green.jpg` (`REFERENCE_IMAGES.aboutPhoto`)
- Social sharing preview: `/images/og-image.jpg` (`REFERENCE_IMAGES.ogImage`)

Do not place credentials or private customer data in this public directory. Client logos and technology/manufacturer logos are kept in separate `CLIENTS` and `PARTNERS` arrays so each mark appears in its appropriate grid.
