-- CreateTable
CREATE TABLE "SignalContent" (
    "id" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "body" TEXT NOT NULL DEFAULT '',
    "channel" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'Draft',
    "scheduledAt" TIMESTAMP(3),
    "tags" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "experiment" TEXT NOT NULL DEFAULT '',
    "variant" TEXT NOT NULL DEFAULT '',
    "impressions" INTEGER,
    "interactions" INTEGER,
    "integrationId" TEXT,
    "parentId" TEXT,
    "revision" INTEGER NOT NULL DEFAULT 1,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SignalContent_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SignalMetricSnapshot" (
    "id" TEXT NOT NULL,
    "contentId" TEXT NOT NULL,
    "impressions" INTEGER,
    "interactions" INTEGER,
    "recordedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "source" TEXT NOT NULL DEFAULT 'manual',

    CONSTRAINT "SignalMetricSnapshot_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "SignalContent_organizationId_createdAt_idx" ON "SignalContent"("organizationId", "createdAt");

-- CreateIndex
CREATE INDEX "SignalContent_integrationId_idx" ON "SignalContent"("integrationId");

-- CreateIndex
CREATE INDEX "SignalContent_parentId_idx" ON "SignalContent"("parentId");

-- CreateIndex
CREATE INDEX "SignalMetricSnapshot_contentId_recordedAt_idx" ON "SignalMetricSnapshot"("contentId", "recordedAt");

-- AddForeignKey
ALTER TABLE "SignalContent" ADD CONSTRAINT "SignalContent_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SignalContent" ADD CONSTRAINT "SignalContent_integrationId_fkey" FOREIGN KEY ("integrationId") REFERENCES "Integration"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SignalContent" ADD CONSTRAINT "SignalContent_parentId_fkey" FOREIGN KEY ("parentId") REFERENCES "SignalContent"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SignalMetricSnapshot" ADD CONSTRAINT "SignalMetricSnapshot_contentId_fkey" FOREIGN KEY ("contentId") REFERENCES "SignalContent"("id") ON DELETE CASCADE ON UPDATE CASCADE;
