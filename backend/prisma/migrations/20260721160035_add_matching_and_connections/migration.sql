-- CreateTable
CREATE TABLE "Connection" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "mentee_id" INTEGER NOT NULL,
    "mentor_id" INTEGER NOT NULL,
    "message" TEXT,
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "reject_reason" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Connection_mentee_id_fkey" FOREIGN KEY ("mentee_id") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "Connection_mentor_id_fkey" FOREIGN KEY ("mentor_id") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "_MentorSkills" (
    "A" INTEGER NOT NULL,
    "B" INTEGER NOT NULL,
    CONSTRAINT "_MentorSkills_A_fkey" FOREIGN KEY ("A") REFERENCES "Category" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "_MentorSkills_B_fkey" FOREIGN KEY ("B") REFERENCES "MentorProfile" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_MentorProfile" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "bio" TEXT NOT NULL,
    "mssv" TEXT NOT NULL,
    "approval_status" TEXT NOT NULL,
    "userId" INTEGER NOT NULL,
    "majorId" INTEGER,
    "maxMentees" INTEGER NOT NULL DEFAULT 3,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "MentorProfile_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "MentorProfile_majorId_fkey" FOREIGN KEY ("majorId") REFERENCES "Category" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
INSERT INTO "new_MentorProfile" ("approval_status", "bio", "createdAt", "id", "mssv", "updatedAt", "userId") SELECT "approval_status", "bio", "createdAt", "id", "mssv", "updatedAt", "userId" FROM "MentorProfile";
DROP TABLE "MentorProfile";
ALTER TABLE "new_MentorProfile" RENAME TO "MentorProfile";
CREATE UNIQUE INDEX "MentorProfile_userId_key" ON "MentorProfile"("userId");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;

-- CreateIndex
CREATE UNIQUE INDEX "_MentorSkills_AB_unique" ON "_MentorSkills"("A", "B");

-- CreateIndex
CREATE INDEX "_MentorSkills_B_index" ON "_MentorSkills"("B");
