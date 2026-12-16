# Serial Number Lookup — Business & Dealer Requirements

## Overview

Serial Number Lookup is a dealer-facing tool that allows authorized dealers to enter a cap's serial number and instantly retrieve the exact specifications, as-built configuration, and a serial-specific list of replacement parts for that unit. It is designed to support service, warranty, and parts inquiries at the counter or in the field.

This feature is scoped to the LEERgroup brands — **LEER, Century, and Snugtop** — which are the only brands where per-unit serial records and configured replacement parts data are available. ARE and other brands in the RealTruck portfolio are out of scope.

---

## Business Context

Fiberglass and aluminum truck caps in the LEERgroup product family are highly configurable. A single product line (e.g., LEER 100RCC) can be ordered with dozens of combinations of windows, doors, lighting, seals, and paint. Because of this, a generic "parts list for the 100RCC" is not actionable — the correct replacement seal, glass panel, or latch depends entirely on how that specific unit was configured at the factory.

LEERgroup360, the legacy dealer portal, already provides this capability. The RealTruck dealer portal must recreate it as dealers migrate to the new platform. The goal is parity at launch, with a path toward transactional parts ordering in a future phase.

---

## Users

**Primary:** Dealer service staff and counter staff at authorized LEER, Century, and Snugtop dealer locations.

**Scenarios:**
- A customer brings in their truck for service. The dealer needs to order a replacement rear door seal but the customer doesn't know what options their cap has. The dealer looks up the serial number to confirm the correct part.
- A customer calls about a warranty claim. The dealer needs to verify manufacture date, cap model, and configuration before initiating a claim.
- A customer wants to add an accessory or upgrade a component. The dealer uses the configuration detail to confirm what was originally installed before quoting the upgrade.
- A dealer tech needs a replacement glass panel after a customer incident. Because driver-side and passenger-side glass differ by cap model, fitment, and tint option, the serial lookup is the only reliable way to identify the correct SKU.

---

## Access & Permissions

- Requires an authenticated dealer session. The tool is not accessible to unauthenticated users.
- Available to all authenticated dealer roles (staff, manager, owner, admin).
- Scoped to LEER, Century, and Snugtop brand dealers. Dealers whose accounts are associated only with other brands (e.g., ARE-only dealers) would not receive value from this tool, though there is no hard gate by brand at the account level in the initial release.
- The feature is surfaced in the primary dealer navigation bar for authenticated users.

---

## Feature Requirements

### 1. Serial Number Entry

The entry point is a dedicated page accessible from the main dealer navigation.

**Requirements:**
- Dealers can enter a cap serial number via a text input field.
- The serial number format for LEERgroup caps is a **7-digit numeric string** unique to each manufactured unit.
- Submission is triggered by pressing Enter or clicking the "Look Up" button.
- If the entered serial number does not match any record, the page displays a clear not-found message that:
  - Confirms which serial was searched
  - Instructs the dealer to verify the number and try again
  - Directs them to contact their LEER dealer rep if the issue persists
  - Provides a direct link back to the lookup entry page
- The page communicates which brands are supported (LEER, Century, Snugtop) so dealers know whether to expect a result.
- A brief in-page note explains where to physically locate the serial number on the cap (inside the front overhead panel, near the hinge line).

**Prototype:** `/dealer/serial-lookup`
**Sample serials for demo:** 7421483 (LEER), 6398201 (Century), 8834715 (Snugtop)

---

### 2. Cap Identity & As-Built Configuration

Upon a successful serial lookup, the dealer sees a summary of the cap record.

**Required fields — Cap Identity:**
| Field | Description |
|---|---|
| Brand | LEER, Century, or Snugtop |
| Model | Product line name (e.g., 100RCC, Rebel) |
| Serial Number | The 7-digit identifier used for lookup |
| Color | Paint color name and OEM color code |

**Required fields — Vehicle Fitment (stored in record, available if needed):**

Vehicle fitment data (year, make, model, bed length), manufactured date, warranty expiration, and selling dealer are stored with the cap record and should be available for display or future use (e.g., warranty claims). They are not prominently surfaced in the initial UI but the data model must support them.

**Required fields — As-Built Configuration:**

The configuration section lists every option the cap was built with, in the order they appear in the configurator. This mirrors the segment structure of the LEERgroup configurator and should cover:

