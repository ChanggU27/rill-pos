import { Pool } from "@neondatabase/serverless";

const pool = new Pool({ connectionString: process.env.DATABASE_URL });

// 55 Realistic Filipino Customers (Households, Commercial, & Institutional)
const SAMPLE_CUSTOMERS = [
  // Households
  {
    name: "Juan Dela Cruz",
    phone: "09171234501",
    address: "Blk 4 Lot 12, Phase 2, Villa Verde"
  },
  {
    name: "Maria Santos",
    phone: "09189876502",
    address: "142 J.P. Rizal St., Brgy. Poblacion"
  },
  {
    name: "Ricardo Dalisay",
    phone: "09205551203",
    address: "78 Mabini Avenue"
  },
  {
    name: "Elena Gomez",
    phone: "09998887704",
    address: "Unit 3B Sunrise Condominium"
  },
  { name: "Antonio Luna", phone: "09172223305", address: "45 Katipunan St." },
  {
    name: "Corazon Aquino",
    phone: "09183334406",
    address: "12 Times Street, West Triangle"
  },
  {
    name: "Benigno Ramos",
    phone: "09224445507",
    address: "89 Commonwealth Ave."
  },
  {
    name: "Teresa Magbanua",
    phone: "09195556608",
    address: "14 Iloilo Street"
  },
  {
    name: "Melchora Aquino",
    phone: "09286667709",
    address: "23 Tandang Sora Ave."
  },
  {
    name: "Jose Rizal",
    phone: "09177778810",
    address: "Calamba Hills Subd., Blk 2"
  },
  {
    name: "Andres Bonifacio",
    phone: "09188889911",
    address: "10 Tondo District"
  },
  {
    name: "Emilio Aguinaldo",
    phone: "09209990012",
    address: "Kawit Extension Road"
  },
  {
    name: "Apolinario Mabini",
    phone: "09191112213",
    address: "Tanauan Bayview"
  },
  {
    name: "Gabriela Silang",
    phone: "09282223314",
    address: "Vigan Heritage Village"
  },
  {
    name: "Diego Silang",
    phone: "09173334415",
    address: "Northern Highway Km 4"
  },
  {
    name: "Francisco Balagtas",
    phone: "09184445516",
    address: "Panginay Florante Lane"
  },
  {
    name: "Marcelo Del Pilar",
    phone: "09205556617",
    address: "Plaridel Bulacan St."
  },
  {
    name: "Gregorio Del Pilar",
    phone: "09996667718",
    address: "Tirad Pass Compound"
  },
  {
    name: "Lapu-Lapu Dimagiba",
    phone: "09177778819",
    address: "Mactan Seaside Homes"
  },
  {
    name: "Sultan Kudarat",
    phone: "09188889920",
    address: "Cotabato Central Ave."
  },
  {
    name: "Liza Soberano",
    phone: "09229990021",
    address: "Acacia Estates, Taguig"
  },
  { name: "Enrique Gil", phone: "09191112222", address: "BF Homes, Parañaque" },
  {
    name: "Kathryn Bernardo",
    phone: "09282223323",
    address: "Fairview Park, Quezon City"
  },
  {
    name: "Daniel Padilla",
    phone: "09173334424",
    address: "Batasan Hills, Commonwealth"
  },
  {
    name: "Sarah Geronimo",
    phone: "09184445525",
    address: "Greenwoods Executive, Pasig"
  },
  {
    name: "Matteo Guidicelli",
    phone: "09205556626",
    address: "Ayala Alabang Village"
  },
  {
    name: "Dingdong Dantes",
    phone: "09996667727",
    address: "New Manila, Quezon City"
  },
  {
    name: "Marian Rivera",
    phone: "09177778828",
    address: "San Lorenzo Village, Makati"
  },
  { name: "Vice Ganda", phone: "09188889929", address: "Quezon Ave. Tower 2" },
  {
    name: "Anne Curtis",
    phone: "09229990030",
    address: "Rockwell Center, Makati"
  },
  { name: "Catriona Gray", phone: "09191112231", address: "Alveo Park, BGC" },
  {
    name: "Pia Wurtzbach",
    phone: "09282223332",
    address: "Serendra BGC, Taguig"
  },
  {
    name: "Manny Pacquiao",
    phone: "09173334433",
    address: "Forbes Park, Makati"
  },
  {
    name: "Jinkee Pacquiao",
    phone: "09184445534",
    address: "General Santos City Subd."
  },
  {
    name: "Coco Martin",
    phone: "09205556635",
    address: "Novamart Compound, Novaliches"
  },
  {
    name: "Bea Alonzo",
    phone: "09996667736",
    address: "Kapitolyo, Pasig City"
  },
  {
    name: "Gerald Anderson",
    phone: "09177778837",
    address: "Diliman Teachers Village"
  },
  {
    name: "Piolo Pascual",
    phone: "09188889938",
    address: "Hillsborough, Alabang"
  },
  {
    name: "Judy Ann Santos",
    phone: "09229990039",
    address: "Valle Verde 3, Pasig"
  },
  {
    name: "Ryan Agoncillo",
    phone: "09191112240",
    address: "Magallanes Village, Makati"
  },

  // Commercial Accounts (Carinderias, Laundromats, Eateries)
  {
    name: "Aling Nena's Sizzling & Bulalo",
    phone: "09173331141",
    address: "Market Side Stall #14"
  },
  {
    name: "QuickWash Express Laundry",
    phone: "09184442242",
    address: "22 Commercial Strip, Main St."
  },
  {
    name: "Ka Roger's Goto & Mami House",
    phone: "09205553343",
    address: "Terminal Bay 2 Station"
  },
  {
    name: "Iron & Steam Laundry Hub",
    phone: "09996664444",
    address: "GF Plaza Royale Building"
  },
  {
    name: "Mang Boy's Grilled Chicken",
    phone: "09177775545",
    address: "High School Gate Corner"
  },
  {
    name: "Sweet Treats Bakery & Cafe",
    phone: "09188886646",
    address: "105 Church Plaza Road"
  },
  {
    name: "Gold's Fitness Gym & Crossfit",
    phone: "09229997747",
    address: "3rd Floor Sports Complex"
  },
  {
    name: "Star Dental & Ortho Clinic",
    phone: "09191118848",
    address: "Medical Arts Suite 201"
  },
  {
    name: "Fresh Brew Neighborhood Cafe",
    phone: "09282229949",
    address: "44 Green Meadows Corner"
  },
  {
    name: "Uncle John's Fried Chicken",
    phone: "09173330050",
    address: "Public Market Arcade #8"
  },

  // Institutional Accounts (Government, Offices, Schools)
  {
    name: "Barangay San Antonio Hall",
    phone: "09174440051",
    address: "Barangay Center Complex"
  },
  {
    name: "Holy Family Elementary Admin",
    phone: "09185550052",
    address: "School District Zone 3"
  },
  {
    name: "Cebuana Lhuillier Branch 4",
    phone: "09206660053",
    address: "Town Center Arcade"
  },
  {
    name: "Apex Logistics Hub Dispatch",
    phone: "09997770054",
    address: "Warehouse Gate 2, Industrial Road"
  },
  {
    name: "City Health Center Satellite",
    phone: "09178880055",
    address: "Civic Center Building"
  }
];

