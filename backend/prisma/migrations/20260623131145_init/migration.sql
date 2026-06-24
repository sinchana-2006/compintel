-- CreateTable
CREATE TABLE "Company" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable
CREATE TABLE "CompensationEntry" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "companyId" TEXT NOT NULL,
    "role" TEXT NOT NULL,
    "level" TEXT NOT NULL,
    "location" TEXT NOT NULL,
    "compensationStructure" TEXT NOT NULL,
    "baseSalary" INTEGER NOT NULL,
    "bonus" INTEGER NOT NULL DEFAULT 0,
    "stock" INTEGER NOT NULL DEFAULT 0,
    "totalComp" INTEGER NOT NULL,
    "currency" TEXT NOT NULL DEFAULT 'USD',
    "source" TEXT NOT NULL DEFAULT 'levels.fyi',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "CompensationEntry_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "Company" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "Company_slug_key" ON "Company"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "Company_name_key" ON "Company"("name");

-- CreateIndex
CREATE INDEX "CompensationEntry_level_idx" ON "CompensationEntry"("level");

-- CreateIndex
CREATE INDEX "CompensationEntry_location_idx" ON "CompensationEntry"("location");

-- CreateIndex
CREATE INDEX "CompensationEntry_role_idx" ON "CompensationEntry"("role");

-- CreateIndex
CREATE INDEX "CompensationEntry_totalComp_idx" ON "CompensationEntry"("totalComp");

-- CreateIndex
CREATE UNIQUE INDEX "CompensationEntry_companyId_role_level_location_compensationStructure_baseSalary_bonus_stock_key" ON "CompensationEntry"("companyId", "role", "level", "location", "compensationStructure", "baseSalary", "bonus", "stock");