| Option Category | Examples |
|---|---|
| Front Window | Full Privacy Glass, Standard Glass |
| Side Windows | Sliding · Privacy Tinted, Fixed · Bronze Tinted |
| Rear Door | Barn Door, Radius Door, Swing Door |
| Interior Lighting | Dome Light (12V), LED Dome, None |
| Keyless Entry | Yes / No |
| Headliner | Cloth, None |
| Roof Rack | Yes / None |
| Bulb Seal | Yes / No |
| Paint Match | Color name + OEM code + finish type |

The full configuration list is collapsed by default with a preview of the first few options visible. Dealers can expand to see all options inline without navigating away.

**Prototype:** `/dealer/serial-lookup/[serial]`

---

### 3. Serial-Specific Replacement Parts

Below the cap identity card, the dealer sees a curated list of replacement parts that are specific to the exact configuration of that serial number.

**Requirements:**
- Parts are presented in a list view with a small product image, part number, description, optional notes, category badge, and price.
- The parts list is filtered to only the parts relevant to that cap's exact configuration. For example, a cap with barn doors shows barn door hinges and barn door seals — not radius door components.
- Dealers can filter the parts list by category (e.g., Latches & Hardware, Seals & Weatherstrip, Glass & Windows, Hinges & Props, Lighting).
- Part images should be high quality where available. Placeholder images are acceptable for launch if production imagery is not yet available.
- Parts are not orderable at launch. No add-to-cart, no order flow. The parts catalog is informational only in the initial release.

**Part record data model:**
| Field | Description |
|---|---|
| Part Number | Manufacturer part number (e.g., LR-HW-412) |
| Description | Short functional description |
| Category | Grouping for filter (e.g., Seals & Weatherstrip) |
| Price | Dealer price for the part |
| Image | Product image URL |
| Notes | Optional clarifying note (e.g., "Pair — driver and passenger") |

---

## Out of Scope

| Item | Notes |
|---|---|
| ARE and other non-LEERgroup brands | Serial record data does not exist for these brands at this time |
| Part ordering / add to cart | Deferred to a future phase; see Phase 2 below |
| Warranty claim initiation | The configuration data supports this use case but the claim workflow is a separate feature |
| Serial number scanning (barcode/camera) | Manual entry only at launch; camera-based input is a future enhancement |
| Customer-facing access | Dealer-only; customers do not have access to this tool |

---

## Phase 2 — Parts Ordering

The replacement parts catalog is intentionally designed to support a transactional upgrade. In a future phase, dealers should be able to order parts directly from the serial lookup result page.

**Anticipated requirements for Phase 2:**
- Parts are orderable in the same wholesale ordering flow as other dealer products.
- Add to cart from the parts list, with quantity selection.
- Parts ordered from a serial lookup result should carry the serial number as a reference on the purchase order.
- Dealer pricing applies (same tier discount structure as other products).
- RealTruck must confirm parts inventory and fulfillment model before this phase begins.

---

## Acceptance Criteria Summary

### Entry page
- [ ] Dealer can enter a serial number and navigate to the result
- [ ] Enter key and button both trigger lookup
- [ ] Unsupported / unknown serial shows a clear not-found state with recovery path
- [ ] Supported brands (LEER, Century, Snugtop) are visible on the page
- [ ] Serial number location guidance is present

### Cap details
- [ ] Brand, model, and serial number are clearly displayed
- [ ] Color is included in the as-built configuration list
- [ ] Configuration options match the order and structure of the configurator
- [ ] Configuration is collapsed by default; full list is expandable inline

### Replacement parts
- [ ] Parts list is specific to the serial number's configuration (not a generic model list)
- [ ] Each part shows: part number, description, category, price, image (or placeholder)
- [ ] Category filter narrows the list correctly
- [ ] No ordering capability is present in Phase 1

---

## Prototype Reference

The feature is fully prototyped in the RealTruck B2B Dealer Portal staging environment. Three sample serial numbers are available for demonstration:

| Serial | Brand | Model | Vehicle |
|---|---|---|---|
| 7421483 | LEER | 100RCC | 2024 Ford F-150 |
| 6398201 | Century | 100XQ Sport | 2023 Ram 1500 |
| 8834715 | Snugtop | Rebel | 2024 Chevy Silverado 1500 |

Prototype entry point: `/dealer/serial-lookup`
