-- CreateTable
CREATE TABLE "ConsentRecord" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "shop" TEXT NOT NULL,
    "hasConsented" BOOLEAN NOT NULL DEFAULT false,
    "consentedAt" DATETIME,
    "consentedBy" TEXT,
    "consentVersion" TEXT NOT NULL DEFAULT '1.0',
    "scopesConsented" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateIndex
CREATE UNIQUE INDEX "ConsentRecord_shop_key" ON "ConsentRecord"("shop");
