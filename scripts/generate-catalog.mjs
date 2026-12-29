/**
 * Generates a realistic 55-item AquaNova water purifier e-commerce catalog
 * into shared/products.json, ensuring every imageKey maps to a real asset.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const imgDir = path.join(root, 'admin/public/products');
const outFile = path.join(root, 'shared/products.json');

const IMAGE_FILES = {
  'ro-purifier-white': '/products/ro-purifier-white.jpg',
  'ro-purifier-black': '/products/ro-purifier-black.jpg',
  'alkaline-purifier': '/products/alkaline-purifier.jpg',
  'water-dispenser-floor': '/products/water-dispenser-floor.jpg',
  'water-dispenser-tabletop': '/products/water-dispenser-tabletop.jpg',
  'booster-pump': '/products/booster-pump.jpg',
  'sediment-carbon-filters': '/products/sediment-carbon-filters.png',
  'ro-membrane': '/products/ro-membrane.png',
  'alkaline-cartridge': '/products/alkaline-cartridge.png',
  'spares-kit': '/products/spares-kit.png',
};

// Verify assets exist
for (const url of Object.values(IMAGE_FILES)) {
  const f = path.join(imgDir, path.basename(url));
  if (!fs.existsSync(f)) throw new Error(`Missing product image asset: ${f}`);
}

const rawItems = [
  // ── PURIFIERS (15) ──────────────────────────────────────────────────────────
  ['ANV-PUR-001', 'AquaPure Pro 8L RO+UV+UF', 'Purifiers', 'ro-purifier-white', 18999, 13499, 9299, 2, '8L Storage', '1 Year', 4.8, 412, true, '8-stage RO+UV+UF purifier with TDS controller and mineralizer.', { Stages: '8-Stage RO+UV+UF+TDS', Storage: '8 Litres', FlowRate: '15 LPH', MaxTDS: '2000 ppm', Power: '48W' }],
  ['ANV-PUR-002', 'AquaPure Edge Matte Black RO+UV', 'Purifiers', 'ro-purifier-black', 22999, 16999, 11899, 2, '7L Storage', '2 Years', 4.9, 286, true, 'Smart matte-black purifier with glowing LED ring purity indicator.', { Stages: '7-Stage RO+UV+MTDS', Storage: '7 Litres', FlowRate: '18 LPH', MaxTDS: '2500 ppm', Display: 'LED Purity Ring' }],
  ['ANV-PUR-003', 'AquaNova Copper+ Alkaline 9L RO', 'Purifiers', 'alkaline-purifier', 24999, 18499, 12799, 2, '9L Storage', '2 Years', 4.9, 341, true, 'Copper-infused alkaline mineralizer keeps water pH balanced at 8.0–9.0.', { Stages: '9-Stage RO+UV+Cu+Alk', Storage: '9 Litres', pH: '8.0 - 9.0', MaxTDS: '2200 ppm', Tank: 'Food-Grade ABS' }],
  ['ANV-PUR-004', 'CrystalFlow 10L RO+TDS Controller', 'Purifiers', 'ro-purifier-white', 16499, 11999, 8299, 3, '10L Storage', '1 Year', 4.6, 198, false, 'High-capacity family purifier ideal for borewell and tanker water.', { Stages: '6-Stage RO+TDS', Storage: '10 Litres', FlowRate: '15 LPH', MaxTDS: '2000 ppm', Mounting: 'Wall Mount' }],
  ['ANV-PUR-005', 'HydroShield Smart IoT RO 8L', 'Purifiers', 'ro-purifier-black', 26999, 19999, 13999, 2, '8L Storage', '2 Years', 4.8, 154, true, 'Wi-Fi filter life tracking, real-time TDS display & auto-flush system.', { Stages: '8-Stage Smart RO+UV', Storage: '8 Litres', Connectivity: 'Wi-Fi App Alerts', MaxTDS: '2500 ppm', AutoFlush: 'Yes' }],
  ['ANV-PUR-006', 'Aura Rose Copper RO+UF+Zinc', 'Purifiers', 'alkaline-purifier', 21999, 15999, 11199, 2, '8L Storage', '1 Year', 4.7, 223, false, 'Enriches drinking water with active copper, zinc, and essential minerals.', { Stages: '8-Stage RO+UF+Cu+Zn', Storage: '8 Litres', FlowRate: '15 LPH', MaxTDS: '2000 ppm', Power: '42W' }],
  ['ANV-PUR-007', 'PureNest Compact 6L UV+UF', 'Purifiers', 'ro-purifier-white', 10999, 7999, 5499, 3, '6L Storage', '1 Year', 4.5, 167, false, 'Designed for low-TDS municipal water with zero water wastage.', { Stages: '5-Stage UV+UF', Storage: '6 Litres', FlowRate: '20 LPH', MaxTDS: '300 ppm', Wastage: 'Zero Wastage' }],
  ['ANV-PUR-008', 'Zenith Under-Counter RO 12L', 'Purifiers', 'ro-purifier-black', 27999, 20999, 14699, 2, '12L Tank', '2 Years', 4.8, 129, false, 'Concealed under-sink RO purifier with dedicated chrome kitchen faucet.', { Stages: '7-Stage RO+UV+Alk', Storage: '12L Pressure Tank', FlowRate: '18 LPH', MaxTDS: '2500 ppm', Mounting: 'Under-Sink' }],
  ['ANV-PUR-009', 'MineralMax Pearl RO+UV+Alkaline', 'Purifiers', 'alkaline-purifier', 19999, 14499, 9999, 2, '8L Storage', '1 Year', 4.7, 275, false, 'Balanced pH mineral water purifier with pearl white & rose trim.', { Stages: '8-Stage RO+UV+Alk', Storage: '8 Litres', FlowRate: '15 LPH', MaxTDS: '2000 ppm', Finish: 'Pearl Copper' }],
  ['ANV-PUR-010', 'EcoStream 15LPH Dual-Tap RO', 'Purifiers', 'ro-purifier-white', 20499, 14999, 10499, 2, '10L Storage', '1 Year', 4.6, 112, false, 'High recovery 50% water-saving membrane reduces reject water.', { Stages: '7-Stage High-Recovery RO', Storage: '10 Litres', Recovery: '50% Pure Water', MaxTDS: '2000 ppm', Power: '50W' }],
  ['ANV-PUR-011', 'Obsidian Prime Tankless RO 600GPD', 'Purifiers', 'ro-purifier-black', 34999, 25999, 18499, 2, 'Tankless', '2 Years', 4.9, 89, true, 'Direct-flow 600 GPD tankless RO purifier for ultra-fresh water on demand.', { Stages: '6-Stage Tankless RO', FlowRate: '1.5 L/min', MaxTDS: '2000 ppm', FilterChange: 'Twist-Lock', Noise: '< 45 dB' }],
  ['ANV-PUR-012', 'Vitality Plus Hot & Ambient RO', 'Purifiers', 'alkaline-purifier', 29999, 22499, 15999, 2, '8L Storage', '2 Years', 4.8, 104, false, 'Instant warm & ambient purified alkaline water at the touch of a button.', { Stages: '8-Stage RO+UV+Alk', TempModes: 'Ambient / 45°C / 85°C', Storage: '8 Litres', MaxTDS: '2000 ppm', Power: '1500W Peak' }],
  ['ANV-PUR-013', 'AquaNova Commercial 25 LPH RO', 'Purifiers', 'ro-purifier-white', 32999, 24999, 17999, 1, 'External Tank', '1 Year', 4.7, 94, false, 'Heavy-duty 25 LPH purifier for offices, clinics, cafes & schools.', { Stages: '6-Stage Dual Membrane', FlowRate: '25 LPH', MaxTDS: '3000 ppm', Power: '120W', Frame: 'Wall/Stand' }],
  ['ANV-PUR-014', 'AquaNova Commercial 50 LPH RO Plant', 'Purifiers', 'ro-purifier-black', 54999, 42999, 31999, 1, 'External Tank', '1 Year', 4.8, 61, false, 'Industrial skid-ready 50 LPH purification system for 50–150 people.', { Stages: '7-Stage Triple Membrane', FlowRate: '50 LPH', MaxTDS: '3500 ppm', Pump: '300 GPD Heavy Duty', Voltage: '230V AC' }],
  ['ANV-PUR-015', 'SafeSip Student UV+Carbon Purifier', 'Purifiers', 'ro-purifier-white', 8499, 5999, 4199, 4, '5L Storage', '1 Year', 4.4, 211, false, 'Compact wall-mount purifier for hostels, PGs, and studio apartments.', { Stages: '4-Stage Sed+Carbon+UV', Storage: '5 Litres', FlowRate: '12 LPH', MaxTDS: '250 ppm', Power: '25W' }],

  // ── DISPENSERS (10) ─────────────────────────────────────────────────────────
  ['ANV-DSP-001', 'FrostFlow Standing Hot/Cold Dispenser', 'Dispensers', 'water-dispenser-floor', 13999, 10499, 7399, 2, '20L Cabinet', '1 Year', 4.7, 268, true, 'Brushed stainless steel floor dispenser with 3 taps & storage cabinet.', { Modes: 'Hot / Normal / Cold', Cooling: '3 L/hr (8°C)', Heating: '5 L/hr (92°C)', Cabinet: '18L Storage', Power: '550W' }],
  ['ANV-DSP-002', 'ArcticMini Tabletop Hot & Cold', 'Dispensers', 'water-dispenser-tabletop', 9999, 7299, 5099, 3, 'Tabletop', '1 Year', 4.6, 193, true, 'Space-saving countertop hot & cold dispenser for home bars and desks.', { Modes: 'Hot / Cold', Cooling: '1.8 L/hr', Heating: '4 L/hr', ChildLock: 'Yes', Power: '480W' }],
  ['ANV-DSP-003', 'FrostFlow Bottom-Load Pro Dispenser', 'Dispensers', 'water-dispenser-floor', 17499, 13499, 9599, 2, 'Bottom Load', '1 Year', 4.8, 174, true, 'No heavy lifting required — hidden bottom bottle compartment with auto pump.', { Modes: 'Hot / Normal / Cold', Loading: 'Bottom Load', Cooling: '3.5 L/hr', Material: 'SS 304 Tank', Power: '580W' }],
  ['ANV-DSP-004', 'AeroDesk Instant Heat Dispenser', 'Dispensers', 'water-dispenser-tabletop', 11499, 8499, 5899, 3, 'Tabletop', '1 Year', 4.5, 118, false, 'Heats water in 3 seconds with selectable 45°C, 75°C & 95°C presets.', { Modes: 'Ambient + 3 Heat', Tank: '3.5L Detachable', HeatTime: '3 Seconds', Display: 'Touch LED', Power: '2000W' }],
  ['ANV-DSP-005', 'OfficePro Cooling Cabinet Dispenser', 'Dispensers', 'water-dispenser-floor', 15999, 11999, 8499, 2, 'Mini Fridge', '1 Year', 4.7, 136, false, 'Built-in 16L mini refrigerator cabinet keeps office beverages chilled.', { Modes: 'Hot / Normal / Cold', Fridge: '16L Chiller', Cooling: '3 L/hr', ChildLock: 'Hot Tap', Power: '600W' }],
  ['ANV-DSP-006', 'PureTap Integrated RO Floor Dispenser', 'Dispensers', 'water-dispenser-floor', 26999, 20499, 14599, 1, '8L Inbuilt RO', '2 Years', 4.9, 82, false, 'Connects directly to tap water — eliminates 20L jar delivery costs forever.', { Purification: '6-Stage RO+UV', Modes: 'Hot / Normal / Cold', Storage: '8L Internal', MaxTDS: '2000 ppm', Power: '560W' }],
  ['ANV-DSP-007', 'BreezeCompact White Table Dispenser', 'Dispensers', 'water-dispenser-tabletop', 8499, 5999, 4199, 4, 'Tabletop', '1 Year', 4.4, 152, false, 'Lightweight ABS body tabletop dispenser with removable steel drip tray.', { Modes: 'Hot / Normal', Cooling: 'Ambient', Material: 'Food-Grade ABS', Weight: '4.2 kg', Power: '420W' }],
  ['ANV-DSP-008', 'Glacier Steel 40L Commercial Cooler', 'Dispensers', 'water-dispenser-floor', 24999, 19499, 14299, 1, '40L SS Tank', '1 Year', 4.7, 73, false, 'High-output stainless steel drinking water cooler for offices and gyms.', { Cooling: '20 L/hr', Storage: '40L SS-304', Taps: '2 Cold Taps', Refrigerant: 'R134a Eco', Power: '450W' }],
  ['ANV-DSP-009', 'SmartBrew Tea & Coffee Dispenser', 'Dispensers', 'water-dispenser-tabletop', 12999, 9699, 6799, 2, 'Tabletop', '1 Year', 4.6, 97, false, 'Precision temperature control for green tea, formula milk, and pour-over.', { Modes: '45°/65°/85°/95°/Cold', Tank: '3L Glass Carafe', ChildLock: 'Auto-Lock', Filter: 'Carbon Cartridge', Power: '1800W' }],
  ['ANV-DSP-010', 'EcoCooler Dual-Tap Lobby Dispenser', 'Dispensers', 'water-dispenser-floor', 18499, 14299, 10299, 2, '18L Cabinet', '1 Year', 4.6, 65, false, 'Energy-star compressor with quiet operation for clinics and waiting rooms.', { Modes: 'Hot / Normal / Cold', Noise: '< 42 dB', Cooling: '4 L/hr', Body: 'Brushed Steel', Power: '520W' }],

  // ── PUMPS (10) ──────────────────────────────────────────────────────────────
  ['ANV-PMP-001', 'AquaNova 100 GPD RO Booster Pump', 'Pumps', 'booster-pump', 2799, 1899, 1249, 5, '100 GPD', '1 Year', 4.8, 384, true, 'Heavy-duty copper-winding 24V DC diaphragm pump with rubber damper feet.', { Voltage: '24V DC', Current: '1.2A', Pressure: '125 PSI', Flow: '1.2 L/min', Fittings: '3/8" Brass' }],
  ['ANV-PMP-002', 'AquaNova 75 GPD Silent Booster Pump', 'Pumps', 'booster-pump', 2299, 1549, 1029, 5, '75 GPD', '1 Year', 4.7, 291, false, 'Low-vibration 75 GPD booster pump for standard domestic RO cabinets.', { Voltage: '24V DC', Current: '1.0A', Pressure: '110 PSI', Noise: '< 40 dB', Fittings: '1/4" NPT' }],
  ['ANV-PMP-003', 'AquaForce 150 GPD High-TDS Pump', 'Pumps', 'booster-pump', 3499, 2499, 1699, 4, '150 GPD', '1 Year', 4.8, 176, false, 'Built to drive membranes efficiently even with 2500+ ppm borewell water.', { Voltage: '24V DC', Current: '1.8A', Pressure: '135 PSI', Flow: '1.8 L/min', Winding: '100% Copper' }],
  ['ANV-PMP-004', 'TurboFlow 300 GPD Commercial Pump', 'Pumps', 'booster-pump', 5499, 3999, 2799, 2, '300 GPD', '1 Year', 4.8, 114, true, 'Commercial-grade 300 GPD booster pump for 25 LPH and 50 LPH RO plants.', { Voltage: '24V / 36V DC', Current: '2.8A', Pressure: '140 PSI', Flow: '3.2 L/min', Mount: 'Heavy Steel' }],
  ['ANV-PMP-005', 'MaxDrive 400 GPD Twin-Head Pump', 'Pumps', 'booster-pump', 7499, 5499, 3899, 2, '400 GPD', '1 Year', 4.9, 68, false, 'Continuous-duty 400 GPD industrial booster pump for restaurants and offices.', { Voltage: '36V DC', Current: '3.5A', Pressure: '150 PSI', Flow: '4.5 L/min', Duty: 'Continuous' }],
  ['ANV-PMP-006', 'PureLift 100 GPD Copper-Coil Pro', 'Pumps', 'booster-pump', 3199, 2199, 1479, 4, '100 GPD', '18 Months', 4.7, 203, false, 'Self-priming diaphragm pump with sealed waterproof bearing assembly.', { Voltage: '24V DC', SelfPrime: 'Up to 2m', Pressure: '128 PSI', Warranty: '18 Months', Head: 'Polycarbonate' }],
  ['ANV-PMP-007', 'HydroBoost 50 GPD Compact Pump', 'Pumps', 'booster-pump', 1999, 1349, 899, 6, '50 GPD', '1 Year', 4.5, 142, false, 'Space-efficient replacement pump for slim tabletop & compact RO units.', { Voltage: '24V DC', Current: '0.8A', Pressure: '95 PSI', Weight: '1.1 kg', Inlet: '1/4" Quick Fit' }],
  ['ANV-PMP-008', 'ProSeries 200 GPD Low-Noise Pump', 'Pumps', 'booster-pump', 4499, 3199, 2199, 3, '200 GPD', '1 Year', 4.7, 91, false, 'Vibration-isolated mounting bracket suitable for dual 100 GPD membranes.', { Voltage: '24V DC', Current: '2.2A', Pressure: '130 PSI', Flow: '2.4 L/min', Bypass: 'Built-in' }],
  ['ANV-PMP-009', 'AquaPress Self-Priming Feed Pump', 'Pumps', 'booster-pump', 3899, 2799, 1899, 3, '120 GPD', '1 Year', 4.6, 84, false, 'Boosts low overhead tank pressure before entering sediment pre-filters.', { Voltage: '24V DC', Suction: '2.5 meters', Pressure: '100 PSI', Flow: '2.0 L/min', Protection: 'Thermal Cut' }],
  ['ANV-PMP-010', 'HeavyDuty SS-Head 300 GPD Pump', 'Pumps', 'booster-pump', 6499, 4799, 3399, 2, '300 GPD', '18 Months', 4.8, 57, false, 'Corrosion-resistant diaphragm head for coastal high-salinity water supply.', { Voltage: '36V DC', HeadMaterial: 'Reinforced Alloy', Pressure: '145 PSI', Flow: '3.5 L/min', Rating: 'IP54' }],

  // ── FILTERS (10) ────────────────────────────────────────────────────────────
  ['ANV-FLT-001', '3-Stage Sediment + Carbon Filter Set', 'Filters', 'sediment-carbon-filters', 1499, 999, 629, 10, '6-12 Months', '6 Months', 4.8, 542, true, 'Universal 10-inch PP spun sediment, CTO block & GAC inline filter combo.', { Compatibility: 'All Standard RO', Micron: '5 Micron PP', Life: '6000 Litres', Includes: '3 Cartridges', Material: 'Virgin PP + Coconut Carbon' }],
  ['ANV-FLT-002', 'AquaNova 80 GPD RO Membrane Element', 'Filters', 'ro-membrane', 2199, 1499, 949, 6, 'Up to 2500 TDS', '6 Months', 4.8, 419, true, 'High-rejection thin-film composite spiral RO membrane removes 96–98% TDS.', { Capacity: '80 GPD', Rejection: '97% NaCl', MaxTDS: '2500 ppm', Size: '1812 Standard', Life: '12-18 Months' }],
  ['ANV-FLT-003', 'Alkaline Mineral+ pH Balancer Cartridge', 'Filters', 'alkaline-cartridge', 1299, 849, 519, 8, 'pH 8.0–9.0', '6 Months', 4.7, 318, true, '4-layer bio-ceramic mineral balls restore calcium, magnesium & ideal pH.', { TargetPH: '8.0 - 9.0', Media: 'Ceramic + Tourmaline + Charcoal', Connection: '1/4" Quick-Fit', Life: '4000 Litres', Length: '10 Inch' }],
  ['ANV-FLT-004', 'Spun PP 5-Micron Pre-Filter (Pack of 4)', 'Filters', 'sediment-carbon-filters', 899, 549, 329, 15, '4 Pack', 'N/A', 4.6, 611, false, 'Food-grade melt-blown polypropylene sediment cartridges trap mud & rust.', { Micron: '5 Micron', Length: '10 Inch', Quantity: '4 Cartridges', MaxTemp: '45°C', Fit: 'Standard Bowl' }],
  ['ANV-FLT-005', '100 GPD High-TDS RO Membrane + Housing', 'Filters', 'ro-membrane', 2799, 1949, 1299, 5, 'Up to 3000 TDS', '6 Months', 4.8, 245, false, 'Complete blue spiral RO membrane pre-bundled with leak-proof white housing.', { Capacity: '100 GPD', Housing: 'Included (BPA-Free)', MaxTDS: '3000 ppm', O_Rings: 'Double EPDM', Flow: '15 LPH' }],
  ['ANV-FLT-006', 'Active Copper + Zinc Bio-Ceramic Filter', 'Filters', 'alkaline-cartridge', 1499, 999, 619, 8, '6000 L', '6 Months', 4.8, 207, false, 'Releases trace copper & zinc ions for antimicrobial, antioxidant water.', { Minerals: 'Copper + Zinc + Ca + Mg', Connection: '1/4" Push-Fit', Life: '6000 Litres', Body: 'Frosted Food-Grade', Fit: 'Universal' }],
  ['ANV-FLT-007', 'Coconut Shell CTO Carbon Block 10"', 'Filters', 'sediment-carbon-filters', 699, 449, 269, 12, '5000 L', 'N/A', 4.7, 289, false, 'Eliminates chlorine, odor, pesticides & organic impurities efficiently.', { Media: 'Activated Coconut Carbon', Micron: '5 Micron', Size: '10" x 2.5"', Life: '5000 Litres', Fit: 'Inline / Bowl' }],
  ['ANV-FLT-008', '75 GPD Domestic RO Membrane Element', 'Filters', 'ro-membrane', 1899, 1249, 789, 8, 'Up to 2000 TDS', '6 Months', 4.6, 263, false, 'Reliable 75 GPD membrane element fitting 99% of Indian domestic purifiers.', { Capacity: '75 GPD', Rejection: '96%', MaxTDS: '2000 ppm', Size: '1812', Material: 'TFC Polyamide' }],
  ['ANV-FLT-009', 'UF Hollow Fiber Membrane Cartridge', 'Filters', 'alkaline-cartridge', 899, 599, 369, 10, '0.01 Micron', '6 Months', 4.5, 164, false, 'Blocks bacteria & cysts without electricity or dropping natural minerals.', { PoreSize: '0.01 Micron', Type: 'Hollow Fiber', Pressure: '10 - 60 PSI', Connection: '1/4" Push-Fit', Electricity: 'Not Required' }],
  ['ANV-FLT-010', 'Complete Annual Filter Service Combo', 'Filters', 'sediment-carbon-filters', 3499, 2399, 1549, 4, 'Full Year Kit', '6 Months', 4.9, 376, false, 'Everything for annual RO servicing: Sed, Carbon, Membrane, Alk & Post-Carbon.', { Pack: '5 Cartridges', Membrane: '80 GPD Included', Life: '12 Months', Compatibility: 'Universal', Bonus: 'Teflon Tape' }],

  // ── SPARES (10) ─────────────────────────────────────────────────────────────
  ['ANV-SPR-001', 'RO Installation & Spare Fittings Kit', 'Spares', 'spares-kit', 1199, 749, 449, 10, 'Complete Kit', '6 Months', 4.7, 331, true, '5m PE tubing, gooseneck faucet, elbows, T-valve & brass diverter valve.', { Tubing: '5m Food-Grade 1/4"', Faucet: 'Chrome Gooseneck', Fittings: 'Elbows + T-Valve', Valve: 'Brass Diverter', Fit: 'Universal 1/4"' }],
  ['ANV-SPR-002', 'Chrome Gooseneck RO Drinking Faucet', 'Spares', 'spares-kit', 999, 649, 399, 10, '360° Swivel', '1 Year', 4.8, 214, false, 'Lead-free stainless & chrome plated faucet for under-counter RO systems.', { Rotation: '360° Swivel', Finish: 'Mirror Chrome', Thread: '1/4" Quick-Connect', Valve: 'Ceramic Disc', Material: 'SS-304 + Brass' }],
  ['ANV-SPR-003', 'Food-Grade 1/4" RO PE Pipe (25m Roll)', 'Spares', 'spares-kit', 699, 429, 259, 15, '25 Meters', 'N/A', 4.6, 278, false, 'NSF-certified flexible white polyethylene tubing for leak-free routing.', { Diameter: '1/4" OD (6.35 mm)', Length: '25 Meters', Material: 'Virgin LLDPE', MaxPressure: '120 PSI', Color: 'White' }],
  ['ANV-SPR-004', 'Quick-Connect Elbows & T-Joiners (20 pcs)', 'Spares', 'spares-kit', 549, 349, 209, 20, '20 Pieces', 'N/A', 4.7, 392, false, 'Assorted 1/4" push-fit elbows, straight couplers, bulkhead & T-connectors.', { Count: '20 Assorted Fittings', Locking: 'Collet + Clip', Size: '1/4" Standard', Material: 'POM Food-Grade', LeakTest: '150 PSI' }],
  ['ANV-SPR-005', 'Brass Diverter Valve Kit (1/2" to 1/4")', 'Spares', 'spares-kit', 649, 419, 249, 15, 'Heavy Brass', '1 Year', 4.7, 189, false, 'Solid chrome-plated brass tee diverter valve with smooth quarter-turn ball.', { Inlet: '1/2" BSP', Outlet: '1/4" Tubing', Material: 'Solid Brass', Handle: 'Quarter-Turn', Washer: 'Silicone Seal' }],
  ['ANV-SPR-006', '24V DC 2.5A RO SMPS Power Adapter', 'Spares', 'booster-pump', 1099, 699, 439, 10, '24V 2.5A', '1 Year', 4.6, 248, false, 'Surge-protected power supply compatible with 75/100/150 GPD booster pumps.', { Output: '24V DC / 2.5A', Input: '100-270V AC', Protection: 'Short & Overload', Cable: '1.5m Heavy Duty', Efficiency: '86%' }],
  ['ANV-SPR-007', '24V DC Solenoid Valve (SV) Brass-Core', 'Spares', 'spares-kit', 599, 379, 229, 15, '24V DC', '6 Months', 4.6, 173, false, 'Automatically stops feed water flow when purifier storage tank is full.', { Voltage: '24V DC', Port: '1/4" Push-Fit', Pressure: '0 - 115 PSI', Body: 'Nylon + Brass Core', Type: 'Normally Closed' }],
  ['ANV-SPR-008', 'Digital Pocket TDS Meter + Case', 'Spares', 'spares-kit', 699, 399, 239, 12, '0-9990 ppm', '6 Months', 4.8, 467, true, 'Factory-calibrated handheld TDS & temperature tester with hold function.', { Range: '0 - 9990 ppm', Accuracy: '±2%', Temp: '0 - 80°C', Battery: '2x LR44 Included', AutoOff: '5 Minutes' }],
  ['ANV-SPR-009', 'Flow Restrictor FR-450 + Inline NRV Set', 'Spares', 'spares-kit', 399, 249, 149, 25, '450 cc/min', 'N/A', 4.5, 196, false, 'Maintains ideal RO membrane pressure and prevents reverse tank backflow.', { Rating: '450 cc/min', Includes: 'FR-450 + 2x NRV', Fit: '1/4" Push-Fit', Membrane: '75/80/100 GPD', Material: 'Virgin ABS' }],
  ['ANV-SPR-010', 'High/Low Pressure Switch & Float Sensor', 'Spares', 'spares-kit', 799, 499, 309, 12, '3-Piece Set', '6 Months', 4.7, 134, false, 'Auto-cutoff protection kit prevents dry pump running during water outage.', { Includes: 'LPS + HPS + Float', Cutoff: 'Auto On/Off', MaxAmps: '10A Micro-Switch', Ports: '1/4" Quick-Fit', Fit: 'Universal RO' }],
];

const products = rawItems.map((item, idx) => {
  const [sku, name, category, imageKey, mrp, retailPrice, dealerPrice, minDealerQty, capacity, warranty, rating, reviewsCount, featured, shortDesc, specs] = item;
  return {
    id: `prod-${String(idx + 1).padStart(3, '0')}`,
    sku,
    name,
    category,
    shortDesc,
    description: `${shortDesc} Built by AquaNova for Indian water conditions with food-grade components, rapid service support, and genuine spare parts availability.`,
    retailPrice,
    dealerPrice,
    mrp,
    minDealerQty,
    stock: 25 + ((idx * 17) % 140),
    rating,
    reviewsCount,
    warranty,
    capacity,
    imageKey,
    imageUrl: IMAGE_FILES[imageKey],
    specs,
    featured,
    tags: [
      category.toLowerCase(),
      ...name.toLowerCase().split(/[\s+/]+/).filter((w) => w.length > 2).slice(0, 4),
    ],
  };
});

fs.writeFileSync(outFile, JSON.stringify(products, null, 2));
console.log(`Generated ${products.length} products into ${outFile}`);
const byCat = products.reduce((acc, p) => {
  acc[p.category] = (acc[p.category] || 0) + 1;
  return acc;
}, {});
console.log('Category breakdown:', byCat);