const PRICING = {
  refill: 35,
  containers: {
    round: 150,
    slim: 150
  },
  bottledWater: {
    size500ml: 10,
    size1L: 15
  }
};

const COMMERCIAL_KEYWORDS = [
  "Laundry",
  "Hall",
  "Cafe",
  "Eateries",
  "Chicken",
  "Bulalo",
  "Goto",
  "Hub",
  "Bakery",
  "Gym",
  "Clinic",
  "Admin",
  "Branch",
  "Center",
  "Logistics"
];

async function seedOneYear() {
  const client = await pool.connect();
  try {
    console.log("🌊 Connecting to Neon database...");

    // 1. Ensure table schema and required columns exist
    await client.query(`
      ALTER TABLE orders ADD COLUMN IF NOT EXISTS bottled_500ml_qty INT DEFAULT 0;
      ALTER TABLE orders ADD COLUMN IF NOT EXISTS bottled_1l_qty INT DEFAULT 0;
      CREATE TABLE IF NOT EXISTS inventory (
        id VARCHAR(50) PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        category VARCHAR(50) NOT NULL,
        stock INT NOT NULL DEFAULT 0,
        low_stock_threshold INT NOT NULL DEFAULT 10,
        unit VARCHAR(20) NOT NULL DEFAULT 'units',
        unit_price NUMERIC(10, 2) NOT NULL DEFAULT 0,
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );
      INSERT INTO inventory (id, name, category, stock, low_stock_threshold, unit, unit_price)
      VALUES 
        ('round_5gal', 'Round 5-Gallon Container', 'container', 50, 15, 'units', 150),
        ('slim_5gal', 'Slim 5-Gallon Container', 'container', 30, 15, 'units', 150),
        ('bottled_500ml', 'Bottled Water (500ml)', 'bottled_water', 120, 48, 'bottles', 10),
        ('bottled_1l', 'Bottled Water (1 Liter)', 'bottled_water', 60, 48, 'bottles', 15)
      ON CONFLICT (id) DO NOTHING;
      CREATE TABLE IF NOT EXISTS inventory_logs (
        id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
        item_id VARCHAR(50) NOT NULL REFERENCES inventory(id) ON DELETE CASCADE,
        change_qty INT NOT NULL,
        previous_stock INT NOT NULL,
        new_stock INT NOT NULL,
        reason VARCHAR(50) NOT NULL,
        reference_id VARCHAR(100),
        notes TEXT,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_inventory_logs_created_at ON inventory_logs(created_at DESC);
      CREATE INDEX IF NOT EXISTS idx_inventory_logs_item ON inventory_logs(item_id, created_at DESC);
    `);

    // 2. Check or Insert Customers
    let { rows: customers } = await client.query(
      "SELECT id, name FROM customers"
    );

    if (customers.length < 50) {
      console.log("Seeding 55 realistic Filipino customers...");
      for (const cust of SAMPLE_CUSTOMERS) {
        const res = await client.query(
          "INSERT INTO customers (name, phone, address) VALUES ($1, $2, $3) RETURNING id, name",
          [cust.name, cust.phone, cust.address]
        );
        customers.push(res.rows[0]);
      }
    }

    console.log(
      `✅ Customer directory active (${customers.length} total customers).`
    );

    // 3. Clear existing orders for an authentic, unpolluted 1-year timeline
    const { rows: orderCountRows } = await client.query(
      "SELECT COUNT(*) AS count FROM orders"
    );
    const existingOrdersCount = parseInt(orderCountRows[0].count, 10);
    if (existingOrdersCount > 0) {
      console.log(
        `Clearing ${existingOrdersCount.toLocaleString()} previous orders for clean 1-year dataset...`
      );
      await client.query("TRUNCATE TABLE orders CASCADE;");
    }

    console.log("Generating 365 days of orders with authentic seasonality...");

    const now = new Date();
    const orderRows = [];

    let totalRevenue = 0;
    let totalGallons = 0;
    let total500mlBottles = 0;
    let total1LBottles = 0;
    let totalContainers = 0;

    // 4. Loop 365 Days Backwards
    for (let dayOffset = 364; dayOffset >= 0; dayOffset--) {
      const orderDate = new Date(now);
      orderDate.setDate(now.getDate() - dayOffset);
      const month = orderDate.getMonth(); // 0 = Jan, 11 = Dec
      const dayOfWeek = orderDate.getDay(); // 0 = Sun, 6 = Sat

      // Seasonality Multiplier:
      // March-May (Summer) = High (+35%)
      // June-August (Typhoon) = Normal/Lower
      // December (Holidays) = High (+25%)
      let seasonality = 1.0;
      if (month >= 2 && month <= 4) seasonality = 1.35; // Hot PH summer
      if (month === 11) seasonality = 1.25; // Christmas / Holiday parties
      if (month >= 6 && month <= 7) seasonality = 0.9; // Heavy rains

      const baseOrders = dayOfWeek === 1 || dayOfWeek === 6 ? 7 : 5;
      const countForToday = Math.max(
        3,
        Math.round((baseOrders + (Math.random() * 4 - 2)) * seasonality)
      );

      for (let j = 0; j < countForToday; j++) {
        const customer =
          customers[Math.floor(Math.random() * customers.length)];

        // Random operating time: 8:00 AM to 7:00 PM
        const hour = Math.floor(Math.random() * 11) + 8;
        const minute = Math.floor(Math.random() * 60);
        const second = Math.floor(Math.random() * 60);

        const createdAt = new Date(orderDate);
        createdAt.setHours(hour, minute, second, 0);

        const isCommercial = COMMERCIAL_KEYWORDS.some((kw) =>
          customer.name.includes(kw)
        );

        let roundRefill = 0;
        let slimRefill = 0;
        let newRound = 0;
        let newSlim = 0;
        let bottled500ml = 0;
        let bottled1l = 0;

        if (isCommercial) {
          // Commercial accounts: High refill volume
          roundRefill =
            Math.random() > 0.5 ? Math.floor(Math.random() * 8) + 4 : 0;
          slimRefill =
            Math.random() > 0.3 ? Math.floor(Math.random() * 6) + 4 : 0;
          if (roundRefill === 0 && slimRefill === 0) roundRefill = 6;

          // Bulk bottled water for offices/events (25% chance 500ml, 15% chance 1L)
          if (Math.random() < 0.25) {
            const cases = [6, 12, 24];
            bottled500ml = cases[Math.floor(Math.random() * cases.length)];
          }
          if (Math.random() < 0.15) {
            const cases = [6, 12, 24];
            bottled1l = cases[Math.floor(Math.random() * cases.length)];
          }

          // Occasional container replacement (~4%)
          if (Math.random() < 0.04) {
            if (Math.random() > 0.5) newSlim = 1;
            else newRound = 1;
          }
        } else {
          // Retail walk-in bottled water purchase (~5% of orders)
          if (Math.random() < 0.05) {
            bottled500ml =
              Math.random() > 0.4 ? (Math.floor(Math.random() * 3) + 1) * 2 : 0;
            bottled1l =
              Math.random() > 0.5 ? Math.floor(Math.random() * 3) + 1 : 0;
            if (bottled500ml === 0 && bottled1l === 0) bottled500ml = 4;
          } else {
            // Standard household refills (1-4 jugs)
            slimRefill =
              Math.random() > 0.3 ? Math.floor(Math.random() * 3) + 1 : 0;
            roundRefill =
              Math.random() > 0.4 ? Math.floor(Math.random() * 2) + 1 : 0;
            if (roundRefill === 0 && slimRefill === 0) slimRefill = 2;

            // Grab-and-go bottles (~15% 500ml, ~10% 1L)
            if (Math.random() < 0.15) {
              bottled500ml = (Math.floor(Math.random() * 3) + 1) * 2;
            }
            if (Math.random() < 0.1) {
              bottled1l = Math.floor(Math.random() * 2) + 1;
            }

            // Occasional container purchase (~4%)
            if (Math.random() < 0.04) {
              if (Math.random() > 0.5) newSlim = 1;
              else newRound = 1;
            }
          }
        }

        const totalAmount =
          roundRefill * PRICING.refill +
          slimRefill * PRICING.refill +
          newRound * PRICING.containers.round +
          newSlim * PRICING.containers.slim +
          bottled500ml * PRICING.bottledWater.size500ml +
          bottled1l * PRICING.bottledWater.size1L;

        const paymentMethod = Math.random() > 0.35 ? "cash" : "online";
        const orderType = Math.random() > 0.2 ? "delivery" : "pickup";
        const waterType = "mineral";

        let paymentStatus = "paid";
        let orderStatus = "delivered";

        if (dayOffset === 0) {
          // Today's orders: live in-flight orders for active operations
          if (Math.random() < 0.3) {
            paymentStatus = "unpaid";
            orderStatus = "pending";
          }
        } else {
          // Historical orders: completed with occasional receivables or cancellations
          const rand = Math.random();
          if (rand < 0.01) {
            paymentStatus = "unpaid";
            orderStatus = "cancelled";
          } else if (rand < 0.08) {
            paymentStatus = "unpaid";
            orderStatus = "pending";
          }
        }

        if (paymentStatus === "paid") {
          totalRevenue += totalAmount;
        }

        totalGallons +=
          (roundRefill + slimRefill) * 5 +
          (bottled500ml * 0.5 + bottled1l * 1.0) / 3.78541;
        total500mlBottles += bottled500ml;
        total1LBottles += bottled1l;
        totalContainers += newRound + newSlim;

        orderRows.push([
          customer.id,
          orderType,
          waterType,
          roundRefill,
          slimRefill,
          newRound,
          newSlim,
          bottled500ml,
          bottled1l,
          totalAmount,
          paymentMethod,
          paymentStatus,
          orderStatus,
          createdAt.toISOString()
        ]);
      }
    }

    console.log(
      `Generated ${orderRows.length.toLocaleString()} orders. Performing high-speed batch insert...`
    );

    // 5. High-Speed Batch Insert (100 rows per batch)
    const BATCH_SIZE = 100;
    const COLS_PER_ROW = 14;

    for (let i = 0; i < orderRows.length; i += BATCH_SIZE) {
      const batch = orderRows.slice(i, i + BATCH_SIZE);
      const values = [];
      const placeholders = [];

      batch.forEach((row, rowIdx) => {
        const offset = rowIdx * COLS_PER_ROW;
        placeholders.push(
          `($${offset + 1}, $${offset + 2}, $${offset + 3}, $${offset + 4}, $${offset + 5}, $${offset + 6}, $${offset + 7}, $${offset + 8}, $${offset + 9}, $${offset + 10}, $${offset + 11}, $${offset + 12}, $${offset + 13}, $${offset + 14}, $${offset + 14})`
        );
        values.push(...row);
      });

      const sql = `
        INSERT INTO orders (
          customer_id, order_type, water_type, round_refill_qty, slim_refill_qty,
          new_round_qty, new_slim_qty, bottled_500ml_qty, bottled_1l_qty,
          total_amount, payment_method, payment_status, status,
          created_at, updated_at
        ) VALUES ${placeholders.join(", ")}
      `;

      await client.query(sql, values);
    }

    console.log(`\n🎉 SUCCESS! Seeded a complete 1-Year Dataset:`);
    console.log(
      `• ${customers.length} Customers (Households, Eateries, Offices, Schools)`
    );
    console.log(
      `• ${orderRows.length.toLocaleString()} Orders spanning 365 days`
    );
    console.log(
      `• ₱${totalRevenue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} Total Paid Revenue`
    );
    console.log(
      `• ${Math.round(totalGallons).toLocaleString()} Total Gallons Dispensed`
    );
    console.log(
      `• ${total500mlBottles.toLocaleString()} Bottled Water 500ml Sold`
    );
    console.log(`• ${total1LBottles.toLocaleString()} Bottled Water 1L Sold`);
    console.log(`• ${totalContainers.toLocaleString()} New Containers Sold`);
    console.log(`• Full seasonality & active today orders configured.`);
  } catch (err) {
    console.error("Seeding Error:", err);
  } finally {
    client.release();
    await pool.end();
  }
}

seedOneYear();
